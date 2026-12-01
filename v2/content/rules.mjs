// Strut V2 rules shared by the game, the render Worker and the balance tests.
import { ITEMS, SLOT_KINDS, SPONSORS, itemById } from './items.mjs';
import { CHALLENGES, CLIENTS, LEVELS, TUTORIAL, levelById } from './levels.mjs';

export const ECONOMY = {
  startGems: 120,
  haulCost: 50,
  haulSize: 3,
  reorderCost: 50,
  reorderUses: 5,
  freeSamples: 3,
  designCost: 50,
  rebate: 2,
  adReward: 25,
  bribePerStar: 60,
  sabotage: 25, // points a Wardrobe Malfunction takes off
  cardEvery: 3, // every 3rd paid Haul includes a Wardrobe Malfunction card
  payout: [200, 120, 80, 50, 30, 20],
  gate: 10, // of 12 stars per Challenge
  rankedFrom: 2, // the 3rd Client of each Challenge onward is ranked
};

export const SCORE_LABELS = {
  1: { label: 'Basic Bitch', sub: 'Come on, you can do better than that.' },
  2: { label: "It's Giving Mid", sub: 'Not a crime. Not a vibe either.' },
  3: { label: 'Slay Queen', sub: 'The judges are shook.' },
};

// ------------------------------------------------------------------ design chips
export const CHIPS = {
  color: [
    { id: 'mono', label: 'Black & white', c: 2, tags: [], words: 'black and white' },
    { id: 'neutral', label: 'Camel & cream', c: 3, tags: ['camel', 'cream'], words: 'camel and cream' },
    { id: 'pastel', label: 'Pastels', c: 6, tags: ['pink'], words: 'soft pastel pink and baby blue' },
    { id: 'jewel', label: 'Jewel tones', c: 6, tags: ['emerald', 'burgundy'], words: 'emerald green and burgundy jewel tones' },
    { id: 'red', label: 'Red hot', c: 8, tags: ['red'], words: 'bold scarlet red' },
    { id: 'neon', label: 'Neon', c: 9, tags: ['neon'], words: 'neon lime and electric pink' },
    { id: 'metal', label: 'Metallic', c: 6, tags: ['gold', 'chrome', 'champagne'], words: 'metallic gold and silver' },
  ],
  vibe: [
    { id: 'minimal', label: 'Minimal', f: 5, x: 2, w: 1, tags: ['minimal', 'effortless', 'understated'], words: 'clean minimal' },
    { id: 'glam', label: 'Glam', f: 9, x: 6, w: 4, tags: ['glamorous', 'old hollywood'], words: 'red-carpet glamorous' },
    { id: 'edgy', label: 'Edgy', f: 6, x: 6, w: 2, tags: ['sharp', 'power'], words: 'sharp edgy' },
    { id: 'romantic', label: 'Romantic', f: 7, x: 6, w: 5, tags: ['shimmer'], words: 'soft romantic' },
    { id: 'street', label: 'Streetwear', f: 2, x: 7, w: 6, tags: ['tech', 'chunky'], words: 'chunky futuristic streetwear' },
    { id: 'playful', label: 'Playful', f: 2, x: 6, w: 9, tags: [], words: 'playful, fun and quirky' },
    { id: 'oldmoney', label: 'Old money', f: 8, x: 3, w: 1, tags: ['heirloom', 'gentleman'], words: 'quiet old-money' },
  ],
  material: [
    { id: 'leather', label: 'Leather', tags: ['leather'] },
    { id: 'satin', label: 'Satin', tags: ['satin'] },
    { id: 'velvet', label: 'Velvet', tags: ['velvet'] },
    { id: 'sequins', label: 'Sequins', tags: ['sparkle', 'glitter'] },
    { id: 'cashmere', label: 'Cashmere', tags: ['cashmere'] },
    { id: 'denim', label: 'Denim', tags: [] },
    { id: 'chrome', label: 'Liquid chrome', tags: ['chrome'] },
    { id: 'feathers', label: 'Feathers', tags: ['feathers'] },
    { id: 'pearls', label: 'Pearls', tags: ['pearls'] },
    { id: 'holo', label: 'Holographic', tags: ['holographic'] },
    { id: 'diamonds', label: 'Diamonds', tags: ['diamond'] },
    { id: 'lace', label: 'Lace', tags: [] },
  ],
};
export const ALL_KEYWORDS = [...new Set(LEVELS.flatMap((l) => l.brief.keywords))];

/** A player design as a scorable "piece": dials from the chips, tags from chips + free text. */
export function designPiece(design) {
  const c = CHIPS.color.find((x) => x.id === design.color);
  const v = CHIPS.vibe.find((x) => x.id === design.vibe);
  const m = CHIPS.material.find((x) => x.id === design.material);
  const text = (design.text || '').toLowerCase();
  const tags = new Set([...(c?.tags ?? []), ...(v?.tags ?? []), ...(m?.tags ?? []), ...ALL_KEYWORDS.filter((k) => text.includes(k))]);
  return { dials: [c?.c ?? 5, v?.f ?? 5, v?.x ?? 5, v?.w ?? 5], tags: [...tags] };
}

