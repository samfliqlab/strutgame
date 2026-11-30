// Regenerates ASSETS.md from content/assets.mjs.  node tools/build-assets-md.mjs
import { writeFileSync } from 'node:fs';
import { AUDIO, CLIENTS, IMAGES, ITEMS, SIZES, TTS_VOICE, VOICES, lookTree, picksFor } from '../content/assets.mjs';

const looks = lookTree();
const L = [];
const dim = (s) => SIZES[s].join('×');
const esc = (s) => s.replace(/\|/g, '\\|');

L.push(`# Strut prototype: assets to generate

Everything the playable artifact prototype needs: **Challenge 1 (Fashion Week, 4 Clients)** and a locked **Challenge 2 (Rodeo Drive)** teaser.

| What | Count | How |
|---|---|---|
| Base images (cast, clients, clay, items, mood boards, UI) | ${IMAGES.length} | \`tools/render-images.mjs\` (Klein), or by hand with the prompts below |
| Look renders (every outfit combination) | ${looks.length} | \`tools/render-images.mjs\`. Too many to make by hand |
| Voice lines (TTS) | ${AUDIO.length} | \`tools/render-audio.mjs\` (Gemini TTS on Runware), or record your own |
| Music and SFX | 0 required | Optional. Without them I synthesise simple sounds in the browser |

Cost: about **$0.85** for all ${IMAGES.length + looks.length} images and about **$0.15** for the voice lines.

## 1. How to make the images

Run the script anywhere with Node 18 or later (no installs). All 535 images are already rendered and committed in \`assets/source/\`, so you only need this to change or add images:

\`\`\`bash
cd strutgame
node tools/render-images.mjs --dry-run
RUNWARE_API_KEY=your_key node tools/render-images.mjs --only=base
\`\`\`

**Check the base images before rendering the looks.** Every look builds on the clays and item thumbnails, so a bad clay ruins 120 looks. To redo an image, delete its file and run the script again; existing files are skipped. Then:

\`\`\`bash
RUNWARE_API_KEY=your_key node tools/render-images.mjs --only=looks
\`\`\`

Optional: \`--client=jade\` renders one client's looks, \`--concurrency=4\` sets parallel requests. Behind an HTTPS proxy (for example a Claude cloud session), add \`NODE_USE_ENV_PROXY=1\` so Node's fetch uses it. If the proxy injects the Runware key, leave \`RUNWARE_API_KEY\` unset. Then run \`python3 tools/optimize-images.py\` to make the smaller copies the game loads from \`public/img/\`.

Everything lands in \`assets/source/\`, using the paths in the tables below. Commit both \`assets/source/\` (full-size originals) and \`public/img/\` (what the game ships).

### How look rendering works

The game is 9:16 (768×1360). Every Challenge 1 client has **5 slots: 4 the player picks plus the locked Out-of-Pocket** (the sponsor's Chrome Shield sunglasses, which are already on the clay).

The slots unlock in order. Each slot offers 3 picks: **D** = Designer (from the Haul), **A** = good Basic, **B** = weak Basic. Each step is a full regeneration: **references = [previous shot, new item thumbnail]**, with a prompt that keeps everything else. Hair is changed by text only, because a hairstyle reference image would carry its mannequin face into the shot.

Looks are named by the picks so far: \`looks/jade/DAB.webp\` = Jade with the Designer top, Basic-A trousers and Basic-B shoes. Per client that's 3 + 9 + 27 + 81 = 120 images.

> The prototype shows 3 picks per slot (the real game shows 6) because every combination has to be rendered before play. With 6 picks it would be 1,554 images per client.

If one look in the tree comes out wrong, delete that file **and every file in the same folder whose name starts with it** (for example, deleting \`DA.webp\` also means deleting \`DAA.webp\`, \`DAB.webp\` …), then run the script again.

## 2. Base images
`);

