// V2 game data that the UI needs on top of v2/content: people, image URLs, voice lines, sequences, copy.
import { LINES, REUSED_LINES } from '../content/assets.mjs';
import {
  CHALLENGES, CLIENTS, ECONOMY, ITEMS, LEVELS, SCORE_LABELS, SLOT_KINDS, SPONSORS, TUTORIAL, itemById as rawItem, levelById as rawLevel,
} from '../content/rules.mjs';

export { CHALLENGES, CLIENTS, ECONOMY, ITEMS, LEVELS, SCORE_LABELS, SLOT_KINDS, SPONSORS, TUTORIAL };
/** Content lookups; ids come from content, so they always resolve. */
export const itemById = (id: string) => rawItem(id)!;
export const levelById = (id: string) => rawLevel(id)!;
export type Level = (typeof LEVELS)[number];
export type Client = (typeof CLIENTS)[number];
export type Challenge = (typeof CHALLENGES)[number];
export type Item = (typeof ITEMS)[number];
export type Speaker = 'kryssy' | 'bree' | 'margaux' | 'tiffani' | 'desmond' | 'carol' | 'you';
export type Contestant = Exclude<Speaker, 'kryssy' | 'you'>;
export type Thread = 'group' | 'kryssy';

export const R2 = 'https://pub-7b82c7266e404a59b287746a6f174f56.r2.dev';
export const WORKER = 'https://strut-render.sam-712.workers.dev';
/** Phone-sized copy of an offline asset, e.g. web('v2/items/x.webp'). */
export const web = (key: string) => `${R2}/${key.replace(/^v2\//, 'v2/web/')}`;
export const itemImg = (id: string) => web(`v2/items/${id}.webp`);
export const clayImg = (levelId: string) => `${R2}/v2/clients/${levelId}_clay.webp`;
export const selfieImg = (levelId: string) => (levelId === 'kryssy' ? web('v2/cast/kryssy_studio.webp') : web(`v2/clients/${levelId}_selfie.webp`));

export const PEOPLE: Record<string, { name: string; avatar: string; color: string }> = {
  kryssy: { name: 'Kryssy Kaye', avatar: web('v2/cast/kryssy_phone.webp'), color: '#e8b04a' },
  bree: { name: 'Bree', avatar: web('v2/cast/bree.webp'), color: '#f3d7e4' },
  margaux: { name: 'Margaux', avatar: web('v2/cast/margaux.webp'), color: '#c9c3ff' },
  tiffani: { name: 'Tiffani', avatar: web('v2/cast/tiffani.webp'), color: '#c6ff5e' },
  desmond: { name: 'Desmond', avatar: web('v2/cast/desmond.webp'), color: '#d7a6ff' },
  carol: { name: 'Carol', avatar: web('v2/cast/carol.webp'), color: '#ffc6d9' },
  you: { name: 'You', avatar: '', color: '#fff' },
};
for (const c of CLIENTS) PEOPLE[c.id] = { name: c.name, avatar: selfieImg(c.id), color: '#fff' };
export const CONTESTANTS: Contestant[] = ['bree', 'margaux', 'tiffani', 'desmond', 'carol'];

// ------------------------------------------------------------------ voice lines
export type Line = { id: string; voice: string; still: string; text: string };
const all: Line[] = [
  ...LINES.map((l) => ({ id: l.id, voice: l.who, still: l.still, text: l.text })),
  ...Object.entries(REUSED_LINES).map(([id, l]) => ({ id, voice: l.who, still: l.still, text: l.text })),
];
export const lineById = (id: string) => all.find((l) => l.id === id)!;

// ------------------------------------------------------------------ full-screen sequences
export type Node =
  | { k: 'clip'; line: string }
  | { k: 'card'; title: string; sub?: string; image?: string }
  | { k: 'msg'; thread: Thread; from: Speaker; text: string }
  | { k: 'choice'; thread: Thread; options: { label: string; reply?: { from: Speaker; text: string }[] }[] };

