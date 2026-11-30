#!/usr/bin/env node
// Renders every Strut prototype image with FLUX.2 [klein] 4B on Runware.
//
//   RUNWARE_API_KEY=... node tools/render-images.mjs              # everything
//   node tools/render-images.mjs --dry-run                        # counts + cost estimate
//   RUNWARE_API_KEY=... node tools/render-images.mjs --only=base  # base images only (no looks)
//   RUNWARE_API_KEY=... node tools/render-images.mjs --only=looks --client=jade
//   RUNWARE_API_KEY=... node tools/render-images.mjs --only=looks --looks-out=../strut-looks   # full tree outside the repo
//
// Output: ./out/<file>. Re-running skips files that already exist, so to redo a bad
// image just delete it and run again (delete its looks/ children too if it's a look).
// Failures go to assets/source/failures.json. Node 18+, no dependencies.

import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { IMAGES, SIZES, lookTree } from '../content/assets.mjs';

const args = Object.fromEntries(process.argv.slice(2).map((a) => {
  const [k, v] = a.replace(/^--/, '').split('=');
  return [k, v ?? true];
}));
const OUT = args.out ?? 'assets/source';
const CONCURRENCY = Number(args.concurrency ?? 4);
const KEY = process.env.RUNWARE_API_KEY;

const looks = lookTree().filter((l) => !args.client || l.id.startsWith(`look_${args.client}_`));
const base = IMAGES;
const doBase = args.only !== 'looks';
const doLooks = args.only !== 'base';

if (args['dry-run']) {
  const nb = doBase ? base.length : 0, nl = doLooks ? looks.length : 0;
  const cost = nb * 0.0015 + nl * 0.0019;
  console.log(`base images: ${nb}\nlook renders: ${nl}\ntotal: ${nb + nl}\nestimated cost: ~$${cost.toFixed(2)}`);
  process.exit(0);
}
// No key set: assume an egress proxy injects the Authorization header.

// Looks can live outside the repo (the full 6-pick tree is ~6,300 images): --looks-out=/some/dir
const LOOKS_OUT = args['looks-out'];
const pathOf = (file) => (LOOKS_OUT && file.startsWith('looks/') ? join(LOOKS_OUT, file) : join(OUT, file));
const fileById = new Map([...base, ...lookTree()].map((i) => [i.id, i.file]));
const failures = [];

// ---- media cache: upload each reference image once, reuse its mediaUUID
const cachePath = join(OUT, '.media-cache.json');
mkdirSync(OUT, { recursive: true });
const mediaCache = existsSync(cachePath) ? JSON.parse(readFileSync(cachePath, 'utf8')) : {};
const saveCache = () => writeFileSync(cachePath, JSON.stringify(mediaCache, null, 2));

async function runware(task) {
  for (let attempt = 0; ; attempt++) {
    let res, json;
    try {
      res = await fetch('https://api.runware.ai/v1', {
        method: 'POST',
        headers: { ...(KEY ? { Authorization: `Bearer ${KEY}` } : {}), 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify([{ taskUUID: randomUUID(), ...task }]),
        signal: AbortSignal.timeout(120_000),
      });
      json = await res.json().catch(() => ({}));
    } catch (e) {
      if (attempt < 4) { await sleep(1000 * 2 ** attempt); continue; }
      throw e;
    }
    const code = json.errors?.[0]?.code;
    // concurrentRequestLimitExceeded = the account's credit is reserved by requests still running: wait and retry
    const retryable = res.status === 429 || res.status >= 500 || code === 'serviceOverloaded' || code === 'concurrentRequestLimitExceeded' || code === 'failedToTransferImage';
    if (retryable && attempt < 8) { await sleep(Math.min(30_000, 1500 * 2 ** attempt)); continue; }
    if (!res.ok || json.errors?.length) {
      const e = json.errors?.[0] ?? {};
      throw new Error(`Runware ${res.status}: ${e.code ?? ''} ${e.message ?? ''} ${e.parameter ?? ''}`.trim());
    }
    return json.data[0];
  }
}

async function mediaUUID(id) {
  if (mediaCache[id]) return mediaCache[id];
  const file = pathOf(fileById.get(id));
  const b64 = readFileSync(file).toString('base64');
  const d = await runware({ taskType: 'mediaStorage', operation: 'upload', media: `data:image/webp;base64,${b64}` });
  mediaCache[id] = d.mediaUUID;
  saveCache();
  return d.mediaUUID;
}

async function render(spec, refIds, seed) {
  const dest = pathOf(spec.file);
  if (existsSync(dest)) return 'skip';
  const [width, height] = SIZES[spec.size];
  const task = {
    taskType: 'imageInference', model: 'runware:400@4', positivePrompt: spec.prompt,
    width, height, steps: 4, CFGScale: 3.5, acceleration: 'high',
    outputType: 'URL', outputFormat: 'WEBP', outputQuality: 90, includeCost: true,
  };
  if (seed !== undefined) task.seed = seed;
  if (refIds.length) task.inputs = { referenceImages: await Promise.all(refIds.map(mediaUUID)) };
  const d = await runware(task);
  const img = await fetch(d.imageURL);
  if (!img.ok) throw new Error(`download HTTP ${img.status}`);
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, Buffer.from(await img.arrayBuffer()));
  return d.cost ?? 0;
}

let spent = 0, done = 0;
async function pool(jobs, fn) {
  const q = [...jobs];
  await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
    while (q.length) {
      const j = q.shift();
      try {
        const r = await fn(j);
        if (r !== 'skip') { spent += r; done++; console.log(`✓ ${j.file}  ($${spent.toFixed(3)} total)`); }
      } catch (e) {
        failures.push({ id: j.id, file: j.file, error: String(e.message ?? e) });
        console.error(`✗ ${j.file}: ${e.message ?? e}`);
      }
    }
  }));
}

// ---- 1. base images in dependency order (refs must exist first)
if (doBase) {
  let pending = [...base];
  while (pending.length) {
    const ready = pending.filter((s) => (s.refs ?? []).every((r) => existsSync(pathOf(fileById.get(r)))));
    if (!ready.length) { pending.forEach((s) => failures.push({ id: s.id, file: s.file, error: 'missing reference image' })); break; }
    await pool(ready, (s) => render(s, s.refs ?? [], undefined));
    pending = pending.filter((s) => !ready.includes(s));
  }
}

// ---- 2. looks, breadth-first: each depth edits the shot from the depth before
if (doLooks) {
  for (let depth = 0; depth < Math.max(...looks.map((l) => l.depth)) + 1; depth++) {
    const layer = looks.filter((l) => l.depth === depth && existsSync(pathOf(fileById.get(l.base))));
    await pool(layer, (l) => render(l, l.itemRef ? [l.base, l.itemRef] : [l.base], l.seed));
  }
}

writeFileSync(join(OUT, 'failures.json'), JSON.stringify(failures, null, 2));
console.log(`\nRendered ${done}, failed ${failures.length}, spent ~$${spent.toFixed(3)}. Output in ./${OUT}`);
if (failures.length) console.log('See assets/source/failures.json. A 400 that repeats on one prompt is usually a filtered word: edit content/assets.mjs and re-run.');

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }
