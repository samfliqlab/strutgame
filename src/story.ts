// Game content that isn't an asset: mood boards, scoring, contestants, chats and Kryssy's lines.
import { AUDIO, CLIENTS, ITEMS, LEVELS, TUTORIAL, designerIdsFor, picksFor } from '../content/assets.mjs';

export type Item = (typeof ITEMS)[number];
export type Level = (typeof LEVELS)[number];
export type Code = 'D' | 'E' | 'A' | 'B' | 'C' | 'F';
export type Speaker = 'kryssy' | 'bree' | 'margaux' | 'tiffani' | 'desmond' | 'carol' | 'you';
export type Contestant = Exclude<Speaker, 'kryssy' | 'you'>;
export type Thread = 'group' | 'kryssy';

export const img = (file: string) => `img/${file}`;
// The full look tree (~6,300 images) is served from the R2 bucket in production builds; VITE_LOOKS_BASE
// overrides it. In dev the looks come from public/img/looks (git-ignored).
const ENV = (import.meta as unknown as { env?: Record<string, string | boolean | undefined> }).env ?? {};
const R2_LOOKS = 'https://pub-7b82c7266e404a59b287746a6f174f56.r2.dev/looks'; // Cloudflare R2 bucket strut-looks
const LOOKS_BASE = typeof ENV.VITE_LOOKS_BASE === 'string' && ENV.VITE_LOOKS_BASE
  ? ENV.VITE_LOOKS_BASE.replace(/\/$/, '')
  : ENV.PROD ? R2_LOOKS : 'img/looks';
export const itemById = (id: string) => ITEMS.find((i) => i.id === id)!;
export const levelById = (id: string) => LEVELS.find((l) => l.id === id)!;
export const lineById = (id: string) => AUDIO.find((a) => a.id === id)!;
export const picks = (levelId: string, slot: string) => picksFor(levelById(levelId), slot) as Partial<Record<Code, Item>>;
const PICK_ORDER = 'DEACFB'; // designer first, then good → weak Basics
export const pickCodes = (levelId: string) => [...levelById(levelId).picks].sort((a, b) => PICK_ORDER.indexOf(a) - PICK_ORDER.indexOf(b)) as Code[];
export const lookImage = (levelId: string, codes: string) =>
  codes ? `${LOOKS_BASE}/${levelId}/${codes}.webp` : img(`clients/${levelId}_clay.webp`);
export const isTutorial = (levelId: string) => levelId === TUTORIAL.id;
export const pronoun = (levelId: string) => (levelId === 'kenji' ? 'him' : levelId === 'kryssy' ? 'me' : 'her');

export const PEOPLE: Record<string, { name: string; avatar: string; color: string }> = {
  kryssy: { name: 'Kryssy Kaye', avatar: img('cast/kryssy_phone.webp'), color: '#e8b04a' },
  bree: { name: 'Bree', avatar: img('cast/bree.webp'), color: '#f3d7e4' },
  margaux: { name: 'Margaux', avatar: img('cast/margaux.webp'), color: '#c9c3ff' },
  tiffani: { name: 'Tiffani', avatar: img('cast/tiffani.webp'), color: '#c6ff5e' },
  desmond: { name: 'Desmond', avatar: img('cast/desmond.webp'), color: '#d7a6ff' },
  carol: { name: 'Carol', avatar: img('cast/carol.webp'), color: '#ffc6d9' },
  you: { name: 'You', avatar: '', color: '#fff' },
  jade: { name: 'Jade', avatar: img('clients/jade_selfie.webp'), color: '#fff' },
  valentina: { name: 'Valentina', avatar: img('clients/valentina_selfie.webp'), color: '#fff' },
  kenji: { name: 'Kenji', avatar: img('clients/kenji_selfie.webp'), color: '#fff' },
  gigi: { name: 'Gigi', avatar: img('clients/gigi_selfie.webp'), color: '#fff' },
};
export const CONTESTANTS: Contestant[] = ['bree', 'margaux', 'tiffani', 'desmond', 'carol'];

// ------------------------------------------------------------------ challenge 1
export const CHALLENGE = {
  id: 'ch1',
  title: 'Fashion Week',
  tagline: 'Four clients. Four chances to impress.',
  card: img('ui/ch1_fashion_week.webp'),
  haul: {
    name: 'Fashion Week Haul',
    art: img('ui/haul_liquid_chrome.webp'),
    cost: 100,
    size: 3,
    pool: CLIENTS.flatMap((c) => designerIdsFor(c)),
  },
  sponsorItem: 'oop_chrome_shields',
  gate: 10, // of 12 (~80%)
  clients: CLIENTS.map((c) => c.id),
  rankedFrom: 2, // clients[2] (the 3rd Client) onward are ranked against the contestants
  rewards: [200, 120, 80, 50, 30, 20], // gems by final Fashion Week ranking (1st..6th)
};
export const TUTORIAL_HAUL = designerIdsFor(TUTORIAL); // Kryssy's gift: all four of her designer pieces

