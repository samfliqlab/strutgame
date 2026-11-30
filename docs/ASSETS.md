# Strut prototype: assets to generate

Everything the playable artifact prototype needs: **Challenge 1 (Fashion Week, 4 Clients)** and a locked **Challenge 2 (Rodeo Drive)** teaser.

| What | Count | How |
|---|---|---|
| Base images (cast, clients, clay, items, mood boards, UI) | 55 | `tools/render-images.mjs` (Klein), or by hand with the prompts below |
| Look renders (every outfit combination) | 480 | `tools/render-images.mjs`. Too many to make by hand |
| Voice lines (TTS) | 19 | `tools/render-audio.mjs` (Gemini TTS on Runware), or record your own |
| Music and SFX | 0 required | Optional. Without them I synthesise simple sounds in the browser |

Cost: about **$0.85** for all 535 images and about **$0.15** for the voice lines.

## 1. How to make the images

Run the script anywhere with Node 18 or later (no installs). All 535 images are already rendered and committed in `assets/source/`, so you only need this to change or add images:

```bash
cd strutgame
node tools/render-images.mjs --dry-run
RUNWARE_API_KEY=your_key node tools/render-images.mjs --only=base
```

**Check the base images before rendering the looks.** Every look builds on the clays and item thumbnails, so a bad clay ruins 120 looks. To redo an image, delete its file and run the script again; existing files are skipped. Then:

```bash
RUNWARE_API_KEY=your_key node tools/render-images.mjs --only=looks
```

Optional: `--client=jade` renders one client's looks, `--concurrency=4` sets parallel requests. Behind an HTTPS proxy (for example a Claude cloud session), add `NODE_USE_ENV_PROXY=1` so Node's fetch uses it. If the proxy injects the Runware key, leave `RUNWARE_API_KEY` unset. Then run `python3 tools/optimize-images.py` to make the smaller copies the game loads from `public/img/`.

Everything lands in `assets/source/`, using the paths in the tables below. Commit both `assets/source/` (full-size originals) and `public/img/` (what the game ships).

### How look rendering works

