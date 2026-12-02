# Strut: Queen of the Runway

**Two prototypes live side by side:**
- **V1:** https://samfliqlab.github.io/strutgame/ (Fashion Week only, every look pre-rendered)
- **V2:** https://samfliqlab.github.io/strutgame/v2/ (tutorial plus 3 Challenges, live rendering, player designs). See [V2](#v2) below.

A playable prototype of **Strut**, a styling game set on a reality fashion-competition show. It uses Cover Club's mechanics and monetization. The story is thin on purpose: a sassy host who's on your side, catty competitors and quirky Clients, delivered in short direct-to-camera clips, chats and mood boards, all pointing the player towards opening Hauls.

This build has a **tutorial** (style Kryssy herself), **Challenge 1: Fashion Week** (4 Clients) and a locked **Challenge 2: Rodeo Drive** teaser.

## Run it

```bash
npm install
npm run dev
```

The look tree (about 6,300 images) isn't in git. Production builds load it from the Cloudflare bucket. In dev, either copy the optimized looks into `public/img/looks/` (git-ignored), or point dev at the bucket:

```bash
VITE_LOOKS_BASE=https://pub-7b82c7266e404a59b287746a6f174f56.r2.dev/looks npm run dev
```

## First-time flow

1. **Kryssy's welcome clip:** "You think you're good enough…? Why don't you start with me?"
2. **Tutorial:** style Kryssy in her studio. She gives you a free Haul with her four designer pieces, then coaches you through the slots. You can't score below 2★.
3. **Kryssy's chat:** "I'm taking a chance on you." She then briefs you on Fashion Week, mood boards, the liquid-chrome trend and the sponsor's sunglasses.
4. **Fashion Week Client 1 (Jade).** Kryssy coaches you through the mood board the first time.
5. **Meet your competition:** Kryssy's clip and the 5 competitor intros. The Group Chat then starts as notification banners.
6. **Client 2:** the contestants get catty in the chat.
7. **Clients 3 and 4 are ranked** against the contestants. Last place doesn't unlock the next Client. Last place also gets you bullied in the chat, and you can sabotage contestants.
8. **End of chapter:** Kryssy's win clip, the final Fashion Week ranking (with a gem reward), the contestant group chat, then the Rodeo Drive teaser.

## Systems

| System | How it works | Where |
|---|---|---|
| Wardrobes | Each Client has their own palette and style, with 6 picks per slot: 2 Designer (Haul), 2 good Basic, 1 okay, 1 weak | `content/assets.mjs` |
| Scoring (hidden) | Designer 10, good Basic 6, okay 3, weak 1, plus 4 if on the mood board. 3★ at 28 or more, 2★ at 18, never below 1★ | `points()` in `src/story.ts` |
| Mood boards | 3 Designer pieces and 1 good Basic. The Basic route (mood-board Basic plus good Basics) reaches 3★ without a Haul | `MOOD` |
| Contestants | Each has a fixed design per Client, which is a path in that Client's look tree, scored the same way. Carol is lowest (18), so a good all-Basic look (24) never comes last | `CONTESTANT_LOOKS` |
| Sabotage | Ruins a contestant's best piece (swaps it for the weak Basic, also in the tree). Cards come **only** from Hauls: every 3rd paid Haul includes one | `sabotagedPath()`, `rollHaul()` |
| Star gate | 10 of 12 ★ to clear Fashion Week; or bribe the judges for 💎60 per missing star | `CHALLENGE.gate` |
| Chapter ranking | Totals across all four Clients. Gems for 1st–6th: 200 / 120 / 80 / 50 / 30 / 20 | `chapterRanking()` |
| Haul | 💎100 for 3 pieces with no duplicates. Opened from a level, it draws from that Client's pieces. A mood-board tap includes that piece; after buying, you go straight into styling | `Haul` |
| Chats | Notification banners on any screen, with quick-reply chips. Kryssy's chat opens after every level, and the contestant chat opens at the end of the chapter | `Notifications`, `NOTES` |
| Gems | Start with 120. Fake rewarded ad (+25), fake packs, Sugar Baby | `Store` |

Progress saves to `localStorage`. **Reset prototype** at the bottom of the home screen starts over.

## Repository layout

```
content/assets.mjs     items, wardrobes, Clients, image prompts, voice scripts and voices
src/story.ts           mood boards, scoring, contestants, sabotage, sequences, notifications, Kryssy's lines
src/state.ts           save data, rankings, unlock rules, Haul roll, bribe cost
src/audio.ts           voice playback (files → placeholder TTS) and synthesised sound effects
src/App.tsx            screens; src/Sequence.tsx plays clips, cards and full-screen chats
assets/source/         full-size base renders (cast, clients, items, UI)
public/img/            phone-sized copies the game loads (tools/optimize-images.py)
public/audio/          voice lines (tools/render-audio.mjs)
tools/                 render-images.mjs, render-audio.mjs (Runware), optimize-images.py, upload-looks.mjs, build-assets-md.mjs
docs/                  ASSETS.md (every image prompt, wardrobe and voice script), PLAN.md
```

