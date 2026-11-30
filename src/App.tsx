import { useEffect, useMemo, useRef, useState } from 'react';
import { CLIENTS, TUTORIAL, designerIdsFor } from '../content/assets.mjs';
import { playLine, setMuted, sfx, stopVoice } from './audio';
import { Banner, ChatView, Clip, Coach, Modal, Notifications, Sheet, Stars, Toast, TopBar } from './components';
import { Sequence } from './Sequence';
import {
  Pending, Save, bestRank, bribeCost, chapterRanking, clientUnlocked, isRanked, loadSave, resetSave,
  rollHaul, totalStars, writeSave,
} from './state';
import {
  CHALLENGE, Code, Contestant, KRYSSY_RANKING_INTRO, MOOD, NEXT_CHALLENGE, NOTES, Note, PEOPLE,
  SCORE_NAME, Speaker, TUTORIAL_COACH, TUTORIAL_HAUL, Thread, contestantPath, img, isTutorial, itemById,
  kryssyAfterTutorial, levelById, lineById, lookImage, pickCodes, picks, points, postMortem, pronoun,
  rankClient, score,
} from './story';

type Step = 'intro' | 'mood' | 'style' | 'results' | 'ranking' | 'post';
type Screen =
  | { s: 'title' }
  | { s: 'hq' }
  | { s: 'challenge' }
  | { s: 'level'; level: string; step: Step; codes: string }
  | { s: 'chapter' };

type HaulCtx = { pool: string[]; guarantee?: string; free?: boolean; forLevel?: string; thenStyle?: boolean };
type Overlay =
  | ({ o: 'haul' } & HaulCtx)
  | { o: 'store' }
  | { o: 'bribe' }
  | { o: 'phone'; thread: Thread }
  | { o: 'mood'; level: string }
  | null;

