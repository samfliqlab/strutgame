// Strut: Queen of The Runway — prototype asset definitions (Challenge 1 + Challenge 2 teaser).
// Single source of truth for: the Klein render script, ASSETS.md, and the artifact build.

export const SIZES = {
  portrait916: [768, 1360], // clips, clays, looks (matches the 9:16 clay UI)
  square: [1024, 1024],     // item thumbnails, haul art, mood board inspo
  landscape: [1360, 768],   // challenge cards
};

// ---------------------------------------------------------------- items
// Each slot in a level offers 3 picks: D = Designer (Haul), A = Basic (solid), B = Basic (weak).
export const SLOT_NOUN = {
  TOP: 'top', TROUSERS: 'trousers', SHOES: 'shoes', BAG: 'bag',
  DRESS: 'dress', JACKET: 'jacket', SKIRT: 'skirt', HAIR: 'hairstyle',
};

export const ITEMS = [
  // Designer — "Liquid Chrome Haul" (Challenge 1)
  { id: 'd_chrome_corset',   slot: 'TOP',      tier: 'designer', name: 'Chrome Corset',   desc: 'sleeveless corset top in liquid-metal silver with a high-shine chrome finish, structured boning and a sweetheart neckline' },
  { id: 'd_mercury_wideleg', slot: 'TROUSERS', tier: 'designer', name: 'Mercury Wide-Legs', desc: 'high-waisted floor-length wide-leg trousers in fluid molten-silver metallic satin' },
  { id: 'd_mirror_platform', slot: 'SHOES',    tier: 'designer', name: 'Mirror Platforms', desc: 'chunky platform knee-high boots in mirror-chrome silver patent leather' },
  { id: 'd_bubble_bag',      slot: 'BAG',      tier: 'designer', name: 'Bubble Bag',      desc: 'small rounded mirror-silver clutch handbag with soft puffed quilted bubbles across its surface and a slim chain strap' },
  { id: 'd_molten_slip',     slot: 'DRESS',    tier: 'designer', name: 'Molten Slip',     desc: 'bias-cut floor-length slip dress in liquid silver satin with thin straps and a cowl neckline' },
  { id: 'd_metal_trench',    slot: 'JACKET',   tier: 'designer', name: 'Metal Trench',    desc: 'oversized belted trench coat in high-shine metallic silver leather' },
  { id: 'd_disco_mini',      slot: 'SKIRT',    tier: 'designer', name: 'Disco Mini',      desc: 'high-waisted mini skirt densely covered in mirror-silver sequins' },
  { id: 'd_wet_pony',        slot: 'HAIR',     tier: 'designer', name: 'Wet-Look Pony',   desc: 'very long sleek high ponytail with a glossy wet-look finish and a wrapped base' },
  // Out-of-Pocket (sponsor item, locked on every Challenge 1 client — baked into the clay)
  { id: 'oop_chrome_shields', slot: 'SHADES',  tier: 'oop',      name: 'Chrome Shields',  desc: 'futuristic wraparound shield sunglasses with a mirrored chrome lens' },

  // Basics (shared wardrobe)
  { id: 'b_white_shirt',   slot: 'TOP',      tier: 'basic', grade: 'A', name: 'Crisp White Shirt', desc: 'classic white cotton button-up shirt' },
  { id: 'b_grey_tee',      slot: 'TOP',      tier: 'basic', grade: 'B', name: 'Grey Marl Tee',     desc: 'plain grey marl cotton crew-neck t-shirt' },
  { id: 'b_black_trouser', slot: 'TROUSERS', tier: 'basic', grade: 'A', name: 'Black Tailored',    desc: 'black high-waisted tailored straight-leg trousers' },
  { id: 'b_light_jeans',   slot: 'TROUSERS', tier: 'basic', grade: 'B', name: 'Light-Wash Jeans',  desc: 'light-wash blue straight-leg denim jeans' },
  { id: 'b_black_pumps',   slot: 'SHOES',    tier: 'basic', grade: 'A', name: 'Black Pumps',       desc: 'black leather pointed-toe pumps' },
  { id: 'b_canvas_sneaks', slot: 'SHOES',    tier: 'basic', grade: 'B', name: 'Canvas Sneakers',   desc: 'white low-top canvas sneakers' },
  { id: 'b_black_tote',    slot: 'BAG',      tier: 'basic', grade: 'A', name: 'Black Leather Tote', desc: 'structured black leather tote bag' },
  { id: 'b_denim_xbody',   slot: 'BAG',      tier: 'basic', grade: 'B', name: 'Denim Crossbody',   desc: 'small blue denim crossbody bag' },
  { id: 'b_lbd',           slot: 'DRESS',    tier: 'basic', grade: 'A', name: 'Little Black Dress', desc: 'simple black knee-length sleeveless shift dress' },
  { id: 'b_floral_sun',    slot: 'DRESS',    tier: 'basic', grade: 'B', name: 'Floral Sundress',   desc: 'yellow floral-print cotton midi sundress' },
  { id: 'b_tux_blazer',    slot: 'JACKET',   tier: 'basic', grade: 'A', name: 'Tuxedo Blazer',     desc: 'black single-breasted tuxedo blazer with satin lapels' },
  { id: 'b_denim_jacket',  slot: 'JACKET',   tier: 'basic', grade: 'B', name: 'Denim Jacket',      desc: 'classic mid-blue denim trucker jacket' },
  { id: 'b_leather_mini',  slot: 'SKIRT',    tier: 'basic', grade: 'A', name: 'Leather Mini',      desc: 'black leather mini skirt' },
  { id: 'b_plaid_pleat',   slot: 'SKIRT',    tier: 'basic', grade: 'B', name: 'Plaid Pleats',      desc: 'red and green plaid pleated knee-length skirt' },
  { id: 'b_blowout',       slot: 'HAIR',     tier: 'basic', grade: 'A', name: 'Glossy Blowout',    desc: 'voluminous glossy shoulder-length blowout' },
  { id: 'b_messy_bun',     slot: 'HAIR',     tier: 'basic', grade: 'B', name: 'Messy Bun',         desc: 'loose messy top bun with flyaways' },
];