## Images and voices

Everything is generated on Runware. Images use FLUX.2 [klein] 4B: about $0.15 for the base images and about $13 for the 6,336-look tree. Voices use Gemini 3.8 Flash TTS: about $0.15 for all 20 lines. Each look edits the previous shot with **[previous shot, item thumbnail]** as references, so `looks/jade/DAC.webp` is Jade's clay with Designer-D top, then Basic-A trousers, then Basic-C shoes. See [docs/ASSETS.md](docs/ASSETS.md) for all the commands.

## Hosting

- **Game:** GitHub Pages. `.github/workflows/pages.yml` builds and deploys on every push to `main`. One-time setup: in **Settings → Pages**, set **Source** to **GitHub Actions**.
- **Look tree:** Cloudflare R2 bucket `strut-looks`, public at `https://pub-7b82c7266e404a59b287746a6f174f56.r2.dev/looks`. Production builds load looks from there by default. To use another bucket or a custom domain, set the repo variable `LOOKS_BASE_URL` (**Settings → Secrets and variables → Actions → Variables**); the Pages build passes it to the game as `VITE_LOOKS_BASE`. Upload with `node tools/upload-looks.mjs <dir>`, which uses a Cloudflare API token.

## Not in this prototype

- Purchases and ads are fake.
- One Challenge, so "Haul styles score best in their own Challenge" isn't exercised yet.


## V2

V2 lives in `v2/` and follows the revised concept doc and prototype script: Kryssy's tutorial and first design, then Fashion Week, the Nursing Home Gala and Rodeo Drive Reserve (4 Clients each).

| Part | Where |
|---|---|
| Levels, briefs, script lines, contestants | `v2/content/levels.mjs` |
| Item library (230 pieces, each with 4 dials and keywords) | `v2/content/items.mjs` |
| Scoring, pick shuffling, design chips, economy | `v2/content/rules.mjs` |
| Balance checks | `npm run test:v2` |
| Offline assets (clients, items, vibes, contestant looks, voice) | `v2/content/assets.mjs`, `tools/v2/gen-assets.mjs` |
| Live render service (Cloudflare Worker `strut-render`) | `v2/worker/worker.js`, `tools/v2/deploy-worker.mjs` |
| Game UI | `v2/src/` |

**How looks are made.** Every look step is rendered on demand by the Worker:
- It takes the previous shot, the item thumbnail (or the player's design piece) and the clay as references, calls Runware, and saves the result in R2.
- Anything rendered once is instant for everyone after.
- References go to Runware as cached media IDs, which keeps renders at about 8 s. When a picker opens, the game renders all its options in the background, so taps usually feel instant.
- Guards: only known items and Worker-made designs are accepted, there's a per-visitor rate limit, and a daily spend cap of $5 (`DAILY_CAP`).

**Scoring.** Out of 100, from the pieces picked:
- **Fit**, up to 60 (50 on sponsored Clients): each piece scores 15 per dial, minus 4 per step off the brief. Pieces are averaged, and each piece that clashes (fit under 25) costs 5 more.
- **Sponsor match**, up to 10 on sponsored Clients: how well the other pieces sit with the sponsor's piece.
- **Keywords**, 10 each: only counted on pieces that also fit.
- **Signature**, 10: for using one of your own designs.

Then the **judges** nudge the total by up to ±10. A vision model (Llama 4 Scout on Cloudflare Workers AI, through the Worker's `/judge` endpoint, with a Mistral fallback) rates the finished render against the brief from 1 to 10. Stars: under 34 is 1, 34–66 is 2, 67 and up is 3.

Each slot offers 2 right picks (perfect Designer and Basic), 1 close Basic and 3 off-brief pieces, reshuffled every play. `npm run test:v2` checks the balance on every Client:
- random looks reach 3★ at most 30% of the time;
- a player picking right 70% of the time reaches it at least 35% of the time;
- every Client's careful all-Basic look reaches 3★.

Kryssy's Post Mortem names the piece that hurt most, the sponsor match, and what the judges thought of the render.

**Player designs.** A step-by-step creator: Color, Vibe and Material image grids, then optional details. Or **Describe my design** (one prompt, chips inferred from the text), or **Surprise me** (💎10). The Worker produces 4 capsule options. The chosen one becomes a design language: in any slot, the Worker renders that slot's piece in the design. Designs score from their chips: dials from color and vibe, keywords from all chips and the text, plus the 10-point signature bonus.

**Commands**
```bash
npm run dev:v2
```
```bash
npm run test:v2
```
```bash
NODE_USE_ENV_PROXY=1 node tools/v2/gen-assets.mjs images
```
```bash
NODE_USE_ENV_PROXY=1 node tools/v2/gen-assets.mjs upload
```
```bash
NODE_USE_ENV_PROXY=1 node tools/v2/deploy-worker.mjs
```
```bash
NODE_USE_ENV_PROXY=1 node tools/v2/prewarm-media.mjs
```
Full-size V2 sources live in the R2 bucket under `v2/`, and phone-sized copies under `v2/web/`. They aren't in git.
