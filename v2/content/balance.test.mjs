// Balance checks: node v2/content/balance.test.mjs
import { CLIENTS, LEVELS, TUTORIAL, ECONOMY, outfitPieces, scoreOutfit, rollPicks, rng, itemById, designPiece } from './rules.mjs';
let fails = 0;
const check = (ok, msg) => { if (!ok) { fails++; console.log('✗', msg); } };
const R = rng(42);
const rows = [];
for (const lv of LEVELS) {
  const perfectB = Object.fromEntries(lv.slots.map((s) => [s, lv.perfect[s].B]));
  const perfectD = Object.fromEntries(lv.slots.map((s) => [s, lv.perfect[s].D ?? lv.perfect[s].B]));
  const sB = scoreOutfit(lv, outfitPieces(lv, perfectB));
  const sD = scoreOutfit(lv, outfitPieces(lv, perfectD));
  check(sB.stars === 3, `${lv.id}: careful all-Basic should be 3★ (got ${sB.total})`);
  // one perfect designer + random basics, many trials
  let oneD = 0, randBasic = [], randAny = [];
  for (let t = 0; t < 400; t++) {
    const picks = rollPicks(lv, R);
    const basicsOnly = Object.fromEntries(lv.slots.map((s) => { const opts = picks[s].filter((id) => itemById(id).tier === 'basic'); return [s, opts[Math.floor(R() * opts.length)]]; }));
    randBasic.push(scoreOutfit(lv, outfitPieces(lv, basicsOnly)).total);
    const any = Object.fromEntries(lv.slots.map((s) => [s, picks[s][Math.floor(R() * picks[s].length)]]));
    randAny.push(scoreOutfit(lv, outfitPieces(lv, any)).total);
    const withD = { ...basicsOnly, [lv.slots[0]]: lv.perfect[lv.slots[0]].D ?? basicsOnly[lv.slots[0]] };
    if (scoreOutfit(lv, outfitPieces(lv, withD)).stars === 3) oneD++;
  }
  const avg = (a) => Math.round(a.reduce((x, y) => x + y, 0) / a.length);
  const pct = (a, n) => [...a].sort((x, y) => x - y)[Math.floor(a.length * n)];
  rows.push({ level: lv.id, allBasicPerfect: sB.total, allDesignerPerfect: sD.total, randomBasicAvg: avg(randBasic), randomBasicP25: pct(randBasic, 0.25), randomAnyAvg: avg(randAny), oneDesigner3star: `${Math.round(oneD / 4)}%` });
  if (lv.contestants) {
    const low = Math.min(...lv.contestants.map((c) => c.score));
    check(pct(randBasic, 0.5) > low, `${lv.id}: a typical Basic look (median ${pct(randBasic, 0.5)}) should beat the last contestant (${low})`);
  }
}
console.table(rows);
// designs
const d = designPiece({ color: 'metal', vibe: 'glam', material: 'satin', text: 'gold satin gown' });
console.log('design example', d);
console.log(fails ? `${fails} checks failed` : 'all balance checks passed');
process.exit(fails ? 1 : 0);