// ---------------------------------------------------------------- clients (Challenge 1: Fashion Week)
// slots: 4 free slots in unlock order. picks per slot: [D, A, B].
export const CLIENTS = [
  {
    id: 'jade', name: 'Jade Okafor', age: 23, city: 'Paris', seed: 1101,
    look: 'a very tall young Black British woman, 23, with short natural curls, minimal makeup and a gap-toothed smile',
    selfieScene: 'wearing an oversized grey hoodie, taking a handheld selfie on a Paris street lined with cream Haussmann buildings, excited and nervous',
    clayScene: 'on a Paris street outside a grand stone fashion-show venue, cream Haussmann buildings and street-style photographers blurred behind',
    clayOutfit: 'a fitted plain taupe crew-neck t-shirt, slim plain taupe trousers, simple taupe sneakers, and she carries a plain taupe tote bag',
    slots: ['TOP', 'TROUSERS', 'SHOES', 'BAG'],
    inspo: [
      'Street style photograph, a model striding past a Paris fashion-show venue in a silver corset top and black tailored trousers, cropped at the shoulders, camera flash, motion blur',
      'Close detail photograph of mirror-chrome platform boots stepping onto wet Paris cobblestones at night, flash photography',
    ],
  },
  {
    id: 'valentina', name: 'Valentina Russo', age: 41, city: 'Milan', seed: 2202,
    look: 'an elegant Italian woman, 41, with olive skin, long dark brown hair, strong brows and faint laugh lines',
    selfieScene: 'wearing a cream cashmere sweater, taking a handheld selfie at a café table in a Milan piazza with the cathedral spires behind her, wistful smile',
    clayScene: 'in the glass-roofed Galleria in Milan, mosaic floor, ornate arcades and shoppers blurred behind',
    clayOutfit: 'a plain taupe sleeveless midi dress, simple taupe flats, she carries a plain taupe tote bag, and her hair is pulled back in a plain low ponytail',
    slots: ['DRESS', 'SHOES', 'BAG', 'HAIR'],
    inspo: [
      'Editorial photograph of a liquid silver satin slip dress pooling on a marble floor, the wearer cropped at the waist, soft window light',
      'Street style photograph in Milan, a woman with a sleek glossy high ponytail seen from behind, silver dress, golden evening light',
    ],
  },
  {
    id: 'kenji', name: 'Kenji Tanaka', age: 26, city: 'New York', seed: 3303,
    look: 'a Japanese man, 26, lean model build, black hair in a messy middle part, silver ear cuff',
    selfieScene: 'wearing a black hoodie, taking a handheld selfie on a SoHo street with cast-iron buildings and fire escapes, dry half-smile',
    clayScene: 'on a SoHo street in New York with cast-iron facades, fire escapes and yellow cabs blurred behind',
    clayOutfit: 'a plain taupe zip jacket over a plain taupe t-shirt, slim plain taupe trousers, simple taupe sneakers, and he carries a plain taupe tote bag',
    slots: ['JACKET', 'TROUSERS', 'SHOES', 'BAG'],
    inspo: [
      'Street style photograph, a male model in an oversized metallic silver leather trench coat crossing a New York street, cropped at the chin, flash photography',
      'Detail photograph of molten silver wide-leg trousers and chrome boots on a subway platform, motion blur',
    ],
  },
  {
    id: 'gigi', name: 'Gigi Baptiste', age: 19, city: 'London', seed: 4404,
    look: 'a young woman, 19, long honey-blonde hair, freckles, a bored glamorous pout',
    selfieScene: 'wearing an oversized vintage black t-shirt with no logos, taking a handheld selfie in the back seat of a London black cab, unimpressed',
    clayScene: 'on a Notting Hill street in London with pastel townhouses and wrought-iron railings blurred behind',
    clayOutfit: 'a fitted plain taupe t-shirt, a plain taupe midi skirt, simple taupe flats, and her hair is pulled back in a plain low ponytail',
    slots: ['TOP', 'SKIRT', 'SHOES', 'HAIR'],
    inspo: [
      'Street style photograph in London, a young woman in a silver sequin mini skirt and chrome corset top, cropped at the shoulders, flash photography, night',
      'Street style photograph from behind, a young woman with a sleek glossy wet-look high ponytail and a silver sequin mini skirt walking down a London street at night, flash photography',
    ],
  },
];

