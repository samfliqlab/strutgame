// Strut V2 offline assets: every image and voice line that isn't rendered live by the Worker.
// Keys are paths in the R2 bucket under v2/ (and in v2/assets/source/ locally).
import { ITEMS, SPONSORS } from './items.mjs';
import { CLIENTS } from './levels.mjs';
import { CHIPS } from './rules.mjs';

export const SIZES = { portrait: [768, 1360], square: [1024, 1024], landscape: [1360, 768] };

const SELFIE = 'Vertical phone video still, handheld selfie, the person looks straight into the camera, photorealistic, natural light.';
const THUMB = (d) => `Product photo of a single ${d}, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style.`;
const HAIR_THUMB = (d) => `Photo of a ${d} on a faceless white styling mannequin head, three-quarter back view, seamless light grey background, soft studio light, salon product shot.`;
const SAB = ['a shapeless stained beige fleece version', 'a baggy faded grey sweatshirt version', 'a lumpy mustard-yellow polyester version', 'a crumpled, badly fitting brown version', 'a stretched-out, pilled lilac acrylic version'];

// Reused from V1 (copied from assets/source/, same content)
export const REUSED = {
  'v2/cast/kryssy_studio.webp': 'cast/kryssy_studio.webp',
  'v2/cast/kryssy_phone.webp': 'cast/kryssy_phone.webp',
  'v2/cast/kryssy_judge.webp': 'cast/kryssy_judge.webp',
  'v2/cast/kryssy_rodeo.webp': 'cast/kryssy_rodeo.webp',
  'v2/cast/bree.webp': 'cast/bree.webp',
  'v2/cast/margaux.webp': 'cast/margaux.webp',
  'v2/cast/tiffani.webp': 'cast/tiffani.webp',
  'v2/cast/desmond.webp': 'cast/desmond.webp',
  'v2/cast/carol.webp': 'cast/carol.webp',
  'v2/clients/kryssy_clay.webp': 'clients/kryssy_clay.webp',
  'v2/ui/title.webp': 'ui/title.webp',
  'v2/ui/ch_fw.webp': 'ui/ch1_fashion_week.webp',
  'v2/ui/ch_rodeo.webp': 'ui/ch2_rodeo_drive.webp',
  'v2/ui/haul_fw.webp': 'ui/haul_liquid_chrome.webp',
  'v2/ui/bribe.webp': 'ui/bribe.webp',
};

export const IMAGES = [
  { key: 'v2/cast/kryssy_design.webp', size: 'portrait', refs: ['v2/cast/kryssy_studio.webp'], prompt: 'Same woman as in the image: keep her face, hair and makeup identical. Vertical video still, she sits at a design desk in her glamorous studio covered in fabric swatches and fashion sketches, holding up a sketchbook and a pencil, one eyebrow raised at the camera, photorealistic.' },
  { key: 'v2/cast/kryssy_gala.webp', size: 'portrait', refs: ['v2/cast/kryssy_studio.webp'], prompt: 'Same woman as in the image: keep her face, hair and makeup identical. Vertical video still in a retirement home ballroom decorated for a gala, paper streamers and balloons, elderly guests blurred behind, she wears a black gown and pearls and smiles wryly at the camera, photorealistic.' },
  { key: 'v2/cast/kryssy_finale.webp', size: 'portrait', refs: ['v2/cast/kryssy_studio.webp'], prompt: 'Same woman as in the image: keep her face, hair and makeup identical. Vertical video still at the end of a glossy runway, a glowing crown sign and confetti behind her, she holds a glass of champagne and gives a proud, knowing smile to the camera, photorealistic.' },
  { key: 'v2/ui/ch_gala.webp', size: 'landscape', prompt: 'A retirement home ballroom decorated for its first-ever gala, paper streamers, balloons, a disco ball, a banner reading SUNNY PINES GALA, elderly guests in their finest dancing, warm festive light, photorealistic.' },
  { key: 'v2/ui/haul_archive.webp', size: 'square', prompt: "A vintage black lacquered trunk opened to reveal scarlet and gold couture, a gold crown on the lid, on a glossy black surface, dramatic studio light, product photo." },
  { key: 'v2/ui/haul_gala.webp', size: 'square', prompt: 'An open vintage hatbox overflowing with pearls, velvet and white feathers, on a glossy black surface, soft warm studio light, product photo.' },
  { key: 'v2/ui/haul_rodeo.webp', size: 'square', prompt: 'An open cream luxury shopping box with camel cashmere and a diamond bracelet nestled in tissue, on a glossy black surface, soft studio light, product photo.' },
  { key: 'v2/ui/card_malfunction.webp', size: 'square', prompt: 'A playing card on a glossy black surface showing a cartoon of torn fabric and a falling button, labelled WARDROBE MALFUNCTION, hot pink and gold, dramatic spotlight, product photo.' },
];

