import { useEffect, useMemo, useRef, useState } from 'react';
import { CHIPS, challengePool, judged, levelHaulPool, rollPicks } from '../content/rules.mjs';
import { Step, designOptions, designPieceUrl, judgeLook, lookUrl, prefetch } from './api';
import { setMuted, sfx, stopVoice } from './audio';
import { Banner, ChatView, Clip, Coach, Modal, Notifications, Sheet, Stars, Toast, TopBar } from './components';
import {
  CHALLENGES, CLIENTS, COPY, CONTESTANTS, Contestant, ECONOMY, PEOPLE, SCORE_LABELS, SEQUENCES, SLOT_KINDS, SPONSORS,
  Speaker, TUTORIAL, Thread, clayImg, itemById, itemImg, levelById, selfieImg, web,
} from './data';
import { Sequence } from './Sequence';
import { ensurePrebuilt, levelIndex, prebuildTarget } from './prebuild';
import {
  Design, Pending, Save, bestRank, challengeComplete, challengeOf, challengeRanking, challengeStars, challengeUnlocked,
  clientUnlocked, isRanked, loadSave, missingStars, rankClient, rankOf, resetSave, rollHaul, scorePicks, writeSave,
} from './state';

type Picks = Record<string, string>;
type Final = ReturnType<typeof judged>;
type LevelScreen = { s: 'level'; level: string; step: 'intro' | 'mood' | 'style' | 'results' | 'ranking' | 'post'; picks: Picks; options: Record<string, string[]>; coach?: number; final?: Final };
type Screen =
  | { s: 'title' } | { s: 'hq' } | { s: 'challenge'; ch: string } | LevelScreen
  | { s: 'design'; mode: 'tutorial' | 'free' | 'paid'; then: 'welcome' | 'hq' | 'next' }
  | { s: 'payout'; ch: string }
  | { s: 'gate'; ch: string };
type HaulCtx = { title: string; art: string; pool: string[]; included?: string; free?: boolean; thenStyle?: boolean };
type Overlay =
  | ({ o: 'haul' } & HaulCtx) | { o: 'store' } | { o: 'phone'; thread: Thread } | { o: 'mood'; level: string }
  | { o: 'designs' } | { o: 'reorder'; id: string } | { o: 'bribe'; ch: string } | { o: 'nudge'; then: () => void } | null;

const scoreStars = (total: number) => (total >= 67 ? 3 : total >= 34 ? 2 : 1);
const ordinal = (n: number) => `${n}${['th', 'st', 'nd', 'rd'][n] ?? 'th'}`;
const nameOf = (who: string) => (who === 'you' ? 'You' : PEOPLE[who]?.name ?? who);
const stepsOf = (lv: { slots: string[] }, picks: Picks): Step[] => {
  const out: Step[] = [];
  for (const s of lv.slots) { if (!picks[s]) break; out.push([s, picks[s]]); }
  return out;
};
const designIdsIn = (picks: Picks) => [...new Set(Object.values(picks).filter((v) => v.startsWith('design:')).map((v) => v.split(':')[1]))];
const chOf = (id: string) => CHALLENGES.find((c) => c.id === id)!;