The game is 9:16 (768×1360). Every Challenge 1 client has **5 slots: 4 the player picks plus the locked Out-of-Pocket** (the sponsor's Chrome Shield sunglasses, which are already on the clay).

The slots unlock in order. Each slot offers 3 picks: **D** = Designer (from the Haul), **A** = good Basic, **B** = weak Basic. Each step is a full regeneration: **references = [previous shot, new item thumbnail]**, with a prompt that keeps everything else. Hair is changed by text only, because a hairstyle reference image would carry its mannequin face into the shot.

Looks are named by the picks so far: `looks/jade/DAB.webp` = Jade with the Designer top, Basic-A trousers and Basic-B shoes. Per client that's 3 + 9 + 27 + 81 = 120 images.

> The prototype shows 3 picks per slot (the real game shows 6) because every combination has to be rendered before play. With 6 picks it would be 1,554 images per client.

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
| `clients/jade_selfie.webp` | 768×1360 | none | Jade Okafor intro clip still + chat avatar | Vertical phone video still, handheld selfie, the person looks straight into the camera, photorealistic, natural light. a very tall young Black British woman, 23, with short natural curls, minimal makeup and a gap-toothed smile, wearing an oversized grey hoodie, taking a handheld selfie on a Paris street lined with cream Haussmann buildings, excited and nervous. |
| `clients/jade_clay.webp` | 768×1360 | `clients/jade_selfie.webp` | Jade Okafor clay (level start shot) | Full-body street style photograph of the same person as in the image: keep the face, skin tone and build exactly. They stand centered facing the camera in a relaxed pose, the whole body visible from head to shoes, feet in the lower fifth of the frame, on a Paris street outside a grand stone fashion-show venue, cream Haussmann buildings and street-style photographers blurred behind. They wear a fitted plain taupe crew-neck t-shirt, slim plain taupe trousers, simple taupe sneakers, and she carries a plain taupe tote bag. They wear futuristic wraparound shield sunglasses with a mirrored chrome lens. All clothing is plain and untextured. Bright natural daylight, photorealistic. |
| `clients/jade_inspo1.webp` | 1024×1024 | none | Jade Okafor mood board photo 1 | Street style photograph, a model striding past a Paris fashion-show venue in a silver corset top and black tailored trousers, cropped at the shoulders, camera flash, motion blur, photorealistic. |
| `clients/jade_inspo2.webp` | 1024×1024 | none | Jade Okafor mood board photo 2 | Close detail photograph of mirror-chrome platform boots stepping onto wet Paris cobblestones at night, flash photography, photorealistic. |
| `clients/valentina_selfie.webp` | 768×1360 | none | Valentina Russo intro clip still + chat avatar | Vertical phone video still, handheld selfie, the person looks straight into the camera, photorealistic, natural light. an elegant Italian woman, 41, with olive skin, long dark brown hair, strong brows and faint laugh lines, wearing a cream cashmere sweater, taking a handheld selfie at a café table in a Milan piazza with the cathedral spires behind her, wistful smile. |
| `clients/valentina_clay.webp` | 768×1360 | `clients/valentina_selfie.webp` | Valentina Russo clay (level start shot) | Full-body street style photograph of the same person as in the image: keep the face, skin tone and build exactly. They stand centered facing the camera in a relaxed pose, the whole body visible from head to shoes, feet in the lower fifth of the frame, in the glass-roofed Galleria in Milan, mosaic floor, ornate arcades and shoppers blurred behind. They wear a plain taupe sleeveless midi dress, simple taupe flats, she carries a plain taupe tote bag, and her hair is pulled back in a plain low ponytail. They wear futuristic wraparound shield sunglasses with a mirrored chrome lens. All clothing is plain and untextured. Bright natural daylight, photorealistic. |
| `clients/valentina_inspo1.webp` | 1024×1024 | none | Valentina Russo mood board photo 1 | Editorial photograph of a liquid silver satin slip dress pooling on a marble floor, the wearer cropped at the waist, soft window light, photorealistic. |
| `clients/valentina_inspo2.webp` | 1024×1024 | none | Valentina Russo mood board photo 2 | Street style photograph in Milan, a woman with a sleek glossy high ponytail seen from behind, silver dress, golden evening light, photorealistic. |
| `clients/kenji_selfie.webp` | 768×1360 | none | Kenji Tanaka intro clip still + chat avatar | Vertical phone video still, handheld selfie, the person looks straight into the camera, photorealistic, natural light. a Japanese man, 26, lean model build, black hair in a messy middle part, silver ear cuff, wearing a black hoodie, taking a handheld selfie on a SoHo street with cast-iron buildings and fire escapes, dry half-smile. |
| `clients/kenji_clay.webp` | 768×1360 | `clients/kenji_selfie.webp` | Kenji Tanaka clay (level start shot) | Full-body street style photograph of the same person as in the image: keep the face, skin tone and build exactly. They stand centered facing the camera in a relaxed pose, the whole body visible from head to shoes, feet in the lower fifth of the frame, on a SoHo street in New York with cast-iron facades, fire escapes and yellow cabs blurred behind. They wear a plain taupe zip jacket over a plain taupe t-shirt, slim plain taupe trousers, simple taupe sneakers, and he carries a plain taupe tote bag. They wear futuristic wraparound shield sunglasses with a mirrored chrome lens. All clothing is plain and untextured. Bright natural daylight, photorealistic. |
| `clients/kenji_inspo1.webp` | 1024×1024 | none | Kenji Tanaka mood board photo 1 | Street style photograph, a male model in an oversized metallic silver leather trench coat crossing a New York street, cropped at the chin, flash photography, photorealistic. |
| `clients/kenji_inspo2.webp` | 1024×1024 | none | Kenji Tanaka mood board photo 2 | Detail photograph of molten silver wide-leg trousers and chrome boots on a subway platform, motion blur, photorealistic. |
| `clients/gigi_selfie.webp` | 768×1360 | none | Gigi Baptiste intro clip still + chat avatar | Vertical phone video still, handheld selfie, the person looks straight into the camera, photorealistic, natural light. a young woman, 19, long honey-blonde hair, freckles, a bored glamorous pout, wearing an oversized vintage black t-shirt with no logos, taking a handheld selfie in the back seat of a London black cab, unimpressed. |
| `clients/gigi_clay.webp` | 768×1360 | `clients/gigi_selfie.webp` | Gigi Baptiste clay (level start shot) | Full-body street style photograph of the same person as in the image: keep the face, skin tone and build exactly. They stand centered facing the camera in a relaxed pose, the whole body visible from head to shoes, feet in the lower fifth of the frame, on a Notting Hill street in London with pastel townhouses and wrought-iron railings blurred behind. They wear a fitted plain taupe t-shirt, a plain taupe midi skirt, simple taupe flats, and her hair is pulled back in a plain low ponytail. They wear futuristic wraparound shield sunglasses with a mirrored chrome lens. All clothing is plain and untextured. Bright natural daylight, photorealistic. |
| `clients/gigi_inspo1.webp` | 1024×1024 | none | Gigi Baptiste mood board photo 1 | Street style photograph in London, a young woman in a silver sequin mini skirt and chrome corset top, cropped at the shoulders, flash photography, night, photorealistic. |
| `clients/gigi_inspo2.webp` | 1024×1024 | none | Gigi Baptiste mood board photo 2 | Street style photograph from behind, a young woman with a sleek glossy wet-look high ponytail and a silver sequin mini skirt walking down a London street at night, flash photography, photorealistic. |

### Item thumbnails

| File | Size | References | Used for | Prompt |
|---|---|---|---|---|
| `items/d_chrome_corset.webp` | 1024×1024 | none | Item card: Chrome Corset (designer, TOP) | Product photo of a single sleeveless corset top in liquid-metal silver with a high-shine chrome finish, structured boning and a sweetheart neckline, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/d_mercury_wideleg.webp` | 1024×1024 | none | Item card: Mercury Wide-Legs (designer, TROUSERS) | Product photo of a single high-waisted floor-length wide-leg trousers in fluid molten-silver metallic satin, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/d_mirror_platform.webp` | 1024×1024 | none | Item card: Mirror Platforms (designer, SHOES) | Product photo of a single chunky platform knee-high boots in mirror-chrome silver patent leather, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/d_bubble_bag.webp` | 1024×1024 | none | Item card: Bubble Bag (designer, BAG) | Product photo of a single small rounded mirror-silver clutch handbag with soft puffed quilted bubbles across its surface and a slim chain strap, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/d_molten_slip.webp` | 1024×1024 | none | Item card: Molten Slip (designer, DRESS) | Product photo of a single bias-cut floor-length slip dress in liquid silver satin with thin straps and a cowl neckline, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/d_metal_trench.webp` | 1024×1024 | none | Item card: Metal Trench (designer, JACKET) | Product photo of a single oversized belted trench coat in high-shine metallic silver leather, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/d_disco_mini.webp` | 1024×1024 | none | Item card: Disco Mini (designer, SKIRT) | Product photo of a single high-waisted mini skirt densely covered in mirror-silver sequins, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/d_wet_pony.webp` | 1024×1024 | none | Item card: Wet-Look Pony (designer, HAIR) | Photo of a very long sleek high ponytail with a glossy wet-look finish and a wrapped base on a faceless white styling mannequin head, three-quarter back view, seamless light grey background, soft studio light, salon product shot. |
| `items/oop_chrome_shields.webp` | 1024×1024 | none | Item card: Chrome Shields (oop, SHADES) | Product photo of a single futuristic wraparound shield sunglasses with a mirrored chrome lens, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_white_shirt.webp` | 1024×1024 | none | Item card: Crisp White Shirt (basic A, TOP) | Product photo of a single classic white cotton button-up shirt, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_grey_tee.webp` | 1024×1024 | none | Item card: Grey Marl Tee (basic B, TOP) | Product photo of a single plain grey marl cotton crew-neck t-shirt, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_black_trouser.webp` | 1024×1024 | none | Item card: Black Tailored (basic A, TROUSERS) | Product photo of a single black high-waisted tailored straight-leg trousers, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_light_jeans.webp` | 1024×1024 | none | Item card: Light-Wash Jeans (basic B, TROUSERS) | Product photo of a single light-wash blue straight-leg denim jeans, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_black_pumps.webp` | 1024×1024 | none | Item card: Black Pumps (basic A, SHOES) | Product photo of a single black leather pointed-toe pumps, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_canvas_sneaks.webp` | 1024×1024 | none | Item card: Canvas Sneakers (basic B, SHOES) | Product photo of a single white low-top canvas sneakers, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_black_tote.webp` | 1024×1024 | none | Item card: Black Leather Tote (basic A, BAG) | Product photo of a single structured black leather tote bag, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_denim_xbody.webp` | 1024×1024 | none | Item card: Denim Crossbody (basic B, BAG) | Product photo of a single small blue denim crossbody bag, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_lbd.webp` | 1024×1024 | none | Item card: Little Black Dress (basic A, DRESS) | Product photo of a single simple black knee-length sleeveless shift dress, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_floral_sun.webp` | 1024×1024 | none | Item card: Floral Sundress (basic B, DRESS) | Product photo of a single yellow floral-print cotton midi sundress, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_tux_blazer.webp` | 1024×1024 | none | Item card: Tuxedo Blazer (basic A, JACKET) | Product photo of a single black single-breasted tuxedo blazer with satin lapels, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_denim_jacket.webp` | 1024×1024 | none | Item card: Denim Jacket (basic B, JACKET) | Product photo of a single classic mid-blue denim trucker jacket, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_leather_mini.webp` | 1024×1024 | none | Item card: Leather Mini (basic A, SKIRT) | Product photo of a single black leather mini skirt, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_plaid_pleat.webp` | 1024×1024 | none | Item card: Plaid Pleats (basic B, SKIRT) | Product photo of a single red and green plaid pleated knee-length skirt, centered, on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style. |
| `items/b_blowout.webp` | 1024×1024 | none | Item card: Glossy Blowout (basic A, HAIR) | Photo of a voluminous glossy shoulder-length blowout on a faceless white styling mannequin head, three-quarter back view, seamless light grey background, soft studio light, salon product shot. |
| `items/b_messy_bun.webp` | 1024×1024 | none | Item card: Messy Bun (basic B, HAIR) | Photo of a loose messy top bun with flyaways on a faceless white styling mannequin head, three-quarter back view, seamless light grey background, soft studio light, salon product shot. |

## 3. Clients, slots and picks

**Jade Okafor** (23, Paris): `looks/jade/`, 120 renders

| # | Slot | D (Designer) | A (Basic) | B (Basic) |
|---|---|---|---|---|
| 1 | TOP | Chrome Corset | Crisp White Shirt | Grey Marl Tee |
| 2 | TROUSERS | Mercury Wide-Legs | Black Tailored | Light-Wash Jeans |
| 3 | SHOES | Mirror Platforms | Black Pumps | Canvas Sneakers |
| 4 | BAG | Bubble Bag | Black Leather Tote | Denim Crossbody |
| 5 | SHADES | Chrome Shields (Out-of-Pocket, locked, already on the clay) | | |

**Valentina Russo** (41, Milan): `looks/valentina/`, 120 renders

| # | Slot | D (Designer) | A (Basic) | B (Basic) |
|---|---|---|---|---|
| 1 | DRESS | Molten Slip | Little Black Dress | Floral Sundress |
| 2 | SHOES | Mirror Platforms | Black Pumps | Canvas Sneakers |
| 3 | BAG | Bubble Bag | Black Leather Tote | Denim Crossbody |
| 4 | HAIR | Wet-Look Pony | Glossy Blowout | Messy Bun |
| 5 | SHADES | Chrome Shields (Out-of-Pocket, locked, already on the clay) | | |

**Kenji Tanaka** (26, New York): `looks/kenji/`, 120 renders

| # | Slot | D (Designer) | A (Basic) | B (Basic) |
|---|---|---|---|---|
| 1 | JACKET | Metal Trench | Tuxedo Blazer | Denim Jacket |
| 2 | TROUSERS | Mercury Wide-Legs | Black Tailored | Light-Wash Jeans |
| 3 | SHOES | Mirror Platforms | Black Pumps | Canvas Sneakers |
| 4 | BAG | Bubble Bag | Black Leather Tote | Denim Crossbody |
| 5 | SHADES | Chrome Shields (Out-of-Pocket, locked, already on the clay) | | |

**Gigi Baptiste** (19, London): `looks/gigi/`, 120 renders

| # | Slot | D (Designer) | A (Basic) | B (Basic) |
|---|---|---|---|---|
| 1 | TOP | Chrome Corset | Crisp White Shirt | Grey Marl Tee |
| 2 | SKIRT | Disco Mini | Leather Mini | Plaid Pleats |
| 3 | SHOES | Mirror Platforms | Black Pumps | Canvas Sneakers |
| 4 | HAIR | Wet-Look Pony | Glossy Blowout | Messy Bun |
| 5 | SHADES | Chrome Shields (Out-of-Pocket, locked, already on the clay) | | |

Look prompt template (from `lookPrompt()` in `content/assets.mjs`):

> Edit the first image. Keep the same person, face, skin tone, body, pose, camera angle, framing, lighting and background exactly the same. Keep every other item of clothing exactly as it is, including the chrome shield sunglasses. Replace only the top with the sleeveless corset top in liquid-metal silver with a high-shine chrome finish, structured boning and a sweetheart neckline shown in the second image, worn naturally and fitted to her. Photorealistic street style photo.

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
| `public/audio/vo_kryssy_welcome.mp3` | kryssy | First launch, show open | `cast/kryssy_studio.webp` | Well, well. Look who made it. Welcome to Queen of the Runway, darling. I'm Kryssy Kaye. Former Miss Galaxia, current legend. Five designers, one crown, and absolutely no mercy. Impress me, and you strut another day. Bore me... and it's the gutter. No pressure. |
| `public/audio/vo_bree_intro.mp3` | bree | Show open: meet the competition | `cast/bree.webp` | Hey y'all, I'm Bree! I just love meeting new designers. And bless your heart, you look so... brave. |
| `public/audio/vo_margaux_intro.mp3` | margaux | Show open: meet the competition | `cast/margaux.webp` | Margaux Delacroix. Paris. I have dressed duchesses. And this? This is all very... provincial. |
| `public/audio/vo_tiffani_intro.mp3` | tiffani | Show open: meet the competition | `cast/tiffani.webp` | No because hi, I'm Tiffani, and I'm filming literally everything. Hashtag main character. Hashtag... not you. |
| `public/audio/vo_desmond_intro.mp3` | desmond | Show open: meet the competition | `cast/desmond.webp` | Desmond Pryce. I have waited my entire life for this moment, and I simply cannot with anyone standing in my light. |
| `public/audio/vo_carol_intro.mp3` | carol | Show open: meet the competition | `cast/carol.webp` | Hi! Carol. Grandma of four, PTA president twelve years running. I'm just here to have fun. And win. Just a thought! |
| `public/audio/vo_kryssy_ch1_intro.mp3` | kryssy | Challenge 1 start | `cast/kryssy_studio.webp` | Challenge one: Fashion Week. Four models, four cities, and the street style photographers are starving. Study each model's mood board, darling. It's practically a cheat sheet. Oh, and our sponsor insists every look wears their Chrome Shield sunglasses. Non-negotiable. Make it work. |
| `public/audio/vo_jade_intro.mp3` | jade | Client 1 intro | `clients/jade_selfie.webp` | Okay, hi! I'm Jade. It's my first Paris Fashion Week and I'm literally shaking. The photographers outside the shows decide who gets noticed, so I need something that screams future supermodel. Sharp, shiny, a little bit scary. Please don't put me in jeans. |
| `public/audio/vo_bree_react.mp3` | bree | After Client 1 | `cast/bree.webp` | Oh, I saw your look for that sweet little model, sugar. It was so... memorable. Some people just aren't afraid of anything, are they? |
| `public/audio/vo_valentina_intro.mp3` | valentina | Client 2 intro | `clients/valentina_selfie.webp` | Ciao. Valentina. Twenty years ago I closed every show in Milan. Then I disappeared. Tomorrow I come back, and I want them to forget every girl who replaced me. Silver. Liquid. Like a mirror. Let them see themselves... and cry. |
| `public/audio/vo_kenji_intro.mp3` | kenji | Client 3 intro | `clients/kenji_selfie.webp` | Yo. Kenji. New York, menswear. Everyone out here is wearing the same black coat, and I refuse. I want metal. I want people to squint. Make me look like the future showed up early. |
| `public/audio/vo_tiffani_react.mp3` | tiffani | After Client 3 | `cast/tiffani.webp` | No because I already posted your last look, and the comments are... a lot. Hashtag drama. Kidding! Unless? |
| `public/audio/vo_gigi_intro.mp3` | gigi | Client 4 intro | `clients/gigi_selfie.webp` | Ugh, hi. I'm Gigi. My dad's in a band, so everyone thinks I only got here because of him. Which is rude. And also true. Anyway, I need a look that makes it about me. Sparkly. Expensive. Nothing my mum would wear. |
| `public/audio/vo_kryssy_slay.mp3` | kryssy | Result: 3 stars | `cast/kryssy_judge.webp` | Slay, queen. Slay. |
| `public/audio/vo_kryssy_mid.mp3` | kryssy | Result: 2 stars | `cast/kryssy_judge.webp` | Hmm. It's giving... mid. |
| `public/audio/vo_kryssy_basic.mp3` | kryssy | Result: 0-1 stars | `cast/kryssy_judge.webp` | Oh, darling. Basic. Bitch. |
| `public/audio/vo_kryssy_bribe.mp3` | kryssy | After paying gems to bribe the judges | `cast/kryssy_judge.webp` | An envelope? For me? How... thoughtful. The judges have reconsidered. Don't make it a habit. Or do. |
| `public/audio/vo_kryssy_ch1_win.mp3` | kryssy | Challenge 1 star gate cleared | `cast/kryssy_studio.webp` | Well. Fashion Week survived you, and frankly, so did I. You're through, darling. Don't get comfortable. |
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

55 base images + 480 looks = **535 images**, plus **19 voice lines**.
