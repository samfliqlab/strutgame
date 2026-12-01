// Voice lines and sound effects.
// Voice: public/audio/<line>.mp3 when it exists; otherwise a placeholder voice —
// Claude's TTS inside a claude.ai artifact, else the browser's speechSynthesis,
// else silence timed to the caption. Captions always show.

type ClaudeTTS = { speak(text: string, opts?: { voice?: string; rate?: number }): Promise<void>; stop(): void };
declare global {
  interface Window { claude?: { use(name: string): Promise<unknown> } }
}

let muted = false;
export const setMuted = (m: boolean) => { muted = m; if (m) stopVoice(); };

let claudeTTS: ClaudeTTS | null | undefined;
async function getClaudeTTS() {
  if (claudeTTS !== undefined) return claudeTTS;
  try {
    claudeTTS = window.claude ? ((await Promise.race([
      window.claude.use('tts'),
      new Promise((r) => setTimeout(() => r(null), 1500)),
    ])) as ClaudeTTS | null) : null;
  } catch { claudeTTS = null; }
  return claudeTTS;
}

const CLAUDE_VOICE: Record<string, string> = {
  kryssy: 'buttery', bree: 'airy', margaux: 'glassy', tiffani: 'airy', carol: 'glassy',
  desmond: 'rounded', kenji: 'rounded', jade: 'airy', valentina: 'glassy', gigi: 'airy',
};
const BROWSER_VOICE: Record<string, { pitch: number; rate: number; male?: boolean }> = {
  kryssy: { pitch: 0.8, rate: 0.88 }, bree: { pitch: 1.25, rate: 1 }, margaux: { pitch: 0.9, rate: 0.92 },
  tiffani: { pitch: 1.35, rate: 1.12 }, carol: { pitch: 1.1, rate: 0.98 }, desmond: { pitch: 0.75, rate: 0.95, male: true },
  jade: { pitch: 1.2, rate: 1.08 }, valentina: { pitch: 0.95, rate: 0.92 }, kenji: { pitch: 0.8, rate: 0.95, male: true },
  gigi: { pitch: 1.1, rate: 0.9 },
};

let current: { stop(): void } | null = null;
let currentFile: HTMLAudioElement | null = null;
export function stopVoice() { current?.stop(); current = null; currentFile = null; }
/** 0..1 through the voice file now playing, or null when there's no file (captions then use an estimate). */
export function voiceProgress(): number | null {
  const a = currentFile;
  return a && a.duration > 0 && isFinite(a.duration) ? a.currentTime / a.duration : null;
}

const missing = new Set<string>();
// Plays public/audio/<id>.mp3. Resolves 'missing' if there's no file, 'blocked' if the browser refused to
// autoplay, otherwise waits until the line finishes (or is stopped) and resolves 'played'.
// Starts play() straight away rather than waiting for canplaythrough, which iOS Safari often never fires.
function playFile(id: string): Promise<'played' | 'missing' | 'blocked'> {
  if (missing.has(id)) return Promise.resolve('missing');
  return new Promise((resolve) => {
    const a = new Audio(`audio/${id}.mp3`);
    let started = false, settled = false;
    const end = (r: 'played' | 'missing' | 'blocked') => { if (!settled) { settled = true; clearTimeout(timer); resolve(r); } };
    const timer = setTimeout(() => { if (!started) { a.pause(); missing.add(id); end('missing'); } }, 6000);
    a.addEventListener('playing', () => { started = true; }, { once: true });
    a.addEventListener('ended', () => end('played'));
    a.addEventListener('error', () => { if (!started) missing.add(id); end(started ? 'played' : 'missing'); });
    current = { stop: () => { a.pause(); end('played'); } };
    currentFile = a;
    a.play().catch((e: DOMException) => { if (e?.name === 'NotAllowedError') end('blocked'); });
  });
}

export const estimateMs = (text: string) => Math.max(1600, text.split(/\s+/).length * 330 + 500);

