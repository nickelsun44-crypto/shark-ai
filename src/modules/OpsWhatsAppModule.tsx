import React, { useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  FileText,
  MessageCircle,
  Printer,
  ReceiptIndianRupee,
  ShieldAlert,
} from 'lucide-react';
import { useSharkStore } from '../store/useSharkStore';

export const OpsWhatsAppModule: React.FC = () => {
  const whatsappDrafts = useSharkStore((s) => s.whatsappDrafts);
  const updateWhatsappDraft = useSharkStore((s) => s.updateWhatsappDraft);
  const setWhatsappStatus = useSharkStore((s) => s.setWhatsappStatus);
  const invoices = useSharkStore((s) => s.invoices);
  const updateInvoice = useSharkStore((s) => s.updateInvoice);
  const addApproval = useSharkStore((s) => s.addApproval);
  const setActiveTab = useSharkStore((s) => s.setActiveTab);

  const [subTab, setSubTab] = useState<'whatsapp' | 'billing' | 'notes'>('whatsapp');
  const [meetingText, setMeetingText] = useState(
    'Client TechVeda wants Power BI + SQL dashboard by Friday. Budget approved around ₹43,000 + GST. Follow up with invoice SHARK-INV-001.'
  );
  const [meetingSummary, setMeetingSummary] = useState('');

  const activeInvoice = invoices[0];
  const subtotal = activeInvoice.items.reduce((acc, it) => acc + it.qty * it.rate, 0);
  const gstAmount = activeInvoice.gstEnabled ? (subtotal * activeInvoice.gstRate) / 100 : 0;
  const grandTotal = subtotal + gstAmount;
  const currencySymbol =
    activeInvoice.currency === 'INR'
      ? '₹'
      : activeInvoice.currency === 'USD'
        ? '$'
        : activeInvoice.currency === 'AED'
          ? 'AED '
          : '€';

  const handleQueueForApproval = (id: string, clientName: string, phone: string, text: string) => {
    addApproval({
      category: 'whatsapp',
      title: `WhatsApp Reply to ${clientName}`,
      recipientOrPayee: phone,
      purposeOrPreview: text,
    });
    setWhatsappStatus(id, 'approved');
    setActiveTab('approvals');
  };

  const handleSummarizeMeeting = () => {
    setMeetingSummary(
      `Executive Summary: Client alignment confirmed.\n• Decisions: Proceed with Power BI + SQL delivery by Friday.\n• Action Items: Send GST Invoice ${activeInvoice.invoiceNumber} (₹${grandTotal.toLocaleString('en-IN')}) after Mr. NICKEL SUN OK.\n• Follow-up Draft: "Vanakkam! Sharing the agreed project timeline & GST invoice. Let us know once reviewed!"`
    );
  };

  return (
    <div className="space-y-4">
      <div className="shark-glass flex flex-wrap gap-2 rounded-2xl p-3">
        <button
          onClick={() => setSubTab('whatsapp')}
          className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold ${
            subTab === 'whatsapp'
              ? 'border border-emerald-400 bg-emerald-500/20 text-emerald-200'
              : 'border border-slate-700 bg-slate-900/70 text-slate-300'
          }`}
        >
          <MessageCircle size={14} /> WhatsApp Reply Center
        </button>
        <button
          onClick={() => setSubTab('billing')}
          className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold ${
            subTab === 'billing'
              ? 'border border-amber-400 bg-amber-500/20 text-amber-200'
              : 'border border-slate-700 bg-slate-900/70 text-slate-300'
          }`}
        >
          <ReceiptIndianRupee size={14} /> INR (₹) GST Billing
        </button>
        <button
          onClick={() => setSubTab('notes')}
          className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold ${
            subTab === 'notes'
              ? 'border border-cyan-400 bg-cyan-500/20 text-cyan-200'
              : 'border border-slate-700 bg-slate-900/70 text-slate-300'
          }`}
        >
          <FileText size={14} /> Meeting Notes & Summary
        </button>
      </div>

      {/* 1. WhatsApp Reply Center */}
      {subTab === 'whatsapp' && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 rounded-2xl border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
            <ShieldAlert size={15} className="shrink-0 text-amber-400" />
            <span>
              <strong>STRICT RULE:</strong> WhatsApp replies NEVER auto-send. Every draft requires Mr. NICKEL SUN&apos;s explicit <strong>&quot;OK, Send?&quot;</strong> approval.
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {whatsappDrafts.map((w) => (
              <div
                key={w.id}
                className="shark-glass flex flex-col justify-between gap-3 rounded-3xl p-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-cyan-300">{w.clientName}</span>
                    <span className="text-slate-400">{w.receivedAt}</span>
                  </div>
                  <p className="text-[11px] text-slate-400">{w.phone}</p>
                  <div className="rounded-xl border border-slate-700 bg-slate-900/80 p-2.5 text-xs text-slate-200">
                    &quot;{w.incomingMessage}&quot;
                  </div>

                  <label className="block text-[11px] font-semibold text-emerald-300">
                    SHARK Auto-Drafted Reply ({w.language}):
                  </label>
                  <textarea
                    value={w.draftReply}
                    onChange={(e) => updateWhatsappDraft(w.id, e.target.value)}
                    rows={3}
                    className="w-full rounded-xl border border-cyan-500/30 bg-[#040918] p-2.5 text-xs text-white"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() =>
                      handleQueueForApproval(w.id, w.clientName, w.phone, w.draftReply)
                    }
                    className="flex items-center gap-1 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-3 py-1.5 text-xs font-bold text-slate-950"
                  >
                    <CheckCircle2 size={13} /> OK, Send via Approval Gate
                  </button>
                  <a
                    href={`https://wa.me/${w.phone.replace(/\D/g, '')}?text=${encodeURIComponent(
                      w.draftReply
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 rounded-xl border border-cyan-500/35 px-3 py-1.5 text-xs text-cyan-200 hover:bg-cyan-500/15"
                  >
                    <ExternalLink size={12} /> Open wa.me
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. INR Billing & GST Invoice */}
      {subTab === 'billing' && (
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="shark-glass space-y-3 rounded-3xl p-4 lg:col-span-6 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-amber-300">
                INVOICE BUILDER ({activeInvoice.invoiceNumber})
              </h3>
              <select
                value={activeInvoice.currency}
                onChange={(e) =>
                  updateInvoice(activeInvoice.id, {
                    currency: e.target.value as 'INR' | 'USD' | 'AED' | 'EUR',
                  })
                }
                className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-white"
              >
                <option value="INR">INR (₹) Default</option>
                <option value="USD">USD ($)</option>
                <option value="AED">AED</option>
                <option value="EUR">EUR (€)</option>
              </select>
            </div>

            <input
              value={activeInvoice.clientName}
              onChange={(e) => updateInvoice(activeInvoice.id, { clientName: e.target.value })}
              placeholder="Client Name"
              className="w-full rounded-xl border border-cyan-500/25 bg-[#040918] px-3 py-2 text-white"
            />
            <div className="flex items-center justify-between gap-2">
              <label className="flex items-center gap-2 text-slate-200">
                <input
                  type="checkbox"
                  checked={activeInvoice.gstEnabled}
                  onChange={(e) =>
                    updateInvoice(activeInvoice.id, { gstEnabled: e.target.checked })
                  }
                  className="accent-amber-400"
                />
                Enable Indian GST ({activeInvoice.gstRate}%)
              </label>
              <select
                value={activeInvoice.gstType}
                onChange={(e) =>
                  updateInvoice(activeInvoice.id, {
                    gstType: e.target.value as 'CGST+SGST' | 'IGST',
                  })
                }
                className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-white"
              >
                <option value="CGST+SGST">CGST + SGST (9% + 9%)</option>
                <option value="IGST">IGST (18%)</option>
              </select>
            </div>

            <div className="space-y-2">
              {activeInvoice.items.map((it) => (
                <div
                  key={it.id}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2"
                >
                  <span>{it.description}</span>
                  <span className="font-bold text-amber-300">
                    {currencySymbol}
                    {(it.qty * it.rate).toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="shark-glass flex flex-col justify-between rounded-3xl p-5 lg:col-span-6 text-xs">
            <div className="space-y-2">
              <div className="flex items-center justify-between border-b border-cyan-500/20 pb-2">
                <div>
                  <p className="font-display text-sm font-bold text-cyan-300">SHARK TAX INVOICE</p>
                  <p className="text-slate-400">Issued for Mr. NICKEL SUN</p>
                </div>
                <span className="rounded-lg bg-amber-500/20 px-2.5 py-1 font-bold text-amber-300">
                  {activeInvoice.invoiceNumber}
                </span>
              </div>
              <p className="text-slate-300">
                <strong>Billed To:</strong> {activeInvoice.clientName}
              </p>
              <div className="mt-3 space-y-1 border-t border-slate-800 pt-3">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>
                    {currencySymbol}
                    {subtotal.toLocaleString('en-IN')}
                  </span>
                </div>
                {activeInvoice.gstEnabled && (
                  <div className="flex justify-between text-slate-400">
                    <span>
                      GST ({activeInvoice.gstType} @ {activeInvoice.gstRate}%)
                    </span>
                    <span>
                      {currencySymbol}
                      {gstAmount.toLocaleString('en-IN')}
                    </span>
                  </div>
                )}
                <div className="flex justify-between border-t border-cyan-500/20 pt-2 text-sm font-bold text-amber-300">
                  <span>Grand Total</span>
                  <span>
                    {currencySymbol}
                    {grandTotal.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={() => window.print()}
              className="mt-4 flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-cyan-500 py-2.5 font-bold text-slate-950"
            >
              <Printer size={14} /> Print / Download PDF
            </button>
          </div>
        </div>
      )}

      {/* 3. Meeting Notes */}
      {subTab === 'notes' && (
        <div className="shark-glass space-y-3 rounded-3xl p-4 text-xs">
          <h3 className="font-display font-bold text-cyan-300">
            MEETING NOTES & AUTO-SUMMARY
          </h3>
          <textarea
            value={meetingText}
            onChange={(e) => setMeetingText(e.target.value)}
            rows={4}
            className="w-full rounded-2xl border border-cyan-500/25 bg-[#040918] p-3 text-white"
          />
          <button
            onClick={handleSummarizeMeeting}
            className="rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 px-4 py-2 font-bold text-white"
          >
            Generate Executive Summary & Action Items
          </button>
          {meetingSummary && (
            <pre className="whitespace-pre-wrap rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-3.5 text-emerald-100 leading-relaxed">
              {meetingSummary}
            </pre>
          )}
        </div>
      )}
    </div>
  );
};