// ------------------------------------------------------------------ scoring (hidden)
// Fit up to 60: per piece, 15 per dial minus 3 per step off (min 0), averaged over pieces.
// Keywords up to 30: 10 per brief keyword hit by at least one piece. Signature 10: any own design.
export function pieceFit(piece, brief) {
  if (piece.perfect) return 60;
  return piece.dials.reduce((s, d, i) => s + Math.max(0, 15 - 3 * Math.abs(d - brief.dials[i])), 0);
}
/**
 * pieces: [{ dials, tags, perfect?, design? }] (the sponsor item counts as a piece too).
 * Returns { total, fit, keywords, signature, stars }.
 */
export function scoreOutfit(level, pieces) {
  const brief = level.brief;
  const fit = pieces.length ? Math.round(pieces.reduce((s, p) => s + pieceFit(p, brief), 0) / pieces.length) : 0;
  const hit = brief.keywords.filter((k) => pieces.some((p) => p.tags.includes(k)));
  const keywords = hit.length * 10;
  const signature = pieces.some((p) => p.design) ? 10 : 0;
  const total = Math.min(100, fit + keywords + signature);
  let stars = total >= 67 ? 3 : total >= 34 ? 2 : 1;
  if (level.id === TUTORIAL.id) stars = Math.max(2, stars);
  return { total, fit, keywords, signature, stars, hit };
}

/** Pieces for an outfit: picks = { SLOT: itemId | 'design:<id>' }, designs = { id: design }. */
export function outfitPieces(level, picks, designs = {}) {
  const pieces = level.slots.filter((s) => picks[s]).map((s) => {
    const v = picks[s];
    if (v.startsWith('design:')) return { ...designPiece(designs[v.slice(7)] ?? {}), design: true };
    const it = itemById(v);
    return { dials: it.dials, tags: it.tags, perfect: level.perfect[s]?.D === v || level.perfect[s]?.B === v };
  });
  // the sponsor item is locked onto the clay and isn't scored (it shouldn't hand out a free keyword)
  return pieces;
}

// ------------------------------------------------------------------ picks (reshuffled every play)
export function rng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const shuffle = (arr, r) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/**
 * Six picks per slot: the perfect Designer and Basic, one more Designer and three more Basics from the
 * library (same kind, cut for this Client). Designers lean towards the brief; Basics are fully random.
 * Returns { SLOT: [itemId x6] } with Designers first.
 */
export function rollPicks(level, r = Math.random) {
  if (level.fixed) return level.fixed;
  const out = {};
  const wearOk = (it) => it.wear === 'any' || it.wear === level.wear;
  for (const slot of level.slots) {
    const kind = SLOT_KINDS[slot].kind;
    const perfect = level.perfect[slot];
    const lib = ITEMS.filter((i) => i.kind === kind && wearOk(i) && i.id !== perfect.D && i.id !== perfect.B);
    const chal = CHALLENGES.find((c) => c.id === level.challenge);
    const designers = lib.filter((i) => i.tier === 'designer')
      .map((i) => ({ i, w: pieceFit(i, level.brief) + (i.pool === chal?.pool ? 20 : 0) + r() * 25 }))
      .sort((a, b) => b.w - a.w).map((x) => x.i);
    // two extra Basics lean towards the brief, one is fully random
    const pool = lib.filter((i) => i.tier === 'basic');
    const near = pool.map((i) => ({ i, w: pieceFit(i, level.brief) + r() * 20 })).sort((a, b) => b.w - a.w).slice(0, 2).map((x) => x.i);
    const rest = shuffle(pool.filter((i) => !near.includes(i)), r).slice(0, 1);
    const d = shuffle([perfect.D, designers[0]?.id].filter(Boolean), r);
    const b = shuffle([perfect.B, ...near.map((i) => i.id), ...rest.map((i) => i.id)].filter(Boolean), r);
    out[slot] = [...d, ...b];
  }
  return out;
}

/** Designer pieces a Haul opened from inside this level draws from. */
export function levelHaulPool(level, picks) {
  const shown = Object.values(picks ?? {}).flat().filter((id) => itemById(id)?.tier === 'designer');
  const perfect = Object.values(level.perfect).map((p) => p.D).filter(Boolean);
  return [...new Set([...perfect, ...shown])];
}
export const challengePool = (chId) => ITEMS.filter((i) => i.tier === 'designer' && i.pool === chId).map((i) => i.id);

export { CHALLENGES, CLIENTS, LEVELS, TUTORIAL, levelById, ITEMS, SLOT_KINDS, SPONSORS, itemById };
