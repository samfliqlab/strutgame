// Strut: Queen of The Runway — prototype asset definitions (Challenge 1 + Challenge 2 teaser).
// Single source of truth for: the Klein render script, ASSETS.md, and the artifact build.

export const SIZES = {
  portrait916: [768, 1360], // clips, clays, looks (matches the 9:16 clay UI)
  square: [1024, 1024],     // item thumbnails, haul art, mood board inspo
  landscape: [1360, 768],   // challenge cards
};

// ---------------------------------------------------------------- items
// Every level has its own wardrobe, so each Client has a distinct palette and style.
// Each slot offers up to 6 picks, identified by a one-letter code (look file names use them):
//   D, E = Designer (from the Haul)   A, C = good Basic   F = okay Basic   B = weak Basic
// Fashion Week Clients show all six (DEABCF); the tutorial shows three (DAB).
export const SLOT_NOUN = {
  TOP: 'top', TROUSERS: 'trousers', SHOES: 'shoes', BAG: 'bag',
  DRESS: 'dress', JACKET: 'jacket', SKIRT: 'skirt', HAIR: 'hairstyle',
};

const I = (id, slot, tier, name, desc) => ({ id, slot, tier, name, desc });
export const ITEMS = [
  // Sponsor item: every Fashion Week guest must wear it (locked, already on the clay)
  I('oop_chrome_shields', 'SHADES', 'oop', 'Liquid Chrome Sunglasses', 'futuristic wraparound shield sunglasses with a mirrored chrome lens'),

  // ---- Kryssy (tutorial): red-carpet glamour — scarlet, black, gold
  I('k_scarlet_gown', 'DRESS', 'designer', 'Scarlet Sequin Gown', 'floor-length scarlet red sequin gown with a plunging neckline and long sleeves'),
  I('k_crystal_stilettos', 'SHOES', 'designer', 'Crystal Stilettos', 'pointed stiletto heels covered in sparkling clear crystals'),
  I('k_gold_box_clutch', 'BAG', 'designer', 'Gold Box Clutch', 'small polished gold metal box clutch with a jewelled clasp'),
  I('k_hollywood_waves', 'HAIR', 'designer', 'Hollywood Waves', 'glossy sculpted old-Hollywood waves with a deep side part'),

  // ---- Jade (Paris): edgy future supermodel — black, red, chrome
  I('j_red_vinyl_corset', 'TOP', 'designer', 'Red Vinyl Corset', 'glossy red vinyl corset top with chrome hook fastenings down the front'),
  I('j_chain_halter', 'TOP', 'designer', 'Chain Halter', 'cropped halter top made of shiny polished silver metal chainmail links, liquid-metal sheen, high neck'),
  I('j_patent_flares', 'TROUSERS', 'designer', 'Patent Flares', 'high-waisted high-shine black patent leather flared trousers'),
  I('j_mercury_wideleg', 'TROUSERS', 'designer', 'Mercury Wide-Legs', 'high-waisted floor-length wide-leg trousers in fluid molten-silver metallic satin'),
  I('j_mirror_platforms', 'SHOES', 'designer', 'Mirror Platforms', 'chunky platform knee-high boots in mirror-chrome silver patent leather'),
  I('j_red_stilettos', 'SHOES', 'designer', 'Red Patent Stilettos', 'glossy cherry-red patent pointed stiletto pumps'),
  I('j_bubble_bag', 'BAG', 'designer', 'Chrome Bubble Bag', 'small rounded mirror-silver clutch with puffed quilted bubbles and a slim chain strap'),
  I('j_red_box_clutch', 'BAG', 'designer', 'Red Box Clutch', 'small rigid glossy red patent box clutch with a chrome handle'),

  // ---- Valentina (Milan): old-Hollywood comeback — gold, ivory, emerald
  I('v_molten_gold_gown', 'DRESS', 'designer', 'Molten Gold Gown', 'bias-cut floor-length gown in liquid gold satin with a cowl neckline'),
  I('v_emerald_column', 'DRESS', 'designer', 'Emerald Column', 'floor-length emerald green velvet one-shoulder column gown'),
  I('v_gold_mules', 'SHOES', 'designer', 'Gold Mirror Mules', 'sculptural mirror-gold heeled mules'),
  I('v_crystal_sandals', 'SHOES', 'designer', 'Crystal Sandals', 'strappy high-heeled sandals with crystal-covered straps'),
  I('v_gold_minaudiere', 'BAG', 'designer', 'Gold Minaudière', 'small sculpted gold metal evening clutch shaped like a shell'),
  I('v_pearl_bag', 'BAG', 'designer', 'Pearl Bag', 'small top-handle bag covered entirely in ivory pearls'),
  I('v_hollywood_waves', 'HAIR', 'designer', 'Screen Siren Waves', 'glossy sculpted old-Hollywood waves with a deep side part'),
  I('v_jewelled_chignon', 'HAIR', 'designer', 'Jewelled Chignon', 'sleek low chignon decorated with sparkling crystal hair pins'),

  // ---- Kenji (New York): future streetwear — cobalt, neon lime, silver
  I('n_silver_puffer', 'JACKET', 'designer', 'Silver Puffer', 'oversized high-shine silver puffer jacket'),
  I('n_cobalt_trench', 'JACKET', 'designer', 'Cobalt Tech Trench', 'long cobalt blue technical trench coat with reflective seams'),
  I('n_reflective_cargos', 'TROUSERS', 'designer', 'Reflective Cargos', 'wide silver reflective cargo trousers with many pockets'),
  I('n_lime_track', 'TROUSERS', 'designer', 'Lime Track Pants', 'neon lime green technical track pants with zipped ankles'),
  I('n_chrome_sneakers', 'SHOES', 'designer', 'Chrome Sneakers', 'chunky mirror-chrome silver sneakers with thick soles'),
  I('n_cobalt_boots', 'SHOES', 'designer', 'Cobalt Combat Boots', 'glossy cobalt blue lace-up combat boots'),
  I('n_chrome_sling', 'BAG', 'designer', 'Chrome Sling', 'mirror-chrome crossbody sling bag with a black strap'),
  I('n_lime_tote', 'BAG', 'designer', 'Neon Tote', 'structured neon lime green patent tote bag'),

  // ---- Gigi (London): Y2K it-girl — hot pink, baby blue, holographic
  I('g_pink_bandeau', 'TOP', 'designer', 'Pink Sequin Bandeau', 'hot pink sequin bandeau top'),
  I('g_holo_bustier', 'TOP', 'designer', 'Holo Bustier', 'iridescent holographic bustier top'),
  I('g_disco_mini', 'SKIRT', 'designer', 'Disco Mini', 'high-waisted mini skirt densely covered in mirror-silver sequins'),
  I('g_feather_mini', 'SKIRT', 'designer', 'Feather Mini', 'hot pink mini skirt covered in fluffy feathers'),
  I('g_pink_platforms', 'SHOES', 'designer', 'Pink Platforms', 'towering hot pink patent platform heels'),
  I('g_holo_boots', 'SHOES', 'designer', 'Holo Knee Boots', 'iridescent holographic knee-high heeled boots'),
  I('g_butterfly_updo', 'HAIR', 'designer', 'Butterfly Updo', 'playful twisted updo held with lots of small sparkly butterfly clips'),
  { ...I('g_bubblegum_waves', 'HAIR', 'designer', 'Bubblegum Waves', 'long glossy waves dyed bubblegum pink'), dyed: true },

  // ---- Basics (shared wardrobe)
  I('b_lbd', 'DRESS', 'basic', 'Little Black Dress', 'simple black knee-length sleeveless shift dress'),
  I('b_floral_sun', 'DRESS', 'basic', 'Floral Sundress', 'yellow floral-print cotton midi sundress'),
  I('b_black_slip', 'DRESS', 'basic', 'Black Satin Slip', 'black satin midi slip dress with thin straps'),
  I('b_ivory_midi', 'DRESS', 'basic', 'Ivory Silk Midi', 'ivory silk midi dress with a draped neckline'),
  I('b_navy_wrap', 'DRESS', 'basic', 'Navy Wrap Dress', 'navy blue jersey knee-length wrap dress'),
  I('b_white_shirt', 'TOP', 'basic', 'Crisp White Shirt', 'classic white cotton button-up shirt'),
  I('b_black_tank', 'TOP', 'basic', 'Black Rib Tank', 'fitted black ribbed knit tank top'),
  I('b_red_stripe_tee', 'TOP', 'basic', 'Red Stripe Tee', 'red and white striped cotton t-shirt'),
  I('b_grey_tee', 'TOP', 'basic', 'Grey Marl Tee', 'plain grey marl cotton crew-neck t-shirt'),
  I('b_baby_tee', 'TOP', 'basic', 'Baby Blue Tee', 'cropped baby blue fitted t-shirt'),
  I('b_pastel_cardi', 'TOP', 'basic', 'Lilac Cardigan', 'cropped lilac knit cardigan buttoned up'),
  I('b_black_trouser', 'TROUSERS', 'basic', 'Black Tailored', 'black high-waisted tailored straight-leg trousers'),
  I('b_leather_pants', 'TROUSERS', 'basic', 'Black Leather Pants', 'slim black leather trousers'),
  I('b_grey_wool', 'TROUSERS', 'basic', 'Grey Wool Trousers', 'charcoal grey wool pleated trousers'),
  I('b_khaki_chinos', 'TROUSERS', 'basic', 'Khaki Chinos', 'plain khaki cotton chino trousers'),
  I('b_light_jeans', 'TROUSERS', 'basic', 'Light-Wash Jeans', 'light-wash blue straight-leg denim jeans'),
  I('b_black_pumps', 'SHOES', 'basic', 'Black Pumps', 'black leather pointed-toe pumps'),
  I('b_ankle_boots', 'SHOES', 'basic', 'Black Ankle Boots', 'sleek black leather heeled ankle boots'),
  I('b_brown_loafers', 'SHOES', 'basic', 'Brown Loafers', 'brown leather penny loafers'),
  I('b_canvas_sneaks', 'SHOES', 'basic', 'Canvas Sneakers', 'white low-top canvas sneakers'),
  I('b_black_strappy', 'SHOES', 'basic', 'Black Strappy Heels', 'black strappy high-heeled sandals'),
  I('b_champagne_pumps', 'SHOES', 'basic', 'Champagne Pumps', 'champagne satin pointed pumps'),
  I('b_tan_wedges', 'SHOES', 'basic', 'Tan Wedges', 'tan espadrille wedge sandals'),
  I('b_pool_slides', 'SHOES', 'basic', 'Pool Slides', 'black rubber pool slide sandals'),
  I('b_black_derbies', 'SHOES', 'basic', 'Black Derbies', 'polished black leather derby shoes'),
  I('b_white_sneakers', 'SHOES', 'basic', 'White Leather Sneakers', 'minimal white leather sneakers'),
  I('b_white_gogo', 'SHOES', 'basic', 'White Go-Go Boots', 'white patent go-go boots'),
  I('b_ballet_flats', 'SHOES', 'basic', 'Ballet Flats', 'pale pink ballet flats'),
  I('b_black_tote', 'BAG', 'basic', 'Black Leather Tote', 'structured black leather tote bag'),
  I('b_black_mini_bag', 'BAG', 'basic', 'Black Mini Bag', 'small black leather shoulder bag with a gold clasp'),
  I('b_straw_tote', 'BAG', 'basic', 'Straw Tote', 'woven natural straw beach tote bag'),
  I('b_denim_xbody', 'BAG', 'basic', 'Denim Crossbody', 'small blue denim crossbody bag'),
  I('b_satin_clutch', 'BAG', 'basic', 'Black Satin Clutch', 'small black satin evening clutch'),
  I('b_ivory_clutch', 'BAG', 'basic', 'Ivory Envelope Clutch', 'ivory leather envelope clutch'),
  I('b_tan_shoulder', 'BAG', 'basic', 'Tan Shoulder Bag', 'tan leather shoulder bag'),
  I('b_canvas_tote', 'BAG', 'basic', 'Canvas Tote', 'plain beige canvas tote bag'),
  I('b_black_backpack', 'BAG', 'basic', 'Black Backpack', 'sleek black nylon backpack'),
  I('b_leather_biker', 'JACKET', 'basic', 'Leather Biker', 'black leather biker jacket with silver zips'),
  I('b_navy_peacoat', 'JACKET', 'basic', 'Navy Peacoat', 'double-breasted navy wool peacoat'),
  I('b_windbreaker', 'JACKET', 'basic', 'Beige Windbreaker', 'beige zip-up nylon windbreaker jacket'),
  I('b_denim_jacket', 'JACKET', 'basic', 'Denim Jacket', 'classic mid-blue denim trucker jacket'),
  I('b_leather_mini', 'SKIRT', 'basic', 'Leather Mini', 'black leather mini skirt'),
  I('b_blue_satin_skirt', 'SKIRT', 'basic', 'Baby Blue Satin Skirt', 'baby blue satin bias-cut midi skirt'),
  I('b_denim_midi', 'SKIRT', 'basic', 'Denim Midi', 'mid-blue denim A-line midi skirt'),
  I('b_plaid_pleat', 'SKIRT', 'basic', 'Plaid Pleats', 'red and green plaid pleated knee-length skirt'),
  I('b_blowout', 'HAIR', 'basic', 'Glossy Blowout', 'voluminous glossy shoulder-length blowout'),
  I('b_low_bun', 'HAIR', 'basic', 'Sleek Low Bun', 'sleek polished low bun with a center part'),
  I('b_middle_part', 'HAIR', 'basic', 'Sleek Middle Part', 'long sleek straight hair with a center part'),
  I('b_braid_crown', 'HAIR', 'basic', 'Braided Crown', 'braid wrapped around the head like a crown'),
  I('b_pigtails', 'HAIR', 'basic', 'Braided Pigtails', 'two loose braided pigtails'),
  I('b_messy_bun', 'HAIR', 'basic', 'Messy Bun', 'loose messy top bun with flyaways'),
];