export function picksFor(slot) {
  const d = ITEMS.find((i) => i.slot === slot && i.tier === 'designer');
  const a = ITEMS.find((i) => i.slot === slot && i.grade === 'A');
  const b = ITEMS.find((i) => i.slot === slot && i.grade === 'B');
  return { D: d, A: a, B: b };
}

// ---------------------------------------------------------------- base images
const CAST_BG = "the contestants' workroom of a fashion TV show, rolling clothing racks, dress forms and sewing tables softly out of focus";
const SELFIE = 'Vertical phone video still, handheld selfie, the person looks straight into the camera, photorealistic, natural light.';
const KRYSSY = 'a glamorous woman in her fifties, a former beauty queen, voluminous champagne-blonde blowout, sharp cheekbones, red lips, dramatic lashes, diamond drop earrings';
const THUMB = (desc) => `Product photo of a single ${desc}, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style.`;
const HAIR_THUMB = (desc) => `Photo of a ${desc} on a faceless white styling mannequin head, three-quarter back view, seamless light grey background, soft studio light, salon product shot.`;

export const IMAGES = [
  // UI / art
  { id: 'ui_title', file: 'ui/title.webp', size: 'portrait916', use: 'Title screen background',
    prompt: 'An empty glossy black fashion runway on a TV show set, rows of spotlights, a giant illuminated crown sign at the far end, photographers silhouetted at the sides, haze, dramatic magenta and gold light, photorealistic.' },
  { id: 'ch1_card', file: 'ui/ch1_fashion_week.webp', size: 'landscape', use: 'Challenge 1 card',
    prompt: 'Night street style scene outside a grand Paris fashion-show venue, a model in chrome shield sunglasses and silver mid-stride, a crowd of photographers with flashes firing, glamorous, photorealistic.' },
  { id: 'ch2_card', file: 'ui/ch2_rodeo_drive.webp', size: 'landscape', use: 'Challenge 2 card (locked teaser)',
    prompt: 'Luxury shopping street in Beverly Hills at golden hour, tall palm trees, marble boutique facades, a gleaming white convertible at the curb, glamorous, photorealistic.' },
  { id: 'haul_ch1', file: 'ui/haul_liquid_chrome.webp', size: 'square', use: 'Liquid Chrome Haul box art',
    prompt: 'An open mirror-silver gift box spilling silver tissue paper and shimmering chrome fabric, on a glossy black surface, sparkles and studio light, product photo.' },
  { id: 'bribe', file: 'ui/bribe.webp', size: 'square', use: '"Bribe the judges" popup',
    prompt: "A gold envelope stuffed with banknotes sliding across a glossy black judges' table, a crown trophy blurred behind, single dramatic spotlight, photorealistic." },

  // Host
  { id: 'kryssy_studio', file: 'cast/kryssy_studio.webp', size: 'portrait916', use: 'Kryssy clips (show + challenge intros, verdicts)',
    prompt: `Vertical video still, medium close-up of ${KRYSSY}, wearing a sculptural black gown with gold shoulders, speaking straight to camera on the set of a fashion competition TV show, a glossy runway, spotlights and a glowing crown sign blurred behind her, amused expression with one eyebrow raised, photorealistic studio lighting.` },
  { id: 'kryssy_phone', file: 'cast/kryssy_phone.webp', size: 'portrait916', refs: ['kryssy_studio'], use: 'Kryssy text avatar + Post Mortem header',
    prompt: 'Same woman as in the image: keep her face, hair and makeup identical. Vertical selfie video-call still, she lounges on a velvet chaise in a dressing room with bulb-lit mirrors, black silk robe, holding a glass of champagne, smirking at the camera, warm light, photorealistic.' },
  { id: 'kryssy_judge', file: 'cast/kryssy_judge.webp', size: 'portrait916', refs: ['kryssy_studio'], use: 'Results / verdict screen, bribe clip',
    prompt: "Same woman as in the image: keep her face, hair, makeup and gown identical. She sits at a glossy black judges' table beside a runway, chin resting on one hand, scrutinising the camera over a raised eyebrow, spotlights behind, photorealistic." },

  // Competitors
  { id: 'bree', file: 'cast/bree.webp', size: 'portrait916', use: 'Bree clips + chat avatar',
    prompt: `${SELFIE} A woman, 34, platinum blonde lob, full glossy pink lips, head-to-toe white: white tailored blazer, white silk blouse, pearl studs. A sweet tight-lipped smile that does not reach her eyes. Behind her: ${CAST_BG}.` },
  { id: 'margaux', file: 'cast/margaux.webp', size: 'portrait916', use: 'Margaux clip + chat avatar',
    prompt: `${SELFIE} A woman, 52, silver hair in a sleek chignon, black cat-eye glasses, black turtleneck, red lipstick, one eyebrow raised in disdain. Behind her: ${CAST_BG}.` },
  { id: 'tiffani', file: 'cast/tiffani.webp', size: 'portrait916', use: 'Tiffani clips + chat avatar',
    prompt: `${SELFIE} A woman, 27, bleached eyebrows, dark hair in a high claw clip, long neon green nails, bright crop top, ring light reflected in her eyes, mouth open mid-sentence, playful. Behind her: ${CAST_BG}.` },
  { id: 'desmond', file: 'cast/desmond.webp', size: 'portrait916', use: 'Desmond clip + chat avatar',
    prompt: `${SELFIE} A tall man, 41, shaved head, plum velvet blazer, silk pocket square, one hand pressed to his chest in a theatrical gasp. Behind him: ${CAST_BG}.` },
  { id: 'carol', file: 'cast/carol.webp', size: 'portrait916', use: 'Carol clip + chat avatar',
    prompt: `${SELFIE} A woman, 61, pastel pink twinset, pearl necklace, reading glasses on a beaded chain, a tight polite smile, giving a thumbs up. Behind her: ${CAST_BG}.` },

  // Challenge 2 teaser
  { id: 'kryssy_rodeo', file: 'cast/kryssy_rodeo.webp', size: 'portrait916', refs: ['kryssy_studio'], use: 'Challenge 2 teaser clip',
    prompt: 'Same woman as in the image: keep her face, hair and makeup identical. Vertical selfie still on a Beverly Hills shopping street at golden hour, palm trees and luxury boutiques behind her, oversized black sunglasses pushed up on her head, holding a black credit card up to the camera, smug smile, photorealistic.' },
];