const groups = [
  ['UI and art', (i) => i.file.startsWith('ui/')],
  ['Host and competitors', (i) => i.file.startsWith('cast/')],
  ['Clients (selfie → clay → mood board photos)', (i) => i.file.startsWith('clients/')],
  ['Item thumbnails', (i) => i.file.startsWith('items/')],
];
for (const [title, f] of groups) {
  L.push(`### ${title}\n\n| File | Size | References | Used for | Prompt |\n|---|---|---|---|---|`);
  for (const i of IMAGES.filter(f)) {
    const refs = (i.refs ?? []).map((r) => '`' + IMAGES.find((x) => x.id === r).file + '`').join(', ') || 'none';
    L.push(`| \`${i.file}\` | ${dim(i.size)} | ${refs} | ${esc(i.use)} | ${esc(i.prompt)} |`);
  }
  L.push('');
}

L.push(`## 3. Clients, slots and picks\n`);
for (const c of CLIENTS) {
  L.push(`**${c.name}** (${c.age}, ${c.city}): \`looks/${c.id}/\`, ${3 + 9 + 27 + 81} renders\n\n| # | Slot | D (Designer) | A (Basic) | B (Basic) |\n|---|---|---|---|---|`);
  c.slots.forEach((s, n) => { const p = picksFor(s); L.push(`| ${n + 1} | ${s} | ${p.D.name} | ${p.A.name} | ${p.B.name} |`); });
  L.push(`| 5 | SHADES | Chrome Shields (Out-of-Pocket, locked, already on the clay) | | |\n`);
}
L.push(`Look prompt template (from \`lookPrompt()\` in \`content/assets.mjs\`):\n\n> ${looks[0].prompt}\n`);

L.push(`## 4. Voice lines (TTS)

**Format:** MP3, mono, 44.1 kHz, about −16 LUFS, no music bed, under 0.3 s of silence at the start and end. Name each file exactly as shown and put them all in \`public/audio/\`. Until a file exists, the game speaks the line with a placeholder voice (Claude's voice inside the artifact, the browser's voice elsewhere) and always shows the caption.

Each clip plays over its still with a slow push-in and on-screen captions, so the words must match the scripts (captions use this text). If you change a line, tell me.

### Voices

| Character | Gemini voice | Direction (sent as the style prompt) |
|---|---|---|`);
for (const [k, v] of Object.entries(VOICES)) L.push(`| ${k} | ${TTS_VOICE[k]} | ${v} |`);
L.push(`\n### Lines\n\n| File | Voice | Plays | Still | Script |\n|---|---|---|---|---|`);
for (const a of AUDIO) {
  L.push(`| \`public/audio/${a.id}.mp3\` | ${a.voice} | ${a.when} | \`${IMAGES.find((i) => i.id === a.still).file}\` | ${esc(a.text)} |`);
}

L.push(`
## 5. Optional audio

Without these files I synthesise placeholder sounds in the browser.

| File | What |
|---|---|
| \`public/audio/music_loop.mp3\` | 60–90 s seamless loop, runway house beat, about 120 BPM, no vocals |
| \`public/audio/sfx_haul_open.mp3\` | Box burst plus sparkle, about 1.5 s |
| \`public/audio/sfx_star.mp3\` | Bright chime for each star, about 0.5 s |
| \`public/audio/sfx_flash.mp3\` | Camera shutter plus flash pop, for the reveal |
| \`public/audio/sfx_message.mp3\` | Phone message ping for chats |

## 6. Text content (no assets needed)

I write these straight into the game: Group Chat threads with the false-choice replies, Kryssy's Post Mortem texts for each star tier and Haul use, mood board captions, and the Haul and bribe copy.

## 7. Total

${IMAGES.length} base images + ${looks.length} looks = **${IMAGES.length + looks.length} images**, plus **${AUDIO.length} voice lines**.
`);

writeFileSync(new URL('../docs/ASSETS.md', import.meta.url), L.join('\n'));
console.log('wrote ASSETS.md');