export const NEXT_CHALLENGE = {
  title: 'Rodeo Drive',
  tagline: 'Billionaires. Black cards. Zero patience.',
  card: img('ui/ch2_rodeo_drive.webp'),
};

// Mood boards: three Haul pieces and one good Basic. The Basic is what makes 3★ possible without a Haul.
export const MOOD: Record<string, { quote: string; items: string[] }> = {
  kryssy: { quote: 'Make me look like money, darling.', items: ['k_scarlet_gown', 'k_crystal_stilettos', 'k_gold_box_clutch', 'b_blowout'] },
  jade: { quote: 'Sharp, shiny, a little bit scary. Please, no jeans.', items: ['j_red_vinyl_corset', 'j_mirror_platforms', 'j_bubble_bag', 'b_black_trouser'] },
  valentina: { quote: 'Gold. Liquid. Like a mirror. Let them cry.', items: ['v_molten_gold_gown', 'v_gold_mules', 'v_pearl_bag', 'b_low_bun'] },
  kenji: { quote: 'I want metal. I want people to squint.', items: ['n_silver_puffer', 'n_reflective_cargos', 'n_chrome_sneakers', 'b_black_tote'] },
  gigi: { quote: 'Sparkly. Expensive. Nothing my mum would wear.', items: ['g_pink_bandeau', 'g_disco_mini', 'g_pink_platforms', 'b_blowout'] },
};

// ------------------------------------------------------------------ scoring (never shown)
// Designer 10, good Basic 6, okay Basic 3, weak Basic 1, +4 if it's on the mood board.
// 3★ at 28 (one Haul piece + good Basics, or the mood-board Basic + good Basics), 2★ at 18, never below 1★.
const BASE: Record<Code, number> = { D: 10, E: 10, A: 6, C: 6, F: 3, B: 1 };
const ON_BOARD = 4;
export function points(levelId: string, codes: string) {
  const lv = levelById(levelId);
  return [...codes].slice(0, lv.slots.length).reduce((pts, code, i) => pts + slotPoints(levelId, i, code as Code), 0);
}
export function starsFor(levelId: string, pts: number) {
  const s = pts >= 28 ? 3 : pts >= 18 ? 2 : 1;
  return isTutorial(levelId) ? Math.max(2, s) : s;
}
export const score = (levelId: string, codes: string) => {
  const pts = points(levelId, codes);
  return { pts, stars: starsFor(levelId, pts) };
};
export const SCORE_NAME = ['basic bitch', 'basic bitch', "it's giving mid", 'slay queen'];

// ------------------------------------------------------------------ contestants
// Each contestant's design for each Client is a fixed path in that Client's look tree, so their looks
// (and sabotaged looks) are ordinary renders. Scores come from the same scoring as the player's.
// Carol is lowest on every Client at 18 pts, so a good all-Basic look (24) never comes last.
export const CONTESTANT_LOOKS: Record<string, Record<Contestant, string>> = {
  jade: { bree: 'DACE', margaux: 'ADAC', tiffani: 'EEFA', desmond: 'CAEF', carol: 'AFCF' },
  valentina: { bree: 'DCAE', margaux: 'EDCA', tiffani: 'AEFD', desmond: 'DFCA', carol: 'CAFF' },
  kenji: { bree: 'EDAC', margaux: 'ACDA', tiffani: 'DECF', desmond: 'EAFC', carol: 'CFAF' },
  gigi: { bree: 'DAEC', margaux: 'CDAA', tiffani: 'EDFE', desmond: 'AECF', carol: 'FACF' },
};

const slotPoints = (levelId: string, slotIdx: number, code: Code) => {
  const item = picks(levelId, levelById(levelId).slots[slotIdx])[code]!;
  return BASE[code] + (MOOD[levelId].items.includes(item.id) ? ON_BOARD : 0);
};
/** Sabotage swaps the contestant's highest-scoring piece for the weakest Basic in that slot. */
export function sabotagedPath(levelId: string, path: string) {
  let at = 0;
  [...path].forEach((code, i) => { if (slotPoints(levelId, i, code as Code) > slotPoints(levelId, at, path[at] as Code)) at = i; });
  return path.slice(0, at) + 'B' + path.slice(at + 1);
}
export function contestantPath(levelId: string, who: Contestant, sabotaged: string[] = []) {
  const p = CONTESTANT_LOOKS[levelId][who];
  return sabotaged.includes(who) ? sabotagedPath(levelId, p) : p;
}

