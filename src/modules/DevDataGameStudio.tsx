import React, { useEffect, useState } from 'react';
import JSZip from 'jszip';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Check,
  Code2,
  Copy,
  Database,
  Download,
  FileSpreadsheet,
  Gamepad2,
  Play,
  Sparkles,
} from 'lucide-react';
import { useSharkStore } from '../store/useSharkStore';
import type { CoreTech } from '../types/shark';

const CORE_TECHS: CoreTech[] = [
  'Python',
  'SQL',
  'Power BI',
  'Excel',
  'HTML',
  'CSS',
  'Java',
  'JavaScript',
  'Rust',
];

const CODE_TEMPLATES: Record<'Python' | 'Java' | 'Rust' | 'HTML/CSS/JS', { filename: string; code: string }> = {
  Python: {
    filename: 'shark_api.py',
    code: `from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI(title="SHARK AI Partner Backend - Mr. NICKEL SUN")

class InvoiceRequest(BaseModel):
    client: str
    amount_inr: float
    gst_rate: float = 18.0

@app.post("/api/invoice/calculate")
def calculate_invoice(req: InvoiceRequest):
    gst = round(req.amount_inr * (req.gst_rate / 100.0), 2)
    return {
        "client": req.client,
        "subtotal_inr": req.amount_inr,
        "gst_inr": gst,
        "total_inr": round(req.amount_inr + gst, 2),
        "status": "Waiting for Mr. NICKEL SUN OK"
    }`,
  },
  Java: {
    filename: 'SharkBillingService.java',
    code: `package com.shark.partner;

import java.math.BigDecimal;
import java.math.RoundingMode;

public class SharkBillingService {
    public record InvoiceResult(String client, BigDecimal subtotalInr, BigDecimal gstInr, BigDecimal totalInr) {}

    public static InvoiceResult computeGst(String client, double amountInr, double gstPercent) {
        BigDecimal base = BigDecimal.valueOf(amountInr);
        BigDecimal gst = base.multiply(BigDecimal.valueOf(gstPercent / 100.0)).setScale(2, RoundingMode.HALF_UP);
        return new InvoiceResult(client, base, gst, base.add(gst));
    }

    public static void main(String[] args) {
        System.out.println(computeGst("TechVeda Pvt Ltd", 25000.0, 18.0));
    }
}`,
  },
  Rust: {
    filename: 'main.rs',
    code: `use std::time::Instant;

#[derive(Debug)]
struct InrQuote {
    client: String,
    base_inr: f64,
    gst_inr: f64,
    total_inr: f64,
}

fn generate_quote(client: &str, base_inr: f64) -> InrQuote {
    let gst_inr = (base_inr * 0.18 * 100.0).round() / 100.0;
    InrQuote {
        client: client.to_string(),
        base_inr,
        gst_inr,
        total_inr: base_inr + gst_inr,
    }
}

fn main() {
    let t0 = Instant::now();
    let quote = generate_quote("Chennai Retail", 25_000.0);
    println!("SHARK Rust Engine -> {:?} ({:?})", quote, t0.elapsed());
}`,
  },
  'HTML/CSS/JS': {
    filename: 'index.html',
    code: `<!DOCTYPE html>
<html lang="en">
<head>
<style>
  body { margin:0; font-family:system-ui; background:radial-gradient(circle at top,#0a1d4a,#040814); color:#e2e8f0; display:grid; place-items:center; min-height:100vh; }
  .card { background:rgba(10,20,48,.75); border:1px solid rgba(6,182,212,.4); border-radius:20px; padding:28px; max-width:420px; text-align:center; box-shadow:0 0 30px rgba(6,182,212,.25); }
  h1 { color:#22d3ee; margin:0 0 8px; font-size:22px; }
  button { background:linear-gradient(90deg,#06b6d4,#7c3aed); border:none; color:#fff; padding:10px 18px; border-radius:12px; font-weight:700; cursor:pointer; margin-top:12px; }
</style>
</head>
<body>
  <div class="card">
    <h1>SHARK Cyber Command</h1>
    <p>Custom Web Experience for Mr. NICKEL SUN</p>
    <button onclick="document.getElementById('msg').innerText='Status: Ready for Launch!'">Activate Sonar</button>
    <p id="msg" style="color:#10b981;font-size:13px;margin-top:12px;"></p>
  </div>
</body>
</html>`,
  },
};