/** Speaks a line. Resolves when finished or stopped. */
export async function playLine(id: string, voice: string, text: string): Promise<void> {
  stopVoice();
  if (muted) return wait(estimateMs(text));
  const r = await playFile(id);
  if (r === 'played') return;
  currentFile = null;
  if (r === 'blocked') return wait(estimateMs(text)); // no sound until the viewer taps; keep captions running
  const tts = await getClaudeTTS();
  if (tts) {
    let stopped = false;
    current = { stop: () => { stopped = true; try { tts.stop(); } catch { /* */ } } };
    try { await tts.speak(text, { voice: CLAUDE_VOICE[voice] ?? 'buttery' }); return; }
    catch { if (stopped) return; }
  }
  if ('speechSynthesis' in window) {
    return new Promise((resolve) => {
      const u = new SpeechSynthesisUtterance(text);
      const v = BROWSER_VOICE[voice] ?? { pitch: 1, rate: 1 };
      u.pitch = v.pitch; u.rate = v.rate;
      const voices = speechSynthesis.getVoices().filter((x) => x.lang.startsWith('en'));
      const pick = voices.find((x) => (v.male ? /male|daniel|alex|fred|david/i : /female|samantha|victoria|karen|zira|susan/i).test(x.name));
      if (pick) u.voice = pick;
      const started = performance.now();
      const timer = setTimeout(() => resolve(), estimateMs(text) + 4000);
      // No voices installed (or an error) ends speech instantly: keep the caption up for its reading time.
      const finish = () => {
        clearTimeout(timer);
        const left = estimateMs(text) * 0.6 - (performance.now() - started);
        if (left > 0) wait(left).then(resolve); else resolve();
      };
      u.onend = u.onerror = finish;
      current = { stop: () => { speechSynthesis.cancel(); clearTimeout(timer); resolve(); } };
      speechSynthesis.speak(u);
    });
  }
  return wait(estimateMs(text));
}

function wait(ms: number) {
  return new Promise<void>((resolve) => {
    const t = setTimeout(resolve, ms);
    current = { stop: () => { clearTimeout(t); resolve(); } };
  });
}

// ------------------------------------------------------------------ SFX (synthesised; replaced by files if present)
let ctx: AudioContext | null = null;
/** Call from the first tap: unlocks audio on iOS (Web Audio and media elements). */
export function unlockAudio() {
  ac();
  try { const a = new Audio(); a.muted = true; a.play().catch(() => {}); } catch { /* */ }
}
function ac() {
  if (!ctx) { try { ctx = new AudioContext(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', gain = 0.15) {
  const c = ac(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, c.currentTime + start);
  g.gain.linearRampToValueAtTime(gain, c.currentTime + start + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur);
  o.connect(g).connect(c.destination);
  o.start(c.currentTime + start); o.stop(c.currentTime + start + dur + 0.05);
}
function noise(start: number, dur: number, gain = 0.2) {
  const c = ac(); if (!c) return;
  const b = c.createBuffer(1, c.sampleRate * dur, c.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3;
  const s = c.createBufferSource(), g = c.createGain();
  s.buffer = b; g.gain.value = gain;
  s.connect(g).connect(c.destination); s.start(c.currentTime + start);
}

export const sfx = {
  tap: () => !muted && tone(880, 0, 0.06, 'triangle', 0.05),
  message: () => !muted && (tone(1320, 0, 0.12, 'sine', 0.08), tone(1760, 0.08, 0.15, 'sine', 0.06)),
  star: (n = 0) => !muted && (tone(660 * 2 ** (n / 4), 0, 0.35, 'triangle', 0.12), tone(1320 * 2 ** (n / 4), 0.04, 0.4, 'sine', 0.06)),
  flash: () => !muted && noise(0, 0.25, 0.25),
  haul: () => { if (muted) return; noise(0, 0.4, 0.2); [0, 4, 7, 12, 16, 19, 24].forEach((s, i) => tone(523 * 2 ** (s / 12), 0.15 + i * 0.06, 0.4, 'triangle', 0.08)); },
  restyle: () => !muted && [0, 7, 12].forEach((s, i) => tone(392 * 2 ** (s / 12), i * 0.05, 0.25, 'sine', 0.05)),
  coin: () => !muted && (tone(988, 0, 0.08, 'square', 0.04), tone(1319, 0.08, 0.2, 'square', 0.04)),
};
