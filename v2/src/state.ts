import { outfitPieces, scoreOutfit } from '../content/rules.mjs';
import { CHALLENGES, CONTESTANTS, Contestant, ECONOMY, Speaker, Thread, levelById } from './data';

export type ChatMsg = { thread: Thread; from: Speaker; text: string; t: number };
export type Pending = { thread: Thread; options: { label: string; reply?: { from: string; text: string }[] }[] };
export type Design = {
  id: string; name: string; color: string; vibe: string; material: string; text: string;
  option: number; image: string; samples: number; created: number;
};
export type Best = { stars: number; total: number; picks: Record<string, string> };

export type Save = {
  started: boolean;
  tutorialDone: boolean;
  gems: number;
  vip: boolean;
  owned: string[];                         // Designer item ids from Hauls
  designs: Design[];
  cards: number;                           // Wardrobe Malfunction cards (Hauls only)
  paidHauls: number;                       // every 3rd paid Haul includes a card
  best: Record<string, Best>;              // level -> best result
  sabotaged: Record<string, Contestant[]>; // level -> contestants sabotaged there
  seen: Record<string, boolean>;           // one-off beats
  chat: ChatMsg[];
  pending: Pending | null;
  unread: number;
  cleared: Record<string, 'stars' | 'bribe'>; // challenge -> how it was passed
  paid: Record<string, boolean>;           // challenge ranking payout done
  freeDesign: boolean;                     // a show-paid design is waiting to be made
  rolled: Record<string, Record<string, string[]>>; // picks rolled ahead for pre-built levels (first play)
  muted: boolean;
};

export const NEW_SAVE: Save = {
  started: false, tutorialDone: false, gems: ECONOMY.startGems, vip: false, owned: [], designs: [], cards: 0, paidHauls: 0,
  best: {}, sabotaged: {}, seen: {}, chat: [], pending: null, unread: 0, cleared: {}, paid: {}, freeDesign: false, rolled: {}, muted: false,
};

const KEY = 'strut-v2-save';
export function loadSave(): Save {
  try { const raw = localStorage.getItem(KEY); if (raw) return { ...NEW_SAVE, ...JSON.parse(raw) }; } catch { /* */ }
  return { ...NEW_SAVE };
}
export function writeSave(s: Save) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* */ } }
export function resetSave() { try { localStorage.removeItem(KEY); } catch { /* */ } }

export const designMap = (s: Save) => Object.fromEntries(s.designs.map((d) => [d.id, d]));
/** Score a finished look. picks: { SLOT: itemId | "design:<id>:<option>" } */
export function scorePicks(s: Save, levelId: string, picks: Record<string, string>) {
  const p = Object.fromEntries(Object.entries(picks).map(([k, v]) => [k, v.startsWith('design:') ? `design:${v.split(':')[1]}` : v]));
  return scoreOutfit(levelById(levelId), outfitPieces(levelById(levelId), p, designMap(s)));
}

export const challengeOf = (levelId: string) => CHALLENGES.find((c) => c.clients.includes(levelId))!;
export const challengeStars = (s: Save, chId: string) => CHALLENGES.find((c) => c.id === chId)!.clients.reduce((n, c) => n + (s.best[c]?.stars ?? 0), 0);
export const isRanked = (levelId: string) => { const ch = challengeOf(levelId); return !!ch && ch.clients.indexOf(levelId) >= ECONOMY.rankedFrom; };

export type Row = { who: Contestant | 'you'; score: number; sabotaged?: boolean };
/** Ranking for one Client: fixed contestant scores (minus sabotage) and the player's score. Ties go to the player. */
export function rankClient(s: Save, levelId: string, yourScore: number): Row[] {
  const lv = levelById(levelId) as { contestants?: { who: Contestant; score: number }[] };
  const sab = s.sabotaged[levelId] ?? [];
  const rows: Row[] = (lv.contestants ?? []).map((c) => ({ who: c.who, score: c.score - (sab.includes(c.who) ? ECONOMY.sabotage : 0), sabotaged: sab.includes(c.who) }));
  rows.push({ who: 'you', score: yourScore });
  return rows.sort((a, b) => b.score - a.score || (a.who === 'you' ? -1 : b.who === 'you' ? 1 : 0));
}
export const rankOf = (rows: Row[]) => rows.findIndex((r) => r.who === 'you') + 1;
export function bestRank(s: Save, levelId: string) {
  if (!isRanked(levelId) || !s.best[levelId]) return null;
  return rankOf(rankClient(s, levelId, s.best[levelId].total));
}
/** Challenge ranking: totals across the ranked Clients (3 and 4). */
export function challengeRanking(s: Save, chId: string) {
  const ch = CHALLENGES.find((c) => c.id === chId)!;
  const ranked = ch.clients.slice(ECONOMY.rankedFrom);
  const totals = new Map<string, number>(CONTESTANTS.map((c) => [c, 0]));
  totals.set('you', 0);
  for (const lv of ranked) for (const r of rankClient(s, lv, s.best[lv]?.total ?? 0)) totals.set(r.who, (totals.get(r.who) ?? 0) + r.score);
  return [...totals.entries()].map(([who, score]) => ({ who, score })).sort((a, b) => b.score - a.score || (a.who === 'you' ? -1 : b.who === 'you' ? 1 : 0));
}

export function clientUnlocked(s: Save, chId: string, i: number) {
  const ch = CHALLENGES.find((c) => c.id === chId)!;
  if (i === 0) return challengeUnlocked(s, chId);
  const prev = ch.clients[i - 1];
  if (!s.best[prev]) return false;
  const r = bestRank(s, prev);
  return r === null || r < 6;
}
export function challengeUnlocked(s: Save, chId: string) {
  const i = CHALLENGES.findIndex((c) => c.id === chId);
  return i === 0 ? s.tutorialDone : !!s.cleared[CHALLENGES[i - 1].id];
}
export const challengeComplete = (s: Save, chId: string) => CHALLENGES.find((c) => c.id === chId)!.clients.every((c) => s.best[c]);
export const missingStars = (s: Save, chId: string) => Math.max(0, ECONOMY.gate - challengeStars(s, chId));

/** Haul roll: included piece (if any) + random unowned pieces. No duplicates. Every 3rd paid Haul adds a card. */
export function rollHaul(s: Save, pool: string[], included?: string, free = false) {
  const left = pool.filter((id) => !s.owned.includes(id) && id !== included);
  const got: string[] = included && !s.owned.includes(included) ? [included] : [];
  const size = free ? pool.length : ECONOMY.haulSize;
  while (got.length < size && left.length) got.push(left.splice(Math.floor(Math.random() * left.length), 1)[0]);
  const paidHauls = free ? s.paidHauls : s.paidHauls + 1;
  const card = !free && paidHauls % ECONOMY.cardEvery === 0;
  return { got, card, paidHauls };
}
