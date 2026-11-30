// Game content that isn't an asset: mood boards, scoring, sequences, chats, Post Mortems.
import { AUDIO, CLIENTS, ITEMS, picksFor } from '../content/assets.mjs';

export type Item = (typeof ITEMS)[number];
export type Client = (typeof CLIENTS)[number];
export type Code = 'D' | 'A' | 'B';
export type Speaker = 'kryssy' | 'bree' | 'margaux' | 'tiffani' | 'desmond' | 'carol' | 'you';

export const img = (file: string) => `img/${file}`;
export const itemById = (id: string) => ITEMS.find((i) => i.id === id)!;
export const clientById = (id: string) => CLIENTS.find((c) => c.id === id)!;
export const lineById = (id: string) => AUDIO.find((a) => a.id === id)!;
export const picks = (slot: string) => picksFor(slot) as Record<Code, Item>;
export const lookImage = (clientId: string, codes: string) =>
  codes ? img(`looks/${clientId}/${codes}.webp`) : img(`clients/${clientId}_clay.webp`);

export const PEOPLE: Record<string, { name: string; avatar: string; color: string }> = {
  kryssy: { name: 'Kryssy Kaye', avatar: img('cast/kryssy_phone.webp'), color: '#e8b04a' },
  bree: { name: 'Bree', avatar: img('cast/bree.webp'), color: '#f3d7e4' },
  margaux: { name: 'Margaux', avatar: img('cast/margaux.webp'), color: '#c9c3ff' },
  tiffani: { name: 'Tiffani', avatar: img('cast/tiffani.webp'), color: '#c6ff5e' },
  desmond: { name: 'Desmond', avatar: img('cast/desmond.webp'), color: '#d7a6ff' },
  carol: { name: 'Carol', avatar: img('cast/carol.webp'), color: '#ffc6d9' },
  jade: { name: 'Jade', avatar: img('clients/jade_selfie.webp'), color: '#fff' },
  valentina: { name: 'Valentina', avatar: img('clients/valentina_selfie.webp'), color: '#fff' },
  kenji: { name: 'Kenji', avatar: img('clients/kenji_selfie.webp'), color: '#fff' },
  gigi: { name: 'Gigi', avatar: img('clients/gigi_selfie.webp'), color: '#fff' },
};

// ------------------------------------------------------------------ challenge 1
export const CHALLENGE = {
  id: 'ch1',
  title: 'Fashion Week',
  tagline: 'Four models. Four cities. Starving photographers.',
  card: img('ui/ch1_fashion_week.webp'),
  haul: {
    name: 'Liquid Chrome Haul',
    art: img('ui/haul_liquid_chrome.webp'),
    cost: 100,
    size: 3,
    pool: ITEMS.filter((i) => i.tier === 'designer').map((i) => i.id),
  },
  outOfPocket: 'oop_chrome_shields',
  gate: 10, // of 12 (~80%)
  clients: CLIENTS.map((c) => c.id),
};

export const NEXT_CHALLENGE = {
  title: 'Rodeo Drive',
  tagline: 'Billionaires. Black cards. Zero patience.',
  card: img('ui/ch2_rodeo_drive.webp'),
};

// Mood boards: mostly Haul pieces. Jade and Kenji also love one Basic, which is what makes
// the star gate reachable with Basics alone (3+3+2+2 = 10).
export const MOOD: Record<string, { quote: string; items: string[] }> = {
  jade: { quote: 'Sharp, shiny, a little bit scary. Please, no jeans.', items: ['d_chrome_corset', 'd_mercury_wideleg', 'd_mirror_platform', 'b_black_trouser'] },
  valentina: { quote: 'Silver. Liquid. Like a mirror. Let them cry.', items: ['d_molten_slip', 'd_mirror_platform', 'd_bubble_bag', 'd_wet_pony'] },
  kenji: { quote: 'I want metal. I want people to squint.', items: ['d_metal_trench', 'd_mercury_wideleg', 'd_mirror_platform', 'b_black_tote'] },
  gigi: { quote: "Sparkly. Expensive. Nothing my mum would wear.", items: ['d_chrome_corset', 'd_disco_mini', 'd_mirror_platform', 'd_wet_pony'] },
};