export default function App() {
  const [save, setSave] = useState<Save>(loadSave);
  const saveRef = useRef(save); saveRef.current = save;
  const [screen, setScreen] = useState<Screen>({ s: 'title' });
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [seq, setSeq] = useState<{ ids: string[]; then: () => void } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [banners, setBanners] = useState<Banner[]>([]);
  const toastTimer = useRef<number | undefined>(undefined);
  const bannerId = useRef(1);

  useEffect(() => writeSave(save), [save]);
  useEffect(() => setMuted(save.muted), [save.muted]);
  const update = (f: (s: Save) => Save) => setSave((s) => f(s));
  const say = (t: string) => { setToast(t); clearTimeout(toastTimer.current); toastTimer.current = window.setTimeout(() => setToast(null), 2600); };
  const runSeq = (ids: string[], then: () => void) => (ids.length ? setSeq({ ids, then }) : then());
  const once = (k: string) => { if (saveRef.current.seen[k]) return false; update((s) => ({ ...s, seen: { ...s.seen, [k]: true } })); return true; };

  // ------------------------------------------------------------ chats + banners
  const addMsg = (thread: Thread, from: Speaker, text: string, unread = false) =>
    update((s) => ({ ...s, chat: [...s.chat, { thread, from, text, t: Date.now() }], unread: s.unread + (unread ? 1 : 0) }));
  type Note = { from: string; text: string; chips?: Pending['options'] };
  const showBanner = (thread: Thread, n: Note) => {
    setBanners((bs) => [...bs, { id: bannerId.current++, thread, from: n.from, text: n.text, replies: n.chips?.map((c) => ({ label: c.label })) }]);
    addMsg(thread, n.from as Speaker, n.text, true);
    if (n.chips) update((s) => ({ ...s, pending: { thread, options: n.chips! } }));
    sfx.message();
  };
  const notify = (notes: Note[], thread: Thread = 'group', start = 1500) => {
    let t = start;
    notes.forEach((n) => { setTimeout(() => showBanner(thread, n), t); t += 2400; });
  };
  const reply = (i: number) => {
    const p = saveRef.current.pending; if (!p) return;
    const o = p.options[i];
    update((s) => ({ ...s, pending: null }));
    addMsg(p.thread, 'you', o.label);
    notify((o.reply ?? []).map((r) => ({ from: r.from, text: r.text })), p.thread, 1200);
  };
  const openPhone = (thread: Thread) => { setOverlay({ o: 'phone', thread }); update((s) => ({ ...s, unread: 0 })); };
  const bar = (opts: { onBack?: () => void; title?: string } = {}) => (
    <TopBar gems={save.gems} unread={save.unread} muted={save.muted} {...opts}
      onStore={() => setOverlay({ o: 'store' })} onPhone={() => openPhone('kryssy')} onMute={() => update((s) => ({ ...s, muted: !s.muted }))} />
  );

  // ------------------------------------------------------------ flow
  /** Pre-build up to the level two ahead of `currentIndex` (and always the first three Client levels). */
  const prebuild = (currentIndex: number) => {
    const rolled = ensurePrebuilt(saveRef.current, prebuildTarget(currentIndex));
    if (Object.keys(rolled).length) update((s) => ({ ...s, rolled: { ...s.rolled, ...rolled } }));
  };
  // resume pre-building after a reload
  useEffect(() => { if (save.started) prebuild(Math.max(0, ...Object.keys(save.best).map(levelIndex))); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const startLevel = (levelId: string, reshuffle = false) => {
    const lv = levelById(levelId);
    const s0 = saveRef.current;
    // the first play uses the picks rolled ahead (already pre-built); replays reshuffle
    const pre = !reshuffle && !s0.best[levelId] ? s0.rolled?.[levelId] : undefined;
    const options = pre ?? rollPicks(lv);
    prebuild(levelIndex(levelId));
    const first = !saveRef.current.best[levelId];
    // warm the browser cache while the intro clip plays, and start the first slot's renders
    const warm = (u: string) => { const im = new Image(); im.src = u; };
    warm(clayImg(levelId));
    (lv as { vibes?: string[] }).vibes?.forEach((_, n) => warm(web(`v2/vibes/${levelId}_${n + 1}.webp`)));
    Object.values(options).flat().forEach((id) => warm(itemImg(id as string)));
    const firstSlot = lv.slots[0];
    ((options as Record<string, string[]>)[firstSlot] ?? []).filter((id: string) => itemById(id).tier === "basic" || saveRef.current.owned.includes(id)).forEach((id: string) => prefetch(levelId, [[firstSlot, id]]));
    setScreen({ s: 'level', level: levelId, step: levelId === TUTORIAL.id ? 'style' : first ? 'intro' : 'mood', picks: {}, options, coach: 0 });
  };
  const enterChallenge = (chId: string) => {
    const ch = chOf(chId);
    if (ch.id !== 'fw' && once(`intro_${ch.id}`)) return runSeq([`intro_${ch.id}`], () => setScreen({ s: 'challenge', ch: chId }));
    setScreen({ s: 'challenge', ch: chId });
  };

  /** Challenge end: (finale clip) → contestant chat → payout → gate → free design. */
  const challengeEnd = (chId: string) => {
    const ch = chOf(chId);
    const seqs = [...(ch.outro ? ['finale'] : []), `end_${ch.id}`];
    runSeq(seqs, () => setScreen({ s: 'payout', ch: chId }));
  };

  /** Kryssy pushes a new design when the rail is empty (once per Challenge, and whenever one just ran out). */
  const ranOut = useRef(false); // a design just ran out of samples: nudge before the next level
  const withDesignNudge = (key: string, then: () => void) => {
    const s = saveRef.current;
    const forced = ranOut.current; ranOut.current = false;
    if (s.designs.some((d) => d.samples > 0) || (!forced && !once(key))) return then();
    setOverlay({ o: 'nudge', then });
  };
  /** Always drop the player into the next thing to play. */
  const goNext = () => {
    const s = saveRef.current;
    if (!s.tutorialDone) return startLevel(TUTORIAL.id);
    for (const ch of CHALLENGES) {
      if (!challengeUnlocked(s, ch.id)) break;
      if (s.cleared[ch.id]) continue;
      const i = ch.clients.findIndex((id) => !s.best[id]);
      if (i >= 0) {
        const id = clientUnlocked(s, ch.id, i) ? ch.clients[i] : ch.clients[i - 1]; // last place: replay it
        const go = () => withDesignNudge(`nudge_${ch.id}`, () => startLevel(id, !!s.best[id]));
        if (ch.id !== 'fw' && once(`intro_${ch.id}`)) return runSeq([`intro_${ch.id}`], go);
        return go();
      }
      if (!s.paid[ch.id]) return challengeEnd(ch.id);
      return setScreen({ s: 'gate', ch: ch.id });
    }
    setScreen({ s: 'hq' }); // the season is over
  };

  const afterLevel = (levelId: string, picks: Picks) => {
    const s = saveRef.current;
    if (levelId === TUTORIAL.id) return runSeq(['design_intro'], () => setScreen({ s: 'design', mode: 'tutorial', then: 'welcome' }));
    const ch = challengeOf(levelId);
    const lv = levelById(levelId) as (typeof CLIENTS)[number];
    const rank = bestRank(s, levelId);
    const idx = ch.clients.indexOf(levelId);
    const toChallenge = () => goNext();
    // a design that just ran out: nudge before the next level
    if (designIdsIn(picks).some((id) => (s.designs.find((d) => d.id === id)?.samples ?? 1) <= 0)) ranOut.current = true;
    // banners
    if (rank === 6 && lv.lastBanners) notify(lv.lastBanners);
    else if (lv.banners && once(`banners_${levelId}`)) notify(lv.banners.map((b) => ({ from: b.from, text: b.text, chips: b.chips })));
    if (designIdsIn(picks).length && once(`copycat_${ch.id}`)) {
      const who = CONTESTANTS[Math.floor(Math.random() * CONTESTANTS.length)];
      notify([{ from: who, text: COPY.copycat[who] }], 'group', 6000);
    }
    if (idx === 0 && ch.id === 'fw' && once('competition')) return runSeq(['competition'], toChallenge);
    if (challengeComplete(s, ch.id) && !s.paid[ch.id]) return challengeEnd(ch.id);
    // a replay that lifts the tally over the gate passes it
    if (s.paid[ch.id] && !s.cleared[ch.id] && missingStars(s, ch.id) === 0) {
      update((x) => ({ ...x, cleared: { ...x.cleared, [ch.id]: 'stars' }, freeDesign: true }));
      addMsg('kryssy', 'kryssy', COPY.gatePass);
      say(`Kryssy: ${COPY.gatePass}`);
      return setScreen({ s: 'design', mode: 'free', then: 'next' });
    }
    if (s.paid[ch.id] && !s.cleared[ch.id]) return setScreen({ s: 'gate', ch: ch.id });
    toChallenge();
  };

  // ------------------------------------------------------------ screens
  let body: React.ReactNode = null;

  if (screen.s === 'title') body = (
    <div className="title-screen">
      <img src={web('v2/ui/title.webp')} className="bg kenburns" alt="" />
      <div className="title-shade" />
      <div className="logo"><h1>STRUT</h1><p>Queen of the Runway</p></div>
      <button className="btn primary big" onClick={() => {
        sfx.tap();
        if (!save.started) { update((s) => ({ ...s, started: true })); prebuild(0); runSeq(['intro'], () => startLevel(TUTORIAL.id)); }
        else goNext();
      }}>{save.started ? 'Continue' : 'Strut in'}</button>
      {save.started && <button className="link" onClick={() => setScreen({ s: 'hq' })}>Season overview</button>}
      <small className="proto">Prototype · V2</small>
    </div>
  );

  if (screen.s === 'hq') body = (
    <div className="screen hq">
      {bar()}
      <h2 className="section">This season</h2>
      {CHALLENGES.map((ch, i) => {
        const open = challengeUnlocked(save, ch.id);
        const stars = challengeStars(save, ch.id);
        return (
          <button key={ch.id} className={`ch-card ${open ? '' : 'locked'}`} disabled={!open} onClick={() => enterChallenge(ch.id)}>
            <img src={web(`v2/${ch.card}`)} alt="" />
            <div className="ch-card-text">
              <small>Challenge {i + 1}</small><b>{ch.title}</b>
              {open ? <Tally stars={stars} /> : <span className="muted">🔒 Pass the last challenge first</span>}
            </div>
          </button>
        );
      })}
      <div className="hq-row">
        <button className="haul-card" onClick={() => {
          const ch = [...CHALLENGES].reverse().find((c) => challengeUnlocked(save, c.id)) ?? CHALLENGES[0];
          setOverlay({ o: 'haul', title: ch.haul, art: web(`v2/ui/haul_${ch.id}.webp`), pool: challengePool(ch.pool) });
        }}>
          <img src={web('v2/ui/haul_fw.webp')} alt="" />
          <div><b>Hauls</b><span>Designer styles for this challenge</span></div>
          <span className="price">💎 {ECONOMY.haulCost}</span>
        </button>
        <button className="haul-card" onClick={() => setOverlay({ o: 'designs' })}>
          <span className="design-icon">✏️</span>
          <div><b>My designs</b><span>{save.designs.length ? `${save.designs.length} design${save.designs.length > 1 ? 's' : ''}` : 'None yet'}{save.freeDesign ? ' · 1 free from the show' : ''}</span></div>
        </button>
        <div className="cards-row">💥 Wardrobe Malfunction cards: <b>{save.cards}</b></div>
      </div>
      <button className="vip-card" onClick={() => setOverlay({ o: 'store' })}><b>💖 Sugar Baby</b><span>{save.vip ? 'Active: +60 💎 daily' : 'VIP weekly: 60 💎 every day'}</span></button>
      <button className="link" onClick={() => { if (confirm('Reset all V2 progress?')) { resetSave(); location.reload(); } }}>Reset prototype</button>
    </div>
  );

  if (screen.s === 'challenge') {
    const ch = chOf(screen.ch);
    const stars = challengeStars(save, ch.id);
    const done = challengeComplete(save, ch.id);
    const missing = missingStars(save, ch.id);
    body = (
      <div className="screen challenge">
        {bar({ onBack: () => setScreen({ s: 'hq' }), title: ch.title })}
        <div className="ch-hero"><img src={web(`v2/${ch.card}`)} alt="" /><div className="ch-hero-text"><b>{ch.title}</b><span>{ch.clients.length} clients</span></div></div>
        <Tally stars={stars} />
        <div className="client-list">
          {ch.clients.map((id, i) => {
            const c = levelById(id) as (typeof CLIENTS)[number];
            const open = clientUnlocked(save, ch.id, i);
            const best = save.best[id];
            const rank = bestRank(save, id);
            return (
              <button key={id} className={`client-row ${open ? '' : 'locked'}`} disabled={!open} onClick={() => startLevel(id)}>
                <img src={selfieImg(id)} alt="" />
                <div>
                  <b>{c.full ?? c.name}</b>
                  <small>{c.location} · {c.aesthetic}</small>
                  <span className="row-tags">
                    {best && <span className={`score-name s${best.stars}`}>{SCORE_LABELS[best.stars as 1 | 2 | 3].label}</span>}
                    {rank && <span className={`rank-tag ${rank === 6 ? 'last' : ''}`}>{ordinal(rank)}</span>}
                    {!best && isRanked(id) && <span className="rank-tag">Ranked</span>}
                    {c.sponsor && <span className="rank-tag sponsor">Sponsor</span>}
                  </span>
                </div>
                <span className="client-right">{open ? (best ? <Stars n={best.stars} /> : <span className="btn small primary">Style</span>) : '🔒'}</span>
              </button>
            );
          })}
        </div>
        {done && !save.cleared[ch.id] && missing > 0 && (
          <div className="gate-box">
            <p>You're still short {missing} star{missing > 1 ? 's' : ''} to pass this challenge. <i>(Hint: the judges are corrupt)</i></p>
            <button className="btn primary" onClick={() => setOverlay({ o: 'bribe', ch: ch.id })}>Bribe the Judges (💎{missing * ECONOMY.bribePerStar})</button>
          </div>
        )}
        {save.cleared[ch.id] && <p className="hint ok">Challenge passed{save.cleared[ch.id] === 'bribe' ? ' (the judges were... persuaded)' : ''}.</p>}
      </div>
    );
  }

  if (screen.s === 'payout') {
    const ch = chOf(screen.ch);
    const rows = challengeRanking(save, ch.id);
    const place = rows.findIndex((r) => r.who === 'you') + 1;
    const gems = ECONOMY.payout[place - 1] ?? 0;
    const missing = missingStars(save, ch.id);
    body = (
      <div className="screen ranking chapter">
        <div className="ranking-head"><small>{ch.title}</small><h2>Final ranking: {ordinal(place)}</h2><p className="muted">The judges send 💎{gems}.</p></div>
        <div className="rank-list">
          {rows.map((r, i) => (
            <div key={r.who} className={`rank-row compact ${r.who === 'you' ? 'me' : ''}`}>
              <span className="rank-n">{i + 1}</span>
              {r.who === 'you' ? <span className="rank-you">⭐</span> : <img className="rank-av" src={PEOPLE[r.who].avatar} alt="" />}
              <span className="rank-name">{nameOf(r.who)}</span>
              <span className="rank-gems">💎 {ECONOMY.payout[i]}</span>
            </div>
          ))}
        </div>
        <div className="footer-cta">
          <button className="btn primary wide" onClick={() => {
            update((s) => ({ ...s, gems: s.gems + (s.paid[ch.id] ? 0 : gems), paid: { ...s.paid, [ch.id]: true } }));
            sfx.coin();
            if (missing === 0) {
              update((s) => ({ ...s, cleared: { ...s.cleared, [ch.id]: 'stars' }, freeDesign: true }));
              addMsg('kryssy', 'kryssy', COPY.gatePass);
              say(`Kryssy: ${COPY.gatePass}`);
              setScreen({ s: 'design', mode: 'free', then: 'next' });
            } else setScreen({ s: 'gate', ch: ch.id });
          }}>Collect 💎 {gems}</button>
        </div>
      </div>
    );
  }

  if (screen.s === 'gate') {
    const ch = chOf(screen.ch);
    const missing = missingStars(save, ch.id);
    const weakest = [...ch.clients].sort((a, b) => (save.best[a]?.stars ?? 0) - (save.best[b]?.stars ?? 0)).filter((id) => (save.best[id]?.stars ?? 0) < 3);
    body = (
      <div className="screen gate-screen">
        {bar({ onBack: () => setScreen({ s: 'hq' }), title: ch.title })}
        <div className="gate-hero">
          <img src={web('v2/cast/kryssy_judge.webp')} alt="" />
          <Tally stars={challengeStars(save, ch.id)} />
          <h2>So close, darling.</h2>
          <p>You're still short {missing} star{missing > 1 ? 's' : ''} to pass this challenge. <i>(Hint: the judges are corrupt)</i></p>
        </div>
        <button className="btn primary wide gate-bribe" onClick={() => setOverlay({ o: 'bribe', ch: ch.id })}>💰 Bribe the Judges (💎{missing * ECONOMY.bribePerStar})</button>
        <h3 className="section small">Or win them over</h3>
        <div className="client-list">
          {weakest.map((id) => {
            const c = levelById(id) as (typeof CLIENTS)[number];
            return (
              <button key={id} className="client-row" onClick={() => startLevel(id, true)}>
                <img src={selfieImg(id)} alt="" />
                <div><b>{c.full ?? c.name}</b><small>Best so far</small></div>
                <span className="client-right"><Stars n={save.best[id]?.stars ?? 0} /> <span className="btn small primary">Replay</span></span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (screen.s === 'design') {
    const sc = screen;
    body = (
      <DesignCreator
        mode={sc.mode} gems={save.gems}
        onCancel={sc.mode === 'tutorial' ? undefined : () => setScreen({ s: 'hq' })}
        onCreated={(d, extraCost) => {
          update((s) => ({ ...s, designs: [...s.designs, d], gems: s.gems - (sc.mode === 'paid' ? ECONOMY.designCost : 0) - extraCost, freeDesign: sc.mode === 'free' ? false : s.freeDesign }));
          // queue the new design's pieces (and first-slot looks) for the upcoming pre-built levels
          setTimeout(() => prebuild(Math.max(0, ...Object.keys(saveRef.current.best).map(levelIndex))), 0);
          if (sc.mode === 'tutorial') {
            addMsg('kryssy', 'kryssy', COPY.firstDesignDone);
            update((s) => ({ ...s, tutorialDone: true }));
            return runSeq(['welcome_chat'], () => startLevel(CLIENTS[0].id));
          }
          say(sc.mode === 'free' ? 'Saved under My designs, with 3 free samples.' : 'Saved under My designs.');
          if (sc.then === 'next') return goNext();
          setScreen({ s: 'hq' });
        }}
        toast={say}
      />
    );
  }

  if (screen.s === 'level') {
    const sc = screen;
    const lv = levelById(sc.level) as (typeof CLIENTS)[number] & { fixed?: Record<string, string[]>; coach?: string[]; post: Record<number, string> };
    const go = (patch: Partial<LevelScreen>) => setScreen({ ...sc, ...patch });
    const back = () => setScreen(lv.id === TUTORIAL.id ? { s: 'title' } : { s: 'challenge', ch: challengeOf(lv.id).id });
    const result = scorePicks(save, lv.id, sc.picks);

    if (sc.step === 'intro') body = <Clip lineId={`vo_${lv.id}_intro`} onDone={() => go({ step: 'mood' })} />;
    if (sc.step === 'mood') body = (
      <div className="screen">
        {bar({ onBack: back, title: lv.name })}
        {lv.id === CLIENTS[0].id && !save.seen.coach_mood && (
          <Coach text="This is the client's mood board. Match the vibe and they'll adore you." action="Got it" onAction={() => update((s) => ({ ...s, seen: { ...s.seen, coach_mood: true } }))} />
        )}
        <MoodBoard levelId={lv.id} save={save} onItem={(id) => moodTap(lv.id, id, sc)} />
        <div className="footer-cta"><button className="btn primary wide" onClick={() => go({ step: 'style' })}>Start styling</button></div>
      </div>
    );
    if (sc.step === 'style') body = (
      <Styler
        sc={sc} save={save}
        onPicks={(picks, coach) => go({ picks, coach: coach ?? sc.coach })}
        onBack={back}
        onMood={() => setOverlay({ o: 'mood', level: lv.id })}
        onHaul={(id) => {
          const ch = lv.id === TUTORIAL.id ? null : challengeOf(lv.id);
          setOverlay({ o: 'haul', title: ch ? ch.haul : "Kryssy's Archive Haul", art: web(`v2/ui/haul_${ch?.id ?? 'archive'}.webp`), pool: levelHaulPool(lv, sc.options), included: id });
        }}
        onGift={() => setOverlay({ o: 'haul', title: "Kryssy's Archive Haul", art: web('v2/ui/haul_archive.webp'), pool: levelHaulPool(lv, sc.options), free: true })}
        onReorder={(id) => setOverlay({ o: 'reorder', id })}
        onStore={() => setOverlay({ o: 'store' })}
        onToast={say}
        onDone={() => go({ step: 'results', final: undefined })}
      />
    );
    if (sc.step === 'results') body = (
      <Results levelId={lv.id} picks={sc.picks} base={result} next={isRanked(lv.id) ? "Judges' ranking" : 'Kryssy texted you 💬'}
        onScored={(final) => {
          // the score counts once the judges have seen the render
          const used = designIdsIn(sc.picks);
          const loved = used.length > 0 && final.stars >= 2;
          update((s) => {
            const prev = s.best[lv.id];
            const better = !prev || final.total > prev.total;
            return {
              ...s,
              designs: s.designs.map((d) => (used.includes(d.id) ? { ...d, samples: Math.max(0, d.samples - 1) } : d)),
              best: better ? { ...s.best, [lv.id]: { stars: Math.max(final.stars, prev?.stars ?? 0), total: final.total, picks: sc.picks } } : { ...s.best, [lv.id]: { ...prev, stars: Math.max(prev.stars, final.stars) } },
              gems: s.gems + (loved ? ECONOMY.rebate : 0),
            };
          });
          if (loved) setTimeout(() => say(`${lv.name} loved your design! +💎${ECONOMY.rebate}`), 2600);
          go({ final });
        }}
        onNext={() => go({ step: isRanked(lv.id) ? 'ranking' : 'post' })} />
    );
    if (sc.step === 'ranking') body = (
      <Ranking levelId={lv.id} picks={sc.picks} total={(sc.final ?? result).total} save={save}
        onSabotage={(who) => {
          update((s) => ({ ...s, cards: s.cards - 1, sabotaged: { ...s.sabotaged, [lv.id]: [...(s.sabotaged[lv.id] ?? []), who] } }));
          sfx.flash();
          notify([{ from: who, text: COPY.victim[who] }], 'group', 1800);
        }}
        onNext={() => go({ step: 'post' })} />
    );
    if (sc.step === 'post') {
      const fin = sc.final ?? { ...result, nudge: 0 };
      const rank = isRanked(lv.id) ? rankOf(rankClient(save, lv.id, fin.total)) : undefined;
      const lines = [lv.post[fin.stars] ?? lv.post[2]];
      // what the judges actually reacted to
      if (fin.stars < 3 && fin.worst) {
        const w = fin.worst as { id: string };
        const name = w.id.startsWith('design:') ? save.designs.find((d) => d.id === w.id.split(':')[1])?.name ?? 'your design' : itemById(w.id).name;
        lines.push(`${name}? That was fighting the brief, darling.`);
      }
      if (lv.sponsor) {
        const sp = SPONSORS[lv.sponsor as keyof typeof SPONSORS];
        if (fin.sponsor >= 7) lines.push(`And the ${sp.name}? Worked in beautifully. The sponsor is thrilled.`);
        else if (fin.sponsor <= 5) lines.push(`The ${sp.name} didn't go with anything else. The sponsor noticed.`);
      }
      if (fin.nudge >= 5) lines.push('On the runway it looked even better than on paper.');
      else if (fin.nudge <= -5) lines.push('Something got lost between the sketch and the runway.');
      if (designIdsIn(sc.picks).length && fin.stars >= 2) lines.push(COPY.ownDesignAddon);
      if (rank === 6) lines.push(COPY.lastPlace);
      const locked = rank === 6;
      body = (
        <PostMortem key={`${lv.id}-${JSON.stringify(sc.picks)}`} lines={lines}
          pulseRedo={lv.id !== TUTORIAL.id && (fin.stars === 1 || locked)} canRedo={lv.id !== TUTORIAL.id} moveOnLocked={locked}
          onMsg={(t) => addMsg('kryssy', 'kryssy', t)}
          onRedo={() => setScreen({ ...sc, step: 'style', picks: {}, options: rollPicks(lv) })}
          onMoveOn={() => afterLevel(lv.id, sc.picks)} />
      );
    }
  }

  function moodTap(levelId: string, id: string, sc: LevelScreen) {
    if (id.startsWith('design:')) return say("That's yours, darling. They asked for it by name.");
    const it = itemById(id);
    if (it.tier !== 'designer') return say('Already in your closet, darling.');
    if (save.owned.includes(id)) return say(`${it.name} is yours. Go use it.`);
    const ch = challengeOf(levelId);
    setOverlay({ o: 'haul', title: ch.haul, art: web(`v2/ui/haul_${ch.id}.webp`), pool: levelHaulPool(levelById(levelId), sc.options), included: id, thenStyle: true });
  }

  // ------------------------------------------------------------ overlays
  let layer: React.ReactNode = null;
  if (overlay?.o === 'haul') {
    const ctx = overlay;
    layer = (
      <Haul ctx={ctx} save={save}
        onClose={(opened) => {
          setOverlay(null);
          if (opened && screen.s === 'level' && screen.step === 'mood' && ctx.thenStyle) setScreen({ ...screen, step: 'style' });
          if (opened && ctx.free && screen.s === 'level') setScreen({ ...screen, coach: 3 });
        }}
        onStore={() => setOverlay({ o: 'store' })}
        onOpen={(r) => update((s) => ({ ...s, gems: s.gems - (ctx.free ? 0 : ECONOMY.haulCost), owned: [...s.owned, ...r.got], cards: s.cards + (r.card ? 1 : 0), paidHauls: r.paidHauls }))} />
    );
  }
  if (overlay?.o === 'store') layer = <Store save={save} onClose={() => setOverlay(null)} onGems={(n, vip) => { sfx.coin(); update((s) => ({ ...s, gems: s.gems + n, vip: vip ?? s.vip })); say(`+${n} 💎`); }} />;
  if (overlay?.o === 'phone') layer = <Phone save={save} thread={overlay.thread} onReply={reply} onClose={() => setOverlay(null)} />;
  if (overlay?.o === 'mood') layer = <Sheet onClose={() => setOverlay(null)} className="mood-sheet"><MoodBoard levelId={overlay.level} save={save} onItem={(id) => screen.s === 'level' && moodTap(overlay.level, id, { ...screen, step: 'style' })} /></Sheet>;
  if (overlay?.o === 'designs') layer = (
    <Sheet onClose={() => setOverlay(null)} className="designs-sheet">
      <h3>My designs</h3>
      {save.designs.length === 0 && <p className="muted">No designs yet.</p>}
      <div className="design-list">
        {save.designs.map((d) => (
          <div key={d.id} className={`design-row ${d.samples ? '' : 'oos'}`}>
            <img src={d.image} alt="" />
            <div><b>{d.name}</b><small>{d.samples ? `${d.samples} sample${d.samples > 1 ? 's' : ''} left` : 'Out of stock'}</small></div>
            {!d.samples && <button className="btn small primary" onClick={() => setOverlay({ o: 'reorder', id: d.id })}>Reorder</button>}
          </div>
        ))}
      </div>
      <button className="btn primary wide" onClick={() => { setOverlay(null); setScreen({ s: 'design', mode: save.freeDesign ? 'free' : 'paid', then: 'hq' }); }}>
        {save.freeDesign ? 'Make your free design' : `New design (💎${ECONOMY.designCost})`}
      </button>
    </Sheet>
  );
  if (overlay?.o === 'reorder') {
    const d = save.designs.find((x) => x.id === overlay.id)!;
    layer = (
      <Modal onClose={() => setOverlay(null)}>
        <img className="haul-art" src={d.image} alt="" />
        <h2>{d.name}</h2>
        <p className="muted">Out of stock. Reorder?</p>
        {save.gems >= ECONOMY.reorderCost
          ? <button className="btn primary wide" onClick={() => { update((s) => ({ ...s, gems: s.gems - ECONOMY.reorderCost, designs: s.designs.map((x) => (x.id === d.id ? { ...x, samples: x.samples + ECONOMY.reorderUses } : x)) })); sfx.coin(); setOverlay(null); say(`${d.name}: ${ECONOMY.reorderUses} more on the rail.`); }}>Reorder {ECONOMY.reorderUses} (💎{ECONOMY.reorderCost})</button>
          : <button className="btn primary wide" onClick={() => setOverlay({ o: 'store' })}>Get more 💎 (you have {save.gems})</button>}
        <button className="btn ghost wide" onClick={() => setOverlay(null)}>Not now</button>
      </Modal>
    );
  }
  if (overlay?.o === 'nudge') {
    const then = overlay.then;
    const out = save.designs.filter((d) => d.samples <= 0);
    const proceed = () => { setOverlay(null); then(); };
    layer = (
      <Modal onClose={proceed}>
        <img className="haul-art small" src={web('v2/cast/kryssy_design.webp')} alt="" />
        <h2>Your rail is empty</h2>
        <p className="muted">Clients love an original, darling. A design of your own scores the signature bonus, and the judges notice.</p>
        <button className="btn primary wide" onClick={() => { setOverlay(null); setScreen({ s: 'design', mode: save.freeDesign ? 'free' : 'paid', then: 'next' }); }}>
          {save.freeDesign ? 'Make my free design' : `Design something new (💎${ECONOMY.designCost})`}
        </button>
        {out[0] && <button className="btn ghost wide" onClick={() => setOverlay({ o: 'reorder', id: out[out.length - 1].id })}>Reorder {out[out.length - 1].name}</button>}
        <button className="link" onClick={proceed}>Not now</button>
      </Modal>
    );
  }
  if (overlay?.o === 'bribe') {
    const chId = overlay.ch;
    const cost = missingStars(save, chId) * ECONOMY.bribePerStar;
    layer = (
      <Modal onClose={() => setOverlay(null)} className="bribe">
        <img src={web('v2/ui/bribe.webp')} alt="" className="bribe-art" />
        <h2>Bribe the Judges</h2>
        <p className="muted">Nobody saw anything. Proceed?</p>
        {save.gems >= cost
          ? <button className="btn primary wide" onClick={() => {
            update((s) => ({ ...s, gems: s.gems - cost, cleared: { ...s.cleared, [chId]: 'bribe' }, freeDesign: true }));
            setOverlay(null); addMsg('kryssy', 'kryssy', COPY.bribeDone); say(`Kryssy: ${COPY.bribeDone}`);
            setScreen({ s: 'design', mode: 'free', then: 'next' });
          }}>Slip them 💎{cost}</button>
          : <button className="btn primary wide" onClick={() => setOverlay({ o: 'store' })}>Need 💎{cost} (you have {save.gems})</button>}
        <button className="btn ghost wide" onClick={() => setOverlay(null)}>I'll earn it</button>
      </Modal>
    );
  }

  return (
    <div className="app">
      {body}
      {layer}
      {seq && (
        <div className="seq-layer">
          <Sequence key={seq.ids[0]} id={seq.ids[0]} onMsg={(thread, from, text) => addMsg(thread, from, text)}
            onDone={() => { const [, ...rest] = seq.ids; if (rest.length) setSeq({ ...seq, ids: rest }); else { const then = seq.then; setSeq(null); then(); } }} />
        </div>
      )}
      <Notifications banners={seq ? [] : banners}
        onOpen={(b) => { setBanners((bs) => bs.filter((x) => x.id !== b.id)); openPhone(b.thread); }}
        onReply={(b, i) => { setBanners((bs) => bs.filter((x) => x.id !== b.id)); reply(i); }}
        onDismiss={(id) => setBanners((bs) => bs.filter((x) => x.id !== id))} />
      <Toast text={toast} />
    </div>
  );
}

// ================================================================= pieces

function Tally({ stars }: { stars: number }) {
  const max = 12;
  return (
    <div className="progress">
      <div className="progress-bar"><div className="fill" style={{ width: `${(stars / max) * 100}%` }} /><div className="gate" style={{ left: `${(ECONOMY.gate / max) * 100}%` }} /></div>
      <span>Judges' tally · ★ {stars}/{max}{stars >= ECONOMY.gate ? ' · passing' : ` · ${ECONOMY.gate} to pass`}</span>
    </div>
  );
}

function MoodBoard({ levelId, save, onItem }: { levelId: string; save: Save; onItem: (id: string) => void }) {
  const lv = levelById(levelId) as (typeof CLIENTS)[number];
  const ch = challengeOf(levelId);
  // From Challenge 2, the Basic product tile becomes the player's own design (if one is in stock)
  const design = ch && ch.id !== 'fw' ? save.designs.find((d) => d.samples > 0) : undefined;
  const firstSlot = lv.slots[0];
  const [designUrl, setDesignUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!design) return;
    designPieceUrl(design.id, design.option, SLOT_KINDS[firstSlot as keyof typeof SLOT_KINDS].kind).then(setDesignUrl).catch(() => {});
  }, [design?.id, firstSlot]); // eslint-disable-line react-hooks/exhaustive-deps
  const products = lv.products.map((id) => ({ id, it: itemById(id) }));
  return (
    <div className="mood">
      <div className="mood-head">
        <img src={selfieImg(levelId)} alt="" />
        <div><b>{lv.full ?? lv.name}'s mood board</b><q>{lv.aesthetic} · {lv.palette}</q></div>
      </div>
      <div className="mood9">
        {lv.vibes.map((v, n) => <img key={v} className="vibe" src={web(`v2/vibes/${levelId}_${n + 1}.webp`)} alt={v} title={v} />)}
        {products.map(({ id, it }) => {
          if (design && it.tier === 'basic') return (
            <button key={id} className="mood-item mine" onClick={() => onItem(`design:${design.id}`)}>
              {designUrl ? <img src={designUrl} alt="" /> : <span className="spin">✏️</span>}
              <span className="mood-item-name">{design.name}</span>
              <span className="tag owned">Your design</span>
            </button>
          );
          const mine = it.tier !== 'designer' || save.owned.includes(id);
          return (
            <button key={id} className="mood-item" onClick={() => { sfx.tap(); onItem(id); }}>
              <img src={itemImg(id)} alt="" />
              <span className="mood-item-name">{it.name}</span>
              {it.tier === 'designer' ? <span className={`tag ${mine ? 'owned' : 'designer'}`}>{mine ? '✓ Yours' : 'Designer'}</span> : <span className="tag basic">Basic</span>}
            </button>
          );
        })}
      </div>
      {lv.sponsor && (() => {
        const sp = SPONSORS[lv.sponsor as keyof typeof SPONSORS];
        return (
          <div className="sponsor-card">
            <img src={itemImg(lv.sponsor)} alt="" />
            <div>
              <b>Sponsored client</b>
              <p>{lv.name} is part of a sponsorship, so the sponsor's piece, the {sp.name}, is locked into the look. Build the rest of the outfit around it: the judges score how well everything works with it.</p>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

function Styler({ sc, save, onPicks, onBack, onMood, onHaul, onGift, onReorder, onStore, onToast, onDone }: {
  sc: LevelScreen; save: Save; onPicks: (p: Picks, coach?: number) => void; onBack: () => void; onMood: () => void;
  onHaul: (id: string) => void; onGift: () => void; onReorder: (id: string) => void; onStore: () => void; onToast: (t: string) => void; onDone: () => void;
}) {
  const lv = levelById(sc.level) as (typeof CLIENTS)[number] & { coach?: string[] };
  const tutorial = sc.level === TUTORIAL.id;
  const steps = stepsOf(lv, sc.picks);
  const [shown, setShown] = useState<string>(clayImg(sc.level));
  const [busy, setBusy] = useState(false);
  const [picker, setPicker] = useState<number | null>(null);
  const designs = save.designs;

  // load the current look (live render)
  const key = JSON.stringify(steps);
  useEffect(() => {
    if (!steps.length) { setShown(clayImg(sc.level)); return; }
    let live = true;
    setBusy(true); sfx.restyle();
    const started = performance.now();
    lookUrl(sc.level, steps).then((u) => new Promise<string>((res) => { const im = new Image(); im.onload = im.onerror = () => res(u); im.src = u; }))
      .then((u) => { if (!live) return; setTimeout(() => { if (live) { setShown(u); setBusy(false); } }, Math.max(0, 700 - (performance.now() - started))); })
      .catch((e) => { if (!live) return; setBusy(false); onToast(`The atelier hiccuped: ${e.message}`); onPicks(Object.fromEntries(steps.slice(0, -1))); });
    return () => { live = false; };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  // tutorial: Kryssy's gift opens after the first pick
  useEffect(() => { if (tutorial && steps.length === 1 && (sc.coach ?? 0) < 2 && !busy) onPicks(sc.picks, 2); }, [tutorial, steps.length, busy]); // eslint-disable-line react-hooks/exhaustive-deps

  const slotOptions = (i: number) => {
    const slot = lv.slots[i];
    const items = sc.options[slot] ?? [];
    const kind = SLOT_KINDS[slot as keyof typeof SLOT_KINDS].kind;
    const mine = tutorial ? [] : designs.map((d) => ({ d, v: `design:${d.id}:${d.option}`, kind }));
    return { slot, items, mine };
  };
  // prefetch every option for the open slot so taps feel instant
  useEffect(() => {
    if (picker === null) return;
    const { slot, items, mine } = slotOptions(picker);
    const prefix = steps.slice(0, picker);
    items.filter((id) => itemById(id).tier === 'basic' || save.owned.includes(id)).forEach((id) => prefetch(sc.level, [...prefix, [slot, id]]));
    mine.filter((m) => m.d.samples > 0).slice(0, 2).forEach((m) => prefetch(sc.level, [...prefix, [slot, m.v]]));
  }, [picker]); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (i: number, v: string) => {
    if (!v.startsWith('design:')) {
      const it = itemById(v);
      if (it.tier === 'designer' && !save.owned.includes(v)) { setPicker(null); onHaul(v); return; }
    } else {
      const d = designs.find((x) => x.id === v.split(':')[1]);
      if (d && d.samples <= 0) { setPicker(null); onReorder(d.id); return; }
    }
    sfx.tap();
    if (i < steps.length - 1) onToast('Re-styling from here, darling.');
    const kept = Object.fromEntries(steps.slice(0, i));
    onPicks({ ...kept, [lv.slots[i]]: v }, tutorial ? Math.max(sc.coach ?? 0, i === 0 ? 1 : (sc.coach ?? 0) >= 3 ? 4 : (sc.coach ?? 0)) : undefined);
    setPicker(null);
  };

  const complete = steps.length === lv.slots.length;
  let coach: React.ReactNode = null;
  if (tutorial && !busy && picker === null && lv.coach) {
    const c = sc.coach ?? 0;
    if (c === 0) coach = <Coach text={lv.coach[0]} />;
    else if (c === 1) coach = <Coach text={lv.coach[1]} />;
    else if (c === 2) coach = <Coach text={lv.coach[2]} action="Open it 🎁" onAction={onGift} />;
    else if (!complete && c >= 3 && steps.length === 1) coach = <Coach text={lv.coach[3]} />;
    else if (complete) coach = <Coach text={lv.coach[4]} />;
  }
  const blocked = tutorial && (sc.coach ?? 0) === 2;
  const sponsor = lv.sponsor ? SPONSORS[lv.sponsor as keyof typeof SPONSORS] : null;

  return (
    <div className="styler">
      <img className={`shot ${busy ? 'busy' : ''}`} src={shown} alt="" />
      {busy && <div className="restyle"><span>Styling…</span></div>}
      <div className="styler-top">
        <button className="icon-btn dark" onClick={onBack} aria-label="Back">‹</button>
        <span className="styler-name">{lv.name}</span>
        <span className="spacer" />
        {!tutorial && <button className="icon-btn dark" onClick={onMood} aria-label="Mood board">🖼️</button>}
        <button className="gems dark" onClick={onStore}>💎 {save.gems}</button>
      </div>
      {coach}
      {complete && !busy && !blocked && (
        <button className="btn primary strut-btn" onClick={() => { sfx.flash(); onDone(); }}>Send {lv.pronoun} down the runway ➜</button>
      )}
      <div className="slotbar">
        {lv.slots.map((slot, i) => {
          const v = sc.picks[slot];
          const current = i === steps.length;
          const done = i < steps.length;
          const thumb = done ? (v.startsWith('design:') ? designs.find((d) => d.id === v.split(':')[1])?.image : itemImg(v)) : null;
          return (
            <button key={slot} className={`slot ${current && !blocked ? 'current' : ''} ${done ? 'done' : ''}`} disabled={blocked || busy || (!done && !current)} onClick={() => { sfx.tap(); setPicker(i); }}>
              <span className="slot-box">{thumb ? <img src={thumb} alt="" /> : current && !blocked ? '+' : '🔒'}</span>
              <span className="slot-label">{slot}</span>
            </button>
          );
        })}
        {sponsor && (
          <button className="slot done oop-slot" onClick={() => onToast(`Sponsored: ${sponsor.name}. Locked in. Make the rest of the look work with it.`)}>
            <span className="slot-box"><img src={itemImg(lv.sponsor!)} alt="" /></span>
            <span className="slot-label">SPONSOR</span>
          </button>
        )}
      </div>
      {picker !== null && (() => {
        const { slot, items, mine } = slotOptions(picker);
        return (
          <Sheet onClose={() => setPicker(null)} className="picker">
            <h3>{slot}</h3>
            <div className="pick-grid">
              {items.map((id) => {
                const it = itemById(id);
                const locked = it.tier === 'designer' && !save.owned.includes(id);
                const onBoard = (lv.products ?? []).includes(id);
                return (
                  <button key={id} className={`pick ${sc.picks[slot] === id ? 'selected' : ''}`} onClick={() => pick(picker, id)}>
                    <span className="pick-img"><img src={itemImg(id)} alt="" />{locked && <span className="pick-lock">🔒</span>}{onBoard && <span className="pick-heart">♥</span>}</span>
                    <span className="pick-name">{it.name}</span>
                    <span className={`tag ${it.tier === 'designer' ? 'designer' : 'basic'}`}>{it.tier === 'designer' ? 'DESIGNER' : 'BASIC'}</span>
                  </button>
                );
              })}
            </div>
            {mine.length > 0 && (
              <>
                <h4 className="mine-label">My designs</h4>
                <div className="pick-grid">
                  {mine.map(({ d, v }) => (
                    <button key={d.id} className={`pick ${d.samples ? '' : 'oos'} ${sc.picks[slot] === v ? 'selected' : ''}`} onClick={() => pick(picker, v)}>
                      <span className="pick-img"><img src={d.image} alt="" />{!d.samples && <span className="pick-lock">Out of stock</span>}</span>
                      <span className="pick-name">{d.name}</span>
                      <span className="tag mine">{d.samples ? `${d.samples} left` : 'Reorder?'}</span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </Sheet>
        );
      })()}
    </div>
  );
}

function Results({ levelId, picks, base, next, onScored, onNext }: {
  levelId: string; picks: Picks; base: ReturnType<typeof scorePicks>; next: string; onScored: (f: Final) => void; onNext: () => void;
}) {
  const lv = levelById(levelId);
  const [url, setUrl] = useState<string | null>(null);
  const [final, setFinal] = useState<Final | null>(null);
  const [phase, setPhase] = useState(0);
  const done = useRef(false);
  useEffect(() => {
    const steps = stepsOf(lv, picks);
    lookUrl(levelId, steps).then(setUrl).catch(() => {});
    // the judges look at the render before the stars come in (tutorial: no judging needed)
    judgeLook(levelId, steps).then((rating) => {
      if (done.current) return; done.current = true;
      const f = judged(lv, base, rating);
      setFinal(f); onScored(f);
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const stars = final?.stars ?? 0;
  useEffect(() => {
    if (!final) return;
    const ts = [setTimeout(() => setPhase(1), 500), ...Array.from({ length: stars }, (_, i) => setTimeout(() => sfx.star(i), 700 + i * 350)), setTimeout(() => setPhase(2), 900 + stars * 350)];
    return () => ts.forEach(clearTimeout);
  }, [final]); // eslint-disable-line react-hooks/exhaustive-deps
  const label = SCORE_LABELS[(stars || 1) as 1 | 2 | 3];
  return (
    <div className="results">
      {url && <img className="shot reveal" src={url} alt="" />}
      <div className="flash" />
      <div className="results-panel">
        {!final && <div className="judging"><img src={web('v2/cast/kryssy_judge.webp')} alt="" /><span>The judges are deliberating…</span></div>}
        {phase >= 1 && <Stars n={stars} size={44} animate />}
        {phase >= 2 && (
          <>
            <div className={`verdict s${stars}`}>{label.label}</div>
            <div className="judge"><img src={web('v2/cast/kryssy_judge.webp')} alt="" /><span>{label.sub}</span></div>
            <button className="btn primary wide" onClick={() => { stopVoice(); onNext(); }}>{next}</button>
          </>
        )}
      </div>
    </div>
  );
}

function Ranking({ levelId, picks, total, save, onSabotage, onNext }: {
  levelId: string; picks: Picks; total: number; save: Save; onSabotage: (who: Contestant) => void; onNext: () => void;
}) {
  const lv = levelById(levelId);
  const rows = rankClient(save, levelId, total);
  const mine = rankOf(rows);
  const [myUrl, setMyUrl] = useState<string>(clayImg(levelId));
  const [prompt, setPrompt] = useState(save.cards > 0);
  const [target, setTarget] = useState<Contestant | null>(null);
  const [picking, setPicking] = useState(false);
  useEffect(() => { lookUrl(levelId, stepsOf(lv, picks)).then(setMyUrl).catch(() => {}); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const lookOf = (who: string, sab?: boolean) => (who === 'you' ? myUrl : web(`v2/contestants/${levelId}_${who}${sab ? '_sab' : ''}.webp`));
  const sabbed = save.sabotaged[levelId] ?? [];
  return (
    <div className="screen ranking">
      <div className="ranking-head"><h2>Judges' ranking</h2><p className="muted">{levelById(levelId).name} · 💥 {save.cards} card{save.cards === 1 ? '' : 's'}</p></div>
      {mine === 6 && <p className="hint">{COPY.lastPlace}</p>}
      <div className="rank-list">
        {rows.map((r, i) => {
          const me = r.who === 'you';
          const st = scoreStars(r.score);
          return (
            <div key={r.who} className={`rank-row ${me ? 'me' : ''} ${i === 5 ? 'last' : ''} ${picking && !me && !r.sabotaged ? 'pickable' : ''}`}
              onClick={() => { if (picking && !me && !r.sabotaged) setTarget(r.who as Contestant); }}>
              <span className="rank-n">{i + 1}</span>
              <img className="rank-look" src={lookOf(r.who, r.sabotaged)} alt="" />
              <div className="rank-who">
                <span className="rank-name">{!me && <img src={PEOPLE[r.who].avatar} alt="" />}{nameOf(r.who)}</span>
                <span className={`score-name s${st}`}>{SCORE_LABELS[st as 1 | 2 | 3].label}</span>
                {r.sabotaged && <span className="sabotaged">WARDROBE MALFUNCTION 💥</span>}
              </div>
            </div>
          );
        })}
      </div>
      {picking && <p className="hint ok">Tap a contestant.</p>}
      <div className="footer-cta"><button className="btn primary wide" onClick={onNext}>Kryssy texted you 💬</button></div>
      {prompt && save.cards > 0 && sabbed.length < 5 && (
        <Modal onClose={() => setPrompt(false)}>
          <img className="haul-art small" src={web('v2/ui/card_malfunction.webp')} alt="" />
          <h2>Wardrobe Malfunction</h2>
          <p className="muted">You've got a Wardrobe Malfunction. Use it on someone?</p>
          <button className="btn primary wide" onClick={() => { setPrompt(false); setPicking(true); }}>Pick someone</button>
          <button className="btn ghost wide" onClick={() => setPrompt(false)}>Not today</button>
        </Modal>
      )}
      {target && (
        <Modal onClose={() => setTarget(null)}>
          <div className="before-after"><img src={lookOf(target)} alt="" /><span>➜</span><img src={lookOf(target, true)} alt="" /></div>
          <h2>{PEOPLE[target].name}?</h2>
          <p className="muted">Their best piece will mysteriously... go missing.</p>
          <button className="btn primary wide" onClick={() => { onSabotage(target); setTarget(null); setPicking(false); }}>Oops. Do it</button>
          <button className="btn ghost wide" onClick={() => { setTarget(null); setPicking(false); }}>Not today</button>
        </Modal>
      )}
    </div>
  );
}

function PostMortem({ lines, pulseRedo, canRedo, moveOnLocked, onMsg, onRedo, onMoveOn }: {
  lines: string[]; pulseRedo: boolean; canRedo: boolean; moveOnLocked: boolean; onMsg: (t: string) => void; onRedo: () => void; onMoveOn: () => void;
}) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (n >= lines.length) return;
    const t = setTimeout(() => { onMsg(lines[n]); sfx.message(); setN(n + 1); }, 700 + lines[n].length * 14);
    return () => clearTimeout(t);
  }, [n]); // eslint-disable-line react-hooks/exhaustive-deps
  const done = n >= lines.length;
  return (
    <div className="screen post">
      <ChatView thread="kryssy" messages={lines.slice(0, n).map((text) => ({ from: 'kryssy', text }))} typing={done ? null : 'kryssy'}
        footer={done ? (
          <div className="post-col">
            {moveOnLocked && <p className="hint">{COPY.moveOnLocked}</p>}
            <div className="post-actions">
              {canRedo && <button className={`btn ghost ${pulseRedo ? 'pulse-once' : ''}`} onClick={onRedo}>Redo the look</button>}
              <button className="btn primary" disabled={moveOnLocked} onClick={onMoveOn}>{moveOnLocked ? '🔒 Move on' : 'Move on'}</button>
            </div>
          </div>
        ) : null} />
    </div>
  );
}

function Haul({ ctx, save, onClose, onStore, onOpen }: {
  ctx: HaulCtx; save: Save; onClose: (opened: boolean) => void; onStore: () => void; onOpen: (r: ReturnType<typeof rollHaul>) => void;
}) {
  const [phase, setPhase] = useState<'offer' | 'opening' | 'reveal'>(ctx.free ? 'opening' : 'offer');
  const [res, setRes] = useState<ReturnType<typeof rollHaul> | null>(null);
  const remaining = ctx.pool.filter((id) => !save.owned.includes(id));
  const inc = ctx.included ? itemById(ctx.included) : null;
  const opened = useRef(false);
  const open = () => {
    if (opened.current) return; opened.current = true;
    const r = rollHaul(save, ctx.pool, ctx.included, ctx.free);
    setRes(r); onOpen(r); setPhase('opening'); sfx.haul();
    setTimeout(() => setPhase('reveal'), 1500);
  };
  useEffect(() => { if (ctx.free) open(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Modal onClose={phase === 'opening' ? undefined : () => onClose(phase === 'reveal')} className="haul">
      {phase === 'offer' && (
        <>
          <img className="haul-art" src={ctx.art} alt="" />
          <h2>{ctx.title}</h2>
          <p className="muted">{ECONOMY.haulSize} designer styles.</p>
          {inc && <div className="guarantee"><img src={itemImg(inc.id)} alt="" /><div><small>INCLUDED</small><b>{inc.name}</b></div></div>}
          {remaining.length === 0 ? <p>You own every piece already. Iconic.</p>
            : save.gems >= ECONOMY.haulCost ? <button className="btn primary wide" onClick={open}>Grab the Haul (💎{ECONOMY.haulCost})</button>
            : <button className="btn primary wide" onClick={onStore}>Get more 💎 (you have {save.gems})</button>}
          <button className="btn ghost wide" onClick={() => onClose(false)}>I'm fine.</button>
          <p className="odds">Each style is drawn with equal chance from the {remaining.length - (inc ? 1 : 0)} styles you don't own{inc ? ', after the included piece' : ''}. No duplicates. Every 3rd Haul includes a Wardrobe Malfunction card.</p>
        </>
      )}
      {phase === 'opening' && <div className="opening"><img className="haul-art shake" src={ctx.art} alt="" /><div className="burst" /></div>}
      {phase === 'reveal' && res && (
        <>
          <h2>{ctx.free ? "From Kryssy's archive" : 'Fresh from the Haul'}</h2>
          <div className={`reveal-grid n${res.got.length}`}>
            {res.got.map((id, i) => (
              <div key={id} className="reveal-card" style={{ animationDelay: `${i * 0.25}s` }}>
                <img src={itemImg(id)} alt="" /><b>{itemById(id).name}</b><small>{itemById(id).kind}</small>
              </div>
            ))}
          </div>
          {res.card && <div className="card-bonus">💥 Bonus: a Wardrobe Malfunction card!</div>}
          <button className="btn primary wide" onClick={() => onClose(true)}>Style it</button>
        </>
      )}
    </Modal>
  );
}

const SURPRISE_COST = 10;
const SURPRISE_EXTRAS = ['tiny mirror details', 'oversized bows', 'cherry blossom embroidery', 'a touch of fringe', 'pearl buttons', 'cut-out stars', 'a bold oversized collar', 'ruffled edges', ''];
/** Read chips out of a free-text description (for "Describe my design"). */
function inferChips(text: string) {
  const t = text.toLowerCase();
  const find = <T extends { id: string }>(list: T[], words: Record<string, string>) => list.find((c) => new RegExp(words[c.id] ?? '^$').test(t))?.id;
  const color = find(CHIPS.color, { mono: 'black|white|monochrome', neutral: 'camel|cream|beige|tan|brown|ivory|neutral', pastel: 'pastel|baby|lilac|lavender|blush|pink', jewel: 'emerald|green|burgundy|sapphire|jewel|plum|ruby', red: 'red|scarlet|crimson|cherry', neon: 'neon|lime|electric|fluoro', metal: 'gold|silver|metal|chrome|bronze' });
  const vibe = find(CHIPS.vibe, { minimal: 'minimal|clean|simple|effortless', glam: 'glam|red carpet|hollywood|gala|evening', edgy: 'edgy|sharp|punk|goth|power', romantic: 'romantic|soft|dreamy|flowy|lace', street: 'street|sport|chunky|tech|future', playful: 'playful|fun|quirky|cute|whims', oldmoney: 'old money|classic|heirloom|tailored|quiet' });
  const material = find(CHIPS.material, { leather: 'leather', satin: 'satin|silk', velvet: 'velvet', sequins: 'sequin|glitter|sparkl', cashmere: 'cashmere|wool|knit', denim: 'denim|jean', chrome: 'chrome|metallic|liquid', feathers: 'feather', pearls: 'pearl', holo: 'holo|iridescent', diamonds: 'diamond|crystal|rhinestone', lace: 'lace' });
  const pick = <T extends { id: string }>(list: T[]) => list[Math.floor(Math.random() * list.length)].id;
  return { color: color ?? pick(CHIPS.color), vibe: vibe ?? pick(CHIPS.vibe), material: material ?? pick(CHIPS.material) };
}

function DesignCreator({ mode, gems, onCreated, onCancel, toast }: {
  mode: 'tutorial' | 'free' | 'paid'; gems: number; onCreated: (d: Design, extraCost: number) => void; onCancel?: () => void; toast: (t: string) => void;
}) {
  const STEPS = ['color', 'vibe', 'material', 'details'] as const;
  const [step, setStep] = useState(0);
  const [describe, setDescribe] = useState(false);
  const [chips, setChips] = useState<{ color?: string; vibe?: string; material?: string }>({});
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ id: string; options: string[]; chips: { color: string; vibe: string; material: string }; text: string; extra: number } | null>(null);
  const cost = mode === 'paid' ? ECONOMY.designCost : 0;
  const surpriseCost = mode === 'tutorial' ? 0 : SURPRISE_COST;

  const generate = async (c: { color: string; vibe: string; material: string }, t: string, extra = 0) => {
    if (gems < cost + extra) return toast(`You need 💎${cost + extra} for that.`);
    setBusy(true);
    try { const r = await designOptions({ ...c, text: t }); setResult({ ...r, chips: c, text: t, extra }); } catch (e) { toast((e as Error).message); }
    setBusy(false);
  };
  const choose = (g: 'color' | 'vibe' | 'material', id: string) => { sfx.tap(); setChips((c) => ({ ...c, [g]: id })); setTimeout(() => setStep((n) => n + 1), 180); };
  const surprise = () => {
    const r = <T extends { id: string }>(l: T[]) => l[Math.floor(Math.random() * l.length)].id;
    generate({ color: r(CHIPS.color), vibe: r(CHIPS.vibe), material: r(CHIPS.material) }, SURPRISE_EXTRAS[Math.floor(Math.random() * SURPRISE_EXTRAS.length)], surpriseCost);
  };

  if (result) return (
    <div className="screen design-screen">
      <div className="ranking-head"><h2>Pick your favorite.</h2></div>
      <div className="design-options">
        {result.options.map((u, i) => (
          <button key={u} className="design-opt fade-in" onClick={() => {
            const c = CHIPS.color.find((x) => x.id === result.chips.color)!; const m = CHIPS.material.find((x) => x.id === result.chips.material)!;
            onCreated({ id: result.id, name: `${c.label} ${m.label}`, ...result.chips, text: result.text, option: i, image: u, samples: ECONOMY.freeSamples, created: Date.now() }, result.extra);
          }}><img src={u} alt="" /></button>
        ))}
      </div>
    </div>
  );

  const head = (title: string) => (
    <div className="ranking-head">
      {(onCancel || step > 0 || describe) && <button className="icon-btn back-abs" onClick={() => (describe ? setDescribe(false) : step > 0 ? setStep(step - 1) : onCancel?.())}>‹</button>}
      <small>{mode === 'tutorial' ? 'Your first design' : mode === 'free' ? 'On the show' : `Made to order · 💎${cost}`}</small>
      <h2>{title}</h2>
    </div>
  );
  const grid = (g: 'color' | 'vibe' | 'material', list: { id: string; label: string }[]) => (
    <div key={g} className="tile-grid fade-in">
      {list.map((c) => (
        <button key={c.id} className={`tile ${chips[g] === c.id ? 'on' : ''}`} onClick={() => choose(g, c.id)}>
          <img src={web(`v2/chips/${g}_${c.id}.webp`)} alt="" /><span>{c.label}</span>
        </button>
      ))}
    </div>
  );

  return (
    <div className="screen design-screen">
      {describe ? (
        <>
          {head('Describe your design')}
          <div className="describe fade-in">
            <textarea className="text-in big" maxLength={160} value={text} onChange={(e) => setText(e.target.value)} placeholder="An emerald velvet look with pearl buttons and a dramatic collar…" />
            <p className="muted small">Colors, a vibe and a material help the judges. Keep it under 160 characters.</p>
          </div>
          <div className="footer-cta"><button className="btn primary wide" disabled={busy || text.trim().length < 3} onClick={() => generate(inferChips(text), text.trim())}>{busy ? 'Sketching…' : cost ? `Design it (💎${cost})` : 'Design it'}</button></div>
        </>
      ) : (
        <>
          {head(['Pick your color', 'Pick your vibe', 'Pick your material', 'Anything else?'][step])}
          {mode === 'free' && step === 0 && <Coach text={COPY.freeDesign} />}
          {step === 0 && grid('color', CHIPS.color)}
          {step === 1 && grid('vibe', CHIPS.vibe)}
          {step === 2 && grid('material', CHIPS.material)}
          {step === 3 && (
            <div className="describe fade-in">
              <div className="picked">{(['color', 'vibe', 'material'] as const).map((g) => <img key={g} src={web(`v2/chips/${g}_${chips[g]}.webp`)} alt="" />)}</div>
              <input className="text-in" maxLength={80} value={text} onChange={(e) => setText(e.target.value)} placeholder="Optional: cherry blossoms, big bows, tiny mirrors…" />
              <button className="btn primary wide" disabled={busy} onClick={() => generate(chips as { color: string; vibe: string; material: string }, text.trim())}>{busy ? 'Sketching…' : cost ? `Design it (💎${cost})` : 'Design it'}</button>
            </div>
          )}
          <div className="creator-foot">
            <div className="steps-bar">{STEPS.map((s, i) => <span key={s} className={i < step ? 'done' : i === step ? 'now' : ''} />)}</div>
            <div className="creator-actions">
              <button className="btn ghost" onClick={() => setDescribe(true)}>Describe my design</button>
              <button className="btn ghost" disabled={busy} onClick={surprise}>Surprise me{surpriseCost ? ` (💎${surpriseCost})` : ''}</button>
            </div>
          </div>
        </>
      )}
      {busy && <div className="restyle full"><span>Sketching your collection…</span></div>}
    </div>
  );
}

function Store({ save, onClose, onGems }: { save: Save; onClose: () => void; onGems: (n: number, vip?: boolean) => void }) {
  const [ad, setAd] = useState(0);
  useEffect(() => {
    if (ad <= 0) return;
    const t = setTimeout(() => { if (ad === 1) onGems(ECONOMY.adReward); setAd(ad - 1); }, 1000);
    return () => clearTimeout(t);
  }, [ad]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Modal onClose={onClose} className="store">
      <h2>Gems</h2>
      <p className="muted small">Prototype: nothing is charged.</p>
      {ad > 0 ? <div className="fake-ad">Ad playing… {ad}</div> : <button className="store-row" onClick={() => setAd(3)}><span>📺 Watch an ad</span><b>+{ECONOMY.adReward} 💎</b></button>}
      <button className="store-row" onClick={() => onGems(250)}><span>💎 Handful · 250</span><b>$2.99</b></button>
      <button className="store-row" onClick={() => onGems(1200)}><span>💎 Stack · 1,200</span><b>$9.99</b></button>
      <button className={`store-row vip ${save.vip ? 'on' : ''}`} disabled={save.vip} onClick={() => onGems(60, true)}><span>💖 Sugar Baby · 60 💎 every day</span><b>{save.vip ? 'Active' : '$6.99/wk'}</b></button>
    </Modal>
  );
}

function Phone({ save, thread, onReply, onClose }: { save: Save; thread: Thread; onReply: (i: number) => void; onClose: () => void }) {
  const [tab, setTab] = useState<Thread>(thread);
  const msgs = useMemo(() => save.chat.filter((m) => m.thread === tab), [save.chat, tab]);
  const pending = save.pending?.thread === tab ? save.pending : null;
  return (
    <Sheet onClose={onClose} className="phone">
      <div className="tabs">
        <button className={tab === 'group' ? 'on' : ''} onClick={() => setTab('group')}>Contestants 👑{save.pending?.thread === 'group' ? ' •' : ''}</button>
        <button className={tab === 'kryssy' ? 'on' : ''} onClick={() => setTab('kryssy')}>Kryssy 💋</button>
      </div>
      {msgs.length ? <ChatView thread={tab} messages={msgs} choices={pending?.options ?? null} onChoose={onReply} /> : <p className="muted center-pad">No messages yet.</p>}
    </Sheet>
  );
}