export default function App() {
  const [save, setSave] = useState<Save>(loadSave);
  const saveRef = useRef(save);
  saveRef.current = save;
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
  const say = (text: string) => {
    setToast(text);
    clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  };
  const runSeq = (ids: string[], then: () => void) => {
    if (!ids.length) return then();
    setSeq({ ids, then });
  };
  const once = (key: string) => {
    if (saveRef.current.seen[key]) return false;
    update((s) => ({ ...s, seen: { ...s.seen, [key]: true } }));
    return true;
  };

  // ------------------------------------------------------------ chat + notifications
  const addMsg = (thread: Thread, from: Speaker, text: string, unread = false) =>
    update((s) => ({ ...s, chat: [...s.chat, { thread, from, text, t: Date.now() }], unread: s.unread + (unread ? 1 : 0) }));

  const showBanner = (thread: Thread, n: Note) => {
    const b: Banner = { id: bannerId.current++, thread, from: n.from, text: n.text, replies: n.replies?.map((r) => ({ label: r.label })) };
    setBanners((bs) => [...bs, b]);
    addMsg(thread, n.from, n.text, true);
    if (n.replies) update((s) => ({ ...s, pending: { thread, options: n.replies! } }));
    sfx.message();
  };
  const notify = (key: string, thread: Thread = 'group') => {
    let t = 0;
    for (const n of NOTES[key]) {
      t += n.delay ?? 2200;
      setTimeout(() => showBanner(n.thread ?? thread, n), t);
    }
  };
  const reply = (i: number) => {
    const p = saveRef.current.pending;
    if (!p) return;
    const o = p.options[i];
    update((s) => ({ ...s, pending: null }));
    addMsg(p.thread, 'you', o.label);
    if (o.reply) { const r = o.reply; setTimeout(() => showBanner(p.thread, r), 1400); }
  };

  const bar = (opts: { onBack?: () => void; title?: string } = {}) => (
    <TopBar
      gems={save.gems} unread={save.unread} muted={save.muted} {...opts}
      onStore={() => setOverlay({ o: 'store' })}
      onPhone={() => openPhone('kryssy')}
      onMute={() => update((s) => ({ ...s, muted: !s.muted }))}
    />
  );
  const openPhone = (thread: Thread) => { setOverlay({ o: 'phone', thread }); update((s) => ({ ...s, unread: 0 })); };

  // ------------------------------------------------------------ flow
  const startLevel = (level: string) => {
    const first = !saveRef.current.done[level];
    setScreen({ s: 'level', level, step: isTutorial(level) ? 'style' : first ? 'intro' : 'mood', codes: '' });
  };

  /** After Kryssy's Post Mortem: story beats, then back to the challenge screen. */
  const afterLevel = (level: string) => {
    const s = saveRef.current;
    if (isTutorial(level)) { update((x) => ({ ...x, tutorialDone: true })); return startLevel(CLIENTS[0].id); }
    const toChallenge = () => setScreen({ s: 'challenge' });
    const idx = CHALLENGE.clients.indexOf(level);
    if (idx === 0 && once('competition')) return runSeq(['competition'], () => { toChallenge(); notify('meet_group'); });
    if (idx === 1 && once('catty_1')) { toChallenge(); return notify('catty_1'); }
    const rank = isRanked(level) ? bestRank(s, level) : null;
    // end of the chapter takes over (its own group chat follows the final ranking)
    if (rank !== 6 && !s.cleared && totalStars(s) >= CHALLENGE.gate && CHALLENGE.clients.every((c) => s.done[c])) {
      update((x) => ({ ...x, cleared: true }));
      return runSeq(['chapter_win'], () => setScreen({ s: 'chapter' }));
    }
    toChallenge();
    if (rank === 6) notify('last_place');
    else if (rank && once(`not_last_${level}`)) notify('not_last');
  };

  const finishChapter = () => runSeq(['chapter_chat', 'ch2_teaser'], () => setScreen({ s: 'hq' }));

  // ------------------------------------------------------------ screens
  let body: React.ReactNode = null;

  if (screen.s === 'title') body = (
    <div className="title-screen">
      <img src={img('ui/title.webp')} className="bg kenburns" alt="" />
      <div className="title-shade" />
      <div className="logo"><h1>STRUT</h1><p>Queen of the Runway</p></div>
      <button className="btn primary big" onClick={() => {
        sfx.tap();
        if (!save.started) { update((s) => ({ ...s, started: true })); runSeq(['intro'], () => startLevel(TUTORIAL.id)); }
        else if (!save.tutorialDone) startLevel(TUTORIAL.id);
        else setScreen({ s: 'hq' });
      }}>{save.started ? 'Continue' : 'Strut in'}</button>
      <small className="proto">Prototype</small>
    </div>
  );

  if (screen.s === 'hq') {
    const stars = totalStars(save);
    body = (
      <div className="screen hq">
        {bar()}
        <h2 className="section">This season</h2>
        <button className="ch-card" onClick={() => setScreen({ s: 'challenge' })}>
          <img src={CHALLENGE.card} alt="" />
          <div className="ch-card-text"><small>Challenge 1</small><b>{CHALLENGE.title}</b><Progress stars={stars} /></div>
        </button>
        <div className={`ch-card locked ${save.cleared ? 'cleared' : ''}`}>
          <img src={NEXT_CHALLENGE.card} alt="" />
          <div className="ch-card-text">
            <small>Challenge 2</small><b>{NEXT_CHALLENGE.title}</b>
            {save.cleared ? <span className="muted">Coming next episode</span> : (
              <>
                <span className="muted">🔒 Earn {CHALLENGE.gate} ★ in Fashion Week</span>
                <button className="btn ghost small" onClick={() => setOverlay({ o: 'bribe' })}>💰 Bribe the judges</button>
              </>
            )}
          </div>
        </div>
        <button className="haul-card" onClick={() => setOverlay({ o: 'haul', pool: CHALLENGE.haul.pool })}>
          <img src={CHALLENGE.haul.art} alt="" />
          <div><b>{CHALLENGE.haul.name}</b><span>Designer pieces for every Fashion Week client</span></div>
          <span className="price">💎 {CHALLENGE.haul.cost}</span>
        </button>
        <div className="cards-row">💣 Sabotage cards: <b>{save.cards}</b></div>
        <button className="vip-card" onClick={() => setOverlay({ o: 'store' })}>
          <b>💖 Sugar Baby</b><span>{save.vip ? 'Active: +60 💎 daily' : 'VIP weekly: 60 💎 every day'}</span>
        </button>
        <button className="link" onClick={() => { if (confirm('Reset all progress?')) { resetSave(); location.reload(); } }}>Reset prototype</button>
      </div>
    );
  }

  if (screen.s === 'challenge') {
    const stars = totalStars(save);
    body = (
      <div className="screen challenge">
        {bar({ onBack: () => setScreen({ s: 'hq' }), title: CHALLENGE.title })}
        <div className="ch-hero">
          <img src={CHALLENGE.card} alt="" />
          <div className="ch-hero-text"><b>{CHALLENGE.title}</b><span>{CHALLENGE.tagline}</span></div>
        </div>
        <Progress stars={stars} />
        <div className="oop">
          <img src={img('items/oop_chrome_shields.webp')} alt="" />
          <span><b>Liquid Chrome Sunglasses.</b> This week's sponsor requires every guest to wear them. Make sure your designs match.</span>
        </div>
        <div className="client-list">
          {CLIENTS.map((c, i) => {
            const open = clientUnlocked(save, i);
            const best = save.best[c.id] ?? 0;
            const rank = bestRank(save, c.id);
            return (
              <button key={c.id} className={`client-row ${open ? '' : 'locked'}`} disabled={!open} onClick={() => startLevel(c.id)}>
                <img src={img(`clients/${c.id}_selfie.webp`)} alt="" />
                <div>
                  <b>{c.name}</b>
                  <small>{c.city} · {c.style.split(':')[0]}</small>
                  <span className="row-tags">
                    {save.done[c.id] && <span className={`score-name s${best}`}>{SCORE_NAME[best]}</span>}
                    {rank && <span className={`rank-tag ${rank === 6 ? 'last' : ''}`}>{ordinal(rank)}</span>}
                    {isRanked(c.id) && !save.done[c.id] && <span className="rank-tag">Ranked</span>}
                  </span>
                </div>
                <span className="client-right">{open ? (save.done[c.id] ? <Stars n={best} /> : <span className="btn small primary">Style</span>) : '🔒'}</span>
              </button>
            );
          })}
        </div>
        {CHALLENGE.clients.some((c) => bestRank(save, c) === 6) && (
          <p className="hint">Last place doesn't move on. Beat at least one contestant to unlock the next client.</p>
        )}
      </div>
    );
  }

  if (screen.s === 'chapter') body = (
    <ChapterRanking save={save} onClaim={(gems) => {
      if (!save.rewarded) { update((s) => ({ ...s, gems: s.gems + gems, rewarded: true })); sfx.coin(); say(`+${gems} 💎`); }
      finishChapter();
    }} />
  );

  if (screen.s === 'level') {
    const lv = levelById(screen.level);
    const go = (patch: Partial<Extract<Screen, { s: 'level' }>>) => setScreen({ ...screen, ...patch });
    const back = () => setScreen({ s: isTutorial(lv.id) ? 'title' : 'challenge' });
    const { stars, pts } = score(lv.id, screen.codes);
    if (screen.step === 'intro') body = <Clip lineId={`vo_${lv.id}_intro`} onDone={() => go({ step: 'mood' })} />;
    if (screen.step === 'mood') body = (
      <div className="screen">
        {bar({ onBack: back, title: lv.name })}
        {lv.id === CLIENTS[0].id && !save.seen.coach_mood && (
          <Coach text="This is the client's mood board. Match it and they'll adore you. Tap a piece to take a closer look." action="Got it"
            onAction={() => update((s) => ({ ...s, seen: { ...s.seen, coach_mood: true } }))} />
        )}
        <MoodBoard levelId={lv.id} owned={save.owned} onItem={(id) => moodTap(lv.id, id, true)} />
        <div className="footer-cta"><button className="btn primary wide" onClick={() => go({ step: 'style' })}>Start styling</button></div>
      </div>
    );
    if (screen.step === 'style') body = (
      <Styler
        levelId={lv.id} codes={screen.codes} owned={save.owned} gems={save.gems}
        tutorial={isTutorial(lv.id) ? { giftOpened: save.owned.includes(TUTORIAL_HAUL[0]) } : null}
        onGift={() => setOverlay({ o: 'haul', pool: TUTORIAL_HAUL, free: true, forLevel: lv.id })}
        onCodes={(codes) => go({ codes })}
        onBack={back}
        onMood={() => setOverlay({ o: 'mood', level: lv.id })}
        onHaul={(id) => setOverlay({ o: 'haul', pool: designerIdsFor(lv), guarantee: id, forLevel: lv.id })}
        onStore={() => setOverlay({ o: 'store' })}
        onToast={say}
        onDone={() => {
          update((s) => {
            const better = pts >= (s.bestPath[lv.id] ? points(lv.id, s.bestPath[lv.id]) : -1);
            return {
              ...s,
              best: { ...s.best, [lv.id]: Math.max(s.best[lv.id] ?? 0, stars) },
              bestPath: better ? { ...s.bestPath, [lv.id]: screen.codes } : s.bestPath,
              done: { ...s.done, [lv.id]: true },
            };
          });
          go({ step: 'results' });
        }}
      />
    );
    if (screen.step === 'results') body = (
      <Results levelId={lv.id} codes={screen.codes} next={isRanked(lv.id) ? "See the judges' ranking" : 'Kryssy texted you 💬'}
        onNext={() => go({ step: isRanked(lv.id) ? 'ranking' : 'post' })} />
    );
    if (screen.step === 'ranking') body = (
      <Ranking
        levelId={lv.id} codes={screen.codes} save={save}
        intro={save.seen.coach_ranking ? null : KRYSSY_RANKING_INTRO}
        onIntroSeen={() => update((s) => ({ ...s, seen: { ...s.seen, coach_ranking: true } }))}
        onSabotage={(who) => {
          if (saveRef.current.cards < 1) return;
          sfx.flash();
          update((s) => ({ ...s, cards: s.cards - 1, sabotaged: { ...s.sabotaged, [lv.id]: [...(s.sabotaged[lv.id] ?? []), who] } }));
        }}
        onHaul={() => setOverlay({ o: 'haul', pool: CHALLENGE.haul.pool })}
        onNext={() => go({ step: 'post' })}
      />
    );
    if (screen.step === 'post') {
      const rank = isRanked(lv.id) ? rankClient(lv.id, screen.codes, save.sabotaged[lv.id]).findIndex((r) => r.who === 'you') + 1 : undefined;
      const lines = isTutorial(lv.id) ? kryssyAfterTutorial(stars) : postMortem(lv.id, screen.codes, stars, rank);
      body = (
        <PostMortem
          key={`${lv.id}-${screen.codes}`}
          lines={lines}
          pulseRedo={!isTutorial(lv.id) && (stars < 3 || rank === 6)}
          canRedo={!isTutorial(lv.id)}
          continueLabel={isTutorial(lv.id) ? 'Go to Fashion Week' : 'Continue'}
          onMsg={(text) => addMsg('kryssy', 'kryssy', text)}
          onRedo={() => go({ step: 'style', codes: '' })}
          onContinue={() => afterLevel(lv.id)}
        />
      );
    }
  }

  function moodTap(levelId: string, id: string, fromMoodScreen: boolean) {
    const it = itemById(id);
    if (it.tier !== 'designer') return say('Already in your closet, darling.');
    if (save.owned.includes(id)) return say(`${it.name} is yours. Go use it.`);
    setOverlay({ o: 'haul', pool: designerIdsFor(levelById(levelId)), guarantee: id, forLevel: levelId, thenStyle: fromMoodScreen });
  }

  // ------------------------------------------------------------ overlays
  let layer: React.ReactNode = null;
  if (overlay?.o === 'haul') {
    const ctx = overlay;
    layer = (
      <Haul
        ctx={ctx} save={save}
        onClose={(opened) => {
          setOverlay(null);
          // after buying from a mood board, go straight into styling
          if (opened && screen.s === 'level' && (ctx.thenStyle || screen.step === 'mood')) setScreen({ ...screen, step: 'style' });
        }}
        onStore={() => setOverlay({ o: 'store' })}
        onOpen={(r) => update((s) => ({
          ...s,
          gems: s.gems - (ctx.free ? 0 : CHALLENGE.haul.cost) + r.refund,
          owned: [...s.owned, ...r.got],
          cards: s.cards + (r.card ? 1 : 0),
          haulsSinceCard: r.haulsSinceCard,
        }))}
      />
    );
  }
  if (overlay?.o === 'store') layer = (
    <Store save={save} onClose={() => setOverlay(null)} onGems={(n, vip) => { sfx.coin(); update((s) => ({ ...s, gems: s.gems + n, vip: vip ?? s.vip })); say(`+${n} 💎`); }} />
  );
  if (overlay?.o === 'bribe') layer = (
    <Bribe save={save} onClose={() => setOverlay(null)} onStore={() => setOverlay({ o: 'store' })}
      onPay={() => {
        const cost = bribeCost(save);
        update((s) => ({ ...s, gems: s.gems - cost, cleared: true }));
        setOverlay(null);
        runSeq(['bribe', 'ch2_teaser'], () => setScreen({ s: 'hq' }));
      }} />
  );
  if (overlay?.o === 'phone') layer = <Phone save={save} thread={overlay.thread} onReply={reply} onClose={() => setOverlay(null)} />;
  if (overlay?.o === 'mood') layer = (
    <Sheet onClose={() => setOverlay(null)} className="mood-sheet">
      <MoodBoard levelId={overlay.level} owned={save.owned} onItem={(id) => moodTap(overlay.level, id, false)} />
    </Sheet>
  );

  return (
    <div className="app">
      {body}
      {layer}
      {seq && (
        <div className="seq-layer">
          <Sequence
            key={seq.ids[0]}
            id={seq.ids[0]}
            onMsg={(thread, from, text) => addMsg(thread, from, text)}
            onDone={() => {
              const [, ...rest] = seq.ids;
              if (rest.length) setSeq({ ...seq, ids: rest });
              else { const then = seq.then; setSeq(null); then(); }
            }}
          />
        </div>
      )}
      <Notifications
        banners={seq ? [] : banners}
        onOpen={(b) => { setBanners((bs) => bs.filter((x) => x.id !== b.id)); openPhone(b.thread); }}
        onReply={(b, i) => { setBanners((bs) => bs.filter((x) => x.id !== b.id)); reply(i); }}
        onDismiss={(id) => setBanners((bs) => bs.filter((x) => x.id !== id))}
      />
      <Toast text={toast} />
    </div>
  );
}