// ------------------------------------------------------------------ scoring (never shown)
const BASE: Record<Code, number> = { D: 10, A: 6, B: 1 };
const ON_BOARD = 4;
export function score(clientId: string, codes: string) {
  const c = clientById(clientId);
  let pts = 0;
  [...codes].forEach((code, i) => {
    const item = picks(c.slots[i])[code as Code];
    pts += BASE[code as Code] + (MOOD[clientId].items.includes(item.id) ? ON_BOARD : 0);
  });
  const stars = pts >= 28 ? 3 : pts >= 18 ? 2 : pts >= 10 ? 1 : 0;
  return { pts, stars };
}
export const SCORE_NAME = ['basic bitch', 'basic bitch', "it's giving mid", 'slay queen'];

// ------------------------------------------------------------------ sequences
export type Node =
  | { k: 'clip'; line: string }
  | { k: 'card'; title: string; sub?: string; image?: string }
  | { k: 'msg'; thread: 'group' | 'kryssy'; from: Speaker; text: string | ((f: Flags) => string) }
  | { k: 'choice'; thread: 'group' | 'kryssy'; flag: string; options: { label: string; value: string; reply?: { from: Speaker; text: string } }[] };
export type Flags = Record<string, string>;

export const SEQUENCES: Record<string, Node[]> = {
  open: [
    { k: 'clip', line: 'vo_kryssy_welcome' },
    { k: 'card', title: 'Meet the competition', sub: "Smile. They're already plotting." },
    { k: 'clip', line: 'vo_bree_intro' },
    { k: 'clip', line: 'vo_margaux_intro' },
    { k: 'clip', line: 'vo_tiffani_intro' },
    { k: 'clip', line: 'vo_desmond_intro' },
    { k: 'clip', line: 'vo_carol_intro' },
    { k: 'msg', thread: 'group', from: 'tiffani', text: 'no because who added the new girl 💀' },
    { k: 'msg', thread: 'group', from: 'bree', text: 'Welcome, sugar! 🤍 So brave of you to join us.' },
    { k: 'msg', thread: 'group', from: 'carol', text: 'Welcome!! 👍' },
    { k: 'msg', thread: 'group', from: 'margaux', text: 'Enchantée. I suppose.' },
    { k: 'choice', thread: 'group', flag: 'hello', options: [
      { label: 'Happy to be here 💅', value: 'nice', reply: { from: 'desmond', text: 'Oh, it SPEAKS. And it\'s polite. I simply cannot.' } },
      { label: 'Watch your backs 👑', value: 'bold', reply: { from: 'desmond', text: 'A THREAT?! On day one?! Finally, some theatre.' } },
    ] },
    { k: 'msg', thread: 'kryssy', from: 'kryssy', text: "Before we start, darling. One question. Bold or classic?" },
    { k: 'choice', thread: 'kryssy', flag: 'style', options: [
      { label: 'Bold 🔥', value: 'bold', reply: { from: 'kryssy', text: 'Bold. Noted. I never forget a promise. 💋' } },
      { label: 'Classic 🖤', value: 'classic', reply: { from: 'kryssy', text: 'Classic. Noted. Classic is not the same as boring, darling. 💋' } },
    ] },
  ],
  ch1_intro: [
    { k: 'card', title: 'Challenge 1', sub: 'Fashion Week', image: img('ui/ch1_fashion_week.webp') },
    { k: 'clip', line: 'vo_kryssy_ch1_intro' },
    { k: 'msg', thread: 'kryssy', from: 'kryssy', text: 'Mood boards are your bible, darling. Anything on there, the Liquid Chrome Haul can get you. 💿' },
  ],
  after_jade: [
    { k: 'clip', line: 'vo_bree_react' },
    { k: 'msg', thread: 'group', from: 'carol', text: 'Just a thought, but maybe a little less shiny next time? 👍' },
    { k: 'choice', thread: 'group', flag: 'carol', options: [
      { label: 'Shiny is the brief 💿', value: 'clap', reply: { from: 'tiffani', text: 'SHE CLAPPED BACK. #shadeoftheday' } },
      { label: 'Thanks Carol 🙂', value: 'polite', reply: { from: 'tiffani', text: 'she said "thanks carol" 😭 #iconic' } },
    ] },
  ],
  after_valentina: [
    { k: 'msg', thread: 'group', from: 'margaux', text: "In Paris we would call that Valentina look... a choice." },
    { k: 'msg', thread: 'group', from: 'desmond', text: "Margaux, darling, you'd call a sunset provincial." },
    { k: 'choice', thread: 'group', flag: 'margaux', options: [
      { label: "Margaux's just jealous", value: 'jealous', reply: { from: 'margaux', text: 'Jealous? Of polyester? Non.' } },
      { label: 'Merci, Margaux 🥐', value: 'merci', reply: { from: 'margaux', text: '...Your accent is atrocious. But fine.' } },
    ] },
  ],
  after_kenji: [
    { k: 'clip', line: 'vo_tiffani_react' },
    { k: 'msg', thread: 'group', from: 'tiffani', text: "anyway who's winning?? asking for my 2M followers" },
    { k: 'msg', thread: 'group', from: 'carol', text: "Scoreboard says it's close! 👍👍" },
    { k: 'msg', thread: 'group', from: 'desmond', text: 'It is NOT close. I am a VISION.' },
  ],
  after_gigi: [
    { k: 'msg', thread: 'group', from: 'desmond', text: 'Judging next. I need a lie-down and a sherry.' },
    { k: 'msg', thread: 'group', from: 'bree', text: "Good luck, sugar. You'll need it 🤍" },
    { k: 'choice', thread: 'group', flag: 'bree', options: [
      { label: "I don't need luck 👑", value: 'bold', reply: { from: 'bree', text: 'Well bless your heart. 🤍' } },
      { label: 'You too, Bree!', value: 'nice', reply: { from: 'bree', text: "Aw. That's so sweet. I don't." } },
    ] },
  ],
  gate_clear: [
    { k: 'clip', line: 'vo_kryssy_ch1_win' },
    { k: 'msg', thread: 'kryssy', from: 'kryssy', text: (f) => f.style === 'classic'
      ? 'You promised classic, darling. You delivered. Mostly. 💋'
      : 'You promised bold, darling. You delivered. Mostly. 💋' },
    { k: 'clip', line: 'vo_kryssy_ch2_teaser' },
    { k: 'card', title: 'Challenge 2: Rodeo Drive', sub: 'Coming next episode.', image: img('ui/ch2_rodeo_drive.webp') },
  ],
  bribe: [
    { k: 'clip', line: 'vo_kryssy_bribe' },
    { k: 'msg', thread: 'kryssy', from: 'kryssy', text: "Bought your way through? Iconic. Don't tell Carol. 🤫" },
    { k: 'clip', line: 'vo_kryssy_ch2_teaser' },
    { k: 'card', title: 'Challenge 2: Rodeo Drive', sub: 'Coming next episode.', image: img('ui/ch2_rodeo_drive.webp') },
  ],
};