export type Row = { who: Contestant | 'you'; path: string; pts: number };
/** Ranking for one Client. Ties go to the player. */
export function rankClient(levelId: string, yourPath: string, sabotaged: string[] = []): Row[] {
  const rows: Row[] = CONTESTANTS.map((who) => {
    const path = contestantPath(levelId, who, sabotaged);
    return { who, path, pts: points(levelId, path) };
  });
  rows.push({ who: 'you', path: yourPath, pts: points(levelId, yourPath) });
  return rows.sort((a, b) => b.pts - a.pts || (a.who === 'you' ? -1 : b.who === 'you' ? 1 : 0));
}

// ------------------------------------------------------------------ sequences (full-screen beats)
export type Node =
  | { k: 'clip'; line: string }
  | { k: 'card'; title: string; sub?: string; image?: string }
  | { k: 'msg'; thread: Thread; from: Speaker; text: string }
  | { k: 'choice'; thread: Thread; flag: string; options: { label: string; value: string; reply?: { from: Speaker; text: string } }[] };

export const SEQUENCES: Record<string, Node[]> = {
  intro: [{ k: 'clip', line: 'vo_kryssy_welcome' }],
  competition: [
    { k: 'clip', line: 'vo_kryssy_competition' },
    { k: 'clip', line: 'vo_bree_intro' },
    { k: 'clip', line: 'vo_margaux_intro' },
    { k: 'clip', line: 'vo_tiffani_intro' },
    { k: 'clip', line: 'vo_desmond_intro' },
    { k: 'clip', line: 'vo_carol_intro' },
  ],
  chapter_win: [{ k: 'clip', line: 'vo_kryssy_ch1_win' }],
  chapter_chat: [
    { k: 'msg', thread: 'group', from: 'desmond', text: 'Fashion Week is OVER. I need a lie-down and a sherry.' },
    { k: 'msg', thread: 'group', from: 'tiffani', text: 'no because the final scores are UP 👀 #drama' },
    { k: 'msg', thread: 'group', from: 'bree', text: "Congratulations, sugar! 🤍 You really surprised everybody." },
    { k: 'msg', thread: 'group', from: 'carol', text: 'Well done, sweetie! Enjoy it while it lasts 👍' },
    { k: 'choice', thread: 'group', flag: 'ch1_end', options: [
      { label: 'See you on Rodeo Drive 👑', value: 'bold', reply: { from: 'margaux', text: 'Rodeo Drive. How... American.' } },
      { label: 'Thanks, everyone! 🥂', value: 'nice', reply: { from: 'margaux', text: 'Do not get comfortable.' } },
    ] },
  ],
  ch2_teaser: [
    { k: 'clip', line: 'vo_kryssy_ch2_teaser' },
    { k: 'card', title: 'Challenge 2: Rodeo Drive', sub: 'Coming next episode.', image: img('ui/ch2_rodeo_drive.webp') },
  ],
  bribe: [{ k: 'clip', line: 'vo_kryssy_bribe' }],
};

// ------------------------------------------------------------------ notifications (banners, never full-screen)
export type Note = { from: Speaker; text: string; thread?: Thread; delay?: number; replies?: { label: string; reply?: { from: Speaker; text: string } }[] };

