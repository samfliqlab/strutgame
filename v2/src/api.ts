// Client for the render Worker. Every request is cached in memory (and the Worker caches in R2),
// so prefetching all options for a slot makes the player's tap feel instant.
import { WORKER } from './data';

const cache = new Map<string, Promise<string>>();

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${WORKER}${path}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  const j = await res.json().catch(() => ({}));
  if (!res.ok || j.error) throw new Error(j.error || `Render service error ${res.status}`);
  return j as T;
}

export type Step = [string, string]; // [SLOT, itemId | "design:<id>:<option>"]

/** URL of the look after these steps. Rejections are dropped from the cache so a retry can succeed. */
export function lookUrl(level: string, steps: Step[]): Promise<string> {
  const key = `${level}|${JSON.stringify(steps)}`;
  let p = cache.get(key);
  if (!p) {
    p = post<{ url: string }>('/look', { level, steps }).then((r) => r.url);
    p.catch(() => cache.delete(key));
    cache.set(key, p);
  }
  return p;
}
/** Start rendering in the background (errors ignored). */
export function prefetch(level: string, steps: Step[]) {
  lookUrl(level, steps).then((u) => { const im = new Image(); im.src = u; }).catch(() => {});
}

export function designPieceUrl(id: string, option: number, kind: string): Promise<string> {
  const key = `piece|${id}|${option}|${kind}`;
  let p = cache.get(key);
  if (!p) {
    p = post<{ url: string }>('/design/piece', { id, option, kind }).then((r) => r.url);
    p.catch(() => cache.delete(key));
    cache.set(key, p);
  }
  return p;
}

export function designOptions(input: { color: string; vibe: string; material: string; text: string }) {
  return post<{ id: string; words: string; options: string[] }>('/design/options', input);
}

/** The judges' rating (1-10) of a finished render, or null if they couldn't decide in time. */
export async function judgeLook(level: string, steps: Step[], timeoutMs = 12000): Promise<number | null> {
  try {
    const r = await Promise.race([
      post<{ rating: number | null }>('/judge', { level, steps }),
      new Promise<null>((res) => setTimeout(() => res(null), timeoutMs)),
    ]);
    return r?.rating ?? null;
  } catch { return null; }
}
