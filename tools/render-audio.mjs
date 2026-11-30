#!/usr/bin/env node
// Renders every voice line with Gemini TTS on Runware, then levels it with ffmpeg.
//
//   RUNWARE_API_KEY=... node tools/render-audio.mjs            # all lines
//   RUNWARE_API_KEY=... node tools/render-audio.mjs --only=vo_kryssy_welcome,vo_bree_intro
//   node tools/render-audio.mjs --dry-run
//
// Output: public/audio/<line>.mp3 (mono, 44.1 kHz, about -16 LUFS, edge silence trimmed).
// Existing files are skipped: delete one to redo it. Uses ffmpeg if it's on PATH (otherwise saves raw audio).
// Behind an HTTPS proxy, run with NODE_USE_ENV_PROXY=1. Audio comes back inline (base64), so only
// api.runware.ai needs to be reachable.

import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, renameSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { AUDIO, TTS_MODEL, TTS_VOICE, VOICES } from '../content/assets.mjs';

const args = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const OUT = 'public/audio';
const KEY = process.env.RUNWARE_API_KEY;
const lines = AUDIO.filter((a) => !args.only || String(args.only).split(',').includes(a.id));

if (args['dry-run']) {
  console.log(`${lines.length} lines, about $${(lines.length * 0.008).toFixed(2)}`);
  for (const a of lines) console.log(`${a.id}  [${a.voice} -> ${TTS_VOICE[a.voice]}]`);
  process.exit(0);
}

let ffmpeg = true;
try { execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' }); } catch { ffmpeg = false; console.warn('ffmpeg not found: saving raw audio without leveling'); }

async function tts(a) {
  const task = {
    taskType: 'audioInference', taskUUID: randomUUID(), model: TTS_MODEL,
    speech: { text: a.text, voice: TTS_VOICE[a.voice] },
    settings: { style: VOICES[a.voice] },
    outputType: 'base64Data', outputFormat: 'MP3', includeCost: true,
  };
  for (let attempt = 0; ; attempt++) {
    let res, json;
    try {
      res = await fetch('https://api.runware.ai/v1', {
        method: 'POST',
        headers: { ...(KEY ? { Authorization: `Bearer ${KEY}` } : {}), 'content-type': 'application/json' },
        body: JSON.stringify([task]),
        signal: AbortSignal.timeout(180_000),
      });
      json = await res.json().catch(() => ({}));
    } catch (e) { if (attempt < 3) { await sleep(1000 * 2 ** attempt); continue; } throw e; }
    if ((res.status === 429 || res.status >= 500) && attempt < 3) { await sleep(1000 * 2 ** attempt); continue; }
    const d = json.data?.[0];
    if (!res.ok || !d?.audioBase64Data) {
      const e = json.errors?.[0] ?? {};
      throw new Error(`Runware ${res.status}: ${e.code ?? ''} ${e.message ?? 'no audio'}`);
    }
    return { buf: Buffer.from(d.audioBase64Data, 'base64'), cost: d.cost ?? 0 };
  }
}

// trim leading/trailing silence, level to about -16 LUFS, mono 44.1 kHz
const FILTER = [
  'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.05',
  'areverse',
  'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.15',
  'areverse',
  'loudnorm=I=-16:TP=-1.5:LRA=11',
].join(',');

mkdirSync(OUT, { recursive: true });
let spent = 0;
const failed = [];
for (const a of lines) {
  const dest = join(OUT, `${a.id}.mp3`);
  if (existsSync(dest)) continue;
  try {
    const { buf, cost } = await tts(a);
    spent += cost;
    if (!ffmpeg) writeFileSync(dest, buf);
    else {
      const raw = `${dest}.raw.mp3`, tmp = `${dest}.tmp.mp3`;
      writeFileSync(raw, buf);
      execFileSync('ffmpeg', ['-nostdin', '-y', '-loglevel', 'error', '-i', raw, '-af', FILTER, '-ar', '44100', '-ac', '1', '-b:a', '96k', tmp], { stdio: 'ignore', timeout: 60_000 });
      renameSync(tmp, dest);
      unlinkSync(raw);
    }
    console.log(`✓ ${dest}  ($${spent.toFixed(3)} total)`);
  } catch (e) {
    failed.push(a.id);
    console.error(`✗ ${a.id}: ${e.message}`);
  }
}
console.log(`\nDone. Failed: ${failed.length ? failed.join(', ') : 'none'}. Spent ~$${spent.toFixed(3)}.`);

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }
