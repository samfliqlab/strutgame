import { useEffect, useMemo, useRef, useState } from 'react';
import { CLIENTS } from '../content/assets.mjs';
import { playLine, setMuted, sfx, stopVoice } from './audio';
import { ChatView, Clip, Modal, Sheet, Stars, Toast, TopBar } from './components';
import { Sequence } from './Sequence';
import { Save, bribeCost, clientUnlocked, loadSave, rollHaul, totalStars, writeSave } from './state';
import {
  CHALLENGE, Code, MOOD, NEXT_CHALLENGE, SCORE_NAME, Speaker,
  clientById, img, itemById, lineById, lookImage, picks, postMortem, score,
} from './story';

type Screen =
  | { s: 'title' }
  | { s: 'hq' }
  | { s: 'challenge' }
  | { s: 'level'; client: string; step: 'intro' | 'mood' | 'style' | 'results' | 'post'; codes: string };

type Overlay =
  | { o: 'haul'; guarantee?: string }
  | { o: 'store' }
  | { o: 'bribe' }
  | { o: 'phone' }
  | { o: 'mood'; client: string }
  | null;

export default function App() {
  const [save, setSave] = useState<Save>(loadSave);
  const [screen, setScreen] = useState<Screen>({ s: 'title' });
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [seq, setSeq] = useState<{ ids: string[]; then: () => void } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  useEffect(() => writeSave(save), [save]);
  useEffect(() => setMuted(save.muted), [save.muted]);

  const update = (f: (s: Save) => Save) => setSave((s) => f(s));
  const say = (text: string) => {
    setToast(text);
    clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2400);
  };
  const runSequences = (ids: string[], then: () => void) => {
    const todo = ids.filter((id) => !save.seen[id]);
    if (!todo.length) return then();
    setSeq({ ids: todo, then });
  };

  const bar = (opts: { onBack?: () => void; title?: string } = {}) => (
    <TopBar
      gems={save.gems} unread={save.unread} muted={save.muted} {...opts}
      onStore={() => setOverlay({ o: 'store' })}
      onPhone={() => { setOverlay({ o: 'phone' }); update((s) => ({ ...s, unread: 0 })); }}
      onMute={() => update((s) => ({ ...s, muted: !s.muted }))}
    />
  );

  // ------------------------------------------------------------ screens
  let body: React.ReactNode = null;

  if (screen.s === 'title') body = (
    <div className="title-screen">
      <img src={img('ui/title.webp')} className="bg kenburns" alt="" />
      <div className="title-shade" />
      <div className="logo">
        <h1>STRUT</h1>
        <p>Queen of the Runway</p>
      </div>
      <button className="btn primary big" onClick={() => {
        sfx.tap();
        if (!save.started) runSequences(['open'], () => { update((s) => ({ ...s, started: true })); setScreen({ s: 'hq' }); });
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
        <button className="ch-card" onClick={() => runSequences(['ch1_intro'], () => setScreen({ s: 'challenge' }))}>
          <img src={CHALLENGE.card} alt="" />
          <div className="ch-card-text">
            <small>Challenge 1</small>
            <b>{CHALLENGE.title}</b>
            <Progress stars={stars} />
          </div>
        </button>
        <div className={`ch-card locked ${save.cleared ? 'cleared' : ''}`}>
          <img src={NEXT_CHALLENGE.card} alt="" />
          <div className="ch-card-text">
            <small>Challenge 2</small>
            <b>{NEXT_CHALLENGE.title}</b>
            {save.cleared ? (
              <span className="muted">Coming next episode</span>
            ) : (
              <>
                <span className="muted">🔒 Earn {CHALLENGE.gate} ★ in Fashion Week</span>
                <button className="btn ghost small" onClick={() => setOverlay({ o: 'bribe' })}>💰 Bribe the judges</button>
              </>
            )}
          </div>
        </div>
        <button className="haul-card" onClick={() => setOverlay({ o: 'haul' })}>
          <img src={CHALLENGE.haul.art} alt="" />
          <div><b>{CHALLENGE.haul.name}</b><span>Designer pieces for Fashion Week</span></div>
          <span className="price">💎 {CHALLENGE.haul.cost}</span>
        </button>
        <button className="vip-card" onClick={() => setOverlay({ o: 'store' })}>
          <b>💖 Sugar Baby</b><span>{save.vip ? 'Active: +60 💎 daily' : 'VIP weekly: 60 💎 every day'}</span>
        </button>
        <button className="link" onClick={() => { if (confirm('Reset all progress?')) { localStorage.removeItem('strut-save-v1'); location.reload(); } }}>Reset prototype</button>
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
          <span><b>Out-of-Pocket:</b> the sponsor's Chrome Shields are locked onto every look.</span>
        </div>
        <div className="client-list">
          {CLIENTS.map((c, i) => {
            const open = clientUnlocked(save, i);
            const best = save.best[c.id] ?? 0;
            return (
              <button key={c.id} className={`client-row ${open ? '' : 'locked'}`} disabled={!open}
                onClick={() => setScreen({ s: 'level', client: c.id, step: save.done[c.id] ? 'mood' : 'intro', codes: '' })}>
                <img src={img(`clients/${c.id}_selfie.webp`)} alt="" />
                <div>
                  <b>{c.name}</b>
                  <small>{c.city} · {c.age}</small>
                  {save.done[c.id] && <span className={`score-name s${best}`}>{SCORE_NAME[best]}</span>}
                </div>
                <span className="client-right">
                  {open ? (save.done[c.id] ? <Stars n={best} /> : <span className="btn small primary">Style</span>) : '🔒'}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (screen.s === 'level') {
    const c = clientById(screen.client);
    const go = (patch: Partial<Extract<Screen, { s: 'level' }>>) => setScreen({ ...screen, ...patch });
    if (screen.step === 'intro') body = <Clip lineId={`vo_${c.id}_intro`} onDone={() => go({ step: 'mood' })} />;
    if (screen.step === 'mood') body = (
      <div className="screen">
        {bar({ onBack: () => setScreen({ s: 'challenge' }), title: c.name })}
        <MoodBoard clientId={c.id} owned={save.owned} onItem={(id) => moodTap(id)} />
        <div className="footer-cta">
          <button className="btn primary wide" onClick={() => go({ step: 'style' })}>Start styling</button>
        </div>
      </div>
    );
    if (screen.step === 'style') body = (
      <Styler
        clientId={c.id} codes={screen.codes} owned={save.owned} gems={save.gems}
        onCodes={(codes) => go({ codes })}
        onBack={() => setScreen({ s: 'challenge' })}
        onMood={() => setOverlay({ o: 'mood', client: c.id })}
        onHaul={(id) => setOverlay({ o: 'haul', guarantee: id })}
        onStore={() => setOverlay({ o: 'store' })}
        onToast={say}
        onDone={() => {
          const { stars } = score(c.id, screen.codes);
          update((s) => ({ ...s, best: { ...s.best, [c.id]: Math.max(s.best[c.id] ?? 0, stars) }, done: { ...s.done, [c.id]: true } }));
          go({ step: 'results' });
        }}
      />
    );
    if (screen.step === 'results') body = <Results clientId={c.id} codes={screen.codes} onNext={() => go({ step: 'post' })} />;
    if (screen.step === 'post') {
      const { stars } = score(c.id, screen.codes);
      body = (
        <PostMortem
          lines={postMortem(c.id, screen.codes, stars)}
          stars={stars}
          onMsg={(text) => addMsg('kryssy', 'kryssy', text)}
          onRedo={() => go({ step: 'style', codes: '' })}
          onContinue={() => {
            const after = [`after_${c.id}`];
            const willClear = !save.cleared && totalStars(save) >= CHALLENGE.gate;
            if (willClear) after.push('gate_clear');
            runSequences(after, () => {
              if (willClear) update((s) => ({ ...s, cleared: true }));
              setScreen({ s: 'challenge' });
            });
          }}
        />
      );
    }
  }

  function moodTap(id: string) {
    const it = itemById(id);
    if (it.tier !== 'designer') return say('Already in your closet, darling.');
    if (save.owned.includes(id)) return say(`${it.name} is yours. Go use it.`);
    setOverlay({ o: 'haul', guarantee: id });
  }

  function addMsg(thread: 'group' | 'kryssy', from: Speaker, text: string) {
    update((s) => ({ ...s, chat: [...s.chat, { thread, from, text, t: Date.now() }] }));
  }

  // ------------------------------------------------------------ overlays
  let layer: React.ReactNode = null;
  if (overlay?.o === 'haul') layer = (
    <Haul
      guarantee={overlay.guarantee} save={save}
      onClose={() => setOverlay(null)}
      onStore={() => setOverlay({ o: 'store' })}
      onOpen={(got, refund) => update((s) => ({ ...s, gems: s.gems - CHALLENGE.haul.cost + refund, owned: [...s.owned, ...got] }))}
    />
  );
  if (overlay?.o === 'store') layer = (
    <Store save={save} onClose={() => setOverlay(null)} onGems={(n, vip) => { sfx.coin(); update((s) => ({ ...s, gems: s.gems + n, vip: vip ?? s.vip })); say(`+${n} 💎`); }} />
  );
  if (overlay?.o === 'bribe') layer = (
    <Bribe save={save} onClose={() => setOverlay(null)} onStore={() => setOverlay({ o: 'store' })}
      onPay={() => {
        const cost = bribeCost(save);
        update((s) => ({ ...s, gems: s.gems - cost, cleared: true, bribed: true }));
        setOverlay(null);
        runSequences(['bribe'], () => setScreen({ s: 'hq' }));
      }} />
  );
  if (overlay?.o === 'phone') layer = <Phone save={save} onClose={() => setOverlay(null)} />;
  if (overlay?.o === 'mood') layer = (
    <Sheet onClose={() => setOverlay(null)} className="mood-sheet">
      <MoodBoard clientId={overlay.client} owned={save.owned} onItem={(id) => moodTap(id)} />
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
            flags={save.flags}
            onMsg={(thread, from, text) => addMsg(thread, from, text)}
            onFlag={(k, v) => update((s) => ({ ...s, flags: { ...s.flags, [k]: v } }))}
            onDone={() => {
              const [done, ...rest] = seq.ids;
              update((s) => ({ ...s, seen: { ...s.seen, [done]: true } }));
              if (rest.length) setSeq({ ...seq, ids: rest });
              else { const then = seq.then; setSeq(null); then(); }
            }}
          />
        </div>
      )}
      <Toast text={toast} />
    </div>
  );
}

// ================================================================= pieces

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

function MoodBoard({ clientId, owned, onItem }: { clientId: string; owned: string[]; onItem: (id: string) => void }) {
  const c = clientById(clientId);
  const m = MOOD[clientId];
  return (
    <div className="mood">
      <div className="mood-head">
        <img src={img(`clients/${c.id}_selfie.webp`)} alt="" />
        <div><b>{c.name}'s mood board</b><q>{m.quote}</q></div>
      </div>
      <div className="mood-grid">
        <img className="inspo a" src={img(`clients/${c.id}_inspo1.webp`)} alt="" />
        <img className="inspo b" src={img(`clients/${c.id}_inspo2.webp`)} alt="" />
        {m.items.map((id) => {
          const it = itemById(id);
          const mine = it.tier !== 'designer' || owned.includes(id);
          return (
            <button key={id} className="mood-item" onClick={() => { sfx.tap(); onItem(id); }}>
              <img src={img(`items/${id}.webp`)} alt="" />
              <span className="mood-item-name">{it.name}</span>
              {it.tier === 'designer'
                ? <span className={`tag ${mine ? 'owned' : 'get'}`}>{mine ? '✓ Yours' : 'Get it'}</span>
                : <span className="tag basic">Basic</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Styler({ clientId, codes, owned, gems, onCodes, onBack, onMood, onHaul, onStore, onToast, onDone }: {
  clientId: string; codes: string; owned: string[]; gems: number;
  onCodes: (c: string) => void; onBack: () => void; onMood: () => void; onHaul: (id: string) => void;
  onStore: () => void; onToast: (t: string) => void; onDone: () => void;
}) {
  const c = clientById(clientId);
  const [picker, setPicker] = useState<number | null>(null);
  const [shown, setShown] = useState(lookImage(clientId, codes));
  const [busy, setBusy] = useState(false);
  const target = lookImage(clientId, codes);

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

  // preload the three options for the open slot
  useEffect(() => {
    if (picker === null) return;
    (['D', 'A', 'B'] as Code[]).forEach((k) => { new Image().src = lookImage(clientId, codes.slice(0, picker) + k); });
  }, [picker, codes, clientId]);

  const pick = (slotIdx: number, code: Code) => {
    const item = picks(c.slots[slotIdx])[code];
    if (item.tier === 'designer' && !owned.includes(item.id)) { setPicker(null); onHaul(item.id); return; }
    sfx.tap();
    if (slotIdx < codes.length - 1) onToast('Re-styling from here, darling.');
    onCodes(codes.slice(0, slotIdx) + code);
    setPicker(null);
  };

  return (
    <div className="styler">
      <img className={`shot ${busy ? 'busy' : ''}`} src={shown} alt="" />
      {busy && <div className="restyle"><span>Styling…</span></div>}
      <div className="styler-top">
        <button className="icon-btn dark" onClick={onBack} aria-label="Back">‹</button>
        <span className="styler-name">{c.name}</span>
        <span className="spacer" />
        <button className="icon-btn dark" onClick={onMood} aria-label="Mood board">🖼️</button>
        <button className="gems dark" onClick={onStore}>💎 {gems}</button>
      </div>
      {codes.length === c.slots.length && !busy && (
        <button className="btn primary strut-btn" onClick={() => { sfx.flash(); onDone(); }}>Send {clientId === 'kenji' ? 'him' : 'her'} down the runway ➜</button>
      )}
      <div className="slotbar">
        {c.slots.map((slot, i) => {
          const done = i < codes.length;
          const current = i === codes.length;
          const item = done ? picks(slot)[codes[i] as Code] : null;
          return (
            <button key={slot} className={`slot ${current ? 'current' : ''} ${done ? 'done' : ''}`} disabled={!done && !current}
              onClick={() => { sfx.tap(); setPicker(i); }}>
              <span className="slot-box">
                {item ? <img src={img(`items/${item.id}.webp`)} alt="" /> : current ? '+' : '🔒'}
              </span>
              <span className="slot-label">{slot}</span>
            </button>
          );
        })}
        <button className="slot done oop-slot" onClick={() => onToast("Sponsor's Out-of-Pocket. Non-negotiable, darling.")}>
          <span className="slot-box"><img src={img('items/oop_chrome_shields.webp')} alt="" /></span>
          <span className="slot-label">SPONSOR</span>
        </button>
      </div>
      {picker !== null && (
        <Sheet onClose={() => setPicker(null)} className="picker">
          <h3>{c.slots[picker]}</h3>
          <div className="pick-grid">
            {(['D', 'A', 'B'] as Code[]).map((k) => {
              const it = picks(c.slots[picker])[k];
              const locked = it.tier === 'designer' && !owned.includes(it.id);
              const selected = codes[picker] === k;
              const onBoard = MOOD[clientId].items.includes(it.id);
              return (
                <button key={k} className={`pick ${selected ? 'selected' : ''}`} onClick={() => pick(picker, k)}>
                  <span className="pick-img">
                    <img src={img(`items/${it.id}.webp`)} alt="" />
                    {locked && <span className="pick-lock">🔒</span>}
                    {onBoard && <span className="pick-heart" title="On the mood board">♥</span>}
                  </span>
                  <span className="pick-name">{it.name}</span>
                  <span className={`tag ${it.tier === 'designer' ? 'designer' : 'basic'}`}>
                    {locked ? 'GET IN HAUL' : it.tier === 'designer' ? 'DESIGNER' : 'BASIC'}
                  </span>
                </button>
              );
            })}
          </div>
        </Sheet>
      )}
    </div>
  );
}

function Results({ clientId, codes, onNext }: { clientId: string; codes: string; onNext: () => void }) {
  const { stars } = score(clientId, codes);
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    const ts = [
      setTimeout(() => setPhase(1), 700),
      ...Array.from({ length: stars }, (_, i) => setTimeout(() => sfx.star(i), 900 + i * 350)),
      setTimeout(() => {
        setPhase(2);
        const id = stars === 3 ? 'vo_kryssy_slay' : stars === 2 ? 'vo_kryssy_mid' : 'vo_kryssy_basic';
        const l = lineById(id);
        playLine(l.id, l.voice, l.text);
      }, 1100 + stars * 350),
    ];
    return () => { ts.forEach(clearTimeout); stopVoice(); };
  }, [stars]);
  return (
    <div className="results">
      <img className="shot reveal" src={lookImage(clientId, codes)} alt="" />
      <div className="flash" />
      <div className="results-panel">
        {phase >= 1 && <Stars n={stars} size={44} animate />}
        {phase >= 2 && (
          <>
            <div className={`verdict s${stars}`}>{SCORE_NAME[stars]}</div>
            <div className="judge">
              <img src={img('cast/kryssy_judge.webp')} alt="" />
              <span>{lineById(stars === 3 ? 'vo_kryssy_slay' : stars === 2 ? 'vo_kryssy_mid' : 'vo_kryssy_basic').text}</span>
            </div>
            <button className="btn primary wide" onClick={() => { stopVoice(); onNext(); }}>Kryssy texted you 💬</button>
          </>
        )}
      </div>
    </div>
  );
}

function PostMortem({ lines, stars, onMsg, onRedo, onContinue }: {
  lines: string[]; stars: number; onMsg: (t: string) => void; onRedo: () => void; onContinue: () => void;
}) {
  const [n, setN] = useState(0);
  const [typing, setTyping] = useState(true);
  useEffect(() => {
    if (n >= lines.length) { setTyping(false); return; }
    setTyping(true);
    const t = setTimeout(() => { onMsg(lines[n]); sfx.message(); setN(n + 1); }, 700 + lines[n].length * 14);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);
  const doneTyping = n >= lines.length;
  return (
    <div className="screen post">
      <ChatView thread="kryssy" messages={lines.slice(0, n).map((text) => ({ from: 'kryssy', text }))} typing={typing && !doneTyping ? 'kryssy' : null}
        footer={doneTyping ? (
          <div className="post-actions">
            {stars < 3 && <button className="btn ghost" onClick={onRedo}>Redo look</button>}
            <button className="btn primary" onClick={onContinue}>Continue</button>
          </div>
        ) : null} />
    </div>
  );
}

function Haul({ guarantee, save, onClose, onStore, onOpen }: {
  guarantee?: string; save: Save; onClose: () => void; onStore: () => void; onOpen: (got: string[], refund: number) => void;
}) {
  const [phase, setPhase] = useState<'offer' | 'opening' | 'reveal'>('offer');
  const [got, setGot] = useState<string[]>([]);
  const remaining = CHALLENGE.haul.pool.filter((id) => !save.owned.includes(id));
  const g = guarantee ? itemById(guarantee) : null;
  const canAfford = save.gems >= CHALLENGE.haul.cost;
  const open = () => {
    const r = rollHaul(save.owned, guarantee);
    setGot(r.got); onOpen(r.got, r.refund);
    setPhase('opening'); sfx.haul();
    setTimeout(() => setPhase('reveal'), 1500);
  };
  return (
    <Modal onClose={phase === 'opening' ? undefined : onClose} className="haul">
      {phase === 'offer' && (
        <>
          <img className="haul-art" src={CHALLENGE.haul.art} alt="" />
          <h2>{CHALLENGE.haul.name}</h2>
          <p className="muted">{CHALLENGE.haul.size} Designer pieces from the Fashion Week collection.</p>
          {g && (
            <div className="guarantee">
              <img src={img(`items/${g.id}.webp`)} alt="" />
              <div><small>GUARANTEED</small><b>{g.name}</b></div>
            </div>
          )}
          {remaining.length === 0 ? (
            <p>You own the whole collection. Iconic.</p>
          ) : canAfford ? (
            <button className="btn primary wide" onClick={open}>Open for 💎 {CHALLENGE.haul.cost}</button>
          ) : (
            <button className="btn primary wide" onClick={onStore}>Get more 💎 (you have {save.gems})</button>
          )}
          <p className="odds">
            Odds: {g ? '1 guaranteed piece, then ' : ''}each piece is drawn with equal chance from the {remaining.length - (g ? 1 : 0)} Liquid Chrome styles you don't own. No duplicates.
          </p>
        </>
      )}
      {phase === 'opening' && (
        <div className="opening"><img className="haul-art shake" src={CHALLENGE.haul.art} alt="" /><div className="burst" /></div>
      )}
      {phase === 'reveal' && (
        <>
          <h2>Fresh from the Haul</h2>
          <div className="reveal-grid">
            {got.map((id, i) => {
              const it = itemById(id);
              return (
                <div key={id} className="reveal-card" style={{ animationDelay: `${i * 0.25}s` }}>
                  <img src={img(`items/${id}.webp`)} alt="" />
                  <b>{it.name}</b><small>{it.slot}</small>
                </div>
              );
            })}
          </div>
          <button className="btn primary wide" onClick={onClose}>Style it</button>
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
      {ad > 0 ? (
        <div className="fake-ad">Ad playing… {ad}</div>
      ) : (
        <button className="store-row" onClick={() => setAd(3)}><span>📺 Watch an ad</span><b>+25 💎</b></button>
      )}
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
      {save.gems >= cost
        ? <button className="btn primary wide" onClick={onPay}>Slip them 💎 {cost}</button>
        : <button className="btn primary wide" onClick={onStore}>Need 💎 {cost} (you have {save.gems})</button>}
      <button className="btn ghost wide" onClick={onClose}>I'll earn it</button>
    </Modal>
  );
}

function Phone({ save, onClose }: { save: Save; onClose: () => void }) {
  const [tab, setTab] = useState<'group' | 'kryssy'>('group');
  const msgs = useMemo(() => save.chat.filter((m) => m.thread === tab), [save.chat, tab]);
  return (
    <Sheet onClose={onClose} className="phone">
      <div className="tabs">
        <button className={tab === 'group' ? 'on' : ''} onClick={() => setTab('group')}>Contestants 👑</button>
        <button className={tab === 'kryssy' ? 'on' : ''} onClick={() => setTab('kryssy')}>Kryssy 💋</button>
      </div>
      {msgs.length ? <ChatView thread={tab} messages={msgs} /> : <p className="muted center-pad">No messages yet.</p>}
    </Sheet>
  );
}