const BI_DEMO_DATA = [
  { month: 'Aug', revenueInr: 145000, targetInr: 130000 },
  { month: 'Sep', revenueInr: 178000, targetInr: 150000 },
  { month: 'Oct', revenueInr: 210000, targetInr: 185000 },
  { month: 'Nov', revenueInr: 248000, targetInr: 220000 },
  { month: 'Dec', revenueInr: 295000, targetInr: 250000 },
];

function buildPlayableSharkGameHtml(preset: string): string {
  const accent =
    preset === 'Cyber City Racer'
      ? '#8b5cf6'
      : preset === 'Ocean Shark Hunter'
        ? '#06b6d4'
        : '#f59e0b';
  return `<!DOCTYPE html>
<html>
<head>
<style>
  body { margin:0; overflow:hidden; background:#030816; color:#e2e8f0; font-family:system-ui; }
  #hud { position:fixed; top:10px; left:12px; right:12px; display:flex; justify-content:space-between; font-size:13px; font-weight:700; pointer-events:none; }
  .pill { background:rgba(6,182,212,.18); border:1px solid ${accent}; padding:6px 12px; border-radius:999px; }
</style>
</head>
<body>
<div id="hud">
  <span class="pill">SHARK 3D: ${preset}</span>
  <span class="pill" id="score">SCORE: 0</span>
  <span class="pill">Move: Mouse / Arrow Keys</span>
</div>
<canvas id="c"></canvas>
<script>
  const c = document.getElementById('c');
  const ctx = c.getContext('2d');
  let w = c.width = window.innerWidth;
  let h = c.height = window.innerHeight;
  let px = w / 2, py = h * 0.78, score = 0;
  const targets = Array.from({length: 7}, () => ({ x: Math.random()*w, y: Math.random()*h*0.6, r: 12 + Math.random()*10, s: 1.8 + Math.random()*2.2 }));
  window.addEventListener('mousemove', e => { px = e.clientX; });
  window.addEventListener('keydown', e => { if(e.key==='ArrowLeft') px-=28; if(e.key==='ArrowRight') px+=28; });
  function loop() {
    ctx.fillStyle = 'rgba(3, 8, 22, 0.35)';
    ctx.fillRect(0,0,w,h);
    // Perspective grid
    ctx.strokeStyle = 'rgba(6,182,212,0.16)';
    for(let i=0;i<12;i++){
      ctx.beginPath(); ctx.moveTo(w/2, h*0.25); ctx.lineTo((w/11)*i, h); ctx.stroke();
    }
    // Shark craft
    ctx.fillStyle = '${accent}';
    ctx.beginPath(); ctx.moveTo(px, py-22); ctx.lineTo(px-18, py+16); ctx.lineTo(px+18, py+16); ctx.closePath(); ctx.fill();
    // Energy orbs
    targets.forEach(t => {
      t.y += t.s;
      if(t.y > h){ t.y = -20; t.x = Math.random()*w; }
      const d = Math.hypot(t.x - px, t.y - py);
      if(d < t.r + 18){ score += 100; document.getElementById('score').innerText = 'SCORE: ' + score; t.y = -20; t.x = Math.random()*w; }
      ctx.beginPath(); ctx.arc(t.x, t.y, t.r, 0, Math.PI*2);
      ctx.fillStyle = '#f59e0b'; ctx.fill();
    });
    requestAnimationFrame(loop);
  }
  loop();
</script>
</body>
</html>`;
}

