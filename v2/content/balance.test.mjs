// Balance checks: node v2/content/balance.test.mjs
import { CLIENTS, LEVELS, outfitPieces, scoreOutfit, rollPicks, rng, itemById } from './rules.mjs';
let fails = 0;
const check = (ok, msg) => { if (!ok) { fails++; console.log('✗', msg); } };
const R = rng(42);
const pct = (a, s) => Math.round((100 * a.filter((x) => x === s).length) / a.length);
const rows = [];
for (const lv of LEVELS) {
  const careful = scoreOutfit(lv, outfitPieces(lv, Object.fromEntries(lv.slots.map((s) => [s, lv.perfect[s].B]))));
  check(careful.stars === 3, `${lv.id}: careful all-Basic should be 3★ (got ${careful.total})`);
  if (lv.fixed) continue;
  const rnd = [], trying = [], oneD = [], trialBasic = [];
  for (let t = 0; t < 600; t++) {
    const picks = rollPicks(lv, R);
    const right = (s) => [lv.perfect[s].D, lv.perfect[s].B].filter(Boolean);
    const wrong = (s) => picks[s].filter((id) => !right(s).includes(id));
    const any = (s) => picks[s][Math.floor(R() * picks[s].length)];
    const p = (s, k) => (R() < k ? right(s)[Math.floor(R() * right(s).length)] : wrong(s)[Math.floor(R() * wrong(s).length)]);
    rnd.push(scoreOutfit(lv, outfitPieces(lv, Object.fromEntries(lv.slots.map((s) => [s, any(s)])))).stars);
    trying.push(scoreOutfit(lv, outfitPieces(lv, Object.fromEntries(lv.slots.map((s) => [s, p(s, 0.7)])))).stars);
    const o = Object.fromEntries(lv.slots.map((s) => [s, p(s, 0.4)])); o[lv.slots[0]] = lv.perfect[lv.slots[0]].D ?? o[lv.slots[0]];
    oneD.push(scoreOutfit(lv, outfitPieces(lv, o)).stars);
    // a decent Basic look: perfect Basic in 60% of slots, otherwise any Basic offered
    const basics = (s) => picks[s].filter((id) => itemById(id).tier === 'basic');
    trialBasic.push(scoreOutfit(lv, outfitPieces(lv, Object.fromEntries(lv.slots.map((s) => [s, R() < 0.6 ? lv.perfect[s].B : basics(s)[Math.floor(R() * basics(s).length)]])))).total);
  }
  rows.push({ level: lv.id, 'random 1★/2★/3★': `${pct(rnd, 1)}/${pct(rnd, 2)}/${pct(rnd, 3)}`, 'trying 3★': `${pct(trying, 3)}%`, '1 Designer 3★': `${pct(oneD, 3)}%` });
  check(pct(rnd, 3) <= 30, `${lv.id}: random looks should rarely reach 3★ (${pct(rnd, 3)}%)`);
  check(pct(trying, 3) >= 35, `${lv.id}: a player picking right 70% of the time should often reach 3★ (${pct(trying, 3)}%)`);
  if (lv.contestants) {
    const low = Math.min(...lv.contestants.map((c) => c.score));
    const med = [...trialBasic].sort((a, b) => a - b)[Math.floor(trialBasic.length / 2)];
    check(med > low, `${lv.id}: a decent Basic look (median ${med}) should beat the last contestant (${low})`);
  }
}
console.table(rows);
console.log(fails ? `${fails} checks failed` : 'all balance checks passed');
process.exit(fails ? 1 : 0);