// Clients: selfie (identity anchor) -> clay (refs selfie) ; inspo x2
for (const c of CLIENTS) {
  IMAGES.push({ id: `${c.id}_selfie`, file: `clients/${c.id}_selfie.webp`, size: 'portrait916', use: `${c.name} intro clip still + chat avatar`,
    prompt: `${SELFIE} ${c.look}, ${c.selfieScene}.` });
  IMAGES.push({ id: `${c.id}_clay`, file: `clients/${c.id}_clay.webp`, size: 'portrait916', refs: [`${c.id}_selfie`], use: `${c.name} clay (level start shot)`,
    prompt: `Full-body street style photograph of the same person as in the image: keep the face, skin tone and build exactly. They stand centered facing the camera in a relaxed pose, the whole body visible from head to shoes, feet in the lower fifth of the frame, ${c.clayScene}. They wear ${c.clayOutfit}. They wear futuristic wraparound shield sunglasses with a mirrored chrome lens. All clothing is plain and untextured. Bright natural daylight, photorealistic.` });
  c.inspo.forEach((p, i) => IMAGES.push({ id: `${c.id}_inspo${i + 1}`, file: `clients/${c.id}_inspo${i + 1}.webp`, size: 'square', use: `${c.name} mood board photo ${i + 1}`, prompt: `${p}, photorealistic.` }));
}

