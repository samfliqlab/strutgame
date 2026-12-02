#!/usr/bin/env node
// Builds the Strut V2 render Worker (catalog + worker.js) and deploys it to the Cloudflare Worker
// "strut-render" (NOT "strutgame": that one is connected to the GitHub repo and Cloudflare rebuilds it
// as a static site on every push), keeping its RUNWARE_API_KEY secret.
//
//   CLOUDFLARE_API_TOKEN=... node tools/v2/deploy-worker.mjs [--dry-run]
// Behind a proxy that injects the token: leave CLOUDFLARE_API_TOKEN unset, run with NODE_USE_ENV_PROXY=1.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { ITEMS, LEVELS, SLOT_KINDS, SPONSORS, CHIPS } from './catalog-source.mjs';

const ACCOUNT = '712a78c8f01be96acf60d9033bca31e3';
const SCRIPT = 'strut-render';
const KV_ID = '05902c95d9544339bbd17e9bd8e203cc';
const PUBLIC_BASE = 'https://pub-7b82c7266e404a59b287746a6f174f56.r2.dev';

const catalog = {
  items: Object.fromEntries(ITEMS.map((i) => [i.id, { kind: i.kind, desc: i.desc }])),
  slots: Object.fromEntries(Object.entries(SLOT_KINDS).map(([k, v]) => [k, { kind: v.kind, noun: v.noun, add: !!v.add, carried: !!v.carried }])),
  levels: Object.fromEntries(LEVELS.map((l, i) => [l.id, {
    slots: l.slots, pronoun: l.pronoun, hairColour: l.hairColour, seed: 7000 + i * 101, ver: l.ver ?? 1,
    brief: { aesthetic: l.aesthetic, palette: l.palette, keywords: l.brief.keywords },
    clay: `v2/clients/${l.id}_clay.webp`, sponsor: l.sponsor ? SPONSORS[l.sponsor].desc : null,
  }])),
  chips: { color: CHIPS.color.map(({ id, words }) => ({ id, words })), vibe: CHIPS.vibe.map(({ id, words }) => ({ id, words })), material: CHIPS.material.map(({ id, label }) => ({ id, label })) },
};
const source = `const CATALOG = ${JSON.stringify(catalog)};\n` + readFileSync(new URL('../../v2/worker/worker.js', import.meta.url), 'utf8');
mkdirSync(new URL('../../v2/worker/dist/', import.meta.url), { recursive: true });
writeFileSync(new URL('../../v2/worker/dist/index.js', import.meta.url), source);
console.log(`built worker: ${(source.length / 1024).toFixed(1)} KB`);
if (process.argv.includes('--dry-run')) process.exit(0);

const metadata = {
  main_module: 'index.js',
  compatibility_date: '2026-11-01',
  // never drop the RUNWARE_API_KEY secret (set in the dashboard) when redeploying
  keep_bindings: ['secret_text'],
  keep_secrets: true,
  bindings: [
    { type: 'r2_bucket', name: 'BUCKET', bucket_name: 'strut-looks' },
    { type: 'ai', name: 'AI' },
    { type: 'kv_namespace', name: 'KV', namespace_id: KV_ID },
    { type: 'plain_text', name: 'PUBLIC_BASE', text: PUBLIC_BASE },
    { type: 'plain_text', name: 'DAILY_CAP', text: '5' },
    { type: 'plain_text', name: 'RATE_PER_MIN', text: '90' },
  ],
};
const form = new FormData();
form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
form.append('index.js', new Blob([source], { type: 'application/javascript+module' }), 'index.js');
const token = process.env.CLOUDFLARE_API_TOKEN;
const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${ACCOUNT}/workers/scripts/${SCRIPT}`, {
  method: 'PUT', body: form, headers: token ? { authorization: `Bearer ${token}` } : {},
});
const j = await res.json();
console.log(j.success ? `deployed ${SCRIPT}` : JSON.stringify(j.errors));
// make sure the Runware key survived the deploy
const sec = await (await fetch(`https://api.cloudflare.com/client/v4/accounts/${ACCOUNT}/workers/scripts/${SCRIPT}/secrets`, { headers: token ? { authorization: `Bearer ${token}` } : {} })).json();
const hasKey = (sec.result || []).some((x) => x.name === 'RUNWARE_API_KEY');
console.log(hasKey ? 'RUNWARE_API_KEY secret: present' : 'WARNING: RUNWARE_API_KEY secret is missing. Add it in Cloudflare: Workers > strut-render > Settings > Variables and Secrets');
process.exit(j.success && hasKey ? 0 : 1);
