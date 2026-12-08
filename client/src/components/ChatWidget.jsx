import { Fragment, useEffect, useRef, useState } from 'react';

/**
 * Floating "Ask my AI" chat. Questions go to /api/chat, which the Express
 * server forwards to the RAG personal assistant (FastAPI on Render).
 * Lives in Layout, so the conversation survives page changes.
 */
const INTRO = { role: 'assistant', content: "Hi! I'm Ravindar's AI assistant. Ask me about his experience, projects or skills." };
const SUGGESTIONS = ['What does Ravindar do?', 'Tell me about his AI and RAG work', 'What is his tech stack?', 'Where has he worked?'];

// Tiny, safe markdown: **bold**, "- " bullets, paragraphs. No innerHTML.
function inline(text) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? <strong key={i}>{part.slice(2, -2)}</strong> : <Fragment key={i}>{part}</Fragment>);
}
function Rich({ text }) {
  const blocks = [];
  let list = null;
  text.split('\n').forEach((raw) => {
    const line = raw.trim();
    if (/^[-*•]\s+/.test(line)) {
      if (!list) blocks.push((list = []));
      list.push(line.replace(/^[-*•]\s+/, ''));
    } else {
      list = null;
      if (line) blocks.push(line);
    }
  });
  return blocks.map((b, i) => Array.isArray(b)
    ? <ul key={i}>{b.map((li, j) => <li key={j}>{inline(li)}</li>)}</ul>
    : <p key={i}>{inline(b)}</p>);
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([INTRO]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [slow, setSlow] = useState(false);
  const endRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  useEffect(() => {
    // Scroll only the chat body; scrollIntoView would also move the page.
    const body = endRef.current?.parentElement;
    if (open && body) body.scrollTop = body.scrollHeight;
  }, [messages, busy, open]);

  // Wake the Render-hosted assistant as soon as the visitor shows interest.
  const warmed = useRef(false);
  const warm = () => {
    if (warmed.current) return;
    warmed.current = true;
    fetch('/api/chat/warm', { method: 'POST' }).catch(() => {});
  };

  const send = async (text) => {
    const q = (text ?? input).trim();
    if (!q || busy) return;
    const history = messages.filter((m) => m !== INTRO && !m.error).map(({ role, content }) => ({ role, content }));
    setInput('');
    setMessages((m) => [...m, { role: 'user', content: q }]);
    setBusy(true);
    const slowTimer = setTimeout(() => setSlow(true), 6000);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ question: q, history }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Something went wrong. Try again in a moment.');
      setMessages((m) => [...m, { role: 'assistant', content: data.answer }]);
    } catch (err) {
      const msg = err instanceof TypeError ? "I can't reach the server right now. Try again in a moment." : err.message;
      setMessages((m) => [...m, { role: 'assistant', content: msg, error: true }]);
    } finally {
      clearTimeout(slowTimer);
      setSlow(false);
      setBusy(false);
    }
  };

  return (
    <>
      <section className={`chatw${open ? ' is-open' : ''}`} aria-label="Chat with Ravindar's AI assistant" aria-hidden={!open}>
        <header className="chatw__head">
          <span className="chatw__avatar" aria-hidden="true">RC</span>
          <div>
            <strong>Ask my AI</strong>
            <span><i className="dot" /> Answers from my résumé and projects</span>
          </div>
          <button type="button" className="chatw__icon" onClick={() => setOpen(false)} aria-label="Close chat">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 3l10 10M13 3 3 13" /></svg>
          </button>
        </header>

        <div className="chatw__body" aria-live="polite">
          {messages.map((m, i) => (
            <div key={i} className={`cmsg cmsg--${m.role}${m.error ? ' is-err' : ''}`}>
              {m.role === 'assistant' ? <Rich text={m.content} /> : m.content}
            </div>
          ))}
          {messages.length === 1 && (
            <div className="chatw__chips">
              {SUGGESTIONS.map((s) => <button key={s} type="button" onClick={() => send(s)}>{s}</button>)}
            </div>
          )}
          {busy && (
            <div className="cmsg cmsg--assistant cmsg--typing">
              <span className="typing" aria-label="Thinking"><i /><i /><i /></span>
              {slow && <small>Waking up the server, the first answer can take up to 30 seconds…</small>}
            </div>
          )}
          <div ref={endRef} />
        </div>

        <form className="chatw__input" onSubmit={(e) => { e.preventDefault(); send(); }}>
          <input
            ref={inputRef}
            value={input}
            maxLength={500}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about Ravindar…"
            aria-label="Your question"
          />
          <button type="submit" disabled={!input.trim() || busy} aria-label="Send">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" /></svg>
          </button>
        </form>
      </section>

      <button
        type="button"
        className={`chatw__fab${open ? ' is-open' : ''}`}
        onClick={() => { warm(); setOpen((v) => !v); }}
        onPointerEnter={warm}
        aria-expanded={open}
        aria-label={open ? 'Close chat' : 'Ask my AI'}
      >
        {open ? (
          <svg width="20" height="20" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 3l10 10M13 3 3 13" /></svg>
        ) : (
          <>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 4h12v9H8l-4 3z" /></svg>
            <span>Ask my AI</span>
          </>
        )}
      </button>
    </>
  );
}
