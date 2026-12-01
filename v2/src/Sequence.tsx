import { useEffect, useState } from 'react';
import { sfx } from './audio';
import { Bubble, ChatView, Clip } from './components';
import { Node, SEQUENCES, Speaker } from './data';

type Props = {
  id: string;
  onMsg: (thread: 'group' | 'kryssy', from: Speaker, text: string) => void;
  onDone: () => void;
};

const isChat = (n?: Node) => n?.k === 'msg' || n?.k === 'choice';
const typingMs = (text: string) => 650 + Math.min(1400, text.length * 18);

export function Sequence({ id, onMsg, onDone }: Props) {
  const nodes = SEQUENCES[id];
  const [i, setI] = useState(0);
  const [log, setLog] = useState<Bubble[]>([]);
  const [typing, setTyping] = useState<string | null>(null);
  const [waiting, setWaiting] = useState(false); // chat finished, waiting for "Continue"
  const [choiceUsed, setChoiceUsed] = useState(-1);
  const node = nodes[i];
  const next = () => {
    if (i + 1 >= nodes.length) onDone();
    else setI(i + 1);
  };

  // reset chat log when the thread changes
  const thread = isChat(node) ? (node as Extract<Node, { thread: string }>).thread : null;
  const [logThread, setLogThread] = useState<string | null>(null);
  useEffect(() => {
    if (thread && thread !== logThread) { setLog([]); setLogThread(thread); }
  }, [thread, logThread]);

  const say = (from: Speaker, text: string, th: 'group' | 'kryssy') => {
    setLog((l) => [...l, { from, text }]);
    onMsg(th, from, text);
    if (from !== 'you') sfx.message();
  };

  useEffect(() => {
    if (!node || node.k !== 'msg') return;
    const text = node.text;
    setTyping(node.from);
    const t = setTimeout(() => {
      setTyping(null);
      say(node.from, text, node.thread);
      const nxt = nodes[i + 1];
      if (isChat(nxt) && (nxt as Extract<Node, { thread: string }>).thread === node.thread) setTimeout(next, 250);
      else setWaiting(true);
    }, typingMs(text));
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i]);

  useEffect(() => {
    if (node?.k !== 'card') return;
    const t = setTimeout(next, 2600);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i]);

  if (!node) return null;

  if (node.k === 'clip') return <Clip key={i} lineId={node.line} onDone={next} />;

  if (node.k === 'card') return (
    <div className="title-card" onClick={next}>
      {node.image && <img src={node.image} alt="" className="title-card-img kenburns" />}
      <div className="title-card-text">
        <h1>{node.title}</h1>
        {node.sub && <p>{node.sub}</p>}
      </div>
    </div>
  );

  const choose = (idx: number) => {
    if (node.k !== 'choice') return;
    const o = node.options[idx];
    say('you', o.label, node.thread);
    setChoiceUsed(i);
    const replies = o.reply ?? [];
    let t = 400;
    replies.forEach((r, n) => {
      setTimeout(() => setTyping(r.from), t);
      t += typingMs(r.text);
      setTimeout(() => {
        setTyping(null);
        say(r.from, r.text, node.thread);
        if (n === replies.length - 1) {
          const nxt = nodes[i + 1];
          if (isChat(nxt) && (nxt as Extract<Node, { thread: string }>).thread === node.thread) setTimeout(next, 400);
          else setWaiting(true);
        }
      }, t);
      t += 300;
    });
    if (!replies.length) next();
  };

  return (
    <div className="seq-chat">
      <ChatView
        thread={node.thread}
        messages={log}
        typing={typing}
        choices={node.k === 'choice' && choiceUsed !== i && !typing ? node.options : null}
        onChoose={choose}
        footer={waiting ? (
          <button className="btn primary wide" onClick={() => { setWaiting(false); next(); }}>Continue</button>
        ) : null}
      />
    </div>
  );
}
