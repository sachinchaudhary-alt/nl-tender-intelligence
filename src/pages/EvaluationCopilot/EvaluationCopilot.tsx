import { useEffect, useRef, useState } from 'react';
import { Send, Sparkles, FileText } from 'lucide-react';
import { Card } from '@/components/common/Card';
import { OutcomeBadge, CertaintyTag } from '@/components/common/StatusBadge';
import { copilotService } from '@/services/copilotService';
import { BIDDERS } from '@/mocks/tenderData';
import { useAppState } from '@/hooks/useAppState';
import type { CopilotMessage } from '@/types/domain';

const suggestedQuestions = [
  'Why was M/s Beta Industries Ltd disqualified?',
  'Which PQR requirements are not satisfied by this bidder?',
  'Show all technical requirements marked for review.',
  'Does the bidder meet the minimum warranty requirement?',
  'Which documents support the 92% compliance score?',
  'Are there any historical LDs imposed on this supplier?',
  'Compare Alpha Engineering and Gamma Power Corp.',
  'Which requirements lack sufficient documentary evidence?',
  'Summarize the major risks requiring committee attention.',
];

export function EvaluationCopilot() {
  const { selectedBidderId, setSelectedBidderId, copilotPrefill, setCopilotPrefill } = useAppState();
  const bidder = BIDDERS.find((b) => b.id === selectedBidderId) ?? BIDDERS[0];
  const [messages, setMessages] = useState<CopilotMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: `Hello — I'm the Evaluation Copilot for ${bidder.name} on this pilot tender. Ask me about requirements, evidence, compliance scores, or supplier history. I'll always cite the source document and page, and I'll say so if something isn't in the indexed evidence.`,
      at: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (copilotPrefill) {
      setInput(copilotPrefill);
      setCopilotPrefill(null);
    }
  }, [copilotPrefill, setCopilotPrefill]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function send(text?: string) {
    const q = (text ?? input).trim();
    if (!q || busy) return;
    const userMsg: CopilotMessage = { id: crypto.randomUUID(), role: 'user', text: q, at: new Date().toISOString() };
    setMessages((m) => [...m, userMsg]);
    setInput('');
    setBusy(true);
    const reply = await copilotService.ask(q);
    setMessages((m) => [...m, reply]);
    setBusy(false);
  }

  return (
    <div className="grid grid-cols-[1fr_280px] gap-5 h-[calc(100vh-7.5rem)]">
      <Card className="flex flex-col overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Sparkles size={15} />
            </div>
            <div>
              <div className="text-[13px] font-semibold text-slate-900">Evaluation Copilot</div>
              <div className="text-[11px] text-slate-400">Context: {bidder.name}</div>
            </div>
          </div>
          <select
            value={bidder.id}
            onChange={(e) => setSelectedBidderId(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[12px] font-medium text-slate-700 outline-none focus:border-primary"
          >
            {BIDDERS.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {messages.map((m) => (
            <MessageBubble key={m.id} message={m} />
          ))}
          {busy && (
            <div className="flex items-center gap-2 text-[12px] text-slate-400">
              <span className="flex gap-1">
                <Dot /> <Dot delay="150ms" /> <Dot delay="300ms" />
              </span>
              Retrieving evidence…
            </div>
          )}
          <div ref={endRef} />
        </div>

        <div className="border-t border-slate-100 p-3.5">
          <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 focus-within:border-primary focus-within:bg-white">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && send()}
              placeholder="Ask about requirements, evidence, or compliance…"
              className="flex-1 bg-transparent text-[13px] outline-none"
            />
            <button
              onClick={() => send()}
              disabled={busy}
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white disabled:opacity-40"
            >
              <Send size={14} />
            </button>
          </div>
        </div>
      </Card>

      <Card className="overflow-y-auto">
        <div className="border-b border-slate-100 px-4 py-3.5 text-[13px] font-semibold text-slate-800">
          Suggested Questions
        </div>
        <div className="p-3 space-y-2">
          {suggestedQuestions.map((q) => (
            <button
              key={q}
              onClick={() => send(q)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-left text-[12px] text-slate-600 hover:border-primary hover:bg-blue-50/40 hover:text-primary transition-colors"
            >
              {q}
            </button>
          ))}
        </div>
      </Card>
    </div>
  );
}

function MessageBubble({ message }: { message: CopilotMessage }) {
  const isUser = message.role === 'user';
  return (
    <div className={isUser ? 'flex justify-end' : 'flex justify-start'}>
      <div className={isUser ? 'max-w-[80%]' : 'max-w-[90%] w-full'}>
        <div
          className={
            isUser
              ? 'rounded-2xl bg-primary text-white px-4 py-2.5 text-[13px]'
              : 'rounded-2xl bg-slate-50 border border-slate-200 px-4 py-3 text-[13px] text-slate-800'
          }
        >
          {message.text}
        </div>
        {message.citations && message.citations.length > 0 && (
          <div className="mt-2 space-y-1.5">
            {message.citations.map((c, i) => (
              <div key={i} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px]">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 font-medium text-slate-600">
                    <FileText size={11} className="text-slate-400" /> {c.document}, {c.page}
                  </span>
                  <div className="flex items-center gap-2">
                    <OutcomeBadge outcome={c.outcome} />
                    <CertaintyTag certainty={c.certainty} />
                  </div>
                </div>
                <div className="mt-1 text-slate-500">{c.evidence}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Dot({ delay = '0ms' }: { delay?: string }) {
  return (
    <span
      className="h-1.5 w-1.5 rounded-full bg-slate-300 animate-bounce"
      style={{ animationDelay: delay }}
    />
  );
}
