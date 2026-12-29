import React, { useRef, useState } from 'react';
import { Check, Copy, Paperclip, Send, Trash2 } from 'lucide-react';
import { useSharkStore } from '../store/useSharkStore';

interface ChatModuleProps {
  onExecutePrompt: (text: string, imageBase64?: string) => void;
}

const CodeBlock: React.FC<{ lang: string; code: string }> = ({ lang, code }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="my-2 overflow-hidden rounded-xl border border-cyan-500/30 bg-[#040918]">
      <div className="flex items-center justify-between border-b border-cyan-500/20 bg-cyan-950/30 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-cyan-300">
        <span>{lang || 'code'}</span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 rounded px-2 py-0.5 text-slate-300 hover:bg-cyan-500/20"
        >
          {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="font-mono-code overflow-x-auto p-3 text-xs leading-relaxed text-cyan-100">
        <code>{code}</code>
      </pre>
    </div>
  );
};

function renderFormattedMessage(text: string) {
  const segments = text.split(/```(\w*)\n([\s\S]*?)```/g);
  const nodes: React.ReactNode[] = [];
  for (let i = 0; i < segments.length; i += 3) {
    const prose = segments[i];
    if (prose) {
      nodes.push(
        <p key={`p-${i}`} className="whitespace-pre-line text-sm leading-relaxed">
          {prose}
        </p>
      );
    }
    if (i + 2 < segments.length) {
      nodes.push(<CodeBlock key={`c-${i}`} lang={segments[i + 1]} code={segments[i + 2].trim()} />);
    }
  }
  return nodes;
}

export const ChatModule: React.FC<ChatModuleProps> = ({ onExecutePrompt }) => {
  const messages = useSharkStore((s) => s.messages);
  const clearMessages = useSharkStore((s) => s.clearMessages);
  const [input, setInput] = useState('');
  const [img, setImg] = useState<string | undefined>(undefined);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleSend = () => {
    if (!input.trim() && !img) return;
    onExecutePrompt(input.trim() || 'Analyse this image', img);
    setInput('');
    setImg(undefined);
  };

  return (
    <div className="shark-glass flex h-full flex-col rounded-3xl p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between border-b border-cyan-500/20 pb-3">
        <div>
          <h2 className="font-display text-sm font-bold text-cyan-300">
            SHARK NEURAL CHAT & CODE RENDERER
          </h2>
          <p className="text-xs text-slate-400">
            Supports Python, SQL, Power BI DAX, Excel VBA, Java, JS, Rust & Tanglish/Tamil/English
          </p>
        </div>
        <button
          onClick={clearMessages}
          className="flex items-center gap-1 rounded-xl border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-xs text-rose-300 hover:bg-rose-500/20"
        >
          <Trash2 size={13} /> Clear
        </button>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto pr-1">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                m.role === 'user'
                  ? 'border border-amber-400/30 bg-amber-500/10 text-amber-50'
                  : 'border border-cyan-500/30 bg-[#081533]/85 text-slate-100'
              }`}
            >
              <div className="mb-1 flex items-center justify-between gap-4 text-[10px] font-semibold uppercase tracking-wider">
                <span className={m.role === 'user' ? 'text-amber-300' : 'text-cyan-300'}>
                  {m.role === 'user' ? 'Mr. NICKEL SUN' : 'SHARK AI'}
                </span>
                <span className="text-slate-400">{m.timestamp}</span>
              </div>
              {renderFormattedMessage(m.content)}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3 flex items-center gap-2 border-t border-cyan-500/20 pt-3">
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            const r = new FileReader();
            r.onload = () => typeof r.result === 'string' && setImg(r.result);
            r.readAsDataURL(f);
          }}
        />
        <button
          onClick={() => fileRef.current?.click()}
          className="rounded-xl border border-slate-700 bg-slate-900/70 p-2.5 text-slate-300 hover:border-cyan-400"
        >
          <Paperclip size={16} />
        </button>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder={img ? 'Image attached — add your prompt...' : 'Type your command for SHARK...'}
          className="flex-1 rounded-xl border border-cyan-500/30 bg-[#050b1d]/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-cyan-400 focus:outline-none"
        />
        <button
          onClick={handleSend}
          className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 px-4 py-2.5 text-xs font-bold text-white"
        >
          <Send size={14} /> Send
        </button>
      </div>
    </div>
  );
};
