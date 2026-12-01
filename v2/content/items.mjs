// Strut V2 item library. Every piece has:
//   kind   which slots it can go in (see SLOT_KINDS)
//   tier   'designer' (from a Haul) or 'basic'
//   pool   for designer pieces: which Haul it comes from ('archive' | 'fw' | 'gala' | 'rodeo')
//   wear   'f' | 'm' | 'any'  (who it's cut for, so random picks stay plausible)
//   dials  [color, formality, complexity, whimsy], each 1-10
//   tags   brief keywords this piece hits
//   desc   how the renderer describes it (keep away from filtered words like "nude", "sheer")

// Slot label -> item kind, the noun used in prompts, and whether the piece is added (jewelry etc.)
// rather than replacing something the clay already wears.
export const SLOT_KINDS = {
  TOP: { kind: 'top', noun: 'top' },
  BLOUSE: { kind: 'top', noun: 'blouse' },
  KNIT: { kind: 'top', noun: 'sweater' },
  TROUSERS: { kind: 'trousers', noun: 'trousers' },
  SKIRT: { kind: 'skirt', noun: 'skirt' },
  DRESS: { kind: 'dress', noun: 'dress' },
  GOWN: { kind: 'dress', noun: 'gown' },
  JACKET: { kind: 'outer', noun: 'jacket' },
  COAT: { kind: 'outer', noun: 'coat' },
  CAPE: { kind: 'outer', noun: 'cape' },
  SUIT: { kind: 'suit', noun: 'suit' },
  SHOES: { kind: 'shoes', noun: 'shoes' },
  BAG: { kind: 'bag', noun: 'bag', carried: true },
  HAIR: { kind: 'hair', noun: 'hairstyle' },
  ACCESSORY: { kind: 'accessory', noun: 'accessory', add: true },
  NECKLACE: { kind: 'necklace', noun: 'necklace', add: true },
  EARRINGS: { kind: 'earrings', noun: 'earrings', add: true },
  BROOCH: { kind: 'brooch', noun: 'brooch', add: true },
  WATCH: { kind: 'watch', noun: 'watch', add: true },
  GLOVES: { kind: 'gloves', noun: 'gloves', add: true },
  SHAWL: { kind: 'wrap', noun: 'shawl', add: true },
  SCARF: { kind: 'wrap', noun: 'scarf', add: true },
  HEADPIECE: { kind: 'headpiece', noun: 'headpiece', add: true },
};

