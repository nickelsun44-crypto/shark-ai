import React from 'react';
import {
  Globe,
  Menu,
  Mic,
  MicOff,
  PanelRightClose,
  PanelRightOpen,
  ShieldAlert,
  ShieldCheck,
  Video,
} from 'lucide-react';
import { useSharkStore } from '../store/useSharkStore';
import type { NavTab } from '../types/shark';

interface TopHudBarProps {
  onOpenMobileSidebar: () => void;
  micActive: boolean;
  onToggleMic: () => void;
}

const TAB_TITLES: Record<NavTab, string> = {
  home: 'Command Center • Voice & Avatar Hub',
  chat: 'Multi-Turn Neural Chat & Code Renderer',
  vision: 'AI Vision Eye & Video Recording Studio',
  studio: 'Dev, Data (SQL/BI/Excel) & 3D Game Studio',
  growth: 'Digital Marketing • SEO / AEO / GEO & Ads',
  ops: 'Ops Center • WhatsApp Queue & INR (₹) Billing',
  approvals: 'Strict "Mr. NICKEL SUN OK" Security Vault',
  skills: '8-Role Switchboard & Persistent Memory',
  settings: 'System Settings • Gemini API & Webhooks',
};

function formatDuration(sec: number) {
  const m = Math.floor(sec / 60)
    .toString()
    .padStart(2, '0');
  const s = (sec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

export const TopHudBar: React.FC<TopHudBarProps> = ({
  onOpenMobileSidebar,
  micActive,
  onToggleMic,
}) => {
  const activeTab = useSharkStore((s) => s.activeTab);
  const setActiveTab = useSharkStore((s) => s.setActiveTab);
  const inspectorOpen = useSharkStore((s) => s.inspectorOpen);
  const setInspectorOpen = useSharkStore((s) => s.setInspectorOpen);
  const voice = useSharkStore((s) => s.voice);
  const isRecording = useSharkStore((s) => s.isRecording);
  const recordingSeconds = useSharkStore((s) => s.recordingSeconds);
  const approvals = useSharkStore((s) => s.approvals);

  const pendingApprovals = approvals.filter((a) => a.status === 'pending').length;

  return (
    <header className="shark-glass sticky top-0 z-30 flex items-center justify-between gap-3 rounded-2xl px-4 py-2.5">
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onOpenMobileSidebar}
          className="rounded-lg border border-cyan-500/30 p-1.5 text-cyan-300 hover:bg-cyan-500/15 lg:hidden"
          aria-label="Open Navigation"
        >
          <Menu size={18} />
        </button>
        <div className="min-w-0">
          <h1 className="font-display truncate text-sm font-bold tracking-wide text-white sm:text-base">
            {TAB_TITLES[activeTab]}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
            <span className="flex items-center gap-1 text-cyan-300">
              <Globe size={11} /> {voice.language}
            </span>
            <span>•</span>
            {voice.ownerVoiceVerified ? (
              <span className="flex items-center gap-1 text-emerald-400">
                <ShieldCheck size={11} /> Mr. NICKEL SUN Verified
              </span>
            ) : (
              <span className="text-amber-300/90">Standard Session</span>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {isRecording && (
          <button
            onClick={() => setActiveTab('vision')}
            className="flex items-center gap-1.5 rounded-full border border-rose-500/60 bg-rose-500/20 px-2.5 py-1 text-xs font-bold text-rose-300 animate-pulse"
          >
            <Video size={13} />
            REC {formatDuration(recordingSeconds)}
          </button>
        )}

        <button
          onClick={onToggleMic}
          title="Toggle Microphone (Ctrl+M)"
          className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
            micActive
              ? 'border-cyan-400 bg-cyan-500/25 text-cyan-200 shadow-[0_0_16px_rgba(6,182,212,0.4)]'
              : 'border-slate-700 bg-slate-900/70 text-slate-300 hover:border-cyan-500/40'
          }`}
        >
          {micActive ? <Mic size={14} className="animate-pulse text-cyan-300" /> : <MicOff size={14} />}
          <span className="hidden sm:inline">{micActive ? 'Listening' : 'Mic Off'}</span>
        </button>

        <button
          onClick={() => setActiveTab('approvals')}
          className={`relative flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
            pendingApprovals > 0
              ? 'border-amber-400/60 bg-amber-500/15 text-amber-300 hover:bg-amber-500/25'
              : 'border-slate-700 bg-slate-900/70 text-slate-300'
          }`}
        >
          <ShieldAlert size={14} />
          <span className="hidden md:inline">Approvals</span>
          {pendingApprovals > 0 && (
            <span className="rounded-full bg-rose-500 px-1.5 text-[10px] font-bold text-white">
              {pendingApprovals}
            </span>
          )}
        </button>

        <button
          onClick={() => setInspectorOpen(!inspectorOpen)}
          title="Toggle Appearance & Live Controls"
          className="rounded-xl border border-cyan-500/30 bg-slate-900/70 p-1.5 text-cyan-300 hover:bg-cyan-500/15"
        >
          {inspectorOpen ? <PanelRightClose size={16} /> : <PanelRightOpen size={16} />}
        </button>
      </div>
    </header>
  );
};
