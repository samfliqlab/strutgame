# Strut: Queen of the Runway

A playable prototype of **Strut**, a styling game set on a reality fashion-competition show. It uses Cover Club's mechanics and monetization. The story is thin on purpose: a sassy host, catty competitors and quirky Clients, in short direct-to-camera clips, chats and mood boards, all pointing the player towards opening Hauls.

This build covers **Challenge 1: Fashion Week** (4 Clients) and a locked **Challenge 2: Rodeo Drive** teaser.

## Run it

```bash
npm install
npm run dev
```

Open the URL Vite prints. On a computer, use the browser's phone emulation, or just narrow the window. To make a production build in `dist/`:

```bash
npm run build
```

The build uses relative paths (`base: './'`), so `dist/` works from any static host or subfolder.

## What's in the prototype

| Feature | Where |
|---|---|
| Show open: Kryssy's welcome, meet the 5 competitors, first Group Chat, "Bold or classic?" fake choice | `SEQUENCES.open` in `src/story.ts` |
| Challenge card with star progress bar and gate (10 of 12 ★) | `App.tsx` → `hq`, `challenge` |
| Client intro clip (still + voice + captions) → mood board → styling | `App.tsx` → `level` |
| Mood board: mostly Haul pieces; tapping one opens a Haul with that piece guaranteed | `MoodBoard`, `Haul` |
| Clay → look: 4 slots unlock in order plus the locked Out-of-Pocket (Chrome Shields) | `Styler` |
| Results: runway flash, stars, score name (basic bitch / it's giving mid / slay queen), Kryssy's verdict | `Results` |
| Kryssy's Post Mortem texts: warm praise for Haul pieces, jokes for Basics, redo offer | `postMortem()` in `story.ts` |
| Group Chat between Clients with fake choices that are called back later | `SEQUENCES.after_*` |
| Liquid Chrome Haul (💎100, 3 pieces, no duplicates, odds shown) | `rollHaul()` in `state.ts` |
| Gems: start 120, fake rewarded ad (+25), fake IAP packs, Sugar Baby VIP | `Store` |
| Bribe the judges: 💎60 per missing star unlocks the next Challenge | `Bribe`, `bribeCost()` |
| Phone: full chat history for the Group Chat and Kryssy | `Phone` |

Progress saves to `localStorage`. **Reset prototype** at the bottom of the home screen starts over.

### Scoring (never shown to the player)

D = Designer (Haul) 10 pts, A = good Basic 6, B = weak Basic 1, plus 4 if the piece is on the Client's mood board. 3★ at 28 or more, 2★ at 18, 1★ at 10.

- All good Basics: Jade and Kenji 3★ (each has one Basic on their mood board), Valentina and Gigi 2★. That totals exactly the 10★ gate, so **the gate can be reached with Basics alone** by playing well.
- One Designer piece from the mood board gets any Client to 3★, so a single Haul makes the gate easy.

## Repository layout

```
content/assets.mjs     single source of truth: items, Clients, image prompts, voice scripts
src/story.ts           mood boards, scoring, sequences, Group Chats, Post Mortems
src/state.ts           save data, Haul roll, bribe cost
src/audio.ts           voice playback and synthesised sound effects
src/App.tsx            screens; src/Sequence.tsx runs clips, cards and chats
assets/source/         full-size Klein renders (768×1360, 1024², 1360×768)
public/img/            phone-sized copies the game loads (tools/optimize-images.py)
public/audio/          voice lines go here (see docs/ASSETS.md)
tools/                 render-images.mjs (Runware), optimize-images.py, build-assets-md.mjs
docs/                  ASSETS.md (every asset, prompt and voice script), PLAN.md
```

## Images

All 535 images were made with FLUX.2 [klein] 4B on Runware for about $0.85: 55 base images plus 480 looks. Each Client's looks form a tree. Every pick edits the previous shot using **[previous shot, item thumbnail]** as references. So `looks/jade/DAB.webp` is Jade's clay with the Designer top, then Basic-A trousers, then Basic-B shoes. See [docs/ASSETS.md](docs/ASSETS.md).

To change an image, edit its prompt in `content/assets.mjs`, delete the file (and any looks built from it), then run:

```bash
RUNWARE_API_KEY=your_key node tools/render-images.mjs
```

```bash
npm run optimize
```

```bash
npm run assets-doc
```

## Voice lines

The 19 voice lines (scripts and voice direction in [docs/ASSETS.md](docs/ASSETS.md)) aren't recorded yet. Drop MP3s into `public/audio/` using the names listed there and the game uses them automatically. Until then a placeholder voice reads each line: Claude's voice when the build runs as a claude.ai artifact, otherwise the browser's built-in voice. Captions always show.

## Not in this prototype

- Only 3 picks per slot (the real game has 6), because every combination is rendered in advance. The real game would render looks live on the server.
- One Challenge and one Haul, so "Haul styles score best in their own Challenge" isn't exercised yet.
- Purchases and ads are fake.