// Item thumbnails
for (const it of ITEMS) {
  IMAGES.push({ id: `item_${it.id}`, file: `items/${it.id}.webp`, size: 'square', use: `Item card: ${it.name} (${it.tier}${it.grade ? ' ' + it.grade : ''}, ${it.slot})`,
    prompt: it.slot === 'HAIR' ? HAIR_THUMB(it.desc) : THUMB(it.desc) });
}

// ---------------------------------------------------------------- look renders (prefix tree per client)
// look id: `${client}/${codes}` where codes is the string of picks so far, e.g. "DA" = Designer in slot 1, Basic A in slot 2.
// Step k = edit of the previous shot (clay for k=1) + the new item thumbnail (hair: text only).
export function lookPrompt(client, slot, item) {
  const who = client.id === 'kenji' ? 'him' : 'her';
  const keep = `Edit the first image. Keep the same person, face, skin tone, body, pose, camera angle, framing, lighting and background exactly the same. Keep every other item of clothing exactly as it is, including the chrome shield sunglasses.`;
  if (slot === 'HAIR') return `${keep} Change only the hairstyle to a ${item.desc}, keeping the natural hair colour. Photorealistic street style photo.`;
  const verb = slot === 'BAG' ? 'carried in one hand' : 'worn naturally and fitted to ' + who;
  return `${keep} Replace only the ${SLOT_NOUN[slot]} with the ${item.desc} shown in the second image, ${verb}. Photorealistic street style photo.`;
}