// Design creator tiles: one mood image per colour, vibe and material
const CHIP_PROMPT = {
  color: (c) => `Abstract fashion mood-board photograph in ${c.words}: draped fabric, a lipstick, a flower and a swatch, styled flat-lay, no text, no people.`,
  vibe: (v) => `Fashion mood-board photograph capturing a ${v.words} mood: an editorial collage of clothes, accessories and a location, no text, no faces.`,
  material: (m) => m.id === 'chrome' ? 'Close-up fashion photograph of polished mirror-silver liquid metal fabric, reflective like chrome, studio light, no text, no people.' : `Close-up fashion photograph of ${m.label.toLowerCase()} fabric or material, rich texture, studio light, no text, no people.`,
};
for (const g of ['color', 'vibe', 'material']) for (const c of CHIPS[g]) IMAGES.push({ key: `v2/chips/${g}_${c.id}.webp`, size: 'square', prompt: CHIP_PROMPT[g](c) });

for (const [id, s] of Object.entries(SPONSORS)) IMAGES.push({ key: `v2/items/${id}.webp`, size: 'square', prompt: THUMB(s.desc) });
for (const it of ITEMS) IMAGES.push({ key: `v2/items/${it.id}.webp`, size: 'square', prompt: it.kind === 'hair' ? HAIR_THUMB(it.desc) : THUMB(it.desc) });

for (const c of CLIENTS) {
  IMAGES.push({ key: `v2/clients/${c.id}_selfie.webp`, size: 'portrait', prompt: `${SELFIE} ${c.look}, ${c.selfieScene}.` });
  IMAGES.push({ key: `v2/clients/${c.id}_clay.webp`, size: 'portrait', refs: [`v2/clients/${c.id}_selfie.webp`],
    prompt: `Full-body photograph of the same person as in the image: keep the face, age, skin tone, hair colour and build exactly. They stand centered facing the camera in a relaxed pose, the whole body visible from head to shoes, feet in the lower fifth of the frame, ${c.clayScene}. They wear ${c.clayOutfit}.${c.sponsor === 'oop_chrome_shields' ? ' They wear futuristic wraparound shield sunglasses with a mirrored chrome lens.' : ''} The clothing is plain and untextured. Photorealistic.` });
  c.vibes.forEach((v, n) => IMAGES.push({ key: `v2/vibes/${c.id}_${n + 1}.webp`, size: 'square',
    prompt: `Mood-board photograph of ${v}. ${c.palette.replace(/camel/g, 'camel-brown')} color palette (colours only, no animals), ${c.aesthetic.toLowerCase()} mood, stylish editorial photo, no text, no people's faces.` }));
  (c.contestants || []).forEach((k, n) => {
    const base = `Same person as in the image: keep the face, age, skin tone, hair, body, pose, framing, lighting and background exactly.`;
    const sponsor = c.sponsor && c.sponsor !== 'oop_chrome_shields' ? ` Keep the ${SPONSORS[c.sponsor].desc}.` : '';
    IMAGES.push({ key: `v2/contestants/${c.id}_${k.who}.webp`, size: 'portrait', refs: [`v2/clients/${c.id}_clay.webp`],
      prompt: `${base} Dress them in ${k.look}.${sponsor} Photorealistic fashion photo.` });
    const first = k.look.split(/,| and /)[0].trim();
    IMAGES.push({ key: `v2/contestants/${c.id}_${k.who}_sab.webp`, size: 'portrait', refs: [`v2/contestants/${c.id}_${k.who}.webp`],
      prompt: `Edit the image. Keep the same person, face, pose, framing, lighting, background and every other item exactly the same. Replace only ${first} with ${SAB[n]} of it that looks cheap and ruined. Photorealistic fashion photo.` });
  });
}

