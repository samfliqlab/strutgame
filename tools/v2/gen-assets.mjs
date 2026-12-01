#!/usr/bin/env node
// Generates Strut V2's offline assets with Runware and uploads them to R2.
//
//   NODE_USE_ENV_PROXY=1 node tools/v2/gen-assets.mjs images [--only=v2/clients/] [--concurrency=8]
//   NODE_USE_ENV_PROXY=1 node tools/v2/gen-assets.mjs audio
//   NODE_USE_ENV_PROXY=1 node tools/v2/gen-assets.mjs upload [--only=v2/items/]
//
// images: renders v2/content/assets.mjs IMAGES (refs first) into v2/assets/source/<key>; existing files skipped.
// audio:  renders LINES with Gemini TTS into v2/public/audio/<id>.mp3 (ffmpeg levels them).
// upload: puts every image in R2 twice: <key> full size (Worker references) and v2/web/<rest> phone-sized.
// RUNWARE_API_KEY / CLOUDFLARE_API_TOKEN are read from the env if set; otherwise a proxy must inject them.
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, unlinkSync, writeFileSync, appendFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { IMAGES, LINES, REUSED, REUSED_LINES, SIZES, TTS_MODEL, VOICE } from '../../v2/content/assets.mjs';

const ROOT = new URL('../../', import.meta.url).pathname;
const SRC = join(ROOT, 'v2/assets/source');
const AUDIO = join(ROOT, 'v2/public/audio');
const args = Object.fromEntries(process.argv.slice(3).map((a) => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const mode = process.argv[2];
const CONC = Number(args.concurrency ?? 8);
const RW = process.env.RUNWARE_API_KEY, CF = process.env.CLOUDFLARE_API_TOKEN;
const ACCOUNT = '712a78c8f01be96acf60d9033bca31e3', BUCKET = 'strut-looks';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const local = (key) => join(SRC, key.replace(/^v2\//, ''));

async function runware(task) {
  for (let a = 0; ; a++) {
    let res, j;
    try {
      res = await fetch('https://api.runware.ai/v1', { method: 'POST', headers: { ...(RW ? { authorization: `Bearer ${RW}` } : {}), 'content-type': 'application/json' }, body: JSON.stringify([{ taskUUID: randomUUID(), ...task }]), signal: AbortSignal.timeout(180_000) });
      j = await res.json().catch(() => ({}));
    } catch (e) { if (a < 6) { await sleep(1500 * 2 ** a); continue; } throw e; }
    const code = j.errors?.[0]?.code;
    if ((res.status === 429 || res.status >= 500 || ['serviceOverloaded', 'concurrentRequestLimitExceeded', 'failedToTransferImage'].includes(code)) && a < 6) { await sleep(Math.min(30000, 1500 * 2 ** a)); continue; }
    if (!res.ok || j.errors?.length) throw new Error(`Runware ${res.status}: ${code ?? ''} ${j.errors?.[0]?.message ?? ''}`);
    return j.data[0];
  }
}
const media = new Map();
async function mediaUUID(key) {
  if (media.has(key)) return media.get(key);
  const d = await runware({ taskType: 'mediaStorage', operation: 'upload', media: `data:image/webp;base64,${readFileSync(local(key)).toString('base64')}` });
  media.set(key, d.mediaUUID);
  return d.mediaUUID;
}
async function pool(jobs, fn) {
  const q = [...jobs]; let done = 0;
  await Promise.all(Array.from({ length: CONC }, async () => { while (q.length) { const j = q.shift(); try { await fn(j); done++; if (done % 25 === 0) console.log(`${done}/${jobs.length}`); } catch (e) { console.error(`✗ ${j.key ?? j.id}: ${e.message}`); } } }));
}

if (mode === 'images') {
  for (const [key, v1] of Object.entries(REUSED)) { const to = local(key); mkdirSync(dirname(to), { recursive: true }); if (!existsSync(to)) copyFileSync(join(ROOT, 'assets/source', v1), to); }
  let pending = IMAGES.filter((i) => (!args.only || i.key.startsWith(args.only)) && !existsSync(local(i.key)));
  console.log(`${pending.length} images to render`);
  let spent = 0;
  while (pending.length) {
    const ready = pending.filter((i) => (i.refs ?? []).every((r) => existsSync(local(r))));
    if (!ready.length) { console.error('missing references for', pending.map((p) => p.key).join(', ')); break; }
    await pool(ready, async (i) => {
      const [width, height] = SIZES[i.size];
      const task = { taskType: 'imageInference', model: 'runware:400@4', positivePrompt: i.prompt, width, height, steps: 4, CFGScale: 3.5, outputType: 'URL', outputFormat: 'WEBP', outputQuality: 90, includeCost: true };
      if (i.refs?.length) task.inputs = { referenceImages: await Promise.all(i.refs.map(mediaUUID)) };
      const d = await runware(task);
      const img = await fetch(d.imageURL);
      if (!img.ok) throw new Error(`download ${img.status}`);
      mkdirSync(dirname(local(i.key)), { recursive: true });
      writeFileSync(local(i.key), Buffer.from(await img.arrayBuffer()));
      spent += d.cost ?? 0;
    });
    pending = pending.filter((i) => !existsSync(local(i.key)) && !ready.includes(i));
  }
  console.log(`done, ~$${spent.toFixed(3)}`);
}

if (mode === 'audio') {
  mkdirSync(AUDIO, { recursive: true });
  for (const id of Object.keys(REUSED_LINES)) { const to = join(AUDIO, `${id}.mp3`); if (!existsSync(to)) copyFileSync(join(ROOT, 'public/audio', `${id}.mp3`), to); }
  const FILTER = 'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.15,areverse,loudnorm=I=-16:TP=-1.5:LRA=11';
  await pool(LINES.filter((l) => !existsSync(join(AUDIO, `${l.id}.mp3`))), async (l) => {
    const v = VOICE[l.who];
    const d = await (async () => {
      for (let a = 0; ; a++) {
        const res = await fetch('https://api.runware.ai/v1', { method: 'POST', headers: { ...(RW ? { authorization: `Bearer ${RW}` } : {}), 'content-type': 'application/json' }, body: JSON.stringify([{ taskType: 'audioInference', taskUUID: randomUUID(), model: TTS_MODEL, speech: { text: l.text, voice: v.voice }, settings: { style: v.style }, outputType: 'base64Data', outputFormat: 'MP3', includeCost: true }]) });
        const j = await res.json().catch(() => ({}));
        if (j.data?.[0]?.audioBase64Data) return j.data[0];
        if (a < 4) { await sleep(2000 * 2 ** a); continue; }
        throw new Error(JSON.stringify(j.errors ?? res.status));
      }
    })();
    const out = join(AUDIO, `${l.id}.mp3`), raw = `${out}.raw.mp3`, tmp = `${out}.tmp.mp3`;
    writeFileSync(raw, Buffer.from(d.audioBase64Data, 'base64'));
    execFileSync('ffmpeg', ['-nostdin', '-y', '-loglevel', 'error', '-i', raw, '-af', FILTER, '-ar', '44100', '-ac', '1', '-b:a', '96k', tmp], { stdio: 'ignore', timeout: 60_000 });
    copyFileSync(tmp, out); unlinkSync(tmp); unlinkSync(raw);
    console.log(`✓ ${l.id}`);
  });
}

if (mode === 'upload') {
  const files = [];
  (function walk(d) { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (f.endsWith('.webp')) files.push(p); } })(SRC);
  const doneFile = join(SRC, '.uploaded');
  const done = new Set(existsSync(doneFile) ? readFileSync(doneFile, 'utf8').split('\n') : []);
  const todo = files.map((f) => `v2/${f.slice(SRC.length + 1)}`).filter((k) => (!args.only || k.startsWith(args.only)) && !done.has(`${k}@${statSync(local(k)).mtimeMs}`));
  console.log(`${todo.length} images to upload (x2)`);
  const tmpDir = join(ROOT, 'v2/assets/.web'); mkdirSync(tmpDir, { recursive: true });
  let next = Date.now();
  const put = async (key, body) => {
    for (let a = 0; a < 6; a++) {
      const now = Date.now(); next = Math.max(next, now) + 290; await sleep(next - 290 - now);
      const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${ACCOUNT}/r2/buckets/${BUCKET}/objects/${key}`, { method: 'PUT', headers: { 'content-type': 'image/webp', ...(CF ? { authorization: `Bearer ${CF}` } : {}) }, body });
      if (res.ok) return;
      if (res.status === 429 || res.status >= 500) { await sleep(4000 * (a + 1)); continue; }
      throw new Error(`R2 ${res.status} ${(await res.text()).slice(0, 120)}`);
    }
    throw new Error('R2 retries exhausted');
  };
  await pool(todo.map((key) => ({ key })), async ({ key }) => {
    const full = readFileSync(local(key));
    const web = join(tmpDir, key.replace(/\//g, '_'));
    execFileSync('python3', ['-c', `
import sys
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGB'); w, h = im.size
t = 400 if w == h else (540 if h > w else 900)
im.resize((t, round(h * t / w)), Image.LANCZOS).save(sys.argv[2], 'WEBP', quality=80, method=6)`, local(key), web]);
    await put(key, full);
    await put(key.replace(/^v2\//, 'v2/web/'), readFileSync(web));
    appendFileSync(doneFile, `${key}@${statSync(local(key)).mtimeMs}\n`);
  });
  console.log('upload done');
}
