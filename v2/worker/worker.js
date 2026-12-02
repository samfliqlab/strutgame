// Strut V2 render Worker (Cloudflare). Deployed by tools/v2/deploy-worker.mjs, which prepends
// `const CATALOG = {...}` (items, slots, levels) generated from v2/content.
//
// POST /look            { level, steps: [[SLOT, itemId | "design:<id>:<opt>"], ...] } -> { url }
// POST /design/options  { color, vibe, material, text }                                -> { id, options: [url x4] }
// POST /design/piece    { id, option, kind }                                           -> { url }
// GET  /health
//
// Everything rendered is stored in the R2 bucket and served from its public URL, so each image
// is made once. Guards: only catalog items / Worker-made designs, per-IP rate limit, daily spend cap.

/* global CATALOG */
const RUNWARE = 'https://api.runware.ai/v1';
const MODEL = 'runware:400@4';
const inflight = new Map();

export default {
  async fetch(req, env) {
    const cors = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET,POST,OPTIONS', 'access-control-allow-headers': 'content-type' };
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'content-type': 'application/json' } });
    const url = new URL(req.url);
    try {
      if (url.pathname === '/health') return json({ ok: true, spentToday: await spent(env) });
      if (req.method !== 'POST') return json({ error: 'not found' }, 404);
      const body = await req.json();
      const ctx = { env, ip: req.headers.get('cf-connecting-ip') || 'anon' };
      if (url.pathname === '/look') return json({ url: await look(ctx, body.level, body.steps) });
      if (url.pathname === '/design/options') return json(await designOptions(ctx, body));
      if (url.pathname === '/design/piece') return json({ url: await designPiece(ctx, body.id, body.option, body.kind) });
      if (url.pathname === '/judge') return json(await judge(ctx, body.level, body.steps, body.model));
      return json({ error: 'not found' }, 404);
    } catch (e) {
      return json({ error: String(e.message || e) }, e.status || 500);
    }
  },
};

const fail = (status, message) => Object.assign(new Error(message), { status });
const publicUrl = (env, key) => `${env.PUBLIC_BASE}/${key}`;
async function hash(s) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(d)].slice(0, 10).map((b) => b.toString(16).padStart(2, '0')).join('');
}
async function exists(env, key) { return !!(await env.BUCKET.head(key)); }

// ------------------------------------------------------------------ guards (no KV: its free tier allows only 1,000 writes a day)
const today = () => new Date().toISOString().slice(0, 10);
const spendKey = () => `v2/_meta/spend-${today()}.txt`;
async function spent(env) { const o = await env.BUCKET.get(spendKey()); return o ? Number(await o.text()) || 0 : 0; }
const rate = new Map(); // ip -> { minute, n } (per isolate, approximate)
async function guard(ctx, cost) {
  const { env, ip } = ctx;
  if ((await spent(env)) + cost > Number(env.DAILY_CAP || 5)) throw fail(429, 'The render budget for today is used up. Try again tomorrow.');
  const minute = Math.floor(Date.now() / 60000);
  const r = rate.get(ip);
  const n = r && r.minute === minute ? r.n + 1 : 1;
  if (n > Number(env.RATE_PER_MIN || 60)) throw fail(429, 'Slow down, darling. Too many renders this minute.');
  rate.set(ip, { minute, n });
  if (rate.size > 5000) rate.clear();
}
async function addSpend(env, cost) {
  await env.BUCKET.put(spendKey(), String(((await spent(env)) + cost).toFixed(4)));
}

