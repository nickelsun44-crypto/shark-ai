import React, { useState } from 'react';
import { Check, Key, Mic, Shield, Webhook } from 'lucide-react';
import { useSharkStore } from '../store/useSharkStore';

export const SettingsModule: React.FC = () => {
  const integrations = useSharkStore((s) => s.integrations);
  const updateIntegrations = useSharkStore((s) => s.updateIntegrations);
  const voice = useSharkStore((s) => s.voice);
  const updateVoice = useSharkStore((s) => s.updateVoice);
  const [savedToast, setSavedToast] = useState(false);

  const flashSaved = () => {
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 1800);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-4 text-xs">
      <div className="shark-glass space-y-4 rounded-3xl p-5">
        <div className="flex items-center justify-between border-b border-cyan-500/20 pb-3">
          <h2 className="font-display flex items-center gap-2 text-sm font-bold text-cyan-300">
            <Key size={16} /> GOOGLE GEMINI API & MODEL
          </h2>
          {savedToast && (
            <span className="flex items-center gap-1 rounded-full bg-emerald-500/20 px-3 py-1 text-emerald-300">
              <Check size={13} /> Saved to LocalStorage
            </span>
          )}
        </div>

        <div className="space-y-2">
          <label className="block font-semibold text-slate-200">
            Gemini API Key (Leave blank to use SHARK Local Simulation Mode)
          </label>
          <input
            type="password"
            value={integrations.geminiApiKey}
            onChange={(e) => {
              updateIntegrations({ geminiApiKey: e.target.value });
              flashSaved();
            }}
            placeholder="AIzaSy..."
            className="w-full rounded-xl border border-cyan-500/30 bg-[#040918] px-3.5 py-2.5 text-white"
          />
        </div>

        <div className="space-y-2">
          <label className="block font-semibold text-slate-200">Gemini Model</label>
          <select
            value={integrations.geminiModel}
            onChange={(e) => {
              updateIntegrations({ geminiModel: e.target.value });
              flashSaved();
            }}
            className="w-full rounded-xl border border-cyan-500/30 bg-[#040918] px-3.5 py-2.5 text-white"
          >
            <option value="gemini-2.5-flash">gemini-2.5-flash (Recommended Fast Multimodal)</option>
            <option value="gemini-2.5-pro">gemini-2.5-pro (Deep Reasoning & Code)</option>
          </select>
        </div>
      </div>

      <div className="shark-glass space-y-4 rounded-3xl p-5">
        <h2 className="font-display flex items-center gap-2 text-sm font-bold text-violet-300">
          <Mic size={16} /> WAKE WORD & OWNER VOICE PASSKEY
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-slate-300">Wake Word Phrase</label>
            <input
              value={voice.wakeWord}
              onChange={(e) => updateVoice({ wakeWord: e.target.value })}
              className="w-full rounded-xl border border-cyan-500/30 bg-[#040918] px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-slate-300">Owner Approval PIN (4-digit)</label>
            <input
              type="password"
              value={integrations.ownerPin}
              onChange={(e) => updateIntegrations({ ownerPin: e.target.value })}
              className="w-full rounded-xl border border-amber-500/30 bg-[#040918] px-3 py-2 text-amber-200"
            />
          </div>
        </div>
      </div>

      <div className="shark-glass space-y-4 rounded-3xl p-5">
        <h2 className="font-display flex items-center gap-2 text-sm font-bold text-emerald-300">
          <Webhook size={16} /> WHATSAPP BUSINESS WEBHOOK (OPTIONAL)
        </h2>
        <input
          value={integrations.whatsappWebhookUrl}
          onChange={(e) => updateIntegrations({ whatsappWebhookUrl: e.target.value })}
          placeholder="https://your-webhook.example.com/whatsapp-send"
          className="w-full rounded-xl border border-cyan-500/30 bg-[#040918] px-3.5 py-2.5 text-white"
        />
        <p className="flex items-center gap-1.5 text-[11px] text-amber-300">
          <Shield size={13} /> Even with a webhook configured, SHARK never auto-sends without Mr. NICKEL SUN&apos;s explicit OK.
        </p>
      </div>
    </div>
  );
};