const rows = String.raw`
# id | kind | tier | pool | wear | name | c f x w | tags | desc
# ---------------------------------------------------------------- Kryssy's Archive (tutorial)
k_scarlet_column  | dress | designer | archive | f | Scarlet Column Gown | 7 9 6 3 | red,glamorous | floor-length scarlet red column gown with a sculpted neckline
k_gold_sandals    | shoes | designer | archive | f | Gold Strappy Sandals | 7 9 6 3 | gold,glamorous | gold metallic strappy high-heeled sandals
k_gold_minaudiere | bag | designer | archive | f | Gold Minaudière | 7 9 6 3 | gold,glamorous | small sculpted gold metal evening clutch
b_black_slip      | dress | basic | - | f | Black Satin Slip | 2 7 3 2 | glamorous | black satin midi slip dress with thin straps
b_red_jersey_midi | dress | basic | - | f | Red Jersey Midi | 7 5 3 3 | red | simple red jersey midi dress
b_black_pumps     | shoes | basic | - | f | Black Pumps | 2 7 3 2 | sharp | black leather pointed-toe pumps
b_beige_block     | shoes | basic | - | f | Nude Block Heels | 3 5 2 2 | - | skin-tone beige leather block-heel pumps
b_black_clutch    | bag | basic | - | f | Black Clutch | 2 8 3 2 | glamorous | small black satin evening clutch
b_red_envelope    | bag | basic | - | f | Red Envelope Bag | 7 6 3 3 | red | red leather envelope clutch bag
b_hollywood_waves | hair | basic | - | f | Old-Hollywood Waves | 5 9 6 3 | glamorous,old hollywood | glossy sculpted old-Hollywood waves with a deep side part
b_low_bun         | hair | basic | - | f | Sleek Low Bun | 3 8 2 1 | minimal | sleek polished low bun with a center part
b_blowout         | hair | basic | - | f | Blowout | 4 6 4 3 | - | voluminous glossy shoulder-length blowout

# ---------------------------------------------------------------- Fashion Week Haul
f_red_leather_corset | top | designer | fw | f | Red Leather Corset Top | 4 6 6 2 | leather,sharp | glossy red leather corset top with sharp structured seams
f_chrome_buckle_wide | trousers | designer | fw | f | Chrome-Buckle Wide-Legs | 4 6 6 2 | chrome,sharp | black wide-leg trousers with oversized chrome buckles at the hips
f_liquid_platforms   | shoes | designer | fw | any | Liquid Chrome Platforms | 4 6 6 2 | chrome,leather | mirror-chrome silver leather platform boots
f_razor_clutch       | bag | designer | fw | f | Razor Clutch | 4 6 6 2 | chrome,sharp | angular black leather clutch with a chrome blade-shaped clasp
f_gold_bias_gown     | dress | designer | fw | f | Gold Bias-Cut Gown | 6 9 6 3 | gold,satin | bias-cut floor-length gown in liquid gold satin
f_emerald_clutch     | bag | designer | fw | f | Emerald Satin Clutch | 6 9 6 3 | satin,glamorous | emerald green satin evening clutch with a gold frame
f_gold_mules         | shoes | designer | fw | f | Gold Mirror Mules | 6 9 6 3 | gold,glamorous | sculptural mirror-gold heeled mules
f_cobalt_shell       | top | designer | fw | any | Cobalt Tech-Shell Jacket | 8 2 7 6 | tech,neon | cobalt blue technical shell jacket with neon lime zips
f_silver_chunky      | shoes | designer | fw | any | Silver Chunky Sneakers | 8 2 7 6 | chunky,tech | chunky silver metallic sneakers with thick soles
f_lime_cargo         | trousers | designer | fw | any | Neon Lime Cargos | 8 2 7 6 | neon,chunky | neon lime green wide cargo trousers with many pockets
f_holo_mini          | skirt | designer | fw | f | Holographic Mini Skirt | 9 2 6 9 | holographic,glitter | iridescent holographic mini skirt
f_blue_platform_boots | shoes | designer | fw | f | Baby Blue Platform Boots | 9 2 6 9 | pink,glitter | baby blue patent platform boots with glitter soles
f_pink_sequin_bandeau | top | designer | fw | f | Pink Sequin Bandeau | 9 2 6 9 | pink,glitter | hot pink sequin bandeau top
f_holo_bag           | bag | designer | fw | f | Holo Baguette | 9 2 6 9 | holographic,pink | small iridescent holographic baguette bag
f_chrome_halter      | top | designer | fw | f | Chain Halter | 5 5 6 3 | chrome | cropped halter top of polished silver metal chainmail
f_patent_flares      | trousers | designer | fw | f | Patent Flares | 3 6 5 3 | leather | high-shine black patent leather flared trousers
f_emerald_column     | dress | designer | fw | f | Emerald Column | 6 9 5 2 | glamorous | floor-length emerald green velvet one-shoulder column gown
f_disco_mini         | skirt | designer | fw | f | Disco Mini | 7 4 6 7 | glitter,sparkle | high-waisted mini skirt covered in mirror-silver sequins
f_wet_pony           | hair | designer | fw | f | Wet-Look Pony | 4 6 5 3 | sharp | very long sleek high ponytail with a glossy wet-look finish
f_butterfly_updo     | hair | designer | fw | f | Butterfly Updo | 8 2 7 9 | glitter | twisted updo held with lots of small sparkly butterfly clips
f_chrome_sling       | bag | designer | fw | any | Chrome Sling | 6 3 5 4 | chrome,tech | mirror-chrome crossbody sling bag with a black strap
f_silver_puffer      | top | designer | fw | m | Silver Puffer Vest | 7 2 6 5 | tech | high-shine silver puffer vest
f_bleached_crop      | hair | designer | fw | m | Bleached Buzz | 7 3 4 6 | neon | bleached platinum buzz cut with a neon green streak
f_tech_backpack      | bag | designer | fw | any | Reflective Tech Pack | 7 2 6 5 | tech | reflective silver technical backpack with neon straps
f_chrome_spikes      | hair | designer | fw | m | Chrome Spikes | 7 3 6 6 | chrome | short spiky hair tipped with metallic silver
f_siren_waves        | hair | designer | fw | f | Screen Siren Waves | 6 9 6 3 | glamorous,gold | glossy sculpted screen-siren waves with a gold hair clip

# ---------------------------------------------------------------- Fashion Week basics
b_slicked_back    | hair | basic | - | any | Slicked-Back Hair | 3 6 4 2 | sharp | hair slicked straight back with a glossy finish
b_black_tank      | top | basic | - | f | Black Rib Tank | 2 4 2 2 | - | fitted black ribbed knit tank top
b_white_shirt     | top | basic | - | any | Crisp White Shirt | 2 6 3 2 | - | classic white cotton button-up shirt
b_red_stripe_tee  | top | basic | - | any | Red Stripe Tee | 6 2 3 4 | red | red and white striped cotton t-shirt
b_grey_tee        | top | basic | - | any | Grey Marl Tee | 1 1 1 2 | - | plain grey marl cotton crew-neck t-shirt
b_leather_jacket_top | top | basic | - | any | Black Leather Shirt | 3 6 5 2 | leather,sharp | black leather button-up shirt
b_black_trouser   | trousers | basic | - | any | Black Tailored | 2 6 3 2 | sharp | black high-waisted tailored straight-leg trousers
b_leather_pants   | trousers | basic | - | any | Black Leather Pants | 3 6 5 2 | leather | slim black leather trousers
b_khaki_chinos    | trousers | basic | - | any | Khaki Chinos | 2 3 1 2 | - | plain khaki cotton chino trousers
b_light_jeans     | trousers | basic | - | any | Light-Wash Jeans | 3 1 2 3 | - | light-wash blue straight-leg denim jeans
b_track_pants     | trousers | basic | - | any | Black Track Pants | 6 2 6 5 | tech | black technical track pants with reflective stripes
b_ankle_boots     | shoes | basic | - | f | Black Ankle Boots | 2 6 4 2 | leather,sharp | sleek black leather heeled ankle boots
b_brown_loafers   | shoes | basic | - | any | Brown Loafers | 2 5 2 2 | - | brown leather penny loafers
b_canvas_sneaks   | shoes | basic | - | any | Canvas Sneakers | 2 1 1 3 | - | white low-top canvas sneakers
b_white_sneakers  | shoes | basic | - | any | White Leather Sneakers | 2 3 2 2 | minimal | minimal white leather sneakers
b_trail_sneakers  | shoes | basic | - | any | Neon Trail Sneakers | 8 2 7 6 | neon,chunky | chunky trail sneakers in neon lime and black
b_black_mini_bag  | bag | basic | - | f | Black Mini Bag | 2 6 3 2 | leather | small black leather shoulder bag with a gold clasp
b_black_tote      | bag | basic | - | any | Black Leather Tote | 2 5 2 2 | leather | structured black leather tote bag
b_straw_tote      | bag | basic | - | any | Straw Tote | 3 2 3 4 | - | woven natural straw beach tote bag
b_denim_xbody     | bag | basic | - | any | Denim Crossbody | 3 2 2 3 | - | small blue denim crossbody bag
b_black_crossbody | bag | basic | - | any | Black Crossbody Bag | 8 2 7 6 | tech | black nylon technical crossbody bag with neon straps
b_ivory_pumps     | shoes | basic | - | f | Ivory Pointed Pumps | 6 9 6 3 | glamorous | ivory satin pointed pumps
b_champagne_slip  | dress | basic | - | f | Champagne Slip Dress | 5 8 4 3 | satin | champagne satin bias-cut slip dress
b_navy_wrap       | dress | basic | - | f | Navy Wrap Dress | 3 5 3 2 | - | navy blue jersey knee-length wrap dress
b_floral_sun      | dress | basic | - | f | Floral Sundress | 6 2 4 6 | - | yellow floral-print cotton midi sundress
b_satin_clutch    | bag | basic | - | f | Ivory Envelope Clutch | 4 8 3 2 | satin | ivory satin envelope clutch
b_tan_shoulder    | bag | basic | - | f | Tan Shoulder Bag | 3 4 2 2 | - | tan leather shoulder bag
b_messy_bun       | hair | basic | - | f | Messy Bun | 3 1 3 4 | - | loose messy top bun with flyaways
b_pin_curls       | hair | basic | - | f | Pin Curls | 5 8 7 4 | glamorous | glossy vintage pin curls set close to the head
b_braided_pigtails | hair | basic | - | f | Braided Pigtails | 4 1 4 7 | - | two loose braided pigtails
b_butterfly_clips | hair | basic | - | f | Butterfly-Clip Hair | 9 2 6 9 | glitter | loose half-up hair dotted with colorful butterfly clips
b_baby_tee        | top | basic | - | f | Baby Blue Tee | 7 2 2 6 | pink | cropped baby blue fitted t-shirt
b_lilac_cardi     | top | basic | - | f | Lilac Cardigan | 6 3 3 5 | - | cropped lilac knit cardigan
b_leather_mini    | skirt | basic | - | f | Leather Mini | 3 4 3 3 | leather | black leather mini skirt
b_blue_satin_skirt | skirt | basic | - | f | Baby Blue Satin Skirt | 7 4 3 5 | satin | baby blue satin bias-cut midi skirt
b_denim_midi      | skirt | basic | - | f | Denim Midi | 3 2 2 3 | - | mid-blue denim A-line midi skirt
b_plaid_pleat     | skirt | basic | - | f | Plaid Pleats | 6 3 4 5 | - | red and green plaid pleated knee-length skirt
b_pink_tulle      | skirt | basic | - | f | Pink Tulle Mini | 9 2 6 9 | pink | fluffy hot pink tulle mini skirt
b_white_gogo      | shoes | basic | - | f | White Go-Go Boots | 6 3 3 7 | - | white patent go-go boots
b_ballet_flats    | shoes | basic | - | f | Ballet Flats | 4 3 1 4 | - | pale pink ballet flats
b_pink_backpack   | bag | basic | - | f | Pink Mini Backpack | 9 2 6 9 | pink | tiny glossy hot pink mini backpack
b_beanie_hair     | hair | basic | - | m | Messy Crop | 3 2 3 4 | - | short messy textured crop haircut
b_side_part       | hair | basic | - | m | Neat Side Part | 2 6 2 1 | minimal | short neat side-parted haircut
b_twists          | hair | basic | - | m | Neon Twists | 8 2 7 6 | neon | short twists with neon green tips
b_hoodie          | top | basic | - | any | Black Hoodie | 2 1 2 3 | - | plain black hoodie
b_windbreaker_top | top | basic | - | any | Lime Windbreaker | 8 2 7 6 | neon | neon lime zip-up windbreaker jacket

# ---------------------------------------------------------------- Sunny Pines Gala Haul
g_red_velvet_gown | dress | designer | gala | f | Red Velvet Gown | 8 8 8 8 | red,sparkle | red velvet gown with a sparkling crystal-trimmed neckline
g_feather_boa     | accessory | designer | gala | f | White Feather Boa | 8 8 8 8 | feathers,sparkle | long fluffy white feather boa
g_showgirl_heels  | shoes | designer | gala | f | Rhinestone Showgirl Heels | 8 8 8 8 | sparkle,red | red satin heels covered in rhinestones
g_feather_crown   | hair | designer | gala | f | Feather Crown Updo | 8 8 8 8 | feathers,sparkle | glamorous curled updo crowned with tall white feathers
g_burgundy_tux    | outer | designer | gala | m | Burgundy Velvet Tuxedo Jacket | 4 8 4 3 | velvet,burgundy | burgundy velvet tuxedo jacket with black satin lapels
g_pearl_tie_pin   | accessory | designer | gala | m | Pearl Tie Pin | 4 8 4 3 | gentleman,pearls | black silk bow tie with a pearl tie pin
g_velvet_slippers | shoes | designer | gala | any | Velvet Slippers | 4 8 4 3 | velvet,gentleman | burgundy velvet slipper shoes with gold embroidery
g_tux_trousers    | trousers | designer | gala | m | Satin-Stripe Tux Trousers | 3 8 4 3 | gentleman | black tuxedo trousers with a satin side stripe
g_emerald_suit    | suit | designer | gala | f | Emerald Velvet Suit | 5 7 7 4 | emerald,power | emerald green velvet skirt suit with strong shoulders
g_triple_pearls   | necklace | designer | gala | f | Triple-Strand Pearls | 5 7 7 4 | pearls,power | triple-strand pearl necklace with a gold clasp
g_pussybow_blouse | top | designer | gala | f | Emerald Bow Blouse | 5 7 7 4 | emerald,power | emerald silk blouse with a big bow at the neck
g_pearl_pumps     | shoes | designer | gala | f | Pearl-Heel Pumps | 5 7 7 4 | pearls | cream pumps with pearl-studded heels
g_champagne_gown  | dress | designer | gala | f | Champagne Velvet Gown | 4 10 6 5 | champagne,shimmer | floor-length champagne velvet gown with shimmering beadwork
g_pearl_tiara     | headpiece | designer | gala | f | Vintage Pearl Tiara | 4 10 6 5 | pearls,old hollywood | delicate vintage tiara of pearls and crystals
g_shimmer_gloves  | gloves | designer | gala | f | Shimmer Opera Gloves | 4 10 6 5 | shimmer,old hollywood | long champagne opera gloves with a shimmering finish
g_fur_stole       | wrap | designer | gala | f | Champagne Stole | 4 10 6 5 | champagne,old hollywood | champagne faux-fur stole draped over the shoulders
g_gold_lame_cape  | outer | designer | gala | f | Gold Lamé Cape | 7 8 6 6 | shimmer,sparkle | short gold lamé evening cape
g_sequin_turban   | headpiece | designer | gala | f | Sequin Turban | 7 8 7 7 | sparkle | sequined turban with a jewelled brooch
g_cameo_brooch_acc | accessory | designer | gala | f | Cameo Corsage | 5 7 6 5 | pearls | big cameo corsage with pearl trim
g_velvet_bowtie    | accessory | designer | gala | m | Velvet Bow Tie | 4 8 3 3 | velvet,gentleman | burgundy velvet bow tie
g_velvet_waistcoat | top | designer | gala | m | Velvet Waistcoat | 4 7 4 3 | velvet,gentleman | burgundy velvet waistcoat over a white shirt
g_pearl_choker    | necklace | designer | gala | f | Pearl Choker | 4 8 5 4 | pearls | wide pearl choker necklace
g_sequin_shawl    | wrap | designer | gala | f | Sequin Shawl | 7 8 7 6 | sparkle,shimmer | silver sequin evening shawl
g_crystal_gloves  | gloves | designer | gala | f | Crystal Gloves | 7 9 7 6 | sparkle | short black gloves studded with crystals
g_tweed_suit      | suit | designer | gala | f | Cream Tweed Suit | 3 7 6 3 | power | cream boucle tweed skirt suit with gold buttons

# ---------------------------------------------------------------- Gala basics
b_silver_kitten   | shoes | basic | - | f | Silver Kitten Heels | 8 8 8 8 | sparkle | silver glitter kitten heels
b_black_trousers_m | trousers | basic | - | m | Black Trousers | 4 8 4 3 | gentleman | black wool dress trousers
b_low_block       | shoes | basic | - | f | Low Block Heels | 5 7 7 4 | power | low black leather block-heel pumps
b_satin_gloves    | gloves | basic | - | f | Long Satin Gloves | 4 10 6 5 | old hollywood | long ivory satin opera gloves
b_red_lip_set     | hair | basic | - | f | Silver Set Curls | 8 8 8 8 | sparkle | silver hair set in big bouncy curls with sparkly pins
b_grey_bob        | hair | basic | - | f | Grey Bob | 2 4 2 2 | - | neat chin-length silver grey bob
b_rollers         | hair | basic | - | f | Hair Rollers | 5 1 5 8 | - | hair still in pink hair rollers
b_navy_dress      | dress | basic | - | f | Navy Church Dress | 3 6 3 2 | - | modest navy knee-length dress with sleeves
b_black_gown      | dress | basic | - | f | Black Velvet Gown | 3 9 4 3 | velvet | floor-length black velvet gown
b_red_cocktail    | dress | basic | - | f | Red Cocktail Dress | 8 7 5 5 | red | red satin knee-length cocktail dress
b_cardigan_dress  | dress | basic | - | f | Beige Knit Dress | 2 3 2 2 | - | plain beige knit sweater dress
b_pearl_strand    | necklace | basic | - | f | Single Pearl Strand | 3 7 3 2 | pearls | single strand of pearls
b_gold_locket     | necklace | basic | - | f | Gold Locket | 4 5 3 3 | heirloom | gold locket on a fine chain
b_bead_necklace   | necklace | basic | - | f | Wooden Beads | 4 2 3 5 | - | chunky wooden bead necklace
b_emerald_pendant | necklace | basic | - | f | Emerald Pendant | 5 7 5 3 | emerald | emerald pendant on a gold chain
b_silk_scarf      | wrap | basic | - | f | Silk Scarf | 5 6 4 4 | - | printed silk square scarf knotted at the neck
b_wool_shawl      | wrap | basic | - | f | Grey Wool Shawl | 2 4 2 2 | - | plain grey wool shawl
b_lace_shawl      | wrap | basic | - | f | Ivory Lace Shawl | 4 9 6 4 | old hollywood | ivory lace evening shawl
b_knit_scarf      | wrap | basic | - | any | Chunky Knit Scarf | 3 2 3 4 | - | chunky cream knit scarf
b_garden_gloves   | gloves | basic | - | f | Garden Gloves | 4 1 2 7 | - | flowery cotton garden gloves
b_leather_gloves  | gloves | basic | - | any | Black Leather Gloves | 2 6 2 2 | - | short black leather gloves
b_wool_gloves     | gloves | basic | - | any | Wool Gloves | 3 2 2 4 | - | grey knitted wool gloves
b_pillbox         | headpiece | basic | - | f | Pillbox Hat | 3 8 4 3 | old hollywood | small cream pillbox hat with a short veil
b_headband        | headpiece | basic | - | f | Velvet Headband | 3 5 2 3 | velvet | black velvet headband
b_sun_hat         | headpiece | basic | - | f | Straw Sun Hat | 4 2 3 6 | - | wide straw sun hat
b_party_hat       | headpiece | basic | - | f | Party Hat | 8 1 3 10 | - | glittery paper party hat
b_pocket_square   | accessory | basic | - | m | Pocket Square | 4 7 3 3 | gentleman | folded white silk pocket square in the breast pocket
b_bolo_tie        | accessory | basic | - | m | Bolo Tie | 4 3 4 6 | - | western bolo tie
b_suspenders      | accessory | basic | - | m | Burgundy Braces | 4 6 3 4 | burgundy | burgundy braces over the shirt
b_lanyard         | accessory | basic | - | any | Name Lanyard | 3 1 2 5 | - | plastic name badge on a lanyard
b_sequin_brooch_acc | accessory | basic | - | f | Rhinestone Corsage | 8 8 8 8 | sparkle | rhinestone flower corsage
b_pearl_clip_acc  | accessory | basic | - | f | Pearl Hair Comb | 4 7 4 3 | pearls | pearl hair comb tucked behind one ear
b_tote_acc        | accessory | basic | - | f | Knitting Bag | 3 1 3 6 | - | floral knitting bag over one arm
b_navy_blazer_m   | outer | basic | - | m | Navy Blazer | 3 7 3 2 | gentleman | navy wool blazer with brass buttons
b_tweed_jacket_m  | outer | basic | - | m | Tweed Jacket | 3 6 4 3 | heirloom | brown tweed sports jacket with elbow patches
b_cardigan_m      | outer | basic | - | m | Grandpa Cardigan | 3 2 2 3 | - | grey shawl-collar cardigan
b_windbreaker_m   | outer | basic | - | m | Beige Windbreaker | 3 2 2 3 | - | beige zip-up nylon windbreaker jacket
b_burgundy_blazer_m | outer | basic | - | m | Burgundy Blazer | 4 8 4 3 | burgundy | burgundy wool blazer
b_grey_slacks_m   | trousers | basic | - | m | Grey Slacks | 2 6 2 2 | - | grey wool pleated slacks
b_corduroy_m      | trousers | basic | - | m | Brown Corduroys | 3 3 3 3 | - | brown corduroy trousers
b_dress_shoes_m   | shoes | basic | - | m | Black Oxfords | 2 8 3 2 | gentleman | polished black leather oxford shoes
b_orthopedic      | shoes | basic | - | any | Comfort Shoes | 3 1 2 4 | - | beige orthopedic comfort shoes
b_white_blouse    | top | basic | - | f | Cream Silk Blouse | 3 7 3 2 | power | cream silk blouse
b_floral_blouse   | top | basic | - | f | Floral Blouse | 6 4 4 5 | - | floral print polyester blouse
b_pink_twinset    | top | basic | - | f | Pink Twinset | 5 5 3 3 | - | pastel pink cardigan twinset
b_black_skirtsuit | suit | basic | - | f | Black Skirt Suit | 2 8 3 2 | power | black wool skirt suit
b_navy_pantsuit   | suit | basic | - | f | Navy Pantsuit | 3 7 3 2 | power | navy trouser suit
b_tracksuit       | suit | basic | - | any | Velour Tracksuit | 6 1 3 6 | - | pastel velour tracksuit
b_plaid_suit      | suit | basic | - | f | Plaid Suit | 5 5 5 4 | - | brown plaid skirt suit

# ---------------------------------------------------------------- Rodeo Drive Haul
r_camel_wrap_coat | outer | designer | rodeo | f | Camel Cashmere Wrap Coat | 3 7 4 2 | camel,cashmere | belted camel cashmere wrap coat
r_diamond_drops   | earrings | designer | rodeo | f | Diamond Drop Earrings | 3 7 4 2 | diamond,revenge | long diamond drop earrings
r_silk_camisole   | top | designer | rodeo | f | Ivory Silk Camisole | 3 7 4 2 | revenge,cashmere | ivory silk camisole with a cashmere trim
r_charcoal_crew   | top | designer | rodeo | m | Charcoal Cashmere Crewneck | 2 5 2 1 | cashmere,minimal | charcoal cashmere crewneck sweater
r_suede_loafers   | shoes | designer | rodeo | any | Camel Suede Loafers | 2 5 2 1 | effortless,camel | camel suede loafers
r_navy_trousers   | trousers | designer | rodeo | m | Navy Wool Trousers | 2 5 2 1 | minimal,effortless | relaxed navy wool trousers
r_steel_watch_d   | watch | designer | rodeo | m | Vintage Gold Watch | 2 5 2 1 | heirloom,effortless | understated vintage gold watch on a brown leather strap
r_camel_cape      | outer | designer | rodeo | f | Camel Cashmere Cape | 2 8 3 1 | camel,heirloom | camel cashmere cape
r_diamond_brooch  | brooch | designer | rodeo | f | Diamond Stud Brooch | 2 8 3 1 | diamond,understated | small round diamond stud brooch
r_cashmere_scarf  | wrap | designer | rodeo | f | Cream Cashmere Scarf | 2 8 3 1 | cashmere,understated | long cream cashmere scarf
r_heirloom_pumps  | shoes | designer | rodeo | f | Heirloom Pumps | 2 8 3 1 | heirloom,understated | low-heeled dark brown suede pumps
r_blazer_dress    | dress | designer | rodeo | f | Cream Cashmere Blazer Dress | 4 6 4 5 | cream,camera-ready | cream cashmere blazer dress
r_diamond_pendant | necklace | designer | rodeo | f | Diamond Pendant Necklace | 4 6 4 5 | diamond,camera-ready | diamond pendant on a fine platinum chain
r_cream_mini_bag  | bag | designer | rodeo | f | Cream Lady Bag | 4 6 4 5 | cream,camera-ready | structured cream leather top-handle bag
r_camel_trench    | outer | designer | rodeo | any | Camel Trench | 3 6 4 2 | camel | classic camel trench coat
r_diamond_studs   | earrings | designer | rodeo | f | Diamond Studs | 3 7 2 1 | diamond,understated | small diamond stud earrings
r_cashmere_jogger | trousers | designer | rodeo | any | Cashmere Joggers | 3 4 2 2 | cashmere,effortless | camel cashmere joggers
r_skeleton_watch  | watch | designer | rodeo | any | Skeleton Watch | 3 6 4 2 | heirloom | thin steel skeleton watch showing its gears
r_pearl_watch     | watch | designer | rodeo | f | Diamond Bezel Watch | 3 7 4 3 | diamond | slim gold watch with a diamond bezel
r_pearl_brooch_d  | brooch | designer | rodeo | f | Pearl Cluster Brooch | 3 8 5 3 | heirloom | vintage pearl cluster brooch
r_white_column    | dress | designer | rodeo | f | Ivory Column Dress | 3 8 3 2 | cream,understated | ivory crepe column dress
r_crystal_heels   | shoes | designer | rodeo | f | Crystal Heels | 4 6 4 5 | diamond,camera-ready | cream pointed heels with a crystal strap

# ---------------------------------------------------------------- Rodeo basics
b_cream_widelegs  | trousers | basic | - | f | Wide-Leg Cream Trousers | 3 7 4 2 | cashmere | wide-leg cream wool trousers
b_steel_watch     | watch | basic | - | any | Minimal Steel Watch | 2 5 2 1 | minimal | minimal steel watch with a plain white dial
b_low_suede       | shoes | basic | - | f | Low Suede Heels | 2 8 3 1 | understated | low-heeled camel suede pumps
b_beige_pointed   | shoes | basic | - | f | Nude Pointed Heels | 4 6 4 5 | camera-ready | skin-tone beige patent pointed heels
b_camel_coat      | outer | basic | - | f | Camel Wool Coat | 3 7 3 2 | camel | camel wool coat
b_black_coat      | outer | basic | - | f | Black Wool Coat | 2 7 3 2 | - | black wool overcoat
b_puffer_coat     | outer | basic | - | any | Black Puffer Coat | 2 2 3 3 | - | black quilted puffer coat
b_denim_jacket    | outer | basic | - | any | Denim Jacket | 3 2 2 3 | - | mid-blue denim trucker jacket
b_leather_biker   | outer | basic | - | any | Leather Biker | 2 4 4 2 | leather | black leather biker jacket
b_cream_knit      | top | basic | - | any | Cream Cashmere Sweater | 3 5 2 1 | cashmere | cream cashmere crewneck sweater
b_grey_hoodie     | top | basic | - | m | Grey Hoodie | 1 1 1 2 | - | plain grey zip hoodie
b_navy_polo       | top | basic | - | m | Navy Polo | 2 4 2 2 | - | navy cotton polo shirt
b_band_tee        | top | basic | - | m | Graphic Tee | 6 1 4 6 | - | black t-shirt with a loud graphic print
b_cream_turtleneck | top | basic | - | f | Cream Turtleneck | 2 6 2 1 | minimal | cream fine-knit turtleneck
b_chinos_navy     | trousers | basic | - | m | Navy Chinos | 2 4 1 1 | minimal | navy cotton chinos
b_sweatpants      | trousers | basic | - | any | Grey Sweatpants | 1 1 1 3 | - | grey cotton sweatpants
b_smart_watch     | watch | basic | - | any | Smartwatch | 3 2 3 3 | tech | black smartwatch with a rubber strap
b_digital_watch   | watch | basic | - | any | Neon Digital Watch | 8 1 3 7 | neon | neon green plastic digital watch
b_gold_watch      | watch | basic | - | any | Chunky Gold Watch | 7 6 6 5 | - | big chunky gold watch with diamonds on the face
b_pearl_studs     | earrings | basic | - | f | Pearl Studs | 3 7 2 1 | understated | small pearl stud earrings
b_gold_hoops      | earrings | basic | - | f | Gold Hoops | 5 4 3 4 | - | big gold hoop earrings
b_plastic_earrings | earrings | basic | - | f | Fruit Earrings | 9 1 4 9 | - | plastic cherry-shaped earrings
b_crystal_drops   | earrings | basic | - | f | Crystal Drops | 5 7 5 3 | diamond | crystal drop earrings
b_gold_brooch     | brooch | basic | - | f | Gold Bee Brooch | 4 6 4 4 | heirloom | small gold bee brooch
b_enamel_pin      | brooch | basic | - | any | Enamel Pin | 7 1 3 8 | - | cartoon enamel pin
b_flag_pin        | brooch | basic | - | any | Silver Lapel Pin | 2 6 2 2 | understated | small plain silver lapel pin
b_flower_pin      | brooch | basic | - | f | Silk Flower Pin | 4 5 4 5 | - | pink silk flower pin
b_camel_poncho    | outer | basic | - | f | Camel Poncho | 3 5 3 3 | camel | camel wool poncho
b_cream_slip      | dress | basic | - | f | Cream Slip Dress | 4 6 3 3 | cream | cream satin slip dress
b_beige_knit_bag  | bag | basic | - | f | Beige Knit Bag | 3 3 3 3 | - | beige knitted shoulder bag
b_cream_tote      | bag | basic | - | f | Cream Leather Tote | 4 6 3 3 | cream | cream leather tote bag

# ---------------------------------------------------------------- bold and formal Basics (so extreme briefs have options)
b_neon_tee        | top | basic | - | any | Neon Graphic Tee | 9 2 5 7 | - | oversized neon green t-shirt with a reflective print
b_cobalt_track_top | top | basic | - | any | Cobalt Track Jacket | 8 2 6 6 | - | cobalt blue zip track jacket with white stripes
b_parachute_pants | trousers | basic | - | any | Parachute Pants | 7 2 6 6 | - | electric blue nylon parachute pants
b_dad_sneakers    | shoes | basic | - | any | Chunky Dad Sneakers | 7 2 7 6 | - | chunky multicolor dad sneakers
b_neon_beltbag    | bag | basic | - | any | Neon Belt Bag | 9 2 5 7 | - | neon orange nylon belt bag
b_blue_spikes     | hair | basic | - | m | Electric Blue Spikes | 8 2 6 7 | - | short hair dyed electric blue in spikes
b_pink_crop       | top | basic | - | f | Pink Velour Crop | 9 2 5 9 | - | hot pink cropped velour top
b_tiedye_skirt    | skirt | basic | - | f | Tie-Dye Mini | 8 2 5 8 | - | tie-dye mini skirt in pink and baby blue
b_jelly_sandals   | shoes | basic | - | f | Glitter Jelly Sandals | 9 2 5 9 | - | glittery pink jelly sandals
b_heart_bag       | bag | basic | - | f | Fluffy Heart Bag | 9 2 6 9 | - | pink fluffy heart-shaped bag
b_space_buns      | hair | basic | - | f | Space Buns | 8 2 6 9 | - | two high space buns with pink streaks
b_sequin_dress    | dress | basic | - | f | Red Sequin Dress | 8 8 7 7 | - | red sequin cocktail dress
b_glitter_pumps   | shoes | basic | - | f | Red Glitter Pumps | 8 8 7 7 | - | red glitter pumps
b_cuff_acc        | accessory | basic | - | f | Rhinestone Cuff | 7 8 7 6 | - | wide rhinestone cuff bracelet
b_beehive         | hair | basic | - | f | Vintage Beehive | 7 8 8 7 | - | towering vintage beehive with a sparkly band
b_ivory_gown      | dress | basic | - | f | Ivory Satin Gown | 4 10 5 4 | - | floor-length ivory satin gown
b_lace_gloves     | gloves | basic | - | f | Lace Gloves | 4 9 6 5 | - | short ivory lace gloves
b_velvet_wrap     | wrap | basic | - | f | Velvet Evening Wrap | 3 9 5 4 | - | black velvet evening wrap
b_fascinator      | headpiece | basic | - | f | Feather Fascinator | 5 9 7 6 | - | small ivory feather fascinator
`;

