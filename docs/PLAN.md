# Strut: development plan

## Concept

A standalone styling game on Cover Club's mechanics and monetization, set on *Queen of the Runway*, a reality fashion-competition show. The narrative is short, on rails and multimodal. It is **setting, not driver**, and it has one job: push Haul opens through social pressure from the host Kryssy Kaye, five catty competitors and quirky Clients.

Comps: Project Runway, RuPaul's Drag Race.

## Core loop

- **Challenges (chapters):** in-world events (Fashion Week, Rodeo Drive, a public school, a nursing-home gala). Each has 4–6 Clients, its own Haul and sometimes an Out-of-Pocket item.
- **Clients (levels):** UGC-style intro clip → mood board (mostly Haul pieces) → style the clay with 4–5 slots → results (up to 3★) → Kryssy's Post Mortem texts.
- **Hauls:** one per Challenge, always available. Haul styles score higher than Basics, and highest in their own Challenge. Tapping a mood-board item opens a Haul that guarantees that item, at the normal Haul price.
- **Out-of-Pockets:** a locked sponsor item in one slot that matches the Challenge's Haul styles.
- **Group Chat:** competitors message between Clients, with pre-written replies (fake choices that get called back later).
- **Gate:** about 80% of a Challenge's stars (10–14), shown as a progress bar. It can be reached with Basics via replays, is much easier with Hauls, and can be skipped with gems ("bribe the judges").
- **Existing levers:** Hauls, rewarded AppLovin ads (gems), Sugar Baby weekly VIP.

## Format

Stills with a voice line over them stand in for AI video for now. The data model is `{ still, audio, captions, video? }`, so video can be added later with no code changes. Chat bubbles, mood boards and FaceTime-style clips, never cinematic.

## Rendering pipeline

FLUX.2 [klein] 4B on Runware (`runware:400@4`, 4 steps, CFG 3.5).

- Cast and Clients: text-only canonical images. Later shots use them as references so faces stay consistent.
- Clay: the Client in plain taupe basics in their location, with the Out-of-Pocket item already on.
- Look step: references = [previous shot, new item thumbnail]. The prompt keeps everything else fixed and swaps one slot. Hair is changed by text only.
- Prototype: every combination is rendered in advance (3 picks × 4 slots = 120 per Client). Production: render live on the server with a cache keyed by (Client, picks, seed, prompt version), pre-render the likely combinations, and hide the ~6 s wait behind a "styling" moment.
- Watch for prompt words that Runware's filter rejects (*nude*, *sheer*, *strip*…). Keep a synonym map.

## Phases

| Phase | Scope |
|---|---|
| 0. Prototype (this repo) | Challenge 1 playable end to end, all images rendered, placeholder voices |
| 1. Voice and tone | Record the 19 lines, playtest tone (petty fun, not annoying), tune scoring |
| 2. Production client | Native or React Native app, live render service, real IAP, AppLovin ads, Sugar Baby subscription, analytics |
| 3. Content | 4–6 Challenges, tools for writing Challenges and reviewing renders |
| 4. Soft launch | Holdout A/B: narrative on vs off. Split installs by ad creative (narrative vs gameplay ads) |

## What to measure

Haul opens per DAU; mood-board tap → Haul conversion; Post Mortem → Haul; clip watch-through and skip rate; Group Chat opens and choice taps; bribe usage; replays per Client; star distribution per Client; D1/D7/D30 retention for narrative-ad vs gameplay-ad installs.
