import { useEffect, useRef, useState } from 'react';
import { estimateMs, playLine, sfx, stopVoice, voiceProgress } from './audio';
import { PEOPLE, Speaker, img, lineById } from './story';

export function Stars({ n, of = 3, size = 18, animate = false }: { n: number; of?: number; size?: number; animate?: boolean }) {
  return (
    <span className="stars" style={{ fontSize: size }}>
      {Array.from({ length: of }, (_, i) => (
        <span key={i} className={`star ${i < n ? 'on' : ''} ${animate ? 'pop' : ''}`} style={{ animationDelay: `${i * 0.35}s` }}>★</span>
      ))}
    </span>
  );
}

export function TopBar({ gems, unread, muted, onBack, onStore, onPhone, onMute, title }: {
  gems: number; unread: number; muted: boolean; title?: string;
  onBack?: () => void; onStore: () => void; onPhone: () => void; onMute: () => void;
}) {
  return (
    <div className="topbar">
      {onBack ? <button className="icon-btn" onClick={onBack} aria-label="Back">‹</button> : <span className="brand">STRUT</span>}
      {title && <span className="topbar-title">{title}</span>}
      <span className="spacer" />
      <button className="icon-btn" onClick={onMute} aria-label={muted ? 'Unmute' : 'Mute'}>{muted ? '🔇' : '🔊'}</button>
      <button className="icon-btn phone-btn" onClick={onPhone} aria-label="Messages">
        💬{unread > 0 && <span className="badge">{unread}</span>}
      </button>
      <button className="gems" onClick={onStore}>💎 {gems}<span className="plus">+</span></button>
    </div>
  );
}

export function Toast({ text }: { text: string | null }) {
  return <div className={`toast ${text ? 'show' : ''}`}>{text}</div>;
}

// Direct-to-camera clip: still + voice line + captions.
export function Clip({ lineId, onDone }: { lineId: string; onDone: () => void }) {
  const line = lineById(lineId);
  const [t, setT] = useState(0);
  const doneRef = useRef(false);
  const finish = () => { if (!doneRef.current) { doneRef.current = true; stopVoice(); onDone(); } };
  useEffect(() => {
    doneRef.current = false;
    const start = performance.now();
    const iv = setInterval(() => setT(performance.now() - start), 80);
    let cancelled = false;
    let t: number | undefined;
    // stopping the voice in cleanup resolves playLine too, so only auto-advance if this run is still live
    playLine(line.id, line.voice, line.text).then(() => { if (!cancelled) t = window.setTimeout(finish, 450); });
    return () => { cancelled = true; clearInterval(iv); clearTimeout(t); stopVoice(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lineId]);
  const words = line.text.split(' ');
  const frac = voiceProgress() ?? t / estimateMs(line.text);
  const shown = Math.min(words.length, Math.ceil(frac * 1.08 * words.length));
  const who = PEOPLE[line.voice]?.name ?? line.voice;
  return (
    <div className="clip" onClick={finish}>
      <img className="clip-img kenburns" src={img(stillFile(line.still))} alt="" />
      <div className="clip-shade" />
      <div className="clip-rec"><span className="dot" /> {who}</div>
      <div className="caption">
        {words.map((w, i) => <span key={i} className={i < shown ? 'said' : ''}>{w} </span>)}
      </div>
      <div className="tap-hint">tap to skip</div>
    </div>
  );
}
function stillFile(stillId: string) {
  if (stillId.endsWith('_selfie')) return `clients/${stillId}.webp`;
  return `cast/${stillId}.webp`;
}

export type Bubble = { from: Speaker | string; text: string };

export function ChatView({ thread, messages, typing, choices, onChoose, footer }: {
  thread: 'group' | 'kryssy'; messages: Bubble[]; typing?: string | null;
  choices?: { label: string }[] | null; onChoose?: (i: number) => void; footer?: React.ReactNode;
}) {
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages.length, typing, choices]);
  return (
    <div className="chat">
      <div className="chat-head">
        {thread === 'group' ? (
          <>
            <div className="avatars">{['bree', 'margaux', 'tiffani', 'desmond', 'carol'].map((p) => <img key={p} src={PEOPLE[p].avatar} alt="" />)}</div>
            <div><b>QOTR Contestants 👑</b><small>Bree, Margaux, Tiffani, Desmond, Carol, You</small></div>
          </>
        ) : (
          <>
            <img className="avatar-lg" src={PEOPLE.kryssy.avatar} alt="" />
            <div><b>Kryssy Kaye 💋</b><small>Host, Queen of the Runway</small></div>
          </>
        )}
      </div>
      <div className="chat-body">
        {messages.map((m, i) => {
          const p = PEOPLE[m.from];
          const showName = thread === 'group' && m.from !== 'you' && messages[i - 1]?.from !== m.from;
          return (
            <div key={i} className={`bubble-row ${m.from === 'you' ? 'me' : ''}`}>
              {m.from !== 'you' && <img className="bubble-av" src={p?.avatar} alt="" style={{ visibility: messages[i + 1]?.from === m.from ? 'hidden' : 'visible' }} />}
              <div className="bubble">
                {showName && <span className="bubble-name" style={{ color: p?.color }}>{p?.name}</span>}
                {m.text}
              </div>
            </div>
          );
        })}
        {typing && (
          <div className="bubble-row"><img className="bubble-av" src={PEOPLE[typing]?.avatar} alt="" /><div className="bubble typing"><i /><i /><i /></div></div>
        )}
        <div ref={end} />
      </div>
      {choices && (
        <div className="choices">
          {choices.map((c, i) => <button key={i} className="chip" onClick={() => { sfx.tap(); onChoose?.(i); }}>{c.label}</button>)}
        </div>
      )}
      {footer}
    </div>
  );
}