// ------------------------------------------------------------------ Kryssy's Post Mortems
export function postMortem(clientId: string, codes: string, stars: number): string[] {
  const c = clientById(clientId);
  const first = c.name.split(' ')[0];
  const chosen = [...codes].map((code, i) => picks(c.slots[i])[code as Code]);
  const designer = chosen.filter((i) => i.tier === 'designer');
  const weak = chosen.filter((i) => i.grade === 'B');
  const unusedBoard = MOOD[clientId].items.map(itemById).filter((i) => i.tier === 'designer' && !chosen.includes(i));
  const fav = designer.find((i) => MOOD[clientId].items.includes(i.id)) ?? designer[0];

  if (stars === 3 && designer.length) return [
    `${first} just texted me in all caps. 😭`,
    `The ${fav.name}? That was THE moment. Photographers were climbing over each other.`,
    designer.length >= 3 ? 'Head to toe chrome. Slay, queen. 👑' : 'Slay, queen. 💋',
  ];
  if (stars === 3) return [
    `All basics and still a slay? Witchcraft. 🔮`,
    `${first} looked expensive on a budget. I respect a hustle.`,
  ];
  if (stars === 2 && designer.length) return [
    `Close, darling. The ${designer[0].name} carried that look on its back.`,
    unusedBoard.length ? `${first} had the ${unusedBoard[0].name} on her mood board, you know. Just saying. 💅` : 'The rest of it? Came along for the ride.',
  ].map((t) => (clientId === 'kenji' ? t.replace('her mood board', 'his mood board') : t));
  if (stars === 2) return [
    "Hmm. It's giving... mid. 😐",
    `Clean. Safe. Forgettable. ${first}'s mood board is basically a shopping list, darling.`,
    `Redo it with some chrome and watch what happens. 💿`,
  ];
  const worst = weak[0] ?? chosen[0];
  return [
    'Oh no. Oh no no no. 💀',
    `The ${worst.name}? At Fashion Week? Tiffani is already filming.`,
    `Redo it, darling. I'll pretend I didn't see that.`,
  ];
}