export const NOTES: Record<string, Note[]> = {
  // after the competitor intros (Fashion Week Client 1)
  meet_group: [
    { from: 'tiffani', text: 'no because who added the new girl 💀', delay: 1500 },
    { from: 'bree', text: 'Welcome, sugar! 🤍 So brave of you to join us.' },
    { from: 'carol', text: 'Welcome!! 👍' },
    { from: 'margaux', text: 'Enchantée. I suppose.', replies: [
      { label: 'Happy to be here 💅', reply: { from: 'desmond', text: "Oh, it SPEAKS. And it's polite. I simply cannot." } },
      { label: 'Watch your backs 👑', reply: { from: 'desmond', text: 'A THREAT?! On day one?! Finally, some theatre.' } },
    ] },
  ],
  // after Client 2: the cattiness starts
  catty_1: [
    { from: 'margaux', text: 'In Paris we would call that last look... a choice.', delay: 1500 },
    { from: 'tiffani', text: 'already clipped it for my story 📱 #behindthescenes' },
    { from: 'carol', text: 'Just a little less shiny next time, sweetie? 👍', replies: [
      { label: 'Shiny is the brief 💿', reply: { from: 'tiffani', text: 'SHE CLAPPED BACK 😭 #shadeoftheday' } },
      { label: 'Thanks, Carol 🙂', reply: { from: 'tiffani', text: 'she said "thanks carol" 💀 #iconic' } },
    ] },
  ],
  // ranked Clients: only last place gets the real bullying
  last_place: [
    { from: 'tiffani', text: 'LAST PLACE 💀💀 posting this immediately #flop', delay: 1500 },
    { from: 'bree', text: "Oh, bless your heart. Somebody has to come last, sugar 🤍" },
    { from: 'carol', text: "Don't worry sweetie, my grandkids lose too 👍", replies: [
      { label: "I'll be back 😤", reply: { from: 'desmond', text: 'A COMEBACK ARC. I live for it.' } },
      { label: 'Laugh while you can', reply: { from: 'margaux', text: 'We will.' } },
    ] },
  ],
  not_last: [
    { from: 'desmond', text: "The scores are in and I am FURIOUS. Somebody beat me. I won't say who.", delay: 1500 },
    { from: 'tiffani', text: 'lol not you being robbed again 😭' },
  ],
};

// ------------------------------------------------------------------ Kryssy (sassy, but on your team)
export const TUTORIAL_COACH = {
  gift: 'First, a little welcome gift from me, darling. Open it. 🎁',
  firstSlot: 'Tap the + and choose my dress.',
  afterFirst: 'Every pick restyles the whole look. Blue tags are designer pieces. Keep going.',
  done: 'Now send me down the runway. 💋',
};

export function kryssyAfterTutorial(stars: number): string[] {
  return [
    stars === 3 ? 'Look at me. ICONIC. You have taste, darling. 👑' : 'Not bad, darling. Not bad at all. I have seen worse on the red carpet.',
    "Alright. I'm taking a chance on you. Welcome to Queen of the Runway. 💋",
    'Your first test: Fashion Week. Four clients, four chances to impress me. Pass, and you stay. Fail... and you\'re out.',
    'Every client sends a mood board. Match it and they\'ll adore you.',
    'Liquid chrome is in style this season, by the way. The clients always want it. 💿',
    "Oh, and this week's sponsor requires every guest to wear Liquid Chrome Sunglasses. Make sure your designs match. 🕶️",
  ];
}

export const KRYSSY_RANKING_INTRO = "From here on you're ranked against the other contestants, darling. Don't come last. Last place doesn't move on. 😘";

export function postMortem(levelId: string, codes: string, stars: number, rank?: number): string[] {
  const lv = levelById(levelId);
  const first = lv.name.split(' ')[0];
  const chosen = [...codes].map((code, i) => picks(levelId, lv.slots[i])[code as Code]!);
  const designer = chosen.filter((i) => i.tier === 'designer');
  const boardHits = chosen.filter((i) => MOOD[levelId].items.includes(i.id));
  const missedBoard = MOOD[levelId].items.map(itemById).filter((i) => !chosen.includes(i));
  const fav = designer.find((i) => MOOD[levelId].items.includes(i.id)) ?? designer[0];
  const lines: string[] = [];

  if (stars === 3 && fav) lines.push(`${first} is OBSESSED. 😭`, `The ${fav.name}? That was the moment. Photographers were climbing over each other.`, 'Slay, queen. 👑');
  else if (stars === 3) lines.push('All basics and still a slay? Witchcraft. 🔮', `${first} looked expensive on a budget. I respect a hustle.`);
  else if (stars === 2 && designer.length) lines.push(`Close, darling. The ${designer[0].name} was gorgeous.`, missedBoard[0] ? `${first} had the ${missedBoard[0].name} on the mood board. Just saying. 💅` : 'The rest just needed a little more drama.');
  else if (stars === 2) lines.push("It's giving... mid. Clean, safe, a little sleepy. 😴", boardHits.length ? 'You read the mood board, at least. I noticed.' : `${first}'s mood board is basically a shopping list, darling. Steal from it.`);
  else lines.push('Oh, darling. 💀', `The ${chosen.find((i) => i.tier === 'basic') ?.name ?? 'look'}? At Fashion Week? Tiffani is already filming.`, 'We all have off days. Even me. Once. In 1998.');

  if (rank === 6) lines.push("And you came last. I can't let you move on from last place, darling. You're better than this. 💋");
  else if (rank === 1) lines.push('And you beat EVERYONE. Margaux is furious. I love it. 🥂');
  return lines;
}
