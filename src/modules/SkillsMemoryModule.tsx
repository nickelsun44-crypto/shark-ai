import React, { useState } from 'react';
import { Brain, Plus, Sparkles, Trash2, UserCheck } from 'lucide-react';
import { useSharkStore } from '../store/useSharkStore';
import type { MemoryItem, PersonaTone } from '../types/shark';

export const SkillsMemoryModule: React.FC = () => {
  const roles = useSharkStore((s) => s.roles);
  const toggleRole = useSharkStore((s) => s.toggleRole);
  const memories = useSharkStore((s) => s.memories);
  const addMemory = useSharkStore((s) => s.addMemory);
  const removeMemory = useSharkStore((s) => s.removeMemory);
  const persona = useSharkStore((s) => s.persona);
  const updatePersona = useSharkStore((s) => s.updatePersona);

  const [memKey, setMemKey] = useState('');
  const [memValue, setMemValue] = useState('');
  const [memCat, setMemCat] = useState<MemoryItem['category']>('Business');

  const handleAddMemory = () => {
    if (!memKey.trim() || !memValue.trim()) return;
    addMemory({ key: memKey.trim(), value: memValue.trim(), category: memCat });
    setMemKey('');
    setMemValue('');
  };

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      {/* 8-Role Switchboard */}
      <div className="shark-glass space-y-3 rounded-3xl p-4 lg:col-span-6">
        <div className="flex items-center justify-between border-b border-cyan-500/20 pb-2">
          <h3 className="font-display flex items-center gap-1.5 text-xs font-bold text-cyan-300">
            <Sparkles size={14} /> 8-ROLE AUTONOMOUS SWITCHBOARD
          </h3>
          <span className="text-[11px] text-emerald-400">
            {roles.filter((r) => r.enabled).length}/8 Active
          </span>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {roles.map((r) => (
            <button
              key={r.id}
              onClick={() => toggleRole(r.id)}
              className={`rounded-2xl border p-3 text-left transition ${
                r.enabled
                  ? 'border-cyan-400/50 bg-cyan-500/15 text-white'
                  : 'border-slate-800 bg-slate-900/60 text-slate-400 opacity-70'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold">
                <span>{r.label}</span>
                <span className={r.enabled ? 'text-emerald-400' : 'text-slate-500'}>
                  {r.enabled ? 'ON' : 'OFF'}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-slate-300">{r.description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Persona + Persistent Memory */}
      <div className="space-y-4 lg:col-span-6">
        <div className="shark-glass space-y-2.5 rounded-3xl p-4 text-xs">
          <h3 className="font-display flex items-center gap-1.5 font-bold text-amber-300">
            <UserCheck size={14} /> PERSONA & OWNER PROFILE
          </h3>
          <div className="grid gap-2 sm:grid-cols-2">
            <input
              value={persona.assistantName}
              onChange={(e) => updatePersona({ assistantName: e.target.value })}
              placeholder="Assistant Name"
              className="rounded-xl border border-cyan-500/25 bg-[#040918] px-3 py-2 text-white"
            />
            <input
              value={persona.ownerName}
              onChange={(e) => updatePersona({ ownerName: e.target.value })}
              placeholder="Owner Name"
              className="rounded-xl border border-cyan-500/25 bg-[#040918] px-3 py-2 text-white"
            />
          </div>
          <select
            value={persona.tone}
            onChange={(e) => updatePersona({ tone: e.target.value as PersonaTone })}
            className="w-full rounded-xl border border-cyan-500/25 bg-[#040918] px-3 py-2 text-white"
          >
            <option value="Loyal Cyber Partner">Loyal Cyber Partner</option>
            <option value="Friendly Tanglish">Friendly Tanglish</option>
            <option value="Executive Pro">Executive Pro</option>
          </select>
        </div>

        <div className="shark-glass space-y-3 rounded-3xl p-4 text-xs">
          <h3 className="font-display flex items-center gap-1.5 font-bold text-violet-300">
            <Brain size={14} /> PERSISTENT MEMORY STORE
          </h3>
          <div className="flex flex-wrap gap-2">
            <input
              value={memKey}
              onChange={(e) => setMemKey(e.target.value)}
              placeholder="Rule / Key"
              className="flex-1 rounded-xl border border-cyan-500/25 bg-[#040918] px-3 py-1.5 text-white"
            />
            <select
              value={memCat}
              onChange={(e) => setMemCat(e.target.value as MemoryItem['category'])}
              className="rounded-xl border border-slate-700 bg-slate-900 px-2 py-1.5 text-white"
            >
              <option value="Business">Business</option>
              <option value="Tech Stack">Tech Stack</option>
              <option value="Finance">Finance</option>
              <option value="Brand">Brand</option>
            </select>
          </div>
          <div className="flex gap-2">
            <input
              value={memValue}
              onChange={(e) => setMemValue(e.target.value)}
              placeholder="Memory value injected into every AI prompt..."
              className="flex-1 rounded-xl border border-cyan-500/25 bg-[#040918] px-3 py-1.5 text-white"
            />
            <button
              onClick={handleAddMemory}
              className="flex items-center gap-1 rounded-xl bg-violet-600 px-3 py-1.5 font-bold text-white"
            >
              <Plus size={13} /> Add
            </button>
          </div>

          <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
            {memories.map((m) => (
              <div
                key={m.id}
                className="flex items-start justify-between gap-2 rounded-xl border border-slate-800 bg-[#050d22] p-2.5"
              >
                <div>
                  <span className="font-bold text-cyan-300">{m.key}</span>{' '}
                  <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">
                    {m.category}
                  </span>
                  <p className="mt-0.5 text-slate-300">{m.value}</p>
                </div>
                <button
                  onClick={() => removeMemory(m.id)}
                  className="text-rose-400 hover:text-rose-300"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
