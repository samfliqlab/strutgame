#!/usr/bin/env node
// Registers every clay and item thumbnail with Runware's media storage and saves the media IDs in the
// Worker's KV (media:<r2 key>), so live renders never wait on Runware fetching from the bucket.
//   NODE_USE_ENV_PROXY=1 node tools/v2/prewarm-media.mjs
import { randomUUID } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('../../', import.meta.url).pathname;
const SRC = join(ROOT, 'v2/assets/source');
const ACCOUNT = '712a78c8f01be96acf60d9033bca31e3', KV = '05902c95d9544339bbd17e9bd8e203cc';
const keys = [
  ...readdirSync(join(SRC, 'clients')).filter((f) => f.endsWith('_clay.webp')).map((f) => `v2/clients/${f}`),
  ...readdirSync(join(SRC, 'items')).filter((f) => f.endsWith('.webp')).map((f) => `v2/items/${f}`),
];
const out = [];
const q = [...keys];
await Promise.all(Array.from({ length: 8 }, async () => {
  while (q.length) {
    const key = q.shift();
    for (let a = 0; a < 4; a++) {
      const res = await fetch('https://api.runware.ai/v1', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify([{ taskType: 'mediaStorage', taskUUID: randomUUID(), operation: 'upload', media: `data:image/webp;base64,${readFileSync(join(SRC, key.slice(3))).toString('base64')}` }]) });
      const id = (await res.json().catch(() => ({}))).data?.[0]?.mediaUUID;
      if (id) { out.push({ key: `media:${key}`, value: id, expiration_ttl: 30 * 86400 }); break; }
      await new Promise((r) => setTimeout(r, 2000 * (a + 1)));
    }
  }
}));
const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${ACCOUNT}/storage/kv/namespaces/${KV}/bulk`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(out) });
console.log(`registered ${out.length}/${keys.length}; KV write: ${(await res.json()).success}`);