// ---------------------------------------------------------------- clients (Challenge 1: Fashion Week)
// slots: 4 free slots in unlock order. picks: which pick codes each slot offers.
// wardrobe: slot -> item ids in pick-code order D, E, A, C, F, B (the tutorial uses D, A, B).
// sponsor: wears the Liquid Chrome Sunglasses (already on the clay).
const W = (codes, ...rows) => Object.fromEntries(rows.map(([slot, ...ids]) => [slot, Object.fromEntries([...codes].map((c, i) => [c, ids[i]]))]));
const SIX = 'DEACFB';

export const CLIENTS = [
  {
    id: 'jade', name: 'Jade Okafor', age: 23, city: 'Paris', seed: 1101, picks: 'DEABCF', sponsor: true,
    style: 'Edgy future supermodel: black, red and chrome',
    look: 'a very tall young Black British woman, 23, with short natural curls, minimal makeup and a gap-toothed smile',
    selfieScene: 'wearing an oversized grey hoodie, taking a handheld selfie on a Paris street lined with cream Haussmann buildings, excited and nervous',
    clayScene: 'on a Paris street outside a grand stone fashion-show venue, cream Haussmann buildings and street-style photographers blurred behind',
    clayOutfit: 'a fitted plain taupe crew-neck t-shirt, slim plain taupe trousers, simple taupe sneakers, and she carries a plain taupe tote bag',
    slots: ['TOP', 'TROUSERS', 'SHOES', 'BAG'],
    wardrobe: W(SIX,
      ['TOP', 'j_red_vinyl_corset', 'j_chain_halter', 'b_black_tank', 'b_white_shirt', 'b_red_stripe_tee', 'b_grey_tee'],
      ['TROUSERS', 'j_patent_flares', 'j_mercury_wideleg', 'b_black_trouser', 'b_leather_pants', 'b_khaki_chinos', 'b_light_jeans'],
      ['SHOES', 'j_mirror_platforms', 'j_red_stilettos', 'b_black_pumps', 'b_ankle_boots', 'b_brown_loafers', 'b_canvas_sneaks'],
      ['BAG', 'j_bubble_bag', 'j_red_box_clutch', 'b_black_mini_bag', 'b_black_tote', 'b_straw_tote', 'b_denim_xbody']),
    inspo: [
      'Street style photograph, a model striding past a Paris fashion-show venue in a glossy red vinyl corset and black patent flared trousers, cropped at the shoulders, camera flash, motion blur',
      'Close detail photograph of mirror-chrome platform boots and a chrome bubble clutch on wet cobblestones at night, flash photography',
    ],
  },
  {
    id: 'valentina', name: 'Valentina Russo', age: 41, city: 'Milan', seed: 2202, picks: 'DEABCF', sponsor: true, hairColour: 'dark brown',
    style: 'Old-Hollywood comeback: gold, ivory and emerald',
    look: 'an elegant Italian woman, 41, with olive skin, long dark brown hair, strong brows and faint laugh lines',
    selfieScene: 'wearing a cream cashmere sweater, taking a handheld selfie at a café table in a Milan piazza with the cathedral spires behind her, wistful smile',
    clayScene: 'in the glass-roofed Galleria in Milan, mosaic floor, ornate arcades and shoppers blurred behind',
    clayOutfit: 'a plain taupe sleeveless midi dress, simple taupe flats, she carries a plain taupe tote bag, and her hair is pulled back in a plain low ponytail',
    slots: ['DRESS', 'SHOES', 'BAG', 'HAIR'],
    wardrobe: W(SIX,
      ['DRESS', 'v_molten_gold_gown', 'v_emerald_column', 'b_black_slip', 'b_ivory_midi', 'b_navy_wrap', 'b_floral_sun'],
      ['SHOES', 'v_gold_mules', 'v_crystal_sandals', 'b_black_strappy', 'b_champagne_pumps', 'b_tan_wedges', 'b_pool_slides'],
      ['BAG', 'v_gold_minaudiere', 'v_pearl_bag', 'b_satin_clutch', 'b_ivory_clutch', 'b_tan_shoulder', 'b_canvas_tote'],
      ['HAIR', 'v_hollywood_waves', 'v_jewelled_chignon', 'b_blowout', 'b_low_bun', 'b_braid_crown', 'b_messy_bun']),
    inspo: [
      'Editorial photograph of a liquid gold satin gown pooling on a marble floor, the wearer cropped at the waist, warm window light',
      'Old-Hollywood style photograph of a woman with glossy sculpted waves and a pearl evening bag, seen from behind in an ornate Milan arcade, golden evening light',
    ],
  },
  {
    id: 'kenji', name: 'Kenji Tanaka', age: 26, city: 'New York', seed: 3303, picks: 'DEABCF', sponsor: true,
    style: 'Future streetwear: cobalt, neon lime and silver',
    look: 'a Japanese man, 26, lean model build, black hair in a messy middle part, silver ear cuff',
    selfieScene: 'wearing a black hoodie, taking a handheld selfie on a SoHo street with cast-iron buildings and fire escapes, dry half-smile',
    clayScene: 'on a SoHo street in New York with cast-iron facades, fire escapes and yellow cabs blurred behind',
    clayOutfit: 'a plain taupe zip jacket over a plain taupe t-shirt, slim plain taupe trousers, simple taupe sneakers, and he carries a plain taupe tote bag',
    slots: ['JACKET', 'TROUSERS', 'SHOES', 'BAG'],
    wardrobe: W(SIX,
      ['JACKET', 'n_silver_puffer', 'n_cobalt_trench', 'b_leather_biker', 'b_navy_peacoat', 'b_windbreaker', 'b_denim_jacket'],
      ['TROUSERS', 'n_reflective_cargos', 'n_lime_track', 'b_black_trouser', 'b_grey_wool', 'b_khaki_chinos', 'b_light_jeans'],
      ['SHOES', 'n_chrome_sneakers', 'n_cobalt_boots', 'b_black_derbies', 'b_white_sneakers', 'b_brown_loafers', 'b_canvas_sneaks'],
      ['BAG', 'n_chrome_sling', 'n_lime_tote', 'b_black_tote', 'b_black_backpack', 'b_straw_tote', 'b_denim_xbody']),
    inspo: [
      'Street style photograph, a male model in an oversized high-shine silver puffer jacket and neon lime track pants crossing a New York street, cropped at the chin, flash photography',
      'Detail photograph of chunky mirror-chrome sneakers and cobalt blue trousers on a subway platform, motion blur',
    ],
  },
  {
    id: 'gigi', name: 'Gigi Baptiste', age: 19, city: 'London', seed: 4404, picks: 'DEABCF', sponsor: true, hairColour: 'honey blonde',
    style: 'Y2K it-girl: hot pink, baby blue and holographic',
    look: 'a young woman, 19, long honey-blonde hair, freckles, a bored glamorous pout',
    selfieScene: 'wearing an oversized vintage black t-shirt with no logos, taking a handheld selfie in the back seat of a London black cab, unimpressed',
    clayScene: 'on a Notting Hill street in London with pastel townhouses and wrought-iron railings blurred behind',
    clayOutfit: 'a fitted plain taupe t-shirt, a plain taupe midi skirt, simple taupe flats, and her hair is pulled back in a plain low ponytail',
    slots: ['TOP', 'SKIRT', 'SHOES', 'HAIR'],
    wardrobe: W(SIX,
      ['TOP', 'g_pink_bandeau', 'g_holo_bustier', 'b_baby_tee', 'b_black_tank', 'b_pastel_cardi', 'b_grey_tee'],
      ['SKIRT', 'g_disco_mini', 'g_feather_mini', 'b_leather_mini', 'b_blue_satin_skirt', 'b_denim_midi', 'b_plaid_pleat'],
      ['SHOES', 'g_pink_platforms', 'g_holo_boots', 'b_white_gogo', 'b_black_pumps', 'b_ballet_flats', 'b_canvas_sneaks'],
      ['HAIR', 'g_butterfly_updo', 'g_bubblegum_waves', 'b_blowout', 'b_middle_part', 'b_pigtails', 'b_messy_bun']),
    inspo: [
      'Street style photograph in London, a young woman in a hot pink sequin bandeau and a silver sequin mini skirt, cropped at the shoulders, flash photography, night',
      'Y2K style photograph of hot pink patent platform heels and a holographic bag on a pastel pink background, glossy, playful',
    ],
  },
];