export function lookTree() {
  const out = [];
  for (const c of CLIENTS) {
    let level = [''];
    c.slots.forEach((slot, depth) => {
      const picks = picksFor(slot);
      const next = [];
      for (const prefix of level) {
        for (const code of ['D', 'A', 'B']) {
          const codes = prefix + code;
          const item = picks[code];
          out.push({
            id: `look_${c.id}_${codes}`,
            file: `looks/${c.id}/${codes}.webp`,
            size: 'portrait916',
            seed: c.seed + depth,
            base: prefix ? `look_${c.id}_${prefix}` : `${c.id}_clay`,
            itemRef: slot === 'HAIR' ? null : `item_${item.id}`,
            prompt: lookPrompt(c, slot, item),
            depth,
          });
          next.push(codes);
        }
      }
      level = next;
    });
  }
  return out;
}

// ---------------------------------------------------------------- voice lines
export const VOICES = {
  kryssy: 'Woman, mid-50s. Mid-Atlantic glamour, low and purring, slow, amused, bone-dry. A pageant queen turned talk-show host. Never shouts; the menace is in the pauses.',
  bree: 'Woman, 34. Sugary Southern US accent, bright and sweet, every compliment lands as an insult.',
  margaux: 'Woman, 52. French accent, clipped, unimpressed, slightly bored.',
  tiffani: 'Woman, 27. Fast California influencer, vocal fry, upspeak, half-laughing.',
  desmond: 'Man, 41. Booming theatrical British stage voice, huge dynamics, gasps.',
  carol: 'Woman, 61. Cheerful Midwestern US, passive-aggressive sing-song.',
  jade: 'Woman, 23. Young London accent, giddy, fast, nervous laugh.',
  valentina: 'Woman, 41. Italian accent, warm, smoky, dramatic.',
  kenji: 'Man, 26. American, laid-back, dry, low energy, confident.',
  gigi: 'Woman, 19. Posh London, bored, vocal fry, drawn-out vowels.',
};

// Gemini TTS preset voice per character (Runware google:gemini@3.8-flash-tts). The VOICES text above
// is sent as settings.style, so each character keeps one voice and the direction on every line.
export const TTS_MODEL = 'google:gemini@3.8-flash-tts';
export const TTS_VOICE = {
  kryssy: 'Gacrux',         // mature female
  bree: 'Laomedeia',        // upbeat female
  margaux: 'Erinome',       // clear female
  tiffani: 'Zephyr',        // bright female
  desmond: 'Algenib',       // gravelly male
  carol: 'Sulafat',         // warm female
  jade: 'Leda',             // youthful female
  valentina: 'Pulcherrima', // forward female
  kenji: 'Zubenelgenubi',   // casual male
  gigi: 'Callirrhoe',       // easy-going female
};

