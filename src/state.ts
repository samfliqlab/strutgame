import { CHALLENGE, Contestant, Speaker, Thread, rankClient } from './story';

export type ChatMsg = { thread: Thread; from: Speaker; text: string; t: number };
export type Pending = { thread: Thread; options: { label: string; reply?: { from: Speaker; text: string } }[] };

export type Save = {
  started: boolean;
  tutorialDone: boolean;
  gems: number;
  vip: boolean;
  owned: string[];                     // designer item ids from Hauls
  cards: number;                       // sabotage cards (Hauls only)
  haulsSinceCard: number;              // every 3rd paid Haul includes a card
  best: Record<string, number>;        // level -> best stars
  bestPath: Record<string, string>;    // level -> path with the best points (used for rankings)
  done: Record<string, boolean>;       // level -> completed at least once
  sabotaged: Record<string, Contestant[]>; // level -> contestants sabotaged there
  seen: Record<string, boolean>;       // one-off beats already played
  chat: ChatMsg[];
  pending: Pending | null;             // a reply waiting in the chat (quick reply)
  unread: number;
  cleared: boolean;                    // Fashion Week gate passed (stars or bribe)
  rewarded: boolean;                   // Fashion Week ranking reward paid
  muted: boolean;
};

export const NEW_SAVE: Save = {
  started: false, tutorialDone: false, gems: 120, vip: false, owned: [], cards: 0, haulsSinceCard: 0,
  best: {}, bestPath: {}, done: {}, sabotaged: {}, seen: {}, chat: [], pending: null, unread: 0,
  cleared: false, rewarded: false, muted: false,
};

const KEY = 'strut-save-v2';
export function loadSave(): Save {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...NEW_SAVE, ...JSON.parse(raw) };
  } catch { /* storage unavailable */ }
  return { ...NEW_SAVE };
}
export function writeSave(s: Save) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* ignore */ }
}
export const resetSave = () => { try { localStorage.removeItem(KEY); } catch { /* */ } };

export const totalStars = (s: Save) => CHALLENGE.clients.reduce((n, c) => n + (s.best[c] ?? 0), 0);
export const isRanked = (clientId: string) => CHALLENGE.clients.indexOf(clientId) >= CHALLENGE.rankedFrom;

/** Rank (1-6) of the player's best look on a ranked Client, or null if not ranked / not played. */
export function bestRank(s: Save, clientId: string) {
  if (!isRanked(clientId) || !s.bestPath[clientId]) return null;
  return rankClient(clientId, s.bestPath[clientId], s.sabotaged[clientId]).findIndex((r) => r.who === 'you') + 1;
}
/** A Client unlocks when the previous one is done, and (if that one was ranked) you didn't come last. */
export function clientUnlocked(s: Save, i: number) {
  if (i === 0) return s.tutorialDone;
  const prev = CHALLENGE.clients[i - 1];
  if (!s.done[prev]) return false;
  const r = bestRank(s, prev);
  return r === null || r < 6;
}
export const bribeCost = (s: Save) => Math.max(0, CHALLENGE.gate - totalStars(s)) * 60;

/** Fashion Week ranking: each contestant's total vs yours across all four Clients. */
export function chapterRanking(s: Save) {
  const totals = new Map<string, number>();
  for (const c of CHALLENGE.clients) {
    for (const r of rankClient(c, s.bestPath[c] ?? '', s.sabotaged[c])) {
      totals.set(r.who, (totals.get(r.who) ?? 0) + r.pts);
    }
  }
  return [...totals.entries()]
    .map(([who, pts]) => ({ who, pts }))
    .sort((a, b) => b.pts - a.pts || (a.who === 'you' ? -1 : b.who === 'you' ? 1 : 0));
}

/**
 * Haul roll: the guaranteed piece (if any) plus random unowned pieces from the pool. No duplicates;
 * if the pool runs dry, the shortfall is refunded in gems. Every 3rd paid Haul adds a sabotage card.
 */
export function rollHaul(s: Save, pool: string[], guarantee?: string, free = false) {
  const left = pool.filter((id) => !s.owned.includes(id) && id !== guarantee);
  const got: string[] = guarantee && !s.owned.includes(guarantee) ? [guarantee] : [];
  const size = free ? pool.length : CHALLENGE.haul.size; // the tutorial gift gives everything in it
  while (got.length < size && left.length) got.push(left.splice(Math.floor(Math.random() * left.length), 1)[0]);
  const refund = free ? 0 : (size - got.length) * 30;
  const count = free ? s.haulsSinceCard : s.haulsSinceCard + 1;
  const card = !free && count >= 3;
  return { got, refund, card, haulsSinceCard: card ? 0 : count };
}
