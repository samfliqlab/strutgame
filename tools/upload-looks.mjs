#!/usr/bin/env node
// Uploads the optimized look tree to a Cloudflare R2 bucket through the Cloudflare API.
//
//   CLOUDFLARE_API_TOKEN=... node tools/upload-looks.mjs <dir> [--account=ID] [--bucket=strut-looks]
//
// <dir> holds <level>/<codes>.webp (the optimizer's output for the look tree). Files go to
// looks/<level>/<codes>.webp in the bucket. Re-running skips files already uploaded (listed in
// <dir>/.uploaded). If an HTTPS proxy injects the token (a Claude cloud session's network secret),
// leave CLOUDFLARE_API_TOKEN unset and run with NODE_USE_ENV_PROXY=1.
//
// Cloudflare's API allows about 1,200 requests per 5 minutes, so this paces itself at ~3.5/s
// (about 30 minutes for the full tree). The game then loads looks from
// VITE_LOOKS_BASE = https://<bucket public URL>/looks

import { appendFileSync, existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const args = Object.fromEntries(process.argv.slice(3).map((a) => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const dir = process.argv[2];
const ACCOUNT = args.account ?? '712a78c8f01be96acf60d9033bca31e3';
const BUCKET = args.bucket ?? 'strut-looks';
const TOKEN = process.env.CLOUDFLARE_API_TOKEN;
if (!dir) { console.error('Usage: node tools/upload-looks.mjs <dir> [--account=ID] [--bucket=NAME]'); process.exit(1); }

const doneFile = join(dir, '.uploaded');
const done = new Set(existsSync(doneFile) ? readFileSync(doneFile, 'utf8').split('\n').filter(Boolean) : []);
const files = [];
(function walk(d) {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (statSync(p).isDirectory()) walk(p); else if (f.endsWith('.webp')) files.push(p);
  }
})(dir);
const todo = files.filter((f) => !done.has(relative(dir, f)));
console.log(`${files.length} files, ${todo.length} to upload`);

const RATE = 3.5; // requests per second
let up = 0, fail = 0, next = Date.now();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function slot() { const now = Date.now(); next = Math.max(next, now) + 1000 / RATE; await sleep(next - 1000 / RATE - now); }

async function put(file) {
  const rel = relative(dir, file).split('\\').join('/');
  const url = `https://api.cloudflare.com/client/v4/accounts/${ACCOUNT}/r2/buckets/${BUCKET}/objects/looks/${rel}`;
  for (let attempt = 0; attempt < 6; attempt++) {
    await slot();
    try {
      const res = await fetch(url, {
        method: 'PUT',
        headers: { 'content-type': 'image/webp', ...(TOKEN ? { authorization: `Bearer ${TOKEN}` } : {}) },
        body: readFileSync(file),
        signal: AbortSignal.timeout(60_000),
      });
      if (res.ok) { appendFileSync(doneFile, rel + '\n'); return true; }
      if (res.status === 429 || res.status >= 500) { await sleep(5000 * (attempt + 1)); continue; }
      console.error(`✗ ${rel}: HTTP ${res.status} ${(await res.text()).slice(0, 200)}`);
      return false;
    } catch (e) { await sleep(3000 * (attempt + 1)); if (attempt === 5) console.error(`✗ ${rel}: ${e.message}`); }
  }
  return false;
}

const queue = [...todo];
await Promise.all(Array.from({ length: 6 }, async () => {
  while (queue.length) {
    if (await put(queue.shift())) { if (++up % 250 === 0) console.log(`${up} uploaded…`); } else fail++;
  }
}));
console.log(`Done: ${up} uploaded, ${fail} failed, ${files.length - todo.length} were already there.`);