export const SEQUENCES: Record<string, Node[]> = {
  intro: [{ k: 'clip', line: 'vo_kryssy_welcome' }],
  design_intro: [{ k: 'clip', line: 'vo_kryssy_design' }],
  welcome_chat: [
    { k: 'msg', thread: 'kryssy', from: 'kryssy', text: "Alright. I'm taking a chance on you. Welcome to Queen of the Runway." },
    { k: 'msg', thread: 'kryssy', from: 'kryssy', text: "Your first test: Fashion Week. Four clients, four chances to impress me. Pass, and you stay. Fail... and you're out." },
    { k: 'msg', thread: 'kryssy', from: 'kryssy', text: "Every client sends a mood board. Match the vibe and they'll adore you." },
    { k: 'msg', thread: 'kryssy', from: 'kryssy', text: 'Liquid chrome is in style this season. The clients always want it.' },
    { k: 'msg', thread: 'kryssy', from: 'kryssy', text: 'Oh, and one client this week has a sponsor. Liquid Chrome Sunglasses. Make sure that look matches.' },
    { k: 'choice', thread: 'kryssy', options: [
      { label: 'Ready.', reply: [{ from: 'kryssy', text: "That's the spirit." }] },
      { label: 'Four clients?!', reply: [{ from: 'kryssy', text: "Four. You'll live, darling." }] },
    ] },
  ],
  competition: [
    { k: 'clip', line: 'vo_kryssy_competition' },
    { k: 'clip', line: 'vo_bree_intro' },
    { k: 'clip', line: 'vo_margaux_intro' },
    { k: 'clip', line: 'vo_tiffani_intro' },
    { k: 'clip', line: 'vo_desmond_intro' },
    { k: 'clip', line: 'vo_carol_intro' },
  ],
  intro_gala: [{ k: 'card', title: 'Challenge 2', sub: 'Nursing Home Gala', image: web('v2/ui/ch_gala.webp') }, { k: 'clip', line: 'vo_kryssy_gala' }],
  intro_rodeo: [{ k: 'card', title: 'Challenge 3', sub: 'Rodeo Drive Reserve', image: web('v2/ui/ch_rodeo.webp') }, { k: 'clip', line: 'vo_kryssy_rodeo' }],
  finale: [{ k: 'clip', line: 'vo_kryssy_finale' }],
};
// Each Challenge's end-of-chapter group chat as a sequence
for (const ch of CHALLENGES) {
  SEQUENCES[`end_${ch.id}`] = [
    ...ch.endChat.map((m): Node => ({ k: 'msg', thread: 'group', from: m.from as Speaker, text: m.text })),
    { k: 'choice', thread: 'group', options: ch.endChips.map((c) => ({ label: c.label, reply: c.reply as { from: Speaker; text: string }[] })) },
  ];
}

// ------------------------------------------------------------------ copy
export const COPY = {
  copycat: {
    bree: "Oh, sugar, I just love your little design. I made one just like it. Mine's better.",
    margaux: 'I had that idea in Paris years ago. You simply had it... louder.',
    tiffani: "ok i'm stealing ur vibe, bunny. it's called inspiration 💅",
    desmond: 'Your design? Mine now. I simply could not resist.',
    carol: "I borrowed your little idea, sweetie! You don't mind. 👍",
  } as Record<Contestant, string>,
  victim: {
    bree: "Well. Somebody's mama didn't raise them right.",
    margaux: 'Sabotage? How terribly provincial.',
    tiffani: "WHO DID THAT. i'm reviewing the footage",
    desmond: 'My piece! My BEAUTIFUL piece! I simply cannot.',
    carol: "Oh, that's fine, sweetie. Totally fine. 🙂👍",
  } as Record<Contestant, string>,
  freeDesign: "The show's paying for one new design. Make it count, darling.",
  firstDesignDone: "Hm. That's actually yours. Good. Keep it close.",
  ownDesignAddon: 'Your own design? I see you, darling.',
  gatePass: 'Fine. You can stay. For now.',
  bribeDone: "Hmm... You're here. I won't look too deep at that.",
  lastPlace: 'Dead last, darling. The judges need you in the top five to move on.',
  moveOnLocked: 'The judges need you in the top five to move on.',
};
