import React, { useRef, useState } from 'react';
import {
  Camera,
  Database,
  Gamepad2,
  MessageCircle,
  Mic,
  Monitor,
  Music,
  Paperclip,
  Send,
  Sparkles,
  Square,
  Video,
} from 'lucide-react';
import { CyberSharkAvatar } from '../components/CyberSharkAvatar';
import { useSharkStore } from '../store/useSharkStore';
import { playCyberBlip } from '../services/soundFx';

interface HomeModuleProps {
  onExecutePrompt: (text: string, imageBase64?: string) => void;
  micActive: boolean;
  onToggleMic: () => void;
  audioLevel: number;
}

export const HomeModule: React.FC<HomeModuleProps> = ({
  onExecutePrompt,
  micActive,
  onToggleMic,
  audioLevel,
}) => {
  const sharkState = useSharkStore((s) => s.sharkState);
  const liveTranscript = useSharkStore((s) => s.liveTranscript);
  const lastSharkReply = useSharkStore((s) => s.lastSharkReply);
  const setActiveTab = useSharkStore((s) => s.setActiveTab);
  const setStudioModeSeed = useSharkStore((s) => s.setStudioModeSeed);
  const uiSounds = useSharkStore((s) => s.appearance.uiSounds);

  const [inputText, setInputText] = useState('');
  const [attachedImage, setAttachedImage] = useState<string | undefined>(undefined);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleSend = () => {
    const trimmed = inputText.trim();
    if (!trimmed && !attachedImage) return;
    playCyberBlip(uiSounds, 740, 0.06);
    onExecutePrompt(trimmed || 'Analyse this attached image', attachedImage);
    setInputText('');
    setAttachedImage(undefined);
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAttachedImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const quickChips = [
    {
      label: 'Unnai pathi sollu',
      icon: Sparkles,
      action: () => onExecutePrompt('Unnai pathi sollu'),
    },
    {
      label: 'Camera Open & Analyse',
      icon: Camera,
      action: () => {
        setActiveTab('vision');
        onExecutePrompt('Camera open panni analyse pannu');
      },
    },
    {
      label: 'Start Video Recording',
      icon: Video,
      action: () => {
        setActiveTab('vision');
        onExecutePrompt('Video record pannu');
      },
    },
    {
      label: 'Build 3D Game',
      icon: Gamepad2,
      action: () => {
        setStudioModeSeed('game');
        setActiveTab('studio');
      },
    },
    {
      label: 'Power BI / SQL Helper',
      icon: Database,
      action: () => {
        setStudioModeSeed('data');
        setActiveTab('studio');
      },
    },
    {
      label: 'Draft WhatsApp Reply',
      icon: MessageCircle,
      action: () => setActiveTab('ops'),
    },
    {
      label: 'Paattu Paadu',
      icon: Music,
      action: () => onExecutePrompt('Paattu Paadu'),
    },
  ];

  return (
    <div className="flex h-full flex-col justify-between gap-4">
      {/* Centerpiece Avatar & Transcript */}
      <div className="shark-glass relative flex flex-1 flex-col items-center justify-center overflow-hidden rounded-3xl p-5 sm:p-7">
        <div className="mb-2 flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-950/40 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-cyan-300">
          <span
            className={`h-2 w-2 rounded-full ${
              sharkState === 'recording'
                ? 'bg-rose-500 animate-ping'
                : sharkState === 'speaking'
                  ? 'bg-violet-400 animate-pulse'
                  : sharkState === 'listening'
                    ? 'bg-cyan-400 animate-pulse'
                    : 'bg-emerald-400'
            }`}
          />
          SHARK STATE: {sharkState}
        </div>

        <CyberSharkAvatar size="lg" state={sharkState} audioLevel={audioLevel} />

        {/* Live Streaming Transcript Card */}
        <div className="mt-4 w-full max-w-2xl space-y-2.5 rounded-2xl border border-cyan-500/25 bg-[#060f26]/85 p-4 shadow-inner">
          <div className="flex items-start gap-2 text-xs">
            <span className="shrink-0 rounded-md bg-amber-500/20 px-2 py-0.5 font-semibold text-amber-300">
              Mr. NICKEL SUN
            </span>
            <p className="text-slate-200">{liveTranscript}</p>
          </div>
          <div className="border-t border-cyan-500/15 pt-2.5 flex items-start gap-2 text-xs sm:text-sm">
            <span className="shrink-0 rounded-md bg-cyan-500/20 px-2 py-0.5 font-display text-[11px] font-bold text-cyan-300">
              SHARK
            </span>
            <p className="whitespace-pre-line leading-relaxed text-slate-100">{lastSharkReply}</p>
          </div>
        </div>

        {/* Quick Command Chips */}
        <div className="mt-4 flex max-w-3xl flex-wrap items-center justify-center gap-2">
          {quickChips.map((chip) => {
            const Icon = chip.icon;
            return (
              <button
                key={chip.label}
                onClick={() => {
                  playCyberBlip(uiSounds, 700, 0.05);
                  chip.action();
                }}
                className="flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-[#0b193d]/80 px-3 py-1.5 text-xs font-medium text-cyan-200 transition hover:border-cyan-400 hover:bg-cyan-500/20 hover:shadow-[0_0_15px_rgba(6,182,212,0.3)]"
              >
                <Icon size={13} className="text-cyan-400" />
                {chip.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Floating Bottom Command Bar */}
      <div className="shark-glass-strong flex flex-col gap-2 rounded-2xl p-3">
        {attachedImage && (
          <div className="flex items-center justify-between rounded-xl border border-cyan-500/30 bg-cyan-950/30 px-3 py-1.5 text-xs text-cyan-200">
            <span>Image attached for multimodal analysis</span>
            <button
              onClick={() => setAttachedImage(undefined)}
              className="text-rose-400 hover:underline"
            >
              Remove
            </button>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFile}
          />
          <button
            onClick={() => fileRef.current?.click()}
            title="Attach Image"
            className="rounded-xl border border-slate-700 bg-slate-900/70 p-2.5 text-slate-300 hover:border-cyan-400 hover:text-cyan-300"
          >
            <Paperclip size={16} />
          </button>

          <button
            onClick={onToggleMic}
            title="Push-to-Talk / Continuous Mic (Ctrl+M)"
            className={`rounded-xl border p-2.5 transition ${
              micActive
                ? 'border-cyan-400 bg-cyan-500/25 text-cyan-200'
                : 'border-slate-700 bg-slate-900/70 text-slate-300 hover:border-cyan-400'
            }`}
          >
            {micActive ? <Square size={16} className="text-rose-400" /> : <Mic size={16} />}
          </button>

          <button
            onClick={() => setActiveTab('vision')}
            title="Quick Screen Share / Vision"
            className="rounded-xl border border-slate-700 bg-slate-900/70 p-2.5 text-slate-300 hover:border-cyan-400 hover:text-cyan-300"
          >
            <Monitor size={16} />
          </button>

          <button
            onClick={() => {
              setActiveTab('vision');
              onExecutePrompt('Video record pannu');
            }}
            title="Quick Record Video (Ctrl+R)"
            className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-2.5 text-rose-300 hover:bg-rose-500/25"
          >
            <Video size={16} />
          </button>

          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSend();
            }}
            placeholder='Ask SHARK in Tanglish, Tamil, or English... (e.g. "SQL query ezhudhu")'
            className="min-w-[180px] flex-1 rounded-xl border border-cyan-500/25 bg-[#050b1d]/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-cyan-400 focus:outline-none"
          />

          <button
            onClick={handleSend}
            className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 px-4 py-2.5 text-xs font-bold text-white shadow-[0_0_20px_rgba(6,182,212,0.4)] hover:brightness-110"
          >
            <Send size={15} />
            Send
          </button>
        </div>
      </div>
    </div>
  );
};