// Tutorial: the player styles Kryssy herself in her studio (3 picks per slot, no sponsor item).
export const TUTORIAL = {
  id: 'kryssy', name: 'Kryssy Kaye', age: 54, city: 'Her studio', seed: 5505, picks: 'DAB', sponsor: false, hairColour: 'champagne blonde',
  style: 'Red-carpet glamour: scarlet, black and gold',
  slots: ['DRESS', 'SHOES', 'BAG', 'HAIR'],
  wardrobe: W('DAB',
    ['DRESS', 'k_scarlet_gown', 'b_lbd', 'b_floral_sun'],
    ['SHOES', 'k_crystal_stilettos', 'b_black_pumps', 'b_canvas_sneaks'],
    ['BAG', 'k_gold_box_clutch', 'b_satin_clutch', 'b_denim_xbody'],
    ['HAIR', 'k_hollywood_waves', 'b_blowout', 'b_messy_bun']),
};
export const LEVELS = [TUTORIAL, ...CLIENTS];

export const itemById = (id) => ITEMS.find((i) => i.id === id);
/** Map of pick code -> item for one level's slot, e.g. { D, E, A, B, C, F }. */
export function picksFor(level, slot) {
  const w = level.wardrobe[slot];
  return Object.fromEntries(Object.entries(w).map(([code, id]) => [code, itemById(id)]));
}
/** Designer item ids that belong to a level (what a Haul opened from that level draws from). */
export const designerIdsFor = (level) => Object.values(level.wardrobe).flatMap((w) => Object.values(w)).filter((id) => itemById(id).tier === 'designer');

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

  // Tutorial: Kryssy's clay (she's the first "client")
  { id: 'kryssy_clay', file: 'clients/kryssy_clay.webp', size: 'portrait916', refs: ['kryssy_studio'], use: 'Tutorial clay: Kryssy in her studio',
    prompt: "Full-body photograph of the same glamorous woman in her mid-fifties as in the image: keep her face, age, champagne-blonde hair colour, red lips and dramatic makeup exactly. She stands centered facing the camera with one hand on her hip, the whole body visible from head to shoes, feet in the lower fifth of the frame, in her glamorous private design studio: a gold-framed mirror, a velvet sofa, rails of couture gowns and framed magazine covers blurred behind. She wears a plain taupe sleeveless midi dress and simple taupe flats, carries a plain taupe tote bag, and her voluminous champagne-blonde hair is pulled back into a plain low ponytail. All clothing is plain and untextured. Soft studio light, photorealistic." },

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
  IMAGES.push({ id: `item_${it.id}`, file: `items/${it.id}.webp`, size: 'square', use: `Item card: ${it.name} (${it.tier}, ${it.slot})`,
    prompt: it.slot === 'HAIR' ? HAIR_THUMB(it.desc) : THUMB(it.desc) });
}

