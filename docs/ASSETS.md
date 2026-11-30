# Strut prototype: assets to generate

Everything the playable artifact prototype needs: **Challenge 1 (Fashion Week, 4 Clients)** and a locked **Challenge 2 (Rodeo Drive)** teaser.

| What | Count | How |
|---|---|---|
| Base images (cast, clients, clay, items, mood boards, UI) | 119 | `tools/render-images.mjs` (Klein), or by hand with the prompts below |
| Look renders (every outfit combination) | 6336 | `tools/render-images.mjs`. Too many to make by hand |
| Voice lines (TTS) | 20 | `tools/render-audio.mjs` (Gemini TTS on Runware), or record your own |
| Music and SFX | 0 required | Optional. Without them I synthesise simple sounds in the browser |

Cost: about **$0.85** for all 6455 images and about **$0.15** for the voice lines.

## 1. How to make the images

Run the script anywhere with Node 18 or later (no installs). All 535 images are already rendered and committed in `assets/source/`, so you only need this to change or add images:

```bash
cd strutgame
node tools/render-images.mjs --dry-run
RUNWARE_API_KEY=your_key node tools/render-images.mjs --only=base
```

**Check the base images before rendering the looks.** Every look builds on the clays and item thumbnails, so a bad clay ruins a whole Client's tree. To redo an image, delete its file and run the script again; existing files are skipped.

The look tree (6336 images) is too big for git, so it renders outside the repo and goes to the image bucket:

```bash
RUNWARE_API_KEY=your_key node tools/render-images.mjs --only=looks --looks-out=../strut-looks
```

```bash
python3 tools/optimize-images.py ../strut-looks/looks ../strut-looks/web
```

```bash
node tools/upload-looks.mjs ../strut-looks/web
```

The upload uses a Cloudflare API token (`CLOUDFLARE_API_TOKEN`) with R2 write access to the `strut-looks` bucket. To play locally without the bucket, copy `../strut-looks/web` to `public/img/looks` (git-ignored).

Optional: `--client=jade` renders one client's looks, `--concurrency=4` sets parallel requests. Behind an HTTPS proxy (for example a Claude cloud session), add `NODE_USE_ENV_PROXY=1` so Node's fetch uses it. If the proxy injects the Runware key, leave `RUNWARE_API_KEY` unset. After base images, run `python3 tools/optimize-images.py` to make the smaller copies the game loads from `public/img/`.

### How look rendering works

The game is 9:16 (768×1360). Every Fashion Week Client has **5 slots: 4 the player picks, plus the sponsor's Liquid Chrome Sunglasses**, which are locked and already on the clay.

Slots unlock in order. Each Client has its own wardrobe, and each slot offers 6 picks, identified by a one-letter code: **D, E** = Designer (from the Haul), **A, C** = good Basic, **F** = okay Basic, **B** = weak Basic. The tutorial (styling Kryssy) offers 3: D, A and B.

Each step is a full regeneration with **references = [previous shot, new item thumbnail]** and a prompt that keeps everything else. Hair is changed by text only, because a hairstyle reference image would carry its mannequin face into the shot.

Looks are named by the picks so far: `looks/jade/DAC.webp` = Jade with Designer-D top, Basic-A trousers and Basic-C shoes. Per Fashion Week Client that's 6 + 36 + 216 + 1,296 = 1,554 images; the tutorial is 120.

If one look in the tree comes out wrong, delete that file **and every file in the same folder whose name starts with it** (for example, deleting `DA.webp` also means deleting `DAA.webp`, `DAB.webp` …), then run the script again.

## 2. Base images

### UI and art

| File | Size | References | Used for | Prompt |
|---|---|---|---|---|
| `ui/title.webp` | 768×1360 | none | Title screen background | An empty glossy black fashion runway on a TV show set, rows of spotlights, a giant illuminated crown sign at the far end, photographers silhouetted at the sides, haze, dramatic magenta and gold light, photorealistic. |
| `ui/ch1_fashion_week.webp` | 1360×768 | none | Challenge 1 card | Night street style scene outside a grand Paris fashion-show venue, a model in chrome shield sunglasses and silver mid-stride, a crowd of photographers with flashes firing, glamorous, photorealistic. |
| `ui/ch2_rodeo_drive.webp` | 1360×768 | none | Challenge 2 card (locked teaser) | Luxury shopping street in Beverly Hills at golden hour, tall palm trees, marble boutique facades, a gleaming white convertible at the curb, glamorous, photorealistic. |
| `ui/haul_liquid_chrome.webp` | 1024×1024 | none | Liquid Chrome Haul box art | An open mirror-silver gift box spilling silver tissue paper and shimmering chrome fabric, on a glossy black surface, sparkles and studio light, product photo. |
| `ui/bribe.webp` | 1024×1024 | none | "Bribe the judges" popup | A gold envelope stuffed with banknotes sliding across a glossy black judges' table, a crown trophy blurred behind, single dramatic spotlight, photorealistic. |

### Host and competitors