// ------------------------------------------------------------------ voice lines
export const TTS_MODEL = 'google:gemini@3.8-flash-tts';
export const VOICE = {
  kryssy: { voice: 'Gacrux', style: 'Woman, mid-50s. Mid-Atlantic glamour, low and purring, slow, amused, bone-dry. A pageant queen turned talk-show host who is secretly on your side.' },
  bree: { voice: 'Laomedeia', style: 'Woman, 34. Sugary Southern US accent, bright and sweet, every compliment lands as an insult.' },
  margaux: { voice: 'Erinome', style: 'Woman, 52. French accent, clipped, unimpressed, slightly bored.' },
  tiffani: { voice: 'Zephyr', style: 'Woman, 27. Fast California influencer, vocal fry, upspeak, half-laughing.' },
  desmond: { voice: 'Algenib', style: 'Man, 41. Booming theatrical British stage voice, huge dynamics, wounded pride.' },
  jade: { voice: 'Kore' }, valentina: { voice: 'Vindemiatrix' }, kenji: { voice: 'Puck' }, gigi: { voice: 'Leda' },
  dorothy: { voice: 'Pulcherrima' }, walter: { voice: 'Charon' }, bev: { voice: 'Schedar' }, gladys: { voice: 'Achernar' },
  kimberly: { voice: 'Autonoe' }, theo: { voice: 'Iapetus' }, contessa: { voice: 'Despina' }, brooklyn: { voice: 'Aoede' },
};
for (const c of CLIENTS) VOICE[c.id].style = c.voice;

export const LINES = [
  { id: 'vo_kryssy_design', who: 'kryssy', still: 'v2/cast/kryssy_design.webp', text: "On Queen of the Runway, you don't just style. You have to prove you're original. A great eye isn't enough, darling. You need the best brain too. So make your first design. Your clients will see it. Choose well." },
  { id: 'vo_bree_intro', who: 'bree', still: 'v2/cast/bree.webp', text: "Hey there, sugar! Bree Vance. Charleston born, Charleston bred. I just love new faces. They're so... temporary." },
  { id: 'vo_margaux_intro', who: 'margaux', still: 'v2/cast/margaux.webp', text: 'Margaux Delacroix. I trained in Paris, I live in Paris, I dream in Paris. And you are from... where, exactly? Never mind.' },
  { id: 'vo_tiffani_intro', who: 'tiffani', still: 'v2/cast/tiffani.webp', text: "hiii it's Tiffani! 2.3 million followers, and you're literally my content now. say hi, bunny!" },
  { id: 'vo_desmond_intro', who: 'desmond', still: 'v2/cast/desmond.webp', text: "Desmond Pryce. Designer. Visionary. Icon. I've been robbed of this crown twice. There will not be a third time." },
  { id: 'vo_kryssy_gala', who: 'kryssy', still: 'v2/cast/kryssy_gala.webp', text: "Sunny Pines is having a gala, and you're dressing the guests of honor. These women have outlived three husbands and a world war. They have opinions. Velvet and pearls, darling. That's the dress code of people who've already won. You'll do great. Probably." },
  { id: 'vo_kryssy_rodeo', who: 'kryssy', still: 'v2/cast/kryssy_rodeo.webp', text: "Rodeo Drive, darling. The Reserve Room. No price tags, because if you have to ask, leave. These clients are billionaires, and billionaires don't sparkle. They whisper. Cashmere. Camel. A diamond you only notice when the light hits it. You've come a long way. Let's see if it holds up with real money in the room." },
  { id: 'vo_kryssy_finale', who: 'kryssy', still: 'v2/cast/kryssy_finale.webp', text: "Three challenges. You're still here. I knew I saw something in you, darling. Don't let it go to your head. Next season, the competition gets meaner. And so do I." },
  ...CLIENTS.map((c) => ({ id: `vo_${c.id}_intro`, who: c.id, still: `v2/clients/${c.id}_selfie.webp`, text: c.intro })),
];
// Reused from V1 (same text)
export const REUSED_LINES = {
  vo_kryssy_welcome: { who: 'kryssy', still: 'v2/cast/kryssy_studio.webp', text: "Well, well. Look who made it. You think you're good enough to compete on Queen of the Runway? You must be crazy, darling. This is the number one, most competitive fashion show in the world. If you want a spot, you'll have to show me what you've got. So... why don't you start with me?" },
  vo_kryssy_competition: { who: 'kryssy', still: 'v2/cast/kryssy_studio.webp', text: "Well! Not bad for a first try. But don't think you'll just slide through and snatch my crown, darling. It's time to meet your competition." },
  vo_carol_intro: { who: 'carol', still: 'v2/cast/carol.webp', text: "Hi, sweetie! I'm Carol. Mother of four, PTA president, and I make a mean casserole. I pushed four kids into this world. You really think some snot-nosed little designer is taking that crown from me? Oh, honey. No." },
};
