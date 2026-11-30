#!/usr/bin/env node
// Uploads the optimized look tree to a Cloudflare R2 bucket (any S3-compatible store works).
//
//   R2_ACCOUNT_ID=... R2_ACCESS_KEY_ID=... R2_SECRET_ACCESS_KEY=... R2_BUCKET=strut-looks \
//     node tools/upload-looks.mjs ../strut-looks/web
//
// The folder must hold <level>/<codes>.webp (the optimizer's output for the look tree).
// Files go to looks/<level>/<codes>.webp in the bucket. Files already in the bucket with the same size
// are skipped, so it's safe to re-run. Behind an HTTPS proxy, run with NODE_USE_ENV_PROXY=1.
//
// The game then loads looks from VITE_LOOKS_BASE = https://<bucket public URL>/looks

import { HeadObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const dir = process.argv[2];
const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET } = process.env;
if (!dir || !R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_BUCKET) {
  console.error('Usage: R2_ACCOUNT_ID=… R2_ACCESS_KEY_ID=… R2_SECRET_ACCESS_KEY=… R2_BUCKET=… node tools/upload-looks.mjs <dir>');
  process.exit(1);
}
const s3 = new S3Client({
  region: 'auto',
  endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: { accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY },
});

const files = [];
(function walk(d) {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (statSync(p).isDirectory()) walk(p); else if (f.endsWith('.webp')) files.push(p);
  }
})(dir);

let up = 0, skip = 0, fail = 0;
const queue = [...files];
await Promise.all(Array.from({ length: 16 }, async () => {
  while (queue.length) {
    const file = queue.shift();
    const key = `looks/${relative(dir, file).split('\\').join('/')}`;
    const body = readFileSync(file);
    try {
      try {
        const h = await s3.send(new HeadObjectCommand({ Bucket: R2_BUCKET, Key: key }));
        if (h.ContentLength === body.length) { skip++; continue; }
      } catch { /* not there yet */ }
      await s3.send(new PutObjectCommand({
        Bucket: R2_BUCKET, Key: key, Body: body, ContentType: 'image/webp',
        CacheControl: 'public, max-age=31536000, immutable',
      }));
      up++;
      if (up % 250 === 0) console.log(`${up} uploaded…`);
    } catch (e) {
      fail++;
      console.error(`✗ ${key}: ${e.message}`);
    }
  }
}));
console.log(`Done: ${up} uploaded, ${skip} already there, ${fail} failed (of ${files.length}).`);
