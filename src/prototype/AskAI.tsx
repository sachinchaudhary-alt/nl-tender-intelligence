import { useEffect, useRef, useState, type FormEvent, type PointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router-dom';
import { Icon } from './UI';
import { useTheme } from './ThemeContext';
import { answerDemoQuestion, type DemoAnswer } from './askAiDemo';
import { workbookBidders, workbookSourceHref } from './workbook';
import './ask-ai.css';

type Message = { id: number; question: string; answer: DemoAnswer };
const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), Math.max(min, max));
const keepInView = (point: { x: number; y: number }, width: number, height: number) => ({ x: clamp(point.x, 8, width - 64), y: clamp(point.y, 8, height - 64) });
export function AskAI() {
  const location = useLocation();
  const routeBidder = new URLSearchParams(location.search).get('bidder') ?? new URLSearchParams(location.search).get('presentation');
  const [open, setOpen] = useState(false);
  const [selection, setSelection] = useState({ routeBidder, bidderId: workbookBidders.some((b) => b.id === routeBidder) ? routeBidder! : workbookBidders[0].id });
  if (selection.routeBidder !== routeBidder) setSelection({ routeBidder, bidderId: workbookBidders.some((b) => b.id === routeBidder) ? routeBidder! : selection.bidderId });
  const bidderId = selection.bidderId;
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const launcher = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const sequence = useRef(0);
  const [viewport, setViewport] = useState(() => ({ width: window.innerWidth, height: window.innerHeight }));
  const [position, setPosition] = useState(() => keepInView({ x: window.innerWidth - 80, y: window.innerHeight - 152 }, window.innerWidth, window.innerHeight));
  const drag = useRef<{ pointer: number; startX: number; startY: number; x: number; y: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const [dragging, setDragging] = useState(false);
  useEffect(() => {
    const resize = () => {
      setViewport({ width: window.innerWidth, height: window.innerHeight });
      setPosition((point) => keepInView(point, window.innerWidth, window.innerHeight));
    };
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);
  const startDrag = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0 || !event.isPrimary) return;
    suppressClick.current = false;
    drag.current = { pointer: event.pointerId, startX: event.clientX, startY: event.clientY, ...position, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const moveDrag = (event: PointerEvent<HTMLButtonElement>) => {
    const current = drag.current;
    if (!current || current.pointer !== event.pointerId) return;
    const dx = event.clientX - current.startX, dy = event.clientY - current.startY;
    if (!current.moved && Math.hypot(dx, dy) < 5) return;
    current.moved = true;
    setDragging(true);
    setPosition(keepInView({ x: current.x + dx, y: current.y + dy }, viewport.width, viewport.height));
  };
  const endDrag = (event: PointerEvent<HTMLButtonElement>) => {
    if (drag.current?.pointer !== event.pointerId) return;
    suppressClick.current = drag.current.moved;
    drag.current = null;
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  };
  const panelWidth = Math.min(480, viewport.width - 32);
  const beside = position.x >= panelWidth + 20 || viewport.width - position.x - 56 >= panelWidth + 20;
  const above = position.y - 28 >= viewport.height - position.y - 84;
  const panelHeight = Math.min(740, beside ? viewport.height - 32 : Math.max(120, above ? position.y - 28 : viewport.height - position.y - 84));
  const panelLeft = clamp(beside ? (position.x >= panelWidth + 20 ? position.x - panelWidth - 12 : position.x + 68) : position.x + 56 - panelWidth, 16, viewport.width - panelWidth - 16);
  const panelTop = clamp(beside ? position.y + 56 - panelHeight : above ? position.y - panelHeight - 12 : position.y + 68, 16, viewport.height - panelHeight - 16);
  const { theme } = useTheme();
  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener('open-ask-ai', show);
    return () => window.removeEventListener('open-ask-ai', show);
  }, []);
  useEffect(() => { if (open) input.current?.focus(); }, [open]);
  useEffect(() => { if (open) end.current?.scrollIntoView({ block: 'nearest' }); }, [messages, open]);
  const close = () => { setOpen(false); launcher.current?.focus(); };
  const ask = async (value: string) => {
    const text = value.trim();
    if (!text || busy) return;
    setQuestion(''); setError(''); setBusy(true);
    try {
      const answer = await answerDemoQuestion(text, bidderId);
      setMessages((prev) => [...prev, { id: ++sequence.current, question: text, answer }]);
    } catch { setError('The demo answer could not be prepared. Please try again.'); setQuestion(text); }
    finally { setBusy(false); input.current?.focus(); }
  };
  const submit = (event: FormEvent) => { event.preventDefault(); void ask(question); };
  return createPortal(<div className="ask-ai-widget" style={{ left: position.x, top: position.y }}>
    {open && <section id="ask-ai-panel" role="dialog" aria-modal="false" aria-labelledby="ask-ai-title" className="ask-ai-panel" style={{ left: panelLeft, top: panelTop, width: panelWidth, height: panelHeight }} onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } }}>
      <header className="ask-ai-heading"><div><h2 id="ask-ai-title"><Icon name="ai" /> Ask AI <span>Demo</span></h2><p>Tender Evaluation Assistant</p></div><button className="button icon-only" onClick={close} aria-label="Close Ask AI" title="Close"><Icon name="close" /></button></header>
      <div className="ask-ai-context"><label htmlFor="ask-ai-bidder">Workbook bidder</label><select id="ask-ai-bidder" value={bidderId} onChange={(e) => setSelection({ routeBidder, bidderId: e.target.value })}>{workbookBidders.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select><p>LT cables · tender_34a048723267</p><p>Prepared workbook answers · No live AI or file analysis</p></div>
      <div className="ask-ai-messages" tabIndex={0} aria-label="Ask AI conversation">
        {!messages.length && <div className="ask-ai-welcome"><Icon name="ai" size={28} /><h3>Explore the evaluation</h3><p>Ask about a bidder, requirement, missing evidence or comparison. Each available answer links to its Excel record.</p></div>}
        {messages.map((m) => <article className="ask-ai-exchange" key={m.id}><p className="ask-ai-question"><strong>You</strong>{m.question}</p><div className="ask-ai-answer"><strong>Demo answer · Workbook sample</strong><p>{m.answer.text}</p>{m.answer.sources.length > 0 && <div className="ask-ai-sources"><strong>Source records · bid_evaluation (3).xlsx</strong>{m.answer.sources.map((source) => <details key={`${source.bidderId}-${source.cells}`}><summary>{source.label}<span>{source.cells}</span></summary><p>{source.text}</p>{source.requirement && <a href={workbookSourceHref(source.bidderId, source.requirement, theme)} target="_blank" rel="noopener noreferrer">Open evidence reference (new tab)</a>}</details>)}</div>}</div></article>)}
        <div ref={end} />
      </div>
      <div className="ask-ai-prompts" aria-label="Example questions">{['Summarise bidder', 'Compare bidders', 'Show missing evidence', 'Draft a clarification'].map((q) => <button className="button" disabled={busy} key={q} onClick={() => void ask(q)}>{q}</button>)}</div>
      <form className="ask-ai-form" onSubmit={submit}><label htmlFor="ask-ai-question">Your question</label><div><textarea id="ask-ai-question" ref={input} rows={2} maxLength={1200} placeholder="Ask about EMD, turnover, R3…" value={question} onChange={(e) => setQuestion(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void ask(question); } }} /><button className="button primary" type="submit" disabled={!question.trim() || busy}>Send<Icon name="right" /></button></div>{error && <p role="alert">{error}</p>}<div className="ask-ai-footnote"><span>Final decisions remain with the committee.</span><button type="button" className="text-button" disabled={!messages.length} onClick={() => { setMessages([]); setError(''); input.current?.focus(); }}>Clear chat</button></div><p className="sr-only" role="status">{messages.length ? `Answer ready. ${messages[messages.length - 1].answer.text}` : ''}</p></form>
    </section>}
    <p id="ask-ai-move-help" className="sr-only">Drag to move. With keyboard focus, use arrow keys to move, Enter to open, or Escape to close.</p>
    <button ref={launcher} className="button primary ask-ai-launcher" data-dragging={dragging} aria-describedby="ask-ai-move-help" aria-label={open ? 'Close Ask AI demo' : 'Open Ask AI demo'} title="Ask AI · Drag to move" aria-expanded={open} aria-controls="ask-ai-panel" onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag} onKeyDown={(e) => {
      const directions: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      const direction = directions[e.key];
      if (direction) { e.preventDefault(); suppressClick.current = false; const step = e.shiftKey ? 40 : 16; setPosition((point) => keepInView({ x: point.x + direction[0] * step, y: point.y + direction[1] * step }, viewport.width, viewport.height)); }
      if (e.key === 'Escape' && open) close();
    }} onClick={() => { if (suppressClick.current) { suppressClick.current = false; return; } if (open) close(); else setOpen(true); }}><Icon name="ai" size={24} /><span>Ask AI</span></button>
  </div>, document.body);
}