const DESIGNER_POOL_NAMES = { archive: "Kryssy's Archive Haul", fw: 'Fashion Week Haul', gala: 'Nursing Home Gala Haul', rodeo: 'Rodeo Drive Haul' };
export { DESIGNER_POOL_NAMES };

const PERFECT_BASICS = new Set(); // filled by levels.mjs via markPerfectBasics()
export function markPerfectBasics(ids) { ids.forEach((id) => PERFECT_BASICS.add(id)); for (const it of ITEMS) if (it.tier === 'basic') it.tags = PERFECT_BASICS.has(it.id) ? it.rawTags.slice(0, 1) : []; }

export const ITEMS = rows.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#')).map((l) => {
  const [id, kind, tier, pool, wear, name, dials, tags, desc] = l.split('|').map((s) => s.trim());
  return {
    id, kind, tier, pool: pool === '-' ? null : pool, wear, name,
    dials: dials.split(/\s+/).map(Number),
    tags: tags === '-' ? [] : tags.split(','),
    rawTags: tags === '-' ? [] : tags.split(','),
    desc,
  };
});

// Sponsor items (locked, already on that Client's clay)
export const SPONSORS = {
  oop_chrome_shields: { name: 'Liquid Chrome Sunglasses', desc: 'futuristic wraparound shield sunglasses with a mirrored chrome lens', dials: [4, 6, 6, 2], tags: ['chrome'] },
  sp_pearl_brooch: { name: 'Sunny Pines Pearl Brooch', desc: 'large vintage pearl cluster brooch', dials: [5, 7, 7, 4], tags: ['pearls'] },
  sp_tennis_bracelet: { name: 'Maison Lamarre Diamond Tennis Bracelet', desc: 'diamond tennis bracelet', dials: [4, 6, 4, 5], tags: ['diamond'] },
};

export const itemById = (id) => ITEMS.find((i) => i.id === id);