export function Sheet({ children, onClose, className = '' }: { children: React.ReactNode; onClose?: () => void; className?: string }) {
  return (
    <div className="scrim" onClick={onClose}>
      <div className={`sheet ${className}`} onClick={(e) => e.stopPropagation()}>
        <div className="grabber" />
        {children}
      </div>
    </div>
  );
}

export function Modal({ children, onClose, className = '' }: { children: React.ReactNode; onClose?: () => void; className?: string }) {
  return (
    <div className="scrim center" onClick={onClose}>
      <div className={`modal ${className}`} onClick={(e) => e.stopPropagation()}>
        {onClose && <button className="modal-x" onClick={onClose} aria-label="Close">×</button>}
        {children}
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ notifications
export type Banner = {
  id: number; thread: 'group' | 'kryssy'; from: string; text: string;
  replies?: { label: string }[];
};

/** Phone-style banners that slide down from the top on any screen. Tap to open the chat. */
export function Notifications({ banners, onOpen, onReply, onDismiss }: {
  banners: Banner[]; onOpen: (b: Banner) => void; onReply: (b: Banner, i: number) => void; onDismiss: (id: number) => void;
}) {
  return (
    <div className="notes">
      {banners.slice(-2).map((b) => <NoteBanner key={b.id} b={b} onOpen={onOpen} onReply={onReply} onDismiss={onDismiss} />)}
    </div>
  );
}
function NoteBanner({ b, onOpen, onReply, onDismiss }: {
  b: Banner; onOpen: (b: Banner) => void; onReply: (b: Banner, i: number) => void; onDismiss: (id: number) => void;
}) {
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    const t1 = setTimeout(() => setLeaving(true), b.replies ? 9000 : 4500);
    const t2 = setTimeout(() => onDismiss(b.id), b.replies ? 9400 : 4900);
    return () => { clearTimeout(t1); clearTimeout(t2); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [b.id]);
  const p = PEOPLE[b.from];
  return (
    <div className={`note ${leaving ? 'leaving' : ''}`} onClick={() => onOpen(b)} role="button">
      <img className="note-av" src={p?.avatar} alt="" />
      <div className="note-body">
        <div className="note-top"><b>{b.thread === 'group' ? 'QOTR Contestants 👑' : 'Kryssy Kaye 💋'}</b><span>now</span></div>
        <div className="note-text">{b.thread === 'group' && <b>{p?.name}: </b>}{b.text}</div>
        {b.replies && (
          <div className="note-replies">
            {b.replies.map((r, i) => (
              <button key={i} onClick={(e) => { e.stopPropagation(); sfx.tap(); onReply(b, i); }}>{r.label}</button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ Kryssy coaching bubble
export function Coach({ text, action, onAction, position = 'top' }: {
  text: string; action?: string; onAction?: () => void; position?: 'top' | 'bottom';
}) {
  return (
    <div className={`coach ${position}`}>
      <img src={PEOPLE.kryssy.avatar} alt="" />
      <div>
        <p>{text}</p>
        {action && <button className="btn primary small" onClick={onAction}>{action}</button>}
      </div>
    </div>
  );
}