| File | Size | References | Used for | Prompt |
|---|---|---|---|---|
| `cast/kryssy_studio.webp` | 768×1360 | none | Kryssy clips (show + challenge intros, verdicts) | Vertical video still, medium close-up of a glamorous woman in her fifties, a former beauty queen, voluminous champagne-blonde blowout, sharp cheekbones, red lips, dramatic lashes, diamond drop earrings, wearing a sculptural black gown with gold shoulders, speaking straight to camera on the set of a fashion competition TV show, a glossy runway, spotlights and a glowing crown sign blurred behind her, amused expression with one eyebrow raised, photorealistic studio lighting. |
| `cast/kryssy_phone.webp` | 768×1360 | `cast/kryssy_studio.webp` | Kryssy text avatar + Post Mortem header | Same woman as in the image: keep her face, hair and makeup identical. Vertical selfie video-call still, she lounges on a velvet chaise in a dressing room with bulb-lit mirrors, black silk robe, holding a glass of champagne, smirking at the camera, warm light, photorealistic. |
| `cast/kryssy_judge.webp` | 768×1360 | `cast/kryssy_studio.webp` | Results / verdict screen, bribe clip | Same woman as in the image: keep her face, hair, makeup and gown identical. She sits at a glossy black judges' table beside a runway, chin resting on one hand, scrutinising the camera over a raised eyebrow, spotlights behind, photorealistic. |
| `cast/bree.webp` | 768×1360 | none | Bree clips + chat avatar | Vertical phone video still, handheld selfie, the person looks straight into the camera, photorealistic, natural light. A woman, 34, platinum blonde lob, full glossy pink lips, head-to-toe white: white tailored blazer, white silk blouse, pearl studs. A sweet tight-lipped smile that does not reach her eyes. Behind her: the contestants' workroom of a fashion TV show, rolling clothing racks, dress forms and sewing tables softly out of focus. |
| `cast/margaux.webp` | 768×1360 | none | Margaux clip + chat avatar | Vertical phone video still, handheld selfie, the person looks straight into the camera, photorealistic, natural light. A woman, 52, silver hair in a sleek chignon, black cat-eye glasses, black turtleneck, red lipstick, one eyebrow raised in disdain. Behind her: the contestants' workroom of a fashion TV show, rolling clothing racks, dress forms and sewing tables softly out of focus. |
| `cast/tiffani.webp` | 768×1360 | none | Tiffani clips + chat avatar | Vertical phone video still, handheld selfie, the person looks straight into the camera, photorealistic, natural light. A woman, 27, bleached eyebrows, dark hair in a high claw clip, long neon green nails, bright crop top, ring light reflected in her eyes, mouth open mid-sentence, playful. Behind her: the contestants' workroom of a fashion TV show, rolling clothing racks, dress forms and sewing tables softly out of focus. |
| `cast/desmond.webp` | 768×1360 | none | Desmond clip + chat avatar | Vertical phone video still, handheld selfie, the person looks straight into the camera, photorealistic, natural light. A tall man, 41, shaved head, plum velvet blazer, silk pocket square, one hand pressed to his chest in a theatrical gasp. Behind him: the contestants' workroom of a fashion TV show, rolling clothing racks, dress forms and sewing tables softly out of focus. |
| `cast/carol.webp` | 768×1360 | none | Carol clip + chat avatar | Vertical phone video still, handheld selfie, the person looks straight into the camera, photorealistic, natural light. A woman, 61, pastel pink twinset, pearl necklace, reading glasses on a beaded chain, a tight polite smile, giving a thumbs up. Behind her: the contestants' workroom of a fashion TV show, rolling clothing racks, dress forms and sewing tables softly out of focus. |
| `cast/kryssy_rodeo.webp` | 768×1360 | `cast/kryssy_studio.webp` | Challenge 2 teaser clip | Same woman as in the image: keep her face, hair and makeup identical. Vertical selfie still on a Beverly Hills shopping street at golden hour, palm trees and luxury boutiques behind her, oversized black sunglasses pushed up on her head, holding a black credit card up to the camera, smug smile, photorealistic. |

### Clients (selfie → clay → mood board photos)

