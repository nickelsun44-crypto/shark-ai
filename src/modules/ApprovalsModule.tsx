import React, { useState } from 'react';
import { Check, Edit3, Lock, ShieldAlert, ShieldCheck, X } from 'lucide-react';
import { useSharkStore } from '../store/useSharkStore';

export const ApprovalsModule: React.FC = () => {
  const approvals = useSharkStore((s) => s.approvals);
  const resolveApproval = useSharkStore((s) => s.resolveApproval);
  const auditLog = useSharkStore((s) => s.auditLog);
  const ownerPin = useSharkStore((s) => s.integrations.ownerPin);

  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');

  const pending = approvals.filter((a) => a.status === 'pending');

  const handleApprove = (id: string, isPayment: boolean) => {
    if (isPayment && ownerPin && pinInput !== ownerPin) {
      setPinError(`Enter Mr. NICKEL SUN Owner PIN (demo: ${ownerPin}) to unlock INR payment.`);
      return;
    }
    setPinError('');
    resolveApproval(id, 'approved', editingId === id ? editDraft : undefined);
    setEditingId(null);
    setPinInput('');
  };

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      {/* Pending Approval Vault */}
      <div className="space-y-4 lg:col-span-7">
        <div className="flex items-center justify-between rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
          <span className="flex items-center gap-2 font-semibold">
            <ShieldAlert size={16} className="text-rose-400" />
            STRICT &quot;Mr. NICKEL SUN OK&quot; SECURITY GATE ({pending.length} Pending)
          </span>
          <input
            type="password"
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            placeholder="Owner PIN (1234)"
            className="w-32 rounded-lg border border-amber-400/50 bg-[#050b1d] px-2.5 py-1 text-xs text-amber-200"
          />
        </div>

        {pinError && (
          <p className="rounded-xl border border-rose-500/40 bg-rose-950/40 px-3 py-2 text-xs text-rose-300">
            {pinError}
          </p>
        )}

        {pending.length === 0 ? (
          <div className="shark-glass flex flex-col items-center justify-center rounded-3xl p-10 text-center">
            <ShieldCheck size={36} className="mb-2 text-emerald-400" />
            <p className="font-display text-sm font-bold text-emerald-300">
              ALL APPROVALS CLEARED
            </p>
            <p className="mt-1 text-xs text-slate-400">
              No pending WhatsApp sends or INR payment locks.
            </p>
          </div>
        ) : (
          pending.map((item) => {
            const isPay = item.category === 'payment';
            return (
              <div
                key={item.id}
                className={`rounded-3xl border p-4 space-y-3 ${
                  isPay
                    ? 'border-rose-500/60 bg-gradient-to-br from-rose-950/40 via-[#0a1430] to-amber-950/25 shadow-[0_0_24px_rgba(244,63,94,0.2)]'
                    : 'shark-glass'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                      isPay
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-400/50'
                        : 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40'
                    }`}
                  >
                    <Lock size={12} />
                    {isPay
                      ? 'Waiting for Mr. NICKEL SUN OK — Strict Financial Lock'
                      : `${item.category.toUpperCase()} SEND LOCK`}
                  </span>
                  <span className="text-[11px] text-slate-400">{item.createdAt}</span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-white">{item.title}</h3>
                    <p className="text-xs text-slate-400">
                      Recipient / Payee: <span className="text-cyan-200">{item.recipientOrPayee}</span>
                    </p>
                  </div>
                  {item.amountInr !== undefined && (
                    <span className="font-display text-lg font-extrabold text-amber-300">
                      ₹{item.amountInr.toLocaleString('en-IN')}
                    </span>
                  )}
                </div>

                {editingId === item.id ? (
                  <textarea
                    value={editDraft}
                    onChange={(e) => setEditDraft(e.target.value)}
                    rows={3}
                    className="w-full rounded-xl border border-cyan-400 bg-[#040918] p-2.5 text-xs text-white"
                  />
                ) : (
                  <p className="rounded-xl border border-slate-800 bg-[#040918]/80 p-3 text-xs text-slate-200">
                    {item.purposeOrPreview}
                  </p>
                )}

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => handleApprove(item.id, isPay)}
                    className="flex items-center gap-1 rounded-xl bg-emerald-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                  >
                    <Check size={14} /> Approve & Execute
                  </button>
                  <button
                    onClick={() => {
                      setEditingId(item.id);
                      setEditDraft(item.purposeOrPreview);
                    }}
                    className="flex items-center gap-1 rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200"
                  >
                    <Edit3 size={13} /> Edit
                  </button>
                  <button
                    onClick={() => resolveApproval(item.id, 'rejected')}
                    className="flex items-center gap-1 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-300"
                  >
                    <X size={13} /> Reject
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Audit Log */}
      <div className="shark-glass flex flex-col gap-3 rounded-3xl p-4 lg:col-span-5">
        <h3 className="font-display border-b border-cyan-500/20 pb-2 text-xs font-bold tracking-wider text-cyan-300">
          TIMESTAMPED AUDIT LOG ({auditLog.length})
        </h3>
        <div className="space-y-2 overflow-y-auto pr-1">
          {auditLog.map((entry) => (
            <div
              key={entry.id}
              className="rounded-2xl border border-slate-800 bg-[#050c20]/90 p-3 text-xs"
            >
              <div className="flex items-center justify-between">
                <span
                  className={`font-bold ${
                    entry.action === 'Approved'
                      ? 'text-emerald-400'
                      : entry.action === 'Rejected'
                        ? 'text-rose-400'
                        : 'text-amber-300'
                  }`}
                >
                  {entry.action} • {entry.category.toUpperCase()}
                </span>
                <span className="text-[10px] text-slate-400">{entry.timestamp}</span>
              </div>
              <p className="mt-1 text-slate-200">{entry.summary}</p>
              <p className="mt-0.5 text-[10px] text-slate-400">Actor: {entry.actor}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