// ------------------------------------------------------------------ Runware
async function runware(env, task) {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(RUNWARE, {
      method: 'POST',
      headers: { authorization: `Bearer ${env.RUNWARE_API_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify([{ taskUUID: crypto.randomUUID(), ...task }]),
    });
    const j = await res.json().catch(() => ({}));
    const code = j.errors?.[0]?.code;
    const retry = res.status === 429 || res.status >= 500 || ['serviceOverloaded', 'concurrentRequestLimitExceeded', 'failedToTransferImage'].includes(code);
    if (retry && attempt < 6) { await new Promise((r) => setTimeout(r, Math.min(20000, 1500 * 2 ** attempt))); continue; }
    const d = j.data?.[0];
    if (!res.ok || !d?.imageURL) throw fail(502, `Render failed: ${j.errors?.[0]?.message || res.status}`);
    return d;
  }
}
// Runware is slow fetching references from the bucket's public URL (15-20 s) but fast with media IDs
// (~6 s). Every reference goes in as a media ID, kept as custom metadata on the image in R2.
async function mediaId(env, key, fresh = false) {
  const obj = await env.BUCKET.get(key);
  if (!obj) throw fail(404, `missing reference ${key}`);
  if (!fresh && obj.customMetadata?.media) return obj.customMetadata.media;
  // upload it inline from our own bucket (Runware fetching the public r2.dev URL is slow and rate-limited)
  const bytes = new Uint8Array(await obj.arrayBuffer());
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  const d = await runwareRaw(env, { taskType: 'mediaStorage', operation: 'upload', media: `data:image/webp;base64,${btoa(bin)}` });
  if (!d?.mediaUUID) throw fail(502, 'Could not register a reference image');
  await env.BUCKET.put(key, bytes, { httpMetadata: obj.httpMetadata, customMetadata: { ...(obj.customMetadata || {}), media: d.mediaUUID } });
  return d.mediaUUID;
}
async function runwareRaw(env, task) {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(RUNWARE, { method: 'POST', headers: { authorization: `Bearer ${env.RUNWARE_API_KEY}`, 'content-type': 'application/json' }, body: JSON.stringify([{ taskUUID: crypto.randomUUID(), ...task }]) });
    const j = await res.json().catch(() => ({}));
    const code = j.errors?.[0]?.code;
    // Runware sends "too many requests in flight" (credit reservation) as a 400: wait and retry
    if ((res.status === 429 || res.status >= 500 || ['serviceOverloaded', 'concurrentRequestLimitExceeded', 'failedToTransferImage'].includes(code)) && attempt < 6) {
      await new Promise((r) => setTimeout(r, Math.min(20000, 1500 * 2 ** attempt))); continue;
    }
    if (!j.data?.[0]) throw fail(502, `Runware: ${j.errors?.[0]?.message || res.status}`);
    return j.data[0];
  }
}

async function render(ctx, key, task, refKeys = []) {
  const { env } = ctx;
  if (await exists(env, key)) return publicUrl(env, key);
  if (inflight.has(key)) return inflight.get(key);
  const p = (async () => {
    await guard(ctx, 0.003);
    const go = async (fresh) => {
      const refs = await Promise.all(refKeys.map((k) => mediaId(env, k, fresh)));
      return runware(env, { taskType: 'imageInference', model: MODEL, steps: 4, CFGScale: 3.5, outputType: 'URL', outputFormat: 'WEBP', outputQuality: 85, includeCost: true, ...task, ...(refs.length ? { inputs: { referenceImages: refs } } : {}) });
    };
    let d;
    try { d = await go(false); } catch (e) { if (!refKeys.length) throw e; d = await go(true); } // a stored media ID may have expired
    // register the result as media too, so the next look step can reference it quickly
    const reg = runwareRaw(env, { taskType: 'mediaStorage', operation: 'upload', media: d.imageURL }).then((m) => m?.mediaUUID).catch(() => null);
    let img;
    for (let a = 0; a < 4; a++) { img = await fetch(d.imageURL).catch(() => null); if (img?.ok) break; await new Promise((r) => setTimeout(r, 800 * (a + 1))); }
    if (!img?.ok) throw fail(502, 'Could not download the render');
    const media = await reg;
    await env.BUCKET.put(key, await img.arrayBuffer(), { httpMetadata: { contentType: 'image/webp', cacheControl: 'public, max-age=31536000, immutable' }, customMetadata: media ? { media } : {} });
    await addSpend(env, d.cost ?? 0.002);
    return publicUrl(env, key);
  })();
  inflight.set(key, p);
  try { return await p; } finally { inflight.delete(key); }
}

// ------------------------------------------------------------------ looks
const KIND_NOUN = { top: 'top', trousers: 'pair of trousers', skirt: 'skirt', dress: 'dress', outer: 'jacket', suit: 'two-piece suit', shoes: 'pair of high-heeled shoes', bag: 'small handbag', hair: 'hairstyle', accessory: 'statement accessory', necklace: 'necklace', earrings: 'pair of drop earrings', brooch: 'brooch', watch: 'wristwatch', gloves: 'pair of evening gloves', wrap: 'shawl', headpiece: 'headpiece' };

async function look(ctx, levelId, steps) {
  const lv = CATALOG.levels[levelId];
  if (!lv) throw fail(400, 'unknown level');
  if (!Array.isArray(steps) || !steps.length || steps.length > lv.slots.length) throw fail(400, 'bad steps');
  steps.forEach(([slot, v], i) => {
    if (slot !== lv.slots[i]) throw fail(400, 'slot order');
    if (typeof v !== 'string') throw fail(400, 'bad pick');
    if (!v.startsWith('design:')) {
      const it = CATALOG.items[v];
      if (!it || it.kind !== CATALOG.slots[slot].kind) throw fail(400, `bad item ${v}`);
    }
  });
  // ver bumps when a level's clay changes, so stale looks are never served
  const dir = `v2/looks/${levelId}${lv.ver > 1 ? `/v${lv.ver}` : ''}`;
  const key = `${dir}/${await hash(JSON.stringify(steps))}.webp`;
  if (await exists(ctx.env, key)) return publicUrl(ctx.env, key);

  const prevKey = steps.length === 1 ? lv.clay : `${dir}/${await hash(JSON.stringify(steps.slice(0, -1)))}.webp`;
  if (steps.length > 1) await look(ctx, levelId, steps.slice(0, -1)); // make sure the previous step exists
  const [slot, v] = steps[steps.length - 1];
  const s = CATALOG.slots[slot];
  let desc, ref = null;
  if (v.startsWith('design:')) {
    const [, id, opt] = v.split(':');
    const meta = await designMeta(ctx.env, id);
    desc = `${s.noun} in the player's own design (${meta.words})`;
    if (s.kind !== 'hair') { await designPiece(ctx, id, Number(opt), s.kind); ref = `v2/designs/${id}/${Number(opt)}/${s.kind}.webp`; }
  } else {
    const it = CATALOG.items[v];
    desc = it.desc;
    if (s.kind !== 'hair') ref = `v2/items/${v}.webp`;
  }
  const keep = `Edit the first image. Keep the same person, face, age, skin tone, body, pose, camera angle, framing, lighting and background exactly the same as in the first image; the last image shows the same person for reference. Keep every other item of clothing and jewelry exactly as it is${lv.sponsor ? `, including the ${lv.sponsor}` : ''}.`;
  let prompt;
  if (s.kind === 'hair') prompt = `${keep} Change only the hairstyle to a ${desc}. The hair colour must stay ${lv.hairColour} unless the hairstyle says otherwise. Photorealistic fashion photo.`;
  else if (s.add) prompt = `${keep} Add the ${desc} shown in the second image as the ${s.noun}, worn naturally. Photorealistic fashion photo.`;
  else prompt = `${keep} Replace only the ${s.noun} with the ${desc} shown in the second image, ${s.carried ? 'carried in one hand' : `worn naturally and fitted to ${lv.pronoun}`}. Photorealistic fashion photo.`;
  const refKeys = ref ? [prevKey, ref, lv.clay] : [prevKey, lv.clay];
  return render(ctx, key, { positivePrompt: prompt, width: 768, height: 1360, seed: lv.seed + steps.length }, refKeys);
}

// ------------------------------------------------------------------ designs
const BLOCK = /\b(nude|naked|sex|porn|nsfw|kill|blood|gore|nazi|swastika|drug|cocaine|weapon|gun)\w*/gi;
async function designMeta(env, id) {
  if (!/^[a-f0-9]{16}$/.test(id || '')) throw fail(400, 'bad design id');
  const o = await env.BUCKET.get(`v2/designs/${id}/meta.json`);
  if (!o) throw fail(404, 'unknown design');
  return o.json();
}
async function designOptions(ctx, { color, vibe, material, text }) {
  const c = CATALOG.chips.color.find((x) => x.id === color);
  const v = CATALOG.chips.vibe.find((x) => x.id === vibe);
  const m = CATALOG.chips.material.find((x) => x.id === material);
  if (!c || !v || !m) throw fail(400, 'pick a color, a vibe and a material');
  const extra = String(text || '').slice(0, 80).replace(/[^\p{L}\p{N} ,.'-]/gu, ' ').replace(BLOCK, '').replace(/\s+/g, ' ').trim();
  const id = [...crypto.getRandomValues(new Uint8Array(8))].map((b) => b.toString(16).padStart(2, '0')).join('');
  const words = `${c.words}, ${m.label.toLowerCase()}, ${v.words}${extra ? `, ${extra}` : ''}`;
  await ctx.env.BUCKET.put(`v2/designs/${id}/meta.json`, JSON.stringify({ id, color, vibe, material, text: extra, words, created: Date.now() }), { httpMetadata: { contentType: 'application/json' } });
  const options = await Promise.all([0, 1, 2, 3].map((n) => render(ctx, `v2/designs/${id}/opt${n}.webp`, {
    positivePrompt: `A fashion designer's signature capsule collection laid out flat on a seamless light grey background: a top, a skirt, shoes and a small bag that all share one design language: ${words}. Variation ${n + 1}: a distinct take on the same signature. Product photography, no people, no text.`,
    width: 1024, height: 1024, seed: 9000 + n * 77 + parseInt(id.slice(0, 6), 16) % 1000,
  })));
  return { id, words, options };
}
async function designPiece(ctx, id, option, kind) {
  const meta = await designMeta(ctx.env, id);
  if (![0, 1, 2, 3].includes(option) || !KIND_NOUN[kind]) throw fail(400, 'bad design piece');
  const noun = KIND_NOUN[kind];
  const prompt = kind === 'hair'
    ? `Photo of a hairstyle on a faceless white styling mannequin head, styled with accessories in this design language: ${meta.words}, matching the colors and materials of the reference image. Seamless light grey background, salon product shot.`
    : `Product photo of one ${noun}, and nothing else. It is made in the same colors, pattern and materials as the clothes in the reference image (${meta.words}), but it is a ${noun}${['top', 'trousers', 'skirt', 'dress', 'outer', 'suit'].includes(kind) ? '' : ', not clothing'}. Centered on a seamless light grey background, soft studio shadow, no person, no mannequin, ecommerce catalog style.`;
  return render(ctx, `v2/designs/${id}/${option}/${kind}.webp`, {
    positivePrompt: prompt, width: 1024, height: 1024, seed: 4242 + option,
  }, [`v2/designs/${id}/opt${option}.webp`]);
}

// ------------------------------------------------------------------ the judges look at the render
// A vision model (Cloudflare Workers AI, free daily allowance) rates how well the finished render matches
// the brief. The game turns the rating into a nudge of up to ±10 points, so a render that ignored the
// picks, or nailed the vibe anyway, is judged on what was actually on the runway.
const JUDGE_MODELS = ['@cf/meta/llama-4-scout-17b-16e-instruct', '@cf/google/gemma-3-12b-it', '@cf/mistralai/mistral-small-3.1-24b-instruct'];
async function judge(ctx, levelId, steps, model) {
  const lv = CATALOG.levels[levelId];
  if (!lv?.brief) throw fail(400, 'unknown level');
  const dir = `v2/looks/${levelId}${lv.ver > 1 ? `/v${lv.ver}` : ''}`;
  const key = `${dir}/${await hash(JSON.stringify(steps))}.webp`;
  const cacheKey = `${key.replace('/looks/', '/judged/')}.json`;
  if (!model) { const cached = await ctx.env.BUCKET.get(cacheKey); if (cached) return cached.json(); }
  const obj = await ctx.env.BUCKET.get(key);
  if (!obj) throw fail(404, 'look not rendered');
  const bytes = new Uint8Array(await obj.arrayBuffer());
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  const prompt = `You are a strict fashion competition judge. The client's brief: ${lv.brief.aesthetic} style, colours ${lv.brief.palette}, keywords: ${lv.brief.keywords.join(', ')}. Judge only the clothes, shoes, bag, jewellery and hair the person is wearing. Score how well the outfit matches the brief from 1 (completely wrong) to 10 (perfect). Be harsh: plain or off-brief outfits score 1 to 4. Reply with the number only.`;
  let text = '', used = null, lastErr = null;
  for (const m of model ? [model] : JUDGE_MODELS) {
    try {
      const r = await ctx.env.AI.run(m, { messages: [{ role: 'user', content: [{ type: 'text', text: prompt }, { type: 'image_url', image_url: { url: `data:image/webp;base64,${btoa(bin)}` } }] }], max_tokens: 8, temperature: 0 });
      text = String(r?.response ?? r?.result?.response ?? ''); used = m; break;
    } catch (e) { lastErr = String(e.message || e); }
  }
  if (!used) throw fail(502, `judge unavailable: ${lastErr}`);
  const n = Number((text.match(/\b(10|[1-9])\b/) || [])[1]);
  const out = { rating: Number.isFinite(n) ? n : null, raw: text.slice(0, 60), model: used };
  await ctx.env.BUCKET.put(cacheKey, JSON.stringify(out), { httpMetadata: { contentType: 'application/json' } });
  return out;
}