| File | Size | References | Used for | Prompt |
|---|---|---|---|---|
| `clients/kryssy_clay.webp` | 768×1360 | `cast/kryssy_studio.webp` | Tutorial clay: Kryssy in her studio | Full-body photograph of the same glamorous woman in her mid-fifties as in the image: keep her face, age, champagne-blonde hair colour, red lips and dramatic makeup exactly. She stands centered facing the camera with one hand on her hip, the whole body visible from head to shoes, feet in the lower fifth of the frame, in her glamorous private design studio: a gold-framed mirror, a velvet sofa, rails of couture gowns and framed magazine covers blurred behind. She wears a plain taupe sleeveless midi dress and simple taupe flats, carries a plain taupe tote bag, and her voluminous champagne-blonde hair is pulled back into a plain low ponytail. All clothing is plain and untextured. Soft studio light, photorealistic. |
| `clients/jade_selfie.webp` | 768×1360 | none | Jade Okafor intro clip still + chat avatar | Vertical phone video still, handheld selfie, the person looks straight into the camera, photorealistic, natural light. a very tall young Black British woman, 23, with short natural curls, minimal makeup and a gap-toothed smile, wearing an oversized grey hoodie, taking a handheld selfie on a Paris street lined with cream Haussmann buildings, excited and nervous. |
| `clients/jade_clay.webp` | 768×1360 | `clients/jade_selfie.webp` | Jade Okafor clay (level start shot) | Full-body street style photograph of the same person as in the image: keep the face, skin tone and build exactly. They stand centered facing the camera in a relaxed pose, the whole body visible from head to shoes, feet in the lower fifth of the frame, on a Paris street outside a grand stone fashion-show venue, cream Haussmann buildings and street-style photographers blurred behind. They wear a fitted plain taupe crew-neck t-shirt, slim plain taupe trousers, simple taupe sneakers, and she carries a plain taupe tote bag. They wear futuristic wraparound shield sunglasses with a mirrored chrome lens. All clothing is plain and untextured. Bright natural daylight, photorealistic. |
| `clients/jade_inspo1.webp` | 1024×1024 | none | Jade Okafor mood board photo 1 | Street style photograph, a model striding past a Paris fashion-show venue in a glossy red vinyl corset and black patent flared trousers, cropped at the shoulders, camera flash, motion blur, photorealistic. |
| `clients/jade_inspo2.webp` | 1024×1024 | none | Jade Okafor mood board photo 2 | Close detail photograph of mirror-chrome platform boots and a chrome bubble clutch on wet cobblestones at night, flash photography, photorealistic. |
| `clients/valentina_selfie.webp` | 768×1360 | none | Valentina Russo intro clip still + chat avatar | Vertical phone video still, handheld selfie, the person looks straight into the camera, photorealistic, natural light. an elegant Italian woman, 41, with olive skin, long dark brown hair, strong brows and faint laugh lines, wearing a cream cashmere sweater, taking a handheld selfie at a café table in a Milan piazza with the cathedral spires behind her, wistful smile. |
| `clients/valentina_clay.webp` | 768×1360 | `clients/valentina_selfie.webp` | Valentina Russo clay (level start shot) | Full-body street style photograph of the same person as in the image: keep the face, skin tone and build exactly. They stand centered facing the camera in a relaxed pose, the whole body visible from head to shoes, feet in the lower fifth of the frame, in the glass-roofed Galleria in Milan, mosaic floor, ornate arcades and shoppers blurred behind. They wear a plain taupe sleeveless midi dress, simple taupe flats, she carries a plain taupe tote bag, and her hair is pulled back in a plain low ponytail. They wear futuristic wraparound shield sunglasses with a mirrored chrome lens. All clothing is plain and untextured. Bright natural daylight, photorealistic. |
| `clients/valentina_inspo1.webp` | 1024×1024 | none | Valentina Russo mood board photo 1 | Editorial photograph of a liquid gold satin gown pooling on a marble floor, the wearer cropped at the waist, warm window light, photorealistic. |
| `clients/valentina_inspo2.webp` | 1024×1024 | none | Valentina Russo mood board photo 2 | Old-Hollywood style photograph of a woman with glossy sculpted waves and a pearl evening bag, seen from behind in an ornate Milan arcade, golden evening light, photorealistic. |
| `clients/kenji_selfie.webp` | 768×1360 | none | Kenji Tanaka intro clip still + chat avatar | Vertical phone video still, handheld selfie, the person looks straight into the camera, photorealistic, natural light. a Japanese man, 26, lean model build, black hair in a messy middle part, silver ear cuff, wearing a black hoodie, taking a handheld selfie on a SoHo street with cast-iron buildings and fire escapes, dry half-smile. |
| `clients/kenji_clay.webp` | 768×1360 | `clients/kenji_selfie.webp` | Kenji Tanaka clay (level start shot) | Full-body street style photograph of the same person as in the image: keep the face, skin tone and build exactly. They stand centered facing the camera in a relaxed pose, the whole body visible from head to shoes, feet in the lower fifth of the frame, on a SoHo street in New York with cast-iron facades, fire escapes and yellow cabs blurred behind. They wear a plain taupe zip jacket over a plain taupe t-shirt, slim plain taupe trousers, simple taupe sneakers, and he carries a plain taupe tote bag. They wear futuristic wraparound shield sunglasses with a mirrored chrome lens. All clothing is plain and untextured. Bright natural daylight, photorealistic. |
| `clients/kenji_inspo1.webp` | 1024×1024 | none | Kenji Tanaka mood board photo 1 | Street style photograph, a male model in an oversized high-shine silver puffer jacket and neon lime track pants crossing a New York street, cropped at the chin, flash photography, photorealistic. |
| `clients/kenji_inspo2.webp` | 1024×1024 | none | Kenji Tanaka mood board photo 2 | Detail photograph of chunky mirror-chrome sneakers and cobalt blue trousers on a subway platform, motion blur, photorealistic. |
| `clients/gigi_selfie.webp` | 768×1360 | none | Gigi Baptiste intro clip still + chat avatar | Vertical phone video still, handheld selfie, the person looks straight into the camera, photorealistic, natural light. a young woman, 19, long honey-blonde hair, freckles, a bored glamorous pout, wearing an oversized vintage black t-shirt with no logos, taking a handheld selfie in the back seat of a London black cab, unimpressed. |
| `clients/gigi_clay.webp` | 768×1360 | `clients/gigi_selfie.webp` | Gigi Baptiste clay (level start shot) | Full-body street style photograph of the same person as in the image: keep the face, skin tone and build exactly. They stand centered facing the camera in a relaxed pose, the whole body visible from head to shoes, feet in the lower fifth of the frame, on a Notting Hill street in London with pastel townhouses and wrought-iron railings blurred behind. They wear a fitted plain taupe t-shirt, a plain taupe midi skirt, simple taupe flats, and her hair is pulled back in a plain low ponytail. They wear futuristic wraparound shield sunglasses with a mirrored chrome lens. All clothing is plain and untextured. Bright natural daylight, photorealistic. |
| `clients/gigi_inspo1.webp` | 1024×1024 | none | Gigi Baptiste mood board photo 1 | Street style photograph in London, a young woman in a hot pink sequin bandeau and a silver sequin mini skirt, cropped at the shoulders, flash photography, night, photorealistic. |
| `clients/gigi_inspo2.webp` | 1024×1024 | none | Gigi Baptiste mood board photo 2 | Y2K style photograph of hot pink patent platform heels and a holographic bag on a pastel pink background, glossy, playful, photorealistic. |

### Item thumbnails