export const AUDIO = [
  // Show open
  { id: 'vo_kryssy_welcome', voice: 'kryssy', still: 'kryssy_studio', when: 'First launch, show open',
    text: "Well, well. Look who made it. Welcome to Queen of the Runway, darling. I'm Kryssy Kaye. Former Miss Galaxia, current legend. Five designers, one crown, and absolutely no mercy. Impress me, and you strut another day. Bore me... and it's the gutter. No pressure." },
  { id: 'vo_bree_intro', voice: 'bree', still: 'bree', when: 'Show open: meet the competition',
    text: "Hey y'all, I'm Bree! I just love meeting new designers. And bless your heart, you look so... brave." },
  { id: 'vo_margaux_intro', voice: 'margaux', still: 'margaux', when: 'Show open: meet the competition',
    text: 'Margaux Delacroix. Paris. I have dressed duchesses. And this? This is all very... provincial.' },
  { id: 'vo_tiffani_intro', voice: 'tiffani', still: 'tiffani', when: 'Show open: meet the competition',
    text: "No because hi, I'm Tiffani, and I'm filming literally everything. Hashtag main character. Hashtag... not you." },
  { id: 'vo_desmond_intro', voice: 'desmond', still: 'desmond', when: 'Show open: meet the competition',
    text: 'Desmond Pryce. I have waited my entire life for this moment, and I simply cannot with anyone standing in my light.' },
  { id: 'vo_carol_intro', voice: 'carol', still: 'carol', when: 'Show open: meet the competition',
    text: "Hi! Carol. Grandma of four, PTA president twelve years running. I'm just here to have fun. And win. Just a thought!" },
  // Challenge 1
  { id: 'vo_kryssy_ch1_intro', voice: 'kryssy', still: 'kryssy_studio', when: 'Challenge 1 start',
    text: "Challenge one: Fashion Week. Four models, four cities, and the street style photographers are starving. Study each model's mood board, darling. It's practically a cheat sheet. Oh, and our sponsor insists every look wears their Chrome Shield sunglasses. Non-negotiable. Make it work." },
  { id: 'vo_jade_intro', voice: 'jade', still: 'jade_selfie', when: 'Client 1 intro',
    text: "Okay, hi! I'm Jade. It's my first Paris Fashion Week and I'm literally shaking. The photographers outside the shows decide who gets noticed, so I need something that screams future supermodel. Sharp, shiny, a little bit scary. Please don't put me in jeans." },
  { id: 'vo_bree_react', voice: 'bree', still: 'bree', when: 'After Client 1',
    text: "Oh, I saw your look for that sweet little model, sugar. It was so... memorable. Some people just aren't afraid of anything, are they?" },
  { id: 'vo_valentina_intro', voice: 'valentina', still: 'valentina_selfie', when: 'Client 2 intro',
    text: 'Ciao. Valentina. Twenty years ago I closed every show in Milan. Then I disappeared. Tomorrow I come back, and I want them to forget every girl who replaced me. Silver. Liquid. Like a mirror. Let them see themselves... and cry.' },
  { id: 'vo_kenji_intro', voice: 'kenji', still: 'kenji_selfie', when: 'Client 3 intro',
    text: 'Yo. Kenji. New York, menswear. Everyone out here is wearing the same black coat, and I refuse. I want metal. I want people to squint. Make me look like the future showed up early.' },
  { id: 'vo_tiffani_react', voice: 'tiffani', still: 'tiffani', when: 'After Client 3',
    text: "No because I already posted your last look, and the comments are... a lot. Hashtag drama. Kidding! Unless?" },
  { id: 'vo_gigi_intro', voice: 'gigi', still: 'gigi_selfie', when: 'Client 4 intro',
    text: "Ugh, hi. I'm Gigi. My dad's in a band, so everyone thinks I only got here because of him. Which is rude. And also true. Anyway, I need a look that makes it about me. Sparkly. Expensive. Nothing my mum would wear." },
  // Verdicts (play on the results screen)
  { id: 'vo_kryssy_slay', voice: 'kryssy', still: 'kryssy_judge', when: 'Result: 3 stars', text: 'Slay, queen. Slay.' },
  { id: 'vo_kryssy_mid', voice: 'kryssy', still: 'kryssy_judge', when: 'Result: 2 stars', text: "Hmm. It's giving... mid." },
  { id: 'vo_kryssy_basic', voice: 'kryssy', still: 'kryssy_judge', when: 'Result: 0-1 stars', text: 'Oh, darling. Basic. Bitch.' },
  // Progression
  { id: 'vo_kryssy_bribe', voice: 'kryssy', still: 'kryssy_judge', when: 'After paying gems to bribe the judges',
    text: "An envelope? For me? How... thoughtful. The judges have reconsidered. Don't make it a habit. Or do." },
  { id: 'vo_kryssy_ch1_win', voice: 'kryssy', still: 'kryssy_studio', when: 'Challenge 1 star gate cleared',
    text: "Well. Fashion Week survived you, and frankly, so did I. You're through, darling. Don't get comfortable." },
  { id: 'vo_kryssy_ch2_teaser', voice: 'kryssy', still: 'kryssy_rodeo', when: 'Challenge 2 teaser (end of prototype)',
    text: 'Next week: Rodeo Drive. Billionaires, black cards, and zero patience. Pack your sunglasses. Actually... keep ours.' },
];
