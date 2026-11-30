import { CHALLENGE, Flags, Speaker } from './story';

export type ChatMsg = { thread: 'group' | 'kryssy'; from: Speaker; text: string; t: number };

export type Save = {
  started: boolean;
  gems: number;
  vip: boolean;
  owned: string[];          // designer item ids from Hauls
  best: Record<string, number>; // client -> best stars
  done: Record<string, boolean>; // client -> completed at least once
  seen: Record<string, boolean>; // sequence ids already played
  flags: Flags;
  chat: ChatMsg[];
  unread: number;
  cleared: boolean;         // challenge 1 gate passed (stars or bribe)
  bribed: boolean;
  muted: boolean;
};

export const NEW_SAVE: Save = {
  started: false, gems: 120, vip: false, owned: [], best: {}, done: {}, seen: {},
  flags: {}, chat: [], unread: 0, cleared: false, bribed: false, muted: false,
};

const KEY = 'strut-save-v1';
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

export const totalStars = (s: Save) => CHALLENGE.clients.reduce((n, c) => n + (s.best[c] ?? 0), 0);
export const clientUnlocked = (s: Save, i: number) => i === 0 || !!s.done[CHALLENGE.clients[i - 1]];
export const bribeCost = (s: Save) => Math.max(0, CHALLENGE.gate - totalStars(s)) * 60;

// Haul roll: guaranteed item (if any) + random unowned pieces from the pool.
// Pieces already owned are never rolled; if the pool runs dry, the shortfall is refunded in gems.
export function rollHaul(owned: string[], guarantee?: string) {
  const pool = CHALLENGE.haul.pool.filter((id) => !owned.includes(id) && id !== guarantee);
  const got: string[] = guarantee && !owned.includes(guarantee) ? [guarantee] : [];
  while (got.length < CHALLENGE.haul.size && pool.length) {
    got.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  }
  const refund = (CHALLENGE.haul.size - got.length) * 30;
  return { got, refund };
}