// ---------------------------------------------------------------- look renders (prefix tree per client)
// look id: `${client}/${codes}` where codes is the string of picks so far, e.g. "DA" = Designer in slot 1, Basic A in slot 2.
// Step k = edit of the previous shot (clay for k=1) + the new item thumbnail (hair: text only).
export function lookPrompt(client, slot, item) {
  const who = client.id === 'kenji' ? 'him' : 'her';
  const keep = `Edit the first image. Keep the same person, face, skin tone, body, pose, camera angle, framing, lighting and background exactly the same. Keep every other item of clothing exactly as it is${client.sponsor ? ', including the chrome shield sunglasses' : ''}.`;
  if (slot === 'HAIR') {
    // Hair edits used to drift the hair colour (and the face with it), so name the colour explicitly.
    const colour = item.dyed ? '' : ` The hair colour must stay ${client.hairColour}.`;
    return `${keep} Keep the exact same face, age and makeup. Change only the hairstyle to a ${item.desc}.${colour} Photorealistic ${client.sponsor ? 'street style' : 'fashion'} photo.`;
  }
  const verb = slot === 'BAG' ? 'carried in one hand' : 'worn naturally and fitted to ' + who;
  return `${keep} Replace only the ${SLOT_NOUN[slot]} with the ${item.desc} shown in the second image, ${verb}. Photorealistic ${client.sponsor ? 'street style' : 'fashion'} photo.`;
}