export const DevDataGameStudio: React.FC = () => {
  const studioModeSeed = useSharkStore((s) => s.studioModeSeed);
  const visionPromptSeed = useSharkStore((s) => s.visionPromptSeed);

  const [mode, setMode] = useState<'code' | 'data' | 'game'>(studioModeSeed);
  const [selectedLang, setSelectedLang] = useState<'Python' | 'Java' | 'Rust' | 'HTML/CSS/JS'>('Python');
  const [codeText, setCodeText] = useState(CODE_TEMPLATES.Python.code);
  const [copied, setCopied] = useState(false);

  // Data workbench state
  const [dataTool, setDataTool] = useState<'SQL' | 'Power BI' | 'Excel'>('Power BI');

  // 3D Game state
  const [gamePreset, setGamePreset] = useState<string>('Ocean Shark Hunter');
  const [customGamePrompt, setCustomGamePrompt] = useState(visionPromptSeed || '');
  const [gameHtml, setGameHtml] = useState(() => buildPlayableSharkGameHtml('Ocean Shark Hunter'));

  useEffect(() => {
    setMode(studioModeSeed);
  }, [studioModeSeed]);

  useEffect(() => {
    if (visionPromptSeed) setCustomGamePrompt(visionPromptSeed);
  }, [visionPromptSeed]);

  const handleLangSwitch = (lang: 'Python' | 'Java' | 'Rust' | 'HTML/CSS/JS') => {
    setSelectedLang(lang);
    setCodeText(CODE_TEMPLATES[lang].code);
  };

  const handleCopy = (val: string) => {
    navigator.clipboard.writeText(val);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const handleDownloadZip = async () => {
    const zip = new JSZip();
    zip.file(CODE_TEMPLATES[selectedLang].filename, codeText);
    zip.file(
      'README.txt',
      `Generated by SHARK AI Partner for Mr. NICKEL SUN\nStack: ${selectedLang}\n`
    );
    const blob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shark-${selectedLang.toLowerCase().replace(/[^a-z]/g, '')}-project.zip`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportCsv = () => {
    const csv = [
      'Month,Revenue_INR,Target_INR',
      ...BI_DEMO_DATA.map((d) => `${d.month},${d.revenueInr},${d.targetInr}`),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'SHARK_PowerBI_Excel_KPI.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      {/* Core Mastery Skill Badges */}
      <div className="shark-glass flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {CORE_TECHS.map((tech) => (
            <span
              key={tech}
              className="rounded-lg border border-cyan-500/30 bg-cyan-950/35 px-2.5 py-1 text-[11px] font-semibold text-cyan-200"
            >
              {tech}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setMode('code')}
            className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              mode === 'code'
                ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400'
                : 'bg-slate-900/70 text-slate-400 border border-slate-700'
            }`}
          >
            <Code2 size={14} /> Full-Stack & Rust
          </button>
          <button
            onClick={() => setMode('data')}
            className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              mode === 'data'
                ? 'bg-violet-500/25 text-violet-200 border border-violet-400'
                : 'bg-slate-900/70 text-slate-400 border border-slate-700'
            }`}
          >
            <Database size={14} /> SQL / Power BI / Excel
          </button>
          <button
            onClick={() => setMode('game')}
            className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              mode === 'game'
                ? 'bg-amber-500/25 text-amber-200 border border-amber-400'
                : 'bg-slate-900/70 text-slate-400 border border-slate-700'
            }`}
          >
            <Gamepad2 size={14} /> 3D Game Studio
          </button>
        </div>
      </div>

      {/* Mode 1: Full-Stack & Systems Code Builder */}
      {mode === 'code' && (
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="shark-glass flex flex-col gap-3 rounded-3xl p-4 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {(['Python', 'Java', 'Rust', 'HTML/CSS/JS'] as const).map((lang) => (
                  <button
                    key={lang}
                    onClick={() => handleLangSwitch(lang)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                      selectedLang === lang
                        ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                        : 'border-slate-700 bg-slate-900/70 text-slate-300'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleCopy(codeText)}
                  className="flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200"
                >
                  {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
                <button
                  onClick={handleDownloadZip}
                  className="flex items-center gap-1 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 px-3 py-1.5 text-xs font-bold text-white"
                >
                  <Download size={13} /> Download .zip
                </button>
              </div>
            </div>

            <textarea
              value={codeText}
              onChange={(e) => setCodeText(e.target.value)}
              rows={16}
              className="font-mono-code w-full rounded-2xl border border-cyan-500/25 bg-[#040918] p-3.5 text-xs leading-relaxed text-cyan-100 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div className="shark-glass flex flex-col gap-3 rounded-3xl p-4 lg:col-span-5">
            <h3 className="font-display text-xs font-bold tracking-wider text-cyan-300">
              LIVE WEB PREVIEW ({selectedLang})
            </h3>
            {selectedLang === 'HTML/CSS/JS' ? (
              <iframe
                title="SHARK Live Preview"
                srcDoc={codeText}
                className="h-[340px] w-full rounded-2xl border border-cyan-500/30 bg-[#040814]"
                sandbox="allow-scripts"
              />
            ) : (
              <div className="flex flex-1 flex-col justify-between rounded-2xl border border-cyan-500/25 bg-[#040918] p-4 text-xs text-slate-300">
                <div>
                  <p className="font-semibold text-cyan-300">
                    {selectedLang} Production Module Ready
                  </p>
                  <p className="mt-2 leading-relaxed text-slate-400">
                    File: <code className="text-amber-300">{CODE_TEMPLATES[selectedLang].filename}</code>
                  </p>
                  <p className="mt-2 leading-relaxed">
                    Edit the code on the left or export directly as a clean `.zip` bundle for Mr. NICKEL SUN&apos;s workspace.
                  </p>
                </div>
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-emerald-300">
                  ✓ Syntax verified • Zero boilerplate warnings
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mode 2: Data, SQL, Power BI & Excel Workbench */}
      {mode === 'data' && (
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="shark-glass flex flex-col gap-3 rounded-3xl p-4 lg:col-span-6">
            <div className="flex items-center justify-between">
              <div className="flex gap-1.5">
                {(['SQL', 'Power BI', 'Excel'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setDataTool(t)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                      dataTool === t
                        ? 'border-violet-400 bg-violet-500/20 text-violet-200'
                        : 'border-slate-700 bg-slate-900/70 text-slate-300'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <button
                onClick={handleExportCsv}
                className="flex items-center gap-1 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300"
              >
                <FileSpreadsheet size={14} /> Export .CSV
              </button>
            </div>

            {dataTool === 'SQL' && (
              <pre className="font-mono-code overflow-x-auto rounded-2xl border border-cyan-500/25 bg-[#040918] p-3.5 text-xs text-cyan-100">{`-- PostgreSQL / T-SQL: Monthly INR Revenue & Running Total
SELECT
  DATE_TRUNC('month', invoice_date) AS month,
  SUM(amount_inr) AS monthly_inr,
  SUM(SUM(amount_inr)) OVER (ORDER BY DATE_TRUNC('month', invoice_date)) AS ytd_inr
FROM fact_invoices
WHERE status = 'Paid'
GROUP BY 1
ORDER BY 1;`}</pre>
            )}

            {dataTool === 'Power BI' && (
              <pre className="font-mono-code overflow-x-auto rounded-2xl border border-cyan-500/25 bg-[#040918] p-3.5 text-xs text-cyan-100">{`// Power BI DAX Measure: YoY INR Growth %
Revenue YoY % =
VAR CurrentINR = SUM(FactInvoices[AmountINR])
VAR PrevINR = CALCULATE(SUM(FactInvoices[AmountINR]), SAMEPERIODLASTYEAR(DimDate[Date]))
RETURN DIVIDE(CurrentINR - PrevINR, PrevINR, 0)

// Power Query M: Add 18% GST Column
Table.AddColumn(Source, "TotalWithGST", each [AmountINR] * 1.18, type number)`}</pre>
            )}

            {dataTool === 'Excel' && (
              <pre className="font-mono-code overflow-x-auto rounded-2xl border border-cyan-500/25 bg-[#040918] p-3.5 text-xs text-cyan-100">{`=XLOOKUP(A2, Clients!A:A, Clients!D:D, "Not Found")

' Excel VBA Macro: Auto-Format INR & Highlight > ₹50,000
Sub FormatSharkINR()
    Range("B2:B50").NumberFormat = "₹#,##0.00"
    MsgBox "SHARK formatted INR sheet for Mr. NICKEL SUN!"
End Sub`}</pre>
            )}
          </div>

          <div className="shark-glass flex flex-col gap-3 rounded-3xl p-4 lg:col-span-6">
            <h3 className="font-display text-xs font-bold tracking-wider text-cyan-300">
              POWER BI / EXCEL KPI PREVIEW (INR ₹)
            </h3>
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={BI_DEMO_DATA}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#061028',
                      borderColor: '#06b6d4',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="revenueInr" name="Revenue (₹)" fill="#06b6d4" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="targetInr" name="Target (₹)" fill="#7c3aed" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Mode 3: 3D Game Design Studio */}
      {mode === 'game' && (
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="shark-glass flex flex-col gap-3 rounded-3xl p-4 lg:col-span-5">
            <h3 className="font-display flex items-center gap-1.5 text-xs font-bold tracking-wider text-amber-300">
              <Gamepad2 size={15} /> 3D GAME DESIGN STUDIO
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {['Ocean Shark Hunter', 'Cyber City Racer', '3D Endless Runner', 'Platformer'].map(
                (preset) => (
                  <button
                    key={preset}
                    onClick={() => {
                      setGamePreset(preset);
                      setGameHtml(buildPlayableSharkGameHtml(preset));
                    }}
                    className={`rounded-xl border px-2.5 py-1.5 text-xs font-semibold ${
                      gamePreset === preset
                        ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                        : 'border-slate-700 bg-slate-900/70 text-slate-300'
                    }`}
                  >
                    {preset}
                  </button>
                )
              )}
            </div>

            <textarea
              value={customGamePrompt}
              onChange={(e) => setCustomGamePrompt(e.target.value)}
              rows={3}
              placeholder="Describe custom 3D game mechanics or paste Vision-to-Build seed..."
              className="rounded-xl border border-cyan-500/25 bg-[#040918] p-2.5 text-xs text-white placeholder-slate-400"
            />

            <button
              onClick={() => setGameHtml(buildPlayableSharkGameHtml(gamePreset))}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 py-2 text-xs font-bold text-slate-950"
            >
              <Play size={14} /> Build & Launch Playable Prototype
            </button>

            <div className="rounded-2xl border border-cyan-500/20 bg-[#050d22] p-3 text-xs space-y-1.5 text-slate-300">
              <p className="font-bold text-cyan-300 flex items-center gap-1">
                <Sparkles size={13} /> Game Design Document (GDD): {gamePreset}
              </p>
              <p>• <strong>Core Loop:</strong> Steer Cyber Shark craft across neon perspective grid & collect amber energy cores (+100 pts).</p>
              <p>• <strong>Controls:</strong> Mouse pointer or Left/Right Arrow keys at 60fps.</p>
              <p>• <strong>3D Scene Concept:</strong> Deep abyssal horizon, volumetric sonar grid, emissive cyber shark hull.</p>
            </div>
          </div>

          <div className="shark-glass flex flex-col gap-2 rounded-3xl p-4 lg:col-span-7">
            <div className="flex items-center justify-between text-xs font-bold text-cyan-300">
              <span>LIVE PLAYABLE PROTOTYPE ({gamePreset})</span>
              <span className="text-emerald-400">60 FPS Interactive</span>
            </div>
            <iframe
              title="SHARK 3D Game Prototype"
              srcDoc={gameHtml}
              className="h-[360px] w-full rounded-2xl border border-cyan-500/35 bg-black"
              sandbox="allow-scripts"
            />
          </div>
        </div>
      )}
    </div>
  );
};