// ================================================================= pieces

const ordinal = (n: number) => `${n}${['th', 'st', 'nd', 'rd'][n] ?? 'th'}`;
const nameOf = (who: string) => (who === 'you' ? 'You' : PEOPLE[who].name);

function Progress({ stars }: { stars: number }) {
  const max = CHALLENGE.clients.length * 3;
  return (
    <div className="progress">
      <div className="progress-bar">
        <div className="fill" style={{ width: `${(stars / max) * 100}%` }} />
        <div className="gate" style={{ left: `${(CHALLENGE.gate / max) * 100}%` }} />
      </div>
      <span>{stars >= CHALLENGE.gate ? `★ ${stars}/${max} · Challenge cleared` : `★ ${stars}/${CHALLENGE.gate} to advance`}</span>
    </div>
  );
}

function MoodBoard({ levelId, owned, onItem }: { levelId: string; owned: string[]; onItem: (id: string) => void }) {
  const lv = levelById(levelId);
  const m = MOOD[levelId];
  const avatar = isTutorial(levelId) ? img('cast/kryssy_studio.webp') : img(`clients/${levelId}_selfie.webp`);
  return (
    <div className="mood">
      <div className="mood-head">
        <img src={avatar} alt="" />
        <div><b>{lv.name}'s mood board</b><q>{m.quote}</q></div>
      </div>
      <div className="mood-grid">
        {!isTutorial(levelId) && <>
          <img className="inspo a" src={img(`clients/${levelId}_inspo1.webp`)} alt="" />
          <img className="inspo b" src={img(`clients/${levelId}_inspo2.webp`)} alt="" />
        </>}
        {m.items.map((id) => {
          const it = itemById(id);
          const mine = it.tier !== 'designer' || owned.includes(id);
          return (
            <button key={id} className="mood-item" onClick={() => { sfx.tap(); onItem(id); }}>
              <img src={img(`items/${id}.webp`)} alt="" />
              <span className="mood-item-name">{it.name}</span>
              {it.tier === 'designer'
                ? <span className={`tag ${mine ? 'owned' : 'designer'}`}>{mine ? '✓ Yours' : 'Designer'}</span>
                : <span className="tag basic">Basic</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Styler({ levelId, codes, owned, gems, tutorial, onGift, onCodes, onBack, onMood, onHaul, onStore, onToast, onDone }: {
  levelId: string; codes: string; owned: string[]; gems: number; tutorial: { giftOpened: boolean } | null;
  onGift: () => void; onCodes: (c: string) => void; onBack: () => void; onMood: () => void; onHaul: (id: string) => void;
  onStore: () => void; onToast: (t: string) => void; onDone: () => void;
}) {
  const lv = levelById(levelId);
  const codeList = pickCodes(levelId);
  const [picker, setPicker] = useState<number | null>(null);
  const [shown, setShown] = useState(lookImage(levelId, codes));
  const [busy, setBusy] = useState(false);
  const target = lookImage(levelId, codes);

  useEffect(() => {
    if (target === shown) return;
    setBusy(true);
    sfx.restyle();
    const im = new Image();
    const started = performance.now();
    im.onload = im.onerror = () => {
      const wait = Math.max(0, 900 - (performance.now() - started));
      setTimeout(() => { setShown(target); setBusy(false); }, wait);
    };
    im.src = target;
  }, [target, shown]);

  useEffect(() => {
    if (picker === null) return;
    codeList.forEach((k) => { new Image().src = lookImage(levelId, codes.slice(0, picker) + k); });
  }, [picker, codes, levelId, codeList]);

  const pick = (slotIdx: number, code: Code) => {
    const item = picks(levelId, lv.slots[slotIdx])[code]!;
    if (item.tier === 'designer' && !owned.includes(item.id)) { setPicker(null); onHaul(item.id); return; }
    sfx.tap();
    if (slotIdx < codes.length - 1) onToast('Re-styling from here, darling.');
    onCodes(codes.slice(0, slotIdx) + code);
    setPicker(null);
  };

  let coach: React.ReactNode = null;
  if (tutorial && !busy && picker === null) {
    if (!tutorial.giftOpened) coach = <Coach text={TUTORIAL_COACH.gift} action="Open my gift 🎁" onAction={onGift} />;
    else if (codes.length === 0) coach = <Coach text={TUTORIAL_COACH.firstSlot} />;
    else if (codes.length === 1) coach = <Coach text={TUTORIAL_COACH.afterFirst} />;
    else if (codes.length === lv.slots.length) coach = <Coach text={TUTORIAL_COACH.done} />;
  }
  const blocked = !!tutorial && !tutorial.giftOpened;

  return (
    <div className="styler">
      <img className={`shot ${busy ? 'busy' : ''}`} src={shown} alt="" />
      {busy && <div className="restyle"><span>Styling…</span></div>}
      <div className="styler-top">
        <button className="icon-btn dark" onClick={onBack} aria-label="Back">‹</button>
        <span className="styler-name">{lv.name}</span>
        <span className="spacer" />
        <button className="icon-btn dark" onClick={onMood} aria-label="Mood board">🖼️</button>
        <button className="gems dark" onClick={onStore}>💎 {gems}</button>
      </div>
      {coach}
      {codes.length === lv.slots.length && !busy && (
        <button className="btn primary strut-btn" onClick={() => { sfx.flash(); onDone(); }}>
          Send {pronoun(levelId)} down the runway ➜
        </button>
      )}
      <div className="slotbar">
        {lv.slots.map((slot, i) => {
          const done = i < codes.length;
          const current = i === codes.length;
          const item = done ? picks(levelId, slot)[codes[i] as Code] : null;
          return (
            <button key={slot} className={`slot ${current && !blocked ? 'current' : ''} ${done ? 'done' : ''}`} disabled={blocked || (!done && !current)}
              onClick={() => { sfx.tap(); setPicker(i); }}>
              <span className="slot-box">{item ? <img src={img(`items/${item.id}.webp`)} alt="" /> : current && !blocked ? '+' : '🔒'}</span>
              <span className="slot-label">{slot}</span>
            </button>
          );
        })}
        {lv.sponsor && (
          <button className="slot done oop-slot" onClick={() => onToast("The sponsor insists, darling. Every guest wears them.")}>
            <span className="slot-box"><img src={img('items/oop_chrome_shields.webp')} alt="" /></span>
            <span className="slot-label">SPONSOR</span>
          </button>
        )}
      </div>
      {picker !== null && (
        <Sheet onClose={() => setPicker(null)} className="picker">
          <h3>{lv.slots[picker]}</h3>
          <div className="pick-grid">
            {codeList.map((k) => {
              const it = picks(levelId, lv.slots[picker])[k]!;
              const locked = it.tier === 'designer' && !owned.includes(it.id);
              const onBoard = MOOD[levelId].items.includes(it.id);
              return (
                <button key={k} className={`pick ${codes[picker] === k ? 'selected' : ''}`} onClick={() => pick(picker, k)}>
                  <span className="pick-img">
                    <img src={img(`items/${it.id}.webp`)} alt="" />
                    {locked && <span className="pick-lock">🔒</span>}
                    {onBoard && <span className="pick-heart" title="On the mood board">♥</span>}
                  </span>
                  <span className="pick-name">{it.name}</span>
                  <span className={`tag ${it.tier === 'designer' ? 'designer' : 'basic'}`}>{it.tier === 'designer' ? 'DESIGNER' : 'BASIC'}</span>
                </button>
              );
            })}
          </div>
        </Sheet>
      )}
    </div>
  );
}

function verdictLine(stars: number) { return stars === 3 ? 'vo_kryssy_slay' : stars === 2 ? 'vo_kryssy_mid' : 'vo_kryssy_basic'; }

function Results({ levelId, codes, next, onNext }: { levelId: string; codes: string; next: string; onNext: () => void }) {
  const { stars } = score(levelId, codes);
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    const ts = [
      setTimeout(() => setPhase(1), 700),
      ...Array.from({ length: stars }, (_, i) => setTimeout(() => sfx.star(i), 900 + i * 350)),
      setTimeout(() => { setPhase(2); const l = lineById(verdictLine(stars)); playLine(l.id, l.voice, l.text); }, 1100 + stars * 350),
    ];
    return () => { ts.forEach(clearTimeout); stopVoice(); };
  }, [stars]);
  return (
    <div className="results">
      <img className="shot reveal" src={lookImage(levelId, codes)} alt="" />
      <div className="flash" />
      <div className="results-panel">
        {phase >= 1 && <Stars n={stars} size={44} animate />}
        {phase >= 2 && (
          <>
            <div className={`verdict s${stars}`}>{SCORE_NAME[stars]}</div>
            <div className="judge"><img src={img('cast/kryssy_judge.webp')} alt="" /><span>{lineById(verdictLine(stars)).text}</span></div>
            <button className="btn primary wide" onClick={() => { stopVoice(); onNext(); }}>{next}</button>
          </>
        )}
      </div>
    </div>
  );
}

function Ranking({ levelId, codes, save, intro, onIntroSeen, onSabotage, onHaul, onNext }: {
  levelId: string; codes: string; save: Save; intro: string | null; onIntroSeen: () => void;
  onSabotage: (who: Contestant) => void; onHaul: () => void; onNext: () => void;
}) {
  const sab = save.sabotaged[levelId] ?? [];
  const rows = rankClient(levelId, codes, sab);
  const myRank = rows.findIndex((r) => r.who === 'you') + 1;
  const [confirm, setConfirm] = useState<Contestant | null>(null);

  return (
    <div className="screen ranking">
      <div className="ranking-head">
        <h2>The judges' ranking</h2>
        <p className="muted">{levelById(levelId).name} · 💣 {save.cards} sabotage card{save.cards === 1 ? '' : 's'}</p>
      </div>
      {intro && <Coach text={intro} action="Got it" onAction={onIntroSeen} />}
      <div className="rank-list">
        {rows.map((r, i) => {
          const me = r.who === 'you';
          const hit = !me && sab.includes(r.who as Contestant);
          return (
            <div key={r.who} className={`rank-row ${me ? 'me' : ''} ${i === 5 ? 'last' : ''}`}>
              <span className="rank-n">{i + 1}</span>
              <img className="rank-look" src={lookImage(levelId, r.path)} alt="" />
              <div className="rank-who">
                <span className="rank-name">{!me && <img src={PEOPLE[r.who].avatar} alt="" />}{nameOf(r.who)}</span>
                <Stars n={score(levelId, r.path).stars} size={14} />
                {hit && <span className="sabotaged">SABOTAGED 💣</span>}
              </div>
              {!me && !hit && (
                <button className="btn ghost small sab-btn" disabled={save.cards < 1} onClick={() => setConfirm(r.who as Contestant)}>💣</button>
              )}
            </div>
          );
        })}
      </div>
      {myRank === 6 && <p className="hint">Last place doesn't move on, darling. Redo the look{save.cards ? ', or sabotage someone' : ''}.</p>}
      {save.cards < 1 && <button className="link" onClick={onHaul}>Sabotage cards come in Hauls</button>}
      <div className="footer-cta"><button className="btn primary wide" onClick={onNext}>Kryssy texted you 💬</button></div>
      {confirm && (
        <Modal onClose={() => setConfirm(null)}>
          <img className="sab-preview" src={lookImage(levelId, contestantPath(levelId, confirm))} alt="" />
          <h2>Sabotage {PEOPLE[confirm].name}?</h2>
          <p className="muted">A little "accident" backstage ruins their best piece. Uses 1 sabotage card.</p>
          <button className="btn primary wide" onClick={() => { onSabotage(confirm); setConfirm(null); }}>Do it 💣</button>
          <button className="btn ghost wide" onClick={() => setConfirm(null)}>Be nice</button>
        </Modal>
      )}
    </div>
  );
}

function ChapterRanking({ save, onClaim }: { save: Save; onClaim: (gems: number) => void }) {
  const rows = chapterRanking(save);
  const mine = rows.findIndex((r) => r.who === 'you');
  const gems = CHALLENGE.rewards[mine] ?? 0;
  return (
    <div className="screen ranking chapter">
      <div className="ranking-head"><small>Fashion Week</small><h2>Final ranking</h2></div>
      <div className="rank-list">
        {rows.map((r, i) => (
          <div key={r.who} className={`rank-row compact ${r.who === 'you' ? 'me' : ''}`}>
            <span className="rank-n">{i + 1}</span>
            {r.who === 'you' ? <span className="rank-you">⭐</span> : <img className="rank-av" src={PEOPLE[r.who].avatar} alt="" />}
            <span className="rank-name">{nameOf(r.who)}</span>
            <span className="rank-gems">💎 {CHALLENGE.rewards[i]}</span>
          </div>
        ))}
      </div>
      <div className="footer-cta">
        <button className="btn primary wide" onClick={() => onClaim(gems)}>{save.rewarded ? 'Continue' : `Claim 💎 ${gems}`}</button>
      </div>
    </div>
  );
}

function PostMortem({ lines, pulseRedo, canRedo, continueLabel, onMsg, onRedo, onContinue }: {
  lines: string[]; pulseRedo: boolean; canRedo: boolean; continueLabel: string;
  onMsg: (t: string) => void; onRedo: () => void; onContinue: () => void;
}) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (n >= lines.length) return;
    const t = setTimeout(() => { onMsg(lines[n]); sfx.message(); setN(n + 1); }, 700 + lines[n].length * 14);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);
  const done = n >= lines.length;
  return (
    <div className="screen post">
      <ChatView thread="kryssy" messages={lines.slice(0, n).map((text) => ({ from: 'kryssy', text }))} typing={done ? null : 'kryssy'}
        footer={done ? (
          <div className="post-actions">
            {canRedo && <button className={`btn ghost ${pulseRedo ? 'pulse-once' : ''}`} onClick={onRedo}>Redo look</button>}
            <button className="btn primary" onClick={onContinue}>{continueLabel}</button>
          </div>
        ) : null} />
    </div>
  );
}

function Haul({ ctx, save, onClose, onStore, onOpen }: {
  ctx: HaulCtx; save: Save; onClose: (opened: boolean) => void; onStore: () => void;
  onOpen: (r: ReturnType<typeof rollHaul>) => void;
}) {
  const [phase, setPhase] = useState<'offer' | 'opening' | 'reveal'>('offer');
  const [res, setRes] = useState<ReturnType<typeof rollHaul> | null>(null);
  const remaining = ctx.pool.filter((id) => !save.owned.includes(id));
  const g = ctx.guarantee ? itemById(ctx.guarantee) : null;
  const canAfford = ctx.free || save.gems >= CHALLENGE.haul.cost;
  const forName = ctx.forLevel ? levelById(ctx.forLevel).name.split(' ')[0] : null;
  const open = () => {
    const r = rollHaul(save, ctx.pool, ctx.guarantee, ctx.free);
    setRes(r); onOpen(r);
    setPhase('opening'); sfx.haul();
    setTimeout(() => setPhase('reveal'), 1500);
  };
  const opened = useRef(false);
  useEffect(() => { if (ctx.free && !opened.current) { opened.current = true; open(); } /* the tutorial gift opens straight away */ }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Modal onClose={phase === 'opening' ? undefined : () => onClose(phase === 'reveal')} className="haul">
      {phase === 'offer' && (
        <>
          <img className="haul-art" src={CHALLENGE.haul.art} alt="" />
          <h2>{CHALLENGE.haul.name}</h2>
          <p className="muted">{CHALLENGE.haul.size} designer pieces{forName ? ` for ${forName}'s look` : ' from Fashion Week'}.</p>
          {g && (
            <div className="guarantee">
              <img src={img(`items/${g.id}.webp`)} alt="" />
              <div><small>INCLUDED</small><b>{g.name}</b></div>
            </div>
          )}
          {remaining.length === 0 ? <p>You own every piece already. Iconic.</p>
            : canAfford ? <button className="btn primary wide" onClick={open}>Open for 💎 {CHALLENGE.haul.cost}</button>
            : <button className="btn primary wide" onClick={onStore}>Get more 💎 (you have {save.gems})</button>}
          <p className="odds">
            Odds: {g ? '1 included piece, then ' : ''}each piece is drawn with equal chance from the {remaining.length - (g ? 1 : 0)} styles
            {forName ? ` for ${forName}` : ''} you don't own. No duplicates. Every third Haul also includes a sabotage card.
          </p>
        </>
      )}
      {phase === 'opening' && <div className="opening"><img className="haul-art shake" src={CHALLENGE.haul.art} alt="" /><div className="burst" /></div>}
      {phase === 'reveal' && res && (
        <>
          <h2>{ctx.free ? "Kryssy's gift" : 'Fresh from the Haul'}</h2>
          <div className={`reveal-grid n${res.got.length}`}>
            {res.got.map((id, i) => {
              const it = itemById(id);
              return (
                <div key={id} className="reveal-card" style={{ animationDelay: `${i * 0.25}s` }}>
                  <img src={img(`items/${id}.webp`)} alt="" />
                  <b>{it.name}</b><small>{it.slot}</small>
                </div>
              );
            })}
          </div>
          {res.card && <div className="card-bonus">💣 Bonus: a sabotage card!</div>}
          <button className="btn primary wide" onClick={() => onClose(true)}>Style it</button>
        </>
      )}
    </Modal>
  );
}

function Store({ save, onClose, onGems }: { save: Save; onClose: () => void; onGems: (n: number, vip?: boolean) => void }) {
  const [ad, setAd] = useState(0);
  useEffect(() => {
    if (ad <= 0) return;
    const t = setTimeout(() => { if (ad === 1) onGems(25); setAd(ad - 1); }, 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ad]);
  return (
    <Modal onClose={onClose} className="store">
      <h2>Gems</h2>
      <p className="muted small">Prototype: nothing is charged.</p>
      {ad > 0 ? <div className="fake-ad">Ad playing… {ad}</div>
        : <button className="store-row" onClick={() => setAd(3)}><span>📺 Watch an ad</span><b>+25 💎</b></button>}
      <button className="store-row" onClick={() => onGems(250)}><span>💎 Handful · 250</span><b>$2.99</b></button>
      <button className="store-row" onClick={() => onGems(1200)}><span>💎 Stack · 1,200</span><b>$9.99</b></button>
      <button className={`store-row vip ${save.vip ? 'on' : ''}`} disabled={save.vip} onClick={() => onGems(60, true)}>
        <span>💖 Sugar Baby · 60 💎 every day</span><b>{save.vip ? 'Active' : '$6.99/wk'}</b>
      </button>
    </Modal>
  );
}

function Bribe({ save, onClose, onPay, onStore }: { save: Save; onClose: () => void; onPay: () => void; onStore: () => void }) {
  const missing = Math.max(0, CHALLENGE.gate - totalStars(save));
  const cost = bribeCost(save);
  return (
    <Modal onClose={onClose} className="bribe">
      <img src={img('ui/bribe.webp')} alt="" className="bribe-art" />
      <h2>Bribe the judges</h2>
      <p className="muted">You're {missing} ★ short. A little envelope could make the judges... reconsider.</p>
      {save.gems >= cost ? <button className="btn primary wide" onClick={onPay}>Slip them 💎 {cost}</button>
        : <button className="btn primary wide" onClick={onStore}>Need 💎 {cost} (you have {save.gems})</button>}
      <button className="btn ghost wide" onClick={onClose}>I'll earn it</button>
    </Modal>
  );
}

function Phone({ save, thread, onReply, onClose }: { save: Save; thread: Thread; onReply: (i: number) => void; onClose: () => void }) {
  const [tab, setTab] = useState<Thread>(thread);
  const msgs = useMemo(() => save.chat.filter((m) => m.thread === tab), [save.chat, tab]);
  const pending: Pending | null = save.pending?.thread === tab ? save.pending : null;
  return (
    <Sheet onClose={onClose} className="phone">
      <div className="tabs">
        <button className={tab === 'group' ? 'on' : ''} onClick={() => setTab('group')}>Contestants 👑{save.pending?.thread === 'group' ? ' •' : ''}</button>
        <button className={tab === 'kryssy' ? 'on' : ''} onClick={() => setTab('kryssy')}>Kryssy 💋</button>
      </div>
      {msgs.length ? <ChatView thread={tab} messages={msgs} choices={pending?.options ?? null} onChoose={onReply} />
        : <p className="muted center-pad">No messages yet.</p>}
    </Sheet>
  );
}

