#!/usr/bin/env node
// Pre-renders the tutorial's whole look tree through the render Worker (its picks are fixed, so it's
// shared by every player): 3 + 9 + 27 + 81 = 120 looks. Already-rendered looks are cache hits.
//   NODE_USE_ENV_PROXY=1 node tools/v2/prebuild-tutorial.mjs
import { TUTORIAL } from '../../v2/content/levels.mjs';

const WORKER = 'https://strut-render.sam-712.workers.dev';
const paths = [];
let level = [[]];
for (const slot of TUTORIAL.slots) {
  level = level.flatMap((prefix) => TUTORIAL.fixed[slot].map((id) => [...prefix, [slot, id]]));
  paths.push(...level);
}
console.log(`${paths.length} looks`);
let done = 0, fail = 0;
// breadth-first, so every parent exists before its children; at most ~70/min (Worker limit is 90/min)
for (let depth = 1; depth <= TUTORIAL.slots.length; depth++) {
  const q = paths.filter((p) => p.length === depth);
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (q.length) {
      const steps = q.shift();
      const t = Date.now();
      for (let a = 0; a < 4; a++) {
        const res = await fetch(`${WORKER}/look`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ level: 'kryssy', steps }) });
        const j = await res.json().catch(() => ({}));
        if (j.url) { done++; break; }
        if (a === 3) { fail++; console.error('✗', JSON.stringify(steps), j.error); }
        await new Promise((r) => setTimeout(r, 5000 * (a + 1)));
      }
      await new Promise((r) => setTimeout(r, Math.max(0, 3400 - (Date.now() - t))));
    }
  }));
  console.log(`depth ${depth} done (${done} ok, ${fail} failed)`);
}
