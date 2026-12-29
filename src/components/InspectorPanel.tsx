import React from 'react';
import { Palette, ShieldCheck, Sliders, Upload, Volume2, Waves } from 'lucide-react';
import { THEME_PALETTES, useSharkStore } from '../store/useSharkStore';
import type { LanguageMode, SharkAvatarStyle, ThemePreset } from '../types/shark';

export const InspectorPanel: React.FC = () => {
  const inspectorOpen = useSharkStore((s) => s.inspectorOpen);
  const appearance = useSharkStore((s) => s.appearance);
  const updateAppearance = useSharkStore((s) => s.updateAppearance);
  const voice = useSharkStore((s) => s.voice);
  const updateVoice = useSharkStore((s) => s.updateVoice);

  if (!inspectorOpen) return null;

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateAppearance({
          customAvatarUrl: reader.result,
          avatarStyle: 'custom-image',
        });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <aside className="shark-glass hidden w-[300px] shrink-0 flex-col gap-4 overflow-y-auto rounded-2xl p-4 xl:flex">
      <div className="flex items-center justify-between border-b border-cyan-500/20 pb-2.5">
        <span className="font-display text-xs font-bold tracking-wider text-cyan-300">
          APPEARANCE & LIVE CONTROLS
        </span>
        <Sliders size={14} className="text-cyan-400" />
      </div>

      {/* Theme Swatches */}
      <section className="space-y-2">
        <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
          <Palette size={13} className="text-cyan-400" /> Theme Swatches
        </label>
        <div className="grid grid-cols-5 gap-2">
          {(Object.keys(THEME_PALETTES) as ThemePreset[]).map((key) => {
            const p = THEME_PALETTES[key];
            const active = appearance.theme === key;
            return (
              <button
                key={key}
                onClick={() => updateAppearance({ theme: key })}
                title={p.label}
                className={`flex h-9 items-center justify-center rounded-xl border transition ${
                  active ? 'border-white scale-105 shadow-lg' : 'border-slate-700 opacity-80 hover:opacity-100'
                }`}
                style={{
                  background: `linear-gradient(135deg, ${p.primary}, ${p.secondary})`,
                }}
              />
            );
          })}
        </div>
        <p className="text-[11px] text-slate-400">
          Active: <span className="text-cyan-300">{THEME_PALETTES[appearance.theme].label}</span>
        </p>
      </section>

      {/* Shark Avatar Customizer */}
      <section className="space-y-2.5 border-t border-cyan-500/15 pt-3">
        <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
          <Waves size={13} className="text-cyan-400" /> Shark Avatar Customizer
        </label>
        <div className="grid grid-cols-3 gap-1.5">
          {(
            [
              { id: 'cyber-svg', label: 'Cyber' },
              { id: 'hologram-svg', label: 'Holo' },
              { id: 'custom-image', label: 'Custom' },
            ] as Array<{ id: SharkAvatarStyle; label: string }>
          ).map((opt) => (
            <button
              key={opt.id}
              onClick={() => updateAppearance({ avatarStyle: opt.id })}
              className={`rounded-lg border px-2 py-1.5 text-[11px] font-medium transition ${
                appearance.avatarStyle === opt.id
                  ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                  : 'border-slate-700 bg-slate-900/60 text-slate-400'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-cyan-500/40 bg-cyan-950/20 py-1.5 text-[11px] text-cyan-300 hover:bg-cyan-950/40">
          <Upload size={12} /> Upload Custom Shark PNG
          <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
        </label>

        <div className="space-y-1">
          <div className="flex justify-between text-[11px] text-slate-400">
            <span>Glow Intensity</span>
            <span>{appearance.glowIntensity}%</span>
          </div>
          <input
            type="range"
            min={20}
            max={100}
            value={appearance.glowIntensity}
            onChange={(e) => updateAppearance({ glowIntensity: Number(e.target.value) })}
            className="w-full accent-cyan-400"
          />
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-[11px] text-slate-400">
            <span>Sonar Ring Speed</span>
            <span>{appearance.sonarSpeed.toFixed(1)}x</span>
          </div>
          <input
            type="range"
            min={0.5}
            max={2.5}
            step={0.1}
            value={appearance.sonarSpeed}
            onChange={(e) => updateAppearance({ sonarSpeed: Number(e.target.value) })}
            className="w-full accent-cyan-400"
          />
        </div>

        <label className="flex items-center justify-between text-xs text-slate-300">
          <span>Particle Density</span>
          <input
            type="checkbox"
            checked={appearance.particleDensity}
            onChange={(e) => updateAppearance({ particleDensity: e.target.checked })}
            className="accent-cyan-400"
          />
        </label>
      </section>

      {/* Voice Assistant Controls */}
      <section className="space-y-2.5 border-t border-cyan-500/15 pt-3">
        <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
          <Volume2 size={13} className="text-cyan-400" /> Voice Assistant Controls
        </label>

        <label className="flex items-center justify-between text-xs text-slate-300">
          <span>Wake Word (&quot;{voice.wakeWord}&quot;)</span>
          <input
            type="checkbox"
            checked={voice.wakeWordEnabled}
            onChange={(e) => updateVoice({ wakeWordEnabled: e.target.checked })}
            className="accent-cyan-400"
          />
        </label>

        <label className="flex items-center justify-between text-xs text-slate-300">
          <span>Auto-Speak Replies</span>
          <input
            type="checkbox"
            checked={voice.autoSpeak}
            onChange={(e) => updateVoice({ autoSpeak: e.target.checked })}
            className="accent-cyan-400"
          />
        </label>

        <div className="grid grid-cols-3 gap-1.5">
          {(['Tanglish', 'Tamil', 'English'] as LanguageMode[]).map((lang) => (
            <button
              key={lang}
              onClick={() => updateVoice({ language: lang })}
              className={`rounded-lg border px-2 py-1 text-[11px] font-medium ${
                voice.language === lang
                  ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                  : 'border-slate-700 bg-slate-900/60 text-slate-400'
              }`}
            >
              {lang}
            </button>
          ))}
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-[11px] text-slate-400">
            <span>Voice Pitch</span>
            <span>{voice.pitch.toFixed(1)}</span>
          </div>
          <input
            type="range"
            min={0.7}
            max={1.5}
            step={0.1}
            value={voice.pitch}
            onChange={(e) => updateVoice({ pitch: Number(e.target.value) })}
            className="w-full accent-cyan-400"
          />
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-[11px] text-slate-400">
            <span>Speech Speed</span>
            <span>{voice.rate.toFixed(2)}x</span>
          </div>
          <input
            type="range"
            min={0.8}
            max={1.4}
            step={0.05}
            value={voice.rate}
            onChange={(e) => updateVoice({ rate: Number(e.target.value) })}
            className="w-full accent-cyan-400"
          />
        </div>

        <button
          onClick={() => updateVoice({ ownerVoiceVerified: !voice.ownerVoiceVerified })}
          className={`flex w-full items-center justify-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
            voice.ownerVoiceVerified
              ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
              : 'border-amber-500/40 bg-amber-500/10 text-amber-300'
          }`}
        >
          <ShieldCheck size={14} />
          {voice.ownerVoiceVerified ? 'Owner Voice Lock: Verified' : 'Verify Mr. NICKEL SUN Voice'}
        </button>
      </section>

      {/* UI Effects */}
      <section className="space-y-2 border-t border-cyan-500/15 pt-3">
        <span className="text-xs font-semibold text-slate-200">UI Effects</span>
        <div className="space-y-1">
          <div className="flex justify-between text-[11px] text-slate-400">
            <span>Glass Blur</span>
            <span>{appearance.glassBlur}px</span>
          </div>
          <input
            type="range"
            min={4}
            max={28}
            value={appearance.glassBlur}
            onChange={(e) => updateAppearance({ glassBlur: Number(e.target.value) })}
            className="w-full accent-cyan-400"
          />
        </div>
        <label className="flex items-center justify-between text-xs text-slate-300">
          <span>Cyber UI Sound Effects</span>
          <input
            type="checkbox"
            checked={appearance.uiSounds}
            onChange={(e) => updateAppearance({ uiSounds: e.target.checked })}
            className="accent-cyan-400"
          />
        </label>
        <label className="flex items-center justify-between text-xs text-slate-300">
          <span>Compact Layout</span>
          <input
            type="checkbox"
            checked={appearance.compactLayout}
            onChange={(e) => updateAppearance({ compactLayout: e.target.checked })}
            className="accent-cyan-400"
          />
        </label>
      </section>
    </aside>
  );
};