| File | Size | References | Used for | Prompt |
|---|---|---|---|---|
| `items/oop_chrome_shields.webp` | 1024×1024 | none | Item card: Liquid Chrome Sunglasses (oop, SHADES) | Product photo of a single futuristic wraparound shield sunglasses with a mirrored chrome lens, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/k_scarlet_gown.webp` | 1024×1024 | none | Item card: Scarlet Sequin Gown (designer, DRESS) | Product photo of a single floor-length scarlet red sequin gown with a plunging neckline and long sleeves, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/k_crystal_stilettos.webp` | 1024×1024 | none | Item card: Crystal Stilettos (designer, SHOES) | Product photo of a single pointed stiletto heels covered in sparkling clear crystals, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/k_gold_box_clutch.webp` | 1024×1024 | none | Item card: Gold Box Clutch (designer, BAG) | Product photo of a single small polished gold metal box clutch with a jewelled clasp, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/k_hollywood_waves.webp` | 1024×1024 | none | Item card: Hollywood Waves (designer, HAIR) | Photo of a glossy sculpted old-Hollywood waves with a deep side part on a faceless white styling mannequin head, three-quarter back view, seamless light grey background, soft studio light, salon product shot. |
| `items/j_red_vinyl_corset.webp` | 1024×1024 | none | Item card: Red Vinyl Corset (designer, TOP) | Product photo of a single glossy red vinyl corset top with chrome hook fastenings down the front, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/j_chain_halter.webp` | 1024×1024 | none | Item card: Chain Halter (designer, TOP) | Product photo of a single cropped halter top made of shiny polished silver metal chainmail links, liquid-metal sheen, high neck, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/j_patent_flares.webp` | 1024×1024 | none | Item card: Patent Flares (designer, TROUSERS) | Product photo of a single high-waisted high-shine black patent leather flared trousers, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/j_mercury_wideleg.webp` | 1024×1024 | none | Item card: Mercury Wide-Legs (designer, TROUSERS) | Product photo of a single high-waisted floor-length wide-leg trousers in fluid molten-silver metallic satin, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/j_mirror_platforms.webp` | 1024×1024 | none | Item card: Mirror Platforms (designer, SHOES) | Product photo of a single chunky platform knee-high boots in mirror-chrome silver patent leather, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/j_red_stilettos.webp` | 1024×1024 | none | Item card: Red Patent Stilettos (designer, SHOES) | Product photo of a single glossy cherry-red patent pointed stiletto pumps, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/j_bubble_bag.webp` | 1024×1024 | none | Item card: Chrome Bubble Bag (designer, BAG) | Product photo of a single small rounded mirror-silver clutch with puffed quilted bubbles and a slim chain strap, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/j_red_box_clutch.webp` | 1024×1024 | none | Item card: Red Box Clutch (designer, BAG) | Product photo of a single small rigid glossy red patent box clutch with a chrome handle, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/v_molten_gold_gown.webp` | 1024×1024 | none | Item card: Molten Gold Gown (designer, DRESS) | Product photo of a single bias-cut floor-length gown in liquid gold satin with a cowl neckline, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/v_emerald_column.webp` | 1024×1024 | none | Item card: Emerald Column (designer, DRESS) | Product photo of a single floor-length emerald green velvet one-shoulder column gown, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/v_gold_mules.webp` | 1024×1024 | none | Item card: Gold Mirror Mules (designer, SHOES) | Product photo of a single sculptural mirror-gold heeled mules, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/v_crystal_sandals.webp` | 1024×1024 | none | Item card: Crystal Sandals (designer, SHOES) | Product photo of a single strappy high-heeled sandals with crystal-covered straps, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/v_gold_minaudiere.webp` | 1024×1024 | none | Item card: Gold Minaudière (designer, BAG) | Product photo of a single small sculpted gold metal evening clutch shaped like a shell, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/v_pearl_bag.webp` | 1024×1024 | none | Item card: Pearl Bag (designer, BAG) | Product photo of a single small top-handle bag covered entirely in ivory pearls, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/v_hollywood_waves.webp` | 1024×1024 | none | Item card: Screen Siren Waves (designer, HAIR) | Photo of a glossy sculpted old-Hollywood waves with a deep side part on a faceless white styling mannequin head, three-quarter back view, seamless light grey background, soft studio light, salon product shot. |
| `items/v_jewelled_chignon.webp` | 1024×1024 | none | Item card: Jewelled Chignon (designer, HAIR) | Photo of a sleek low chignon decorated with sparkling crystal hair pins on a faceless white styling mannequin head, three-quarter back view, seamless light grey background, soft studio light, salon product shot. |
| `items/n_silver_puffer.webp` | 1024×1024 | none | Item card: Silver Puffer (designer, JACKET) | Product photo of a single oversized high-shine silver puffer jacket, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/n_cobalt_trench.webp` | 1024×1024 | none | Item card: Cobalt Tech Trench (designer, JACKET) | Product photo of a single long cobalt blue technical trench coat with reflective seams, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/n_reflective_cargos.webp` | 1024×1024 | none | Item card: Reflective Cargos (designer, TROUSERS) | Product photo of a single wide silver reflective cargo trousers with many pockets, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/n_lime_track.webp` | 1024×1024 | none | Item card: Lime Track Pants (designer, TROUSERS) | Product photo of a single neon lime green technical track pants with zipped ankles, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/n_chrome_sneakers.webp` | 1024×1024 | none | Item card: Chrome Sneakers (designer, SHOES) | Product photo of a single chunky mirror-chrome silver sneakers with thick soles, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/n_cobalt_boots.webp` | 1024×1024 | none | Item card: Cobalt Combat Boots (designer, SHOES) | Product photo of a single glossy cobalt blue lace-up combat boots, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/n_chrome_sling.webp` | 1024×1024 | none | Item card: Chrome Sling (designer, BAG) | Product photo of a single mirror-chrome crossbody sling bag with a black strap, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/n_lime_tote.webp` | 1024×1024 | none | Item card: Neon Tote (designer, BAG) | Product photo of a single structured neon lime green patent tote bag, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/g_pink_bandeau.webp` | 1024×1024 | none | Item card: Pink Sequin Bandeau (designer, TOP) | Product photo of a single hot pink sequin bandeau top, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/g_holo_bustier.webp` | 1024×1024 | none | Item card: Holo Bustier (designer, TOP) | Product photo of a single iridescent holographic bustier top, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/g_disco_mini.webp` | 1024×1024 | none | Item card: Disco Mini (designer, SKIRT) | Product photo of a single high-waisted mini skirt densely covered in mirror-silver sequins, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/g_feather_mini.webp` | 1024×1024 | none | Item card: Feather Mini (designer, SKIRT) | Product photo of a single hot pink mini skirt covered in fluffy feathers, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/g_pink_platforms.webp` | 1024×1024 | none | Item card: Pink Platforms (designer, SHOES) | Product photo of a single towering hot pink patent platform heels, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/g_holo_boots.webp` | 1024×1024 | none | Item card: Holo Knee Boots (designer, SHOES) | Product photo of a single iridescent holographic knee-high heeled boots, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/g_butterfly_updo.webp` | 1024×1024 | none | Item card: Butterfly Updo (designer, HAIR) | Photo of a playful twisted updo held with lots of small sparkly butterfly clips on a faceless white styling mannequin head, three-quarter back view, seamless light grey background, soft studio light, salon product shot. |
| `items/g_bubblegum_waves.webp` | 1024×1024 | none | Item card: Bubblegum Waves (designer, HAIR) | Photo of a long glossy waves dyed bubblegum pink on a faceless white styling mannequin head, three-quarter back view, seamless light grey background, soft studio light, salon product shot. |
| `items/b_lbd.webp` | 1024×1024 | none | Item card: Little Black Dress (basic, DRESS) | Product photo of a single simple black knee-length sleeveless shift dress, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_floral_sun.webp` | 1024×1024 | none | Item card: Floral Sundress (basic, DRESS) | Product photo of a single yellow floral-print cotton midi sundress, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_black_slip.webp` | 1024×1024 | none | Item card: Black Satin Slip (basic, DRESS) | Product photo of a single black satin midi slip dress with thin straps, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_ivory_midi.webp` | 1024×1024 | none | Item card: Ivory Silk Midi (basic, DRESS) | Product photo of a single ivory silk midi dress with a draped neckline, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_navy_wrap.webp` | 1024×1024 | none | Item card: Navy Wrap Dress (basic, DRESS) | Product photo of a single navy blue jersey knee-length wrap dress, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_white_shirt.webp` | 1024×1024 | none | Item card: Crisp White Shirt (basic, TOP) | Product photo of a single classic white cotton button-up shirt, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_black_tank.webp` | 1024×1024 | none | Item card: Black Rib Tank (basic, TOP) | Product photo of a single fitted black ribbed knit tank top, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_red_stripe_tee.webp` | 1024×1024 | none | Item card: Red Stripe Tee (basic, TOP) | Product photo of a single red and white striped cotton t-shirt, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_grey_tee.webp` | 1024×1024 | none | Item card: Grey Marl Tee (basic, TOP) | Product photo of a single plain grey marl cotton crew-neck t-shirt, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_baby_tee.webp` | 1024×1024 | none | Item card: Baby Blue Tee (basic, TOP) | Product photo of a single cropped baby blue fitted t-shirt, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_pastel_cardi.webp` | 1024×1024 | none | Item card: Lilac Cardigan (basic, TOP) | Product photo of a single cropped lilac knit cardigan buttoned up, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_black_trouser.webp` | 1024×1024 | none | Item card: Black Tailored (basic, TROUSERS) | Product photo of a single black high-waisted tailored straight-leg trousers, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_leather_pants.webp` | 1024×1024 | none | Item card: Black Leather Pants (basic, TROUSERS) | Product photo of a single slim black leather trousers, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_grey_wool.webp` | 1024×1024 | none | Item card: Grey Wool Trousers (basic, TROUSERS) | Product photo of a single charcoal grey wool pleated trousers, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_khaki_chinos.webp` | 1024×1024 | none | Item card: Khaki Chinos (basic, TROUSERS) | Product photo of a single plain khaki cotton chino trousers, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_light_jeans.webp` | 1024×1024 | none | Item card: Light-Wash Jeans (basic, TROUSERS) | Product photo of a single light-wash blue straight-leg denim jeans, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_black_pumps.webp` | 1024×1024 | none | Item card: Black Pumps (basic, SHOES) | Product photo of a single black leather pointed-toe pumps, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_ankle_boots.webp` | 1024×1024 | none | Item card: Black Ankle Boots (basic, SHOES) | Product photo of a single sleek black leather heeled ankle boots, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_brown_loafers.webp` | 1024×1024 | none | Item card: Brown Loafers (basic, SHOES) | Product photo of a single brown leather penny loafers, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_canvas_sneaks.webp` | 1024×1024 | none | Item card: Canvas Sneakers (basic, SHOES) | Product photo of a single white low-top canvas sneakers, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_black_strappy.webp` | 1024×1024 | none | Item card: Black Strappy Heels (basic, SHOES) | Product photo of a single black strappy high-heeled sandals, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_champagne_pumps.webp` | 1024×1024 | none | Item card: Champagne Pumps (basic, SHOES) | Product photo of a single champagne satin pointed pumps, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_tan_wedges.webp` | 1024×1024 | none | Item card: Tan Wedges (basic, SHOES) | Product photo of a single tan espadrille wedge sandals, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_pool_slides.webp` | 1024×1024 | none | Item card: Pool Slides (basic, SHOES) | Product photo of a single black rubber pool slide sandals, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_black_derbies.webp` | 1024×1024 | none | Item card: Black Derbies (basic, SHOES) | Product photo of a single polished black leather derby shoes, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_white_sneakers.webp` | 1024×1024 | none | Item card: White Leather Sneakers (basic, SHOES) | Product photo of a single minimal white leather sneakers, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_white_gogo.webp` | 1024×1024 | none | Item card: White Go-Go Boots (basic, SHOES) | Product photo of a single white patent go-go boots, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_ballet_flats.webp` | 1024×1024 | none | Item card: Ballet Flats (basic, SHOES) | Product photo of a single pale pink ballet flats, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_black_tote.webp` | 1024×1024 | none | Item card: Black Leather Tote (basic, BAG) | Product photo of a single structured black leather tote bag, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_black_mini_bag.webp` | 1024×1024 | none | Item card: Black Mini Bag (basic, BAG) | Product photo of a single small black leather shoulder bag with a gold clasp, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_straw_tote.webp` | 1024×1024 | none | Item card: Straw Tote (basic, BAG) | Product photo of a single woven natural straw beach tote bag, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_denim_xbody.webp` | 1024×1024 | none | Item card: Denim Crossbody (basic, BAG) | Product photo of a single small blue denim crossbody bag, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_satin_clutch.webp` | 1024×1024 | none | Item card: Black Satin Clutch (basic, BAG) | Product photo of a single small black satin evening clutch, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_ivory_clutch.webp` | 1024×1024 | none | Item card: Ivory Envelope Clutch (basic, BAG) | Product photo of a single ivory leather envelope clutch, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_tan_shoulder.webp` | 1024×1024 | none | Item card: Tan Shoulder Bag (basic, BAG) | Product photo of a single tan leather shoulder bag, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_canvas_tote.webp` | 1024×1024 | none | Item card: Canvas Tote (basic, BAG) | Product photo of a single plain beige canvas tote bag, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_black_backpack.webp` | 1024×1024 | none | Item card: Black Backpack (basic, BAG) | Product photo of a single sleek black nylon backpack, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_leather_biker.webp` | 1024×1024 | none | Item card: Leather Biker (basic, JACKET) | Product photo of a single black leather biker jacket with silver zips, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_navy_peacoat.webp` | 1024×1024 | none | Item card: Navy Peacoat (basic, JACKET) | Product photo of a single double-breasted navy wool peacoat, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_windbreaker.webp` | 1024×1024 | none | Item card: Beige Windbreaker (basic, JACKET) | Product photo of a single beige zip-up nylon windbreaker jacket, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_denim_jacket.webp` | 1024×1024 | none | Item card: Denim Jacket (basic, JACKET) | Product photo of a single classic mid-blue denim trucker jacket, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_leather_mini.webp` | 1024×1024 | none | Item card: Leather Mini (basic, SKIRT) | Product photo of a single black leather mini skirt, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_blue_satin_skirt.webp` | 1024×1024 | none | Item card: Baby Blue Satin Skirt (basic, SKIRT) | Product photo of a single baby blue satin bias-cut midi skirt, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_denim_midi.webp` | 1024×1024 | none | Item card: Denim Midi (basic, SKIRT) | Product photo of a single mid-blue denim A-line midi skirt, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_plaid_pleat.webp` | 1024×1024 | none | Item card: Plaid Pleats (basic, SKIRT) | Product photo of a single red and green plaid pleated knee-length skirt, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_blowout.webp` | 1024×1024 | none | Item card: Glossy Blowout (basic, HAIR) | Photo of a voluminous glossy shoulder-length blowout on a faceless white styling mannequin head, three-quarter back view, seamless light grey background, soft studio light, salon product shot. |
| `items/b_low_bun.webp` | 1024×1024 | none | Item card: Sleek Low Bun (basic, HAIR) | Photo of a sleek polished low bun with a center part on a faceless white styling mannequin head, three-quarter back view, seamless light grey background, soft studio light, salon product shot. |
| `items/b_middle_part.webp` | 1024×1024 | none | Item card: Sleek Middle Part (basic, HAIR) | Photo of a long sleek straight hair with a center part on a faceless white styling mannequin head, three-quarter back view, seamless light grey background, soft studio light, salon product shot. |
| `items/b_braid_crown.webp` | 1024×1024 | none | Item card: Braided Crown (basic, HAIR) | Photo of a braid wrapped around the head like a crown on a faceless white styling mannequin head, three-quarter back view, seamless light grey background, soft studio light, salon product shot. |
| `items/b_pigtails.webp` | 1024×1024 | none | Item card: Braided Pigtails (basic, HAIR) | Photo of a two loose braided pigtails on a faceless white styling mannequin head, three-quarter back view, seamless light grey background, soft studio light, salon product shot. |
| `items/b_messy_bun.webp` | 1024×1024 | none | Item card: Messy Bun (basic, HAIR) | Photo of a loose messy top bun with flyaways on a faceless white styling mannequin head, three-quarter back view, seamless light grey background, soft studio light, salon product shot. |

## 3. Clients, slots and picks

**Kryssy Kaye** (Her studio): Red-carpet glamour: scarlet, black and gold. `looks/kryssy/`, 120 renders

| # | Slot | D (Designer) | A (Basic) | B (Basic) |
|---|---|---|---|---|
| 1 | DRESS | Scarlet Sequin Gown | Little Black Dress | Floral Sundress |
| 2 | SHOES | Crystal Stilettos | Black Pumps | Canvas Sneakers |
| 3 | BAG | Gold Box Clutch | Black Satin Clutch | Denim Crossbody |
| 4 | HAIR | Hollywood Waves | Glossy Blowout | Messy Bun |

**Jade Okafor** (Paris): Edgy future supermodel: black, red and chrome. `looks/jade/`, 1554 renders

| # | Slot | D (Designer) | E (Designer) | A (Basic) | C (Basic) | F (Basic) | B (Basic) |
|---|---|---|---|---|---|---|---|
| 1 | TOP | Red Vinyl Corset | Chain Halter | Black Rib Tank | Crisp White Shirt | Red Stripe Tee | Grey Marl Tee |
| 2 | TROUSERS | Patent Flares | Mercury Wide-Legs | Black Tailored | Black Leather Pants | Khaki Chinos | Light-Wash Jeans |
| 3 | SHOES | Mirror Platforms | Red Patent Stilettos | Black Pumps | Black Ankle Boots | Brown Loafers | Canvas Sneakers |
| 4 | BAG | Chrome Bubble Bag | Red Box Clutch | Black Mini Bag | Black Leather Tote | Straw Tote | Denim Crossbody |
| 5 | SPONSOR | Liquid Chrome Sunglasses (locked, already on the clay) | | | | | |

**Valentina Russo** (Milan): Old-Hollywood comeback: gold, ivory and emerald. `looks/valentina/`, 1554 renders

| # | Slot | D (Designer) | E (Designer) | A (Basic) | C (Basic) | F (Basic) | B (Basic) |
|---|---|---|---|---|---|---|---|
| 1 | DRESS | Molten Gold Gown | Emerald Column | Black Satin Slip | Ivory Silk Midi | Navy Wrap Dress | Floral Sundress |
| 2 | SHOES | Gold Mirror Mules | Crystal Sandals | Black Strappy Heels | Champagne Pumps | Tan Wedges | Pool Slides |
| 3 | BAG | Gold Minaudière | Pearl Bag | Black Satin Clutch | Ivory Envelope Clutch | Tan Shoulder Bag | Canvas Tote |
| 4 | HAIR | Screen Siren Waves | Jewelled Chignon | Glossy Blowout | Sleek Low Bun | Braided Crown | Messy Bun |
| 5 | SPONSOR | Liquid Chrome Sunglasses (locked, already on the clay) | | | | | |

**Kenji Tanaka** (New York): Future streetwear: cobalt, neon lime and silver. `looks/kenji/`, 1554 renders

| # | Slot | D (Designer) | E (Designer) | A (Basic) | C (Basic) | F (Basic) | B (Basic) |
|---|---|---|---|---|---|---|---|
| 1 | JACKET | Silver Puffer | Cobalt Tech Trench | Leather Biker | Navy Peacoat | Beige Windbreaker | Denim Jacket |
| 2 | TROUSERS | Reflective Cargos | Lime Track Pants | Black Tailored | Grey Wool Trousers | Khaki Chinos | Light-Wash Jeans |
| 3 | SHOES | Chrome Sneakers | Cobalt Combat Boots | Black Derbies | White Leather Sneakers | Brown Loafers | Canvas Sneakers |
| 4 | BAG | Chrome Sling | Neon Tote | Black Leather Tote | Black Backpack | Straw Tote | Denim Crossbody |
| 5 | SPONSOR | Liquid Chrome Sunglasses (locked, already on the clay) | | | | | |

**Gigi Baptiste** (London): Y2K it-girl: hot pink, baby blue and holographic. `looks/gigi/`, 1554 renders

| # | Slot | D (Designer) | E (Designer) | A (Basic) | C (Basic) | F (Basic) | B (Basic) |
|---|---|---|---|---|---|---|---|
| 1 | TOP | Pink Sequin Bandeau | Holo Bustier | Baby Blue Tee | Black Rib Tank | Lilac Cardigan | Grey Marl Tee |
| 2 | SKIRT | Disco Mini | Feather Mini | Leather Mini | Baby Blue Satin Skirt | Denim Midi | Plaid Pleats |
| 3 | SHOES | Pink Platforms | Holo Knee Boots | White Go-Go Boots | Black Pumps | Ballet Flats | Canvas Sneakers |
| 4 | HAIR | Butterfly Updo | Bubblegum Waves | Glossy Blowout | Sleek Middle Part | Braided Pigtails | Messy Bun |
| 5 | SPONSOR | Liquid Chrome Sunglasses (locked, already on the clay) | | | | | |

Look prompt template (from `lookPrompt()` in `content/assets.mjs`):

> Edit the first image. Keep the same person, face, skin tone, body, pose, camera angle, framing, lighting and background exactly the same. Keep every other item of clothing exactly as it is. Replace only the dress with the floor-length scarlet red sequin gown with a plunging neckline and long sleeves shown in the second image, worn naturally and fitted to her. Photorealistic fashion photo.

## 4. Voice lines (TTS)

**Format:** MP3, mono, 44.1 kHz, about −16 LUFS, no music bed, under 0.3 s of silence at the start and end. Name each file exactly as shown and put them all in `public/audio/`. Until a file exists, the game speaks the line with a placeholder voice (Claude's voice inside the artifact, the browser's voice elsewhere) and always shows the caption.

Each clip plays over its still with a slow push-in and on-screen captions, so the words must match the scripts (captions use this text). If you change a line, tell me.

### Voices

| Character | Gemini voice | Direction (sent as the style prompt) |
|---|---|---|
| kryssy | Gacrux | Woman, mid-50s. Mid-Atlantic glamour, low and purring, slow, amused, bone-dry. A pageant queen turned talk-show host. Never shouts; the menace is in the pauses. |
| bree | Laomedeia | Woman, 34. Sugary Southern US accent, bright and sweet, every compliment lands as an insult. |
| margaux | Erinome | Woman, 52. French accent, clipped, unimpressed, slightly bored. |
| tiffani | Zephyr | Woman, 27. Fast California influencer, vocal fry, upspeak, half-laughing. |
| desmond | Algenib | Man, 41. Booming theatrical British stage voice, huge dynamics, gasps. |
| carol | Sulafat | Woman, 61. Cheerful Midwestern US, passive-aggressive sing-song. |
| jade | Leda | Woman, 23. Young London accent, giddy, fast, nervous laugh. |
| valentina | Pulcherrima | Woman, 41. Italian accent, warm, smoky, dramatic. |
| kenji | Zubenelgenubi | Man, 26. American, laid-back, dry, low energy, confident. |
| gigi | Callirrhoe | Woman, 19. Posh London, bored, vocal fry, drawn-out vowels. |

### Lines

| File | Voice | Plays | Still | Script |
|---|---|---|---|---|
| `public/audio/vo_kryssy_welcome.mp3` | kryssy | First launch, before the tutorial | `cast/kryssy_studio.webp` | Well, well. Look who made it. You think you're good enough to compete on Queen of the Runway? You must be crazy, darling. This is the number one, most competitive fashion show in the world. If you want a spot, you'll have to show me what you've got. So... why don't you start with me? |
| `public/audio/vo_kryssy_competition.mp3` | kryssy | After Fashion Week Client 1, before the competitor intros | `cast/kryssy_studio.webp` | Well! Not bad for a first try. But don't think you'll just slide through and snatch my crown, darling. It's time to meet your competition. |
| `public/audio/vo_bree_intro.mp3` | bree | After Fashion Week Client 1: meet the competition | `cast/bree.webp` | Hey y'all, I'm Bree! I just love meeting new designers. And bless your heart, you look so... brave. |
| `public/audio/vo_margaux_intro.mp3` | margaux | After Fashion Week Client 1: meet the competition | `cast/margaux.webp` | Margaux Delacroix. Paris. I have dressed duchesses. And this? This is all very... provincial. |
| `public/audio/vo_tiffani_intro.mp3` | tiffani | After Fashion Week Client 1: meet the competition | `cast/tiffani.webp` | No because hi, I'm Tiffani, and I'm filming literally everything. Hashtag main character. Hashtag... not you. |
| `public/audio/vo_desmond_intro.mp3` | desmond | After Fashion Week Client 1: meet the competition | `cast/desmond.webp` | Desmond Pryce. I have waited my entire life for this moment, and I simply cannot with anyone standing in my light. |
| `public/audio/vo_carol_intro.mp3` | carol | After Fashion Week Client 1: meet the competition | `cast/carol.webp` | Hi, sweetie! I'm Carol. Mother of four, PTA president, and I make a mean casserole. I pushed four kids into this world. You really think some snot-nosed little designer is taking that crown from me? Oh, honey. No. |
| `public/audio/vo_kryssy_ch1_intro.mp3` | kryssy | Fashion Week brief, straight after the tutorial | `cast/kryssy_studio.webp` | Alright, contestant. Your first test is Fashion Week. Four clients, four chances to impress me. Pass, and you stay. Fail... and you're out. Oh, and this week's sponsor insists every guest wears their Liquid Chrome Sunglasses. Make sure your designs match. |
| `public/audio/vo_jade_intro.mp3` | jade | Client 1 intro | `clients/jade_selfie.webp` | Okay, hi! I'm Jade. It's my first Fashion Week and I'm literally shaking. The photographers outside the shows decide who gets noticed, so I need something that screams future supermodel. Sharp, shiny, a little bit scary. Please don't put me in jeans. |
| `public/audio/vo_bree_react.mp3` | bree | After Client 1 | `cast/bree.webp` | Oh, I saw your look for that sweet little model, sugar. It was so... memorable. Some people just aren't afraid of anything, are they? |
| `public/audio/vo_valentina_intro.mp3` | valentina | Client 2 intro | `clients/valentina_selfie.webp` | Ciao. Valentina. Twenty years ago I closed every show in Milan. Then I disappeared. Tomorrow I come back, and I want them to forget every girl who replaced me. Silver. Liquid. Like a mirror. Let them see themselves... and cry. |
| `public/audio/vo_kenji_intro.mp3` | kenji | Client 3 intro | `clients/kenji_selfie.webp` | Yo. Kenji. New York, menswear. Everyone out here is wearing the same black coat, and I refuse. I want metal. I want people to squint. Make me look like the future showed up early. |
| `public/audio/vo_tiffani_react.mp3` | tiffani | After Client 3 | `cast/tiffani.webp` | No because I already posted your last look, and the comments are... a lot. Hashtag drama. Kidding! Unless? |
| `public/audio/vo_gigi_intro.mp3` | gigi | Client 4 intro | `clients/gigi_selfie.webp` | Ugh, hi. I'm Gigi. My dad's in a band, so everyone thinks I only got here because of him. Which is rude. And also true. Anyway, I need a look that makes it about me. Sparkly. Expensive. Nothing my mum would wear. |
| `public/audio/vo_kryssy_slay.mp3` | kryssy | Result: 3 stars | `cast/kryssy_judge.webp` | Slay, queen. Slay. |
| `public/audio/vo_kryssy_mid.mp3` | kryssy | Result: 2 stars | `cast/kryssy_judge.webp` | Hmm. It's giving... mid. |
| `public/audio/vo_kryssy_basic.mp3` | kryssy | Result: 0-1 stars | `cast/kryssy_judge.webp` | Oh, darling. That was... basic. |
| `public/audio/vo_kryssy_bribe.mp3` | kryssy | After paying gems to bribe the judges | `cast/kryssy_judge.webp` | An envelope? For me? How... thoughtful. The judges have reconsidered. Don't make it a habit. Or do. |
| `public/audio/vo_kryssy_ch1_win.mp3` | kryssy | Challenge 1 star gate cleared | `cast/kryssy_studio.webp` | Well, well. You survived Fashion Week. I knew I liked you. Don't get comfortable, darling. |
| `public/audio/vo_kryssy_ch2_teaser.mp3` | kryssy | Challenge 2 teaser (end of prototype) | `cast/kryssy_rodeo.webp` | Next week: Rodeo Drive. Billionaires, black cards, and zero patience. Pack your sunglasses. Actually... keep ours. |

## 5. Optional audio

Without these files I synthesise placeholder sounds in the browser.

| File | What |
|---|---|
| `public/audio/music_loop.mp3` | 60–90 s seamless loop, runway house beat, about 120 BPM, no vocals |
| `public/audio/sfx_haul_open.mp3` | Box burst plus sparkle, about 1.5 s |
| `public/audio/sfx_star.mp3` | Bright chime for each star, about 0.5 s |
| `public/audio/sfx_flash.mp3` | Camera shutter plus flash pop, for the reveal |
| `public/audio/sfx_message.mp3` | Phone message ping for chats |

## 6. Text content (no assets needed)

I write these straight into the game: Group Chat threads with the false-choice replies, Kryssy's Post Mortem texts for each star tier and Haul use, mood board captions, and the Haul and bribe copy.

## 7. Total

119 base images + 6336 looks = **6455 images**, plus **20 voice lines**.
