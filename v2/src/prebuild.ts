// Background pre-building of upcoming levels, so their first looks are ready before the player gets there.
//
// - The tutorial's picks are fixed, so its whole look tree is pre-rendered once for everyone (offline).
// - Each Client level gets its picks rolled ahead of time (saved, so the first play uses them), and its
//   first two slots are rendered in the background: all 6 first-slot looks and the 36 combinations
//   after them, plus the player's in-stock designs for that level's slots.
// - Tutorial + the first three Client levels build when the game starts; after that, entering a level
//   builds the level two ahead. Replays and redos reshuffle and render live.
//
// Jobs run through a slow queue (well under the Worker's per-visitor rate limit), nearest level first.
import { rollPicks } from '../content/rules.mjs';
import { Step, designPieceUrl, lookUrl } from './api';
import { LEVELS, SLOT_KINDS, TUTORIAL, levelById } from './data';
import type { Design, Save } from './state';

export const PREBUILD_AHEAD = 2; // levels ahead of the current one
export const PREBUILD_START = 3; // Client levels built at game start (after the tutorial)
const PER_MINUTE = 40;           // background renders per minute, at most
const CONCURRENCY = 6; // renders take ~8 s, so this keeps up with the pace above

type Job = { level: number; run: () => Promise<unknown> };
const queue: Job[] = [];
const queued = new Set<string>();
let running = 0;
let nextAt = 0;

function pump() {
  while (running < CONCURRENCY && queue.length) {
    queue.sort((a, b) => a.level - b.level);
    const job = queue.shift()!;
    running++;
    const wait = Math.max(0, nextAt - Date.now());
    nextAt = Math.max(nextAt, Date.now()) + 60_000 / PER_MINUTE;
    setTimeout(() => job.run().catch(() => {}).finally(() => { running--; pump(); }), wait);
  }
}
function add(level: number, key: string, run: () => Promise<unknown>) {
  if (queued.has(key)) return;
  queued.add(key);
  queue.push({ level, run });
  pump();
}

/** Global index of a level in play order (tutorial = 0). */
export const levelIndex = (levelId: string) => LEVELS.findIndex((l) => l.id === levelId);

/**
 * Make sure every Client level up to `uptoIndex` has rolled picks and is queued for pre-building.
 * Returns any newly rolled picks to store in the save (the first play of that level uses them).
 */
export function ensurePrebuilt(save: Save, uptoIndex: number): Record<string, Record<string, string[]>> {
  const rolled: Record<string, Record<string, string[]>> = {};
  const designs = save.designs.filter((d) => d.samples > 0).slice(-2);
  for (let i = 1; i <= Math.min(uptoIndex, LEVELS.length - 1); i++) {
    const lv = LEVELS[i];
    if (save.best[lv.id]) continue; // already played: replays reshuffle and render live
    const options = save.rolled?.[lv.id] ?? rolled[lv.id] ?? (rolled[lv.id] = rollPicks(lv) as Record<string, string[]>);
    queueLevel(i, lv.id, options, designs);
  }
  return rolled;
}

function queueLevel(i: number, levelId: string, options: Record<string, string[]>, designs: Design[]) {
  const lv = levelById(levelId);
  const [s1, s2] = lv.slots;
  const firsts: string[] = [...(options[s1] ?? []), ...designs.map((d) => `design:${d.id}:${d.option}`)];
  const seconds: string[] = options[s2] ?? [];
  // design pieces for this level's slot kinds
  for (const d of designs) for (const slot of lv.slots) {
    const kind = SLOT_KINDS[slot as keyof typeof SLOT_KINDS].kind;
    if (kind !== 'hair') add(i, `piece|${d.id}|${kind}`, () => designPieceUrl(d.id, d.option, kind));
  }
  for (const a of firsts) add(i, `${levelId}|${a}`, () => lookUrl(levelId, [[s1, a]]));
  if (s2) for (const a of firsts) for (const b of seconds) {
    const steps: Step[] = [[s1, a], [s2, b]];
    add(i + 0.5, `${levelId}|${a}|${b}`, () => lookUrl(levelId, steps));
  }
}

export const prebuildTarget = (currentIndex: number) => Math.max(PREBUILD_START, currentIndex + PREBUILD_AHEAD);
export const tutorialId = TUTORIAL.id;