export function lookTree() {
  const out = [];
  for (const c of LEVELS) {
    let level = [''];
    c.slots.forEach((slot, depth) => {
      const picks = picksFor(c, slot);
      const next = [];
      for (const prefix of level) {
        for (const code of c.picks) {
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
  { id: 'vo_kryssy_welcome', voice: 'kryssy', still: 'kryssy_studio', when: 'First launch, before the tutorial',
    text: "Well, well. Look who made it. You think you're good enough to compete on Queen of the Runway? You must be crazy, darling. This is the number one, most competitive fashion show in the world. If you want a spot, you'll have to show me what you've got. So... why don't you start with me?" },
  { id: 'vo_kryssy_competition', voice: 'kryssy', still: 'kryssy_studio', when: 'After Fashion Week Client 1, before the competitor intros',
    text: "Well! Not bad for a first try. But don't think you'll just slide through and snatch my crown, darling. It's time to meet your competition." },
  { id: 'vo_bree_intro', voice: 'bree', still: 'bree', when: 'After Fashion Week Client 1: meet the competition',
    text: "Hey y'all, I'm Bree! I just love meeting new designers. And bless your heart, you look so... brave." },
  { id: 'vo_margaux_intro', voice: 'margaux', still: 'margaux', when: 'After Fashion Week Client 1: meet the competition',
    text: 'Margaux Delacroix. Paris. I have dressed duchesses. And this? This is all very... provincial.' },
  { id: 'vo_tiffani_intro', voice: 'tiffani', still: 'tiffani', when: 'After Fashion Week Client 1: meet the competition',
    text: "No because hi, I'm Tiffani, and I'm filming literally everything. Hashtag main character. Hashtag... not you." },
  { id: 'vo_desmond_intro', voice: 'desmond', still: 'desmond', when: 'After Fashion Week Client 1: meet the competition',
    text: 'Desmond Pryce. I have waited my entire life for this moment, and I simply cannot with anyone standing in my light.' },
  { id: 'vo_carol_intro', voice: 'carol', still: 'carol', when: 'After Fashion Week Client 1: meet the competition',
    text: "Hi, sweetie! I'm Carol. Mother of four, PTA president, and I make a mean casserole. I pushed four kids into this world. You really think some snot-nosed little designer is taking that crown from me? Oh, honey. No." },
  // Challenge 1
  { id: 'vo_kryssy_ch1_intro', voice: 'kryssy', still: 'kryssy_studio', when: 'Fashion Week brief, straight after the tutorial',
    text: "Alright, contestant. Your first test is Fashion Week. Four clients, four chances to impress me. Pass, and you stay. Fail... and you're out. Oh, and this week's sponsor insists every guest wears their Liquid Chrome Sunglasses. Make sure your designs match." },
  { id: 'vo_jade_intro', voice: 'jade', still: 'jade_selfie', when: 'Client 1 intro',
    text: "Okay, hi! I'm Jade. It's my first Fashion Week and I'm literally shaking. The photographers outside the shows decide who gets noticed, so I need something that screams future supermodel. Sharp, shiny, a little bit scary. Please don't put me in jeans." },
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
  { id: 'vo_kryssy_basic', voice: 'kryssy', still: 'kryssy_judge', when: 'Result: 0-1 stars', text: "Oh, darling. That was... basic." },
  // Progression
  { id: 'vo_kryssy_bribe', voice: 'kryssy', still: 'kryssy_judge', when: 'After paying gems to bribe the judges',
    text: "An envelope? For me? How... thoughtful. The judges have reconsidered. Don't make it a habit. Or do." },
  { id: 'vo_kryssy_ch1_win', voice: 'kryssy', still: 'kryssy_studio', when: 'Challenge 1 star gate cleared',
    text: "Well, well. You survived Fashion Week. I knew I liked you. Don't get comfortable, darling." },
  { id: 'vo_kryssy_ch2_teaser', voice: 'kryssy', still: 'kryssy_rodeo', when: 'Challenge 2 teaser (end of prototype)',
    text: 'Next week: Rodeo Drive. Billionaires, black cards, and zero patience. Pack your sunglasses. Actually... keep ours.' },
];
