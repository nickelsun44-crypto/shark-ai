import React from 'react';
import {
  Activity,
  Bot,
  Code2,
  Eye,
  Home,
  MessageSquare,
  Settings,
  ShieldAlert,
  Sparkles,
  TrendingUp,
  Wallet,
  Zap,
} from 'lucide-react';
import { useSharkStore } from '../store/useSharkStore';
import { playCyberBlip } from '../services/soundFx';
import type { NavTab } from '../types/shark';
import { CyberSharkAvatar } from './CyberSharkAvatar';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: React.ComponentType<{ size?: number; className?: string }> }> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'chat', label: 'Chat', icon: MessageSquare },
  { id: 'vision', label: 'Vision & Recorder', icon: Eye },
  { id: 'studio', label: 'Dev, Data & Game', icon: Code2 },
  { id: 'growth', label: 'Growth Hub', icon: TrendingUp },
  { id: 'ops', label: 'Ops & WhatsApp', icon: Wallet },
  { id: 'approvals', label: 'Approvals', icon: ShieldAlert },
  { id: 'skills', label: 'Skills & Memory', icon: Sparkles },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onCloseMobile }) => {
  const activeTab = useSharkStore((s) => s.activeTab);
  const setActiveTab = useSharkStore((s) => s.setActiveTab);
  const approvals = useSharkStore((s) => s.approvals);
  const uiSounds = useSharkStore((s) => s.appearance.uiSounds);
  const persona = useSharkStore((s) => s.persona);

  const pendingCount = approvals.filter((a) => a.status === 'pending').length;

  const handleNav = (id: NavTab) => {
    playCyberBlip(uiSounds, 680, 0.05);
    setActiveTab(id);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[245px] shrink-0 flex-col justify-between border-r border-cyan-500/20 bg-[#050b1d]/95 p-3.5 backdrop-blur-xl transition-transform duration-300 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Brand Header */}
          <div className="mb-4 flex items-center gap-3 rounded-2xl border border-cyan-500/25 bg-cyan-950/20 p-2.5">
            <CyberSharkAvatar size="sm" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-display text-base font-extrabold tracking-wider text-cyan-300">
                  {persona.assistantName}
                </span>
                <Bot size={14} className="text-amber-400" />
              </div>
              <p className="truncate text-[11px] text-slate-300">
                AI Partner • {persona.ownerName}
              </p>
              <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-emerald-400">
                <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                Online • Ready
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNav(item.id)}
                  className={`group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs font-medium transition-all ${
                    isActive
                      ? 'border border-cyan-400/50 bg-gradient-to-r from-cyan-500/25 to-violet-600/20 text-white shadow-[0_0_18px_rgba(6,182,212,0.25)]'
                      : 'border border-transparent text-slate-300 hover:border-cyan-500/20 hover:bg-slate-800/40 hover:text-cyan-200'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon
                      size={16}
                      className={isActive ? 'text-cyan-300' : 'text-slate-400 group-hover:text-cyan-300'}
                    />
                    <span>{item.label}</span>
                  </span>
                  {item.id === 'approvals' && pendingCount > 0 && (
                    <span className="rounded-full bg-rose-500/90 px-1.5 py-0.5 text-[10px] font-bold text-white shadow-[0_0_10px_rgba(244,63,94,0.6)]">
                      {pendingCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Battery Status Card */}
        <div className="mt-4 rounded-2xl border border-cyan-500/25 bg-[#08122d]/80 p-3">
          <div className="flex items-center justify-between text-[11px] font-semibold text-cyan-300">
            <span className="flex items-center gap-1.5">
              <Zap size={13} className="text-amber-400" />
              SHARK CORE
            </span>
            <span className="flex items-center gap-1 text-emerald-400">
              <Activity size={12} /> 100%
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800">
            <div className="h-full w-full animate-pulse rounded-full bg-gradient-to-r from-cyan-400 via-emerald-400 to-violet-500" />
          </div>
          <p className="mt-2 text-[10.5px] font-medium tracking-wide text-slate-300">
            No Leave • No Salary • Just Charge
          </p>
        </div>
      </aside>
    </>
  );
};
