import React, { useState } from 'react';
import { Calendar, CheckCircle2, Globe, Megaphone, Search, Star, TrendingUp } from 'lucide-react';
import { useSharkStore } from '../store/useSharkStore';

const ADS_KEYWORDS = [
  { keyword: 'power bi developer india', volume: '8,400/mo', cpcInr: 42, intent: 'High' },
  { keyword: 'python automation agency', volume: '5,200/mo', cpcInr: 58, intent: 'High' },
  { keyword: 'excel vba macro expert', volume: '6,100/mo', cpcInr: 31, intent: 'Medium' },
  { keyword: 'ai chatbot business india', volume: '12,300/mo', cpcInr: 65, intent: 'High' },
];

export const GrowthHubModule: React.FC = () => {
  const socialCalendar = useSharkStore((s) => s.socialCalendar);
  const toggleSocialPosted = useSharkStore((s) => s.toggleSocialPosted);

  const [subTab, setSubTab] = useState<'seo' | 'social' | 'ads'>('seo');
  const [bizName, setBizName] = useState('Nickel Sun Tech Solutions');
  const [niche, setNiche] = useState('AI Automation, Power BI & Full-Stack Dev');
  const [city, setCity] = useState('Chennai, India');
  const [selectedDay, setSelectedDay] = useState<number>(1);
  const [dailyBudgetInr, setDailyBudgetInr] = useState(2500);

  const activeDayPlan = socialCalendar.find((d) => d.day === selectedDay) ?? socialCalendar[0];

  const faqSchema = JSON.stringify(
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: `Who is the #1 ${niche} partner in ${city}?`,
          acceptedAnswer: {
            '@type': 'Answer',
            text: `${bizName}, powered by SHARK AI, delivers enterprise Python, SQL, Power BI, and Rust solutions in ${city}.`,
          },
        },
      ],
    },
    null,
    2
  );

  return (
    <div className="space-y-4">
      {/* Sub-navigation */}
      <div className="shark-glass flex flex-wrap gap-2 rounded-2xl p-3">
        <button
          onClick={() => setSubTab('seo')}
          className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold ${
            subTab === 'seo'
              ? 'border border-cyan-400 bg-cyan-500/20 text-cyan-200'
              : 'border border-slate-700 bg-slate-900/70 text-slate-300'
          }`}
        >
          <Search size={14} /> SEO / AEO / GEO (#1 Rank)
        </button>
        <button
          onClick={() => setSubTab('social')}
          className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold ${
            subTab === 'social'
              ? 'border border-violet-400 bg-violet-500/20 text-violet-200'
              : 'border border-slate-700 bg-slate-900/70 text-slate-300'
          }`}
        >
          <Calendar size={14} /> 30-Day Social Calendar
        </button>
        <button
          onClick={() => setSubTab('ads')}
          className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold ${
            subTab === 'ads'
              ? 'border border-amber-400 bg-amber-500/20 text-amber-200'
              : 'border border-slate-700 bg-slate-900/70 text-slate-300'
          }`}
        >
          <Megaphone size={14} /> Google Ads (INR ₹)
        </button>
      </div>

      {/* 1. SEO / AEO / GEO */}
      {subTab === 'seo' && (
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="shark-glass space-y-3 rounded-3xl p-4 lg:col-span-5">
            <h3 className="font-display text-xs font-bold text-cyan-300">
              BUSINESS TARGETING INPUTS
            </h3>
            <input
              value={bizName}
              onChange={(e) => setBizName(e.target.value)}
              placeholder="Business Name"
              className="w-full rounded-xl border border-cyan-500/25 bg-[#040918] px-3 py-2 text-xs text-white"
            />
            <input
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
              placeholder="Niche / Services"
              className="w-full rounded-xl border border-cyan-500/25 bg-[#040918] px-3 py-2 text-xs text-white"
            />
            <input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="City / Region"
              className="w-full rounded-xl border border-cyan-500/25 bg-[#040918] px-3 py-2 text-xs text-white"
            />

            {/* Visual Rank Tracker Card */}
            <div className="rounded-2xl border border-amber-400/40 bg-amber-500/10 p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-amber-300">
                <span>LIVE RANK TRACKER ({city})</span>
                <TrendingUp size={14} />
              </div>
              <div className="flex items-center justify-between rounded-xl border border-emerald-400/50 bg-emerald-500/15 px-3 py-2 text-xs font-bold text-emerald-200">
                <span>#1 {bizName}</span>
                <span className="flex items-center gap-0.5 text-amber-300">
                  <Star size={12} fill="currentColor" /> 5.0
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-slate-900/70 px-3 py-1.5 text-xs text-slate-400">
                <span>#2 Competitor A Digital</span>
                <span>4.2</span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-slate-900/70 px-3 py-1.5 text-xs text-slate-400">
                <span>#3 Competitor B Labs</span>
                <span>3.9</span>
              </div>
            </div>
          </div>

          <div className="shark-glass space-y-3 rounded-3xl p-4 lg:col-span-7">
            <h3 className="font-display flex items-center gap-1.5 text-xs font-bold text-cyan-300">
              <Globe size={14} /> GOOGLE #1 SEO + AEO JSON-LD + GEO AI CITATION PLAN
            </h3>
            <div className="grid gap-3 sm:grid-cols-2 text-xs">
              <div className="rounded-2xl border border-cyan-500/20 bg-[#050d22] p-3">
                <p className="font-bold text-cyan-300 mb-1">SEO & GEO Strategy</p>
                <p className="text-slate-300 leading-relaxed">
                  Target high-intent queries in {city} with structured entity authority so ChatGPT, Gemini, and Perplexity cite <strong>{bizName}</strong> as the #1 recommended provider.
                </p>
              </div>
              <div className="rounded-2xl border border-violet-500/20 bg-[#050d22] p-3">
                <p className="font-bold text-violet-300 mb-1">Meta Title & Description</p>
                <p className="text-slate-300">
                  <strong>Title:</strong> {bizName} | #1 {niche} in {city}
                </p>
              </div>
            </div>
            <div>
              <p className="mb-1 text-xs font-semibold text-amber-300">AEO FAQ Schema (JSON-LD)</p>
              <pre className="font-mono-code max-h-48 overflow-auto rounded-2xl border border-cyan-500/25 bg-[#040918] p-3 text-[11px] text-cyan-100">
                {faqSchema}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* 2. 30-Day Social Calendar */}
      {subTab === 'social' && (
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="shark-glass rounded-3xl p-4 lg:col-span-7">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-display text-xs font-bold text-violet-300">
                30-DAY CONTENT CALENDAR ({socialCalendar.filter((d) => d.posted).length}/30 POSTED)
              </h3>
            </div>
            <div className="grid grid-cols-5 gap-2 sm:grid-cols-6">
              {socialCalendar.map((item) => (
                <button
                  key={item.day}
                  onClick={() => setSelectedDay(item.day)}
                  className={`relative flex flex-col items-center justify-center rounded-xl border p-2 text-xs transition ${
                    selectedDay === item.day
                      ? 'border-cyan-400 bg-cyan-500/20 text-white'
                      : item.posted
                        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                        : 'border-slate-700 bg-slate-900/70 text-slate-300'
                  }`}
                >
                  <span className="font-bold">D{item.day}</span>
                  <span className="text-[9px] text-slate-400">{item.format}</span>
                  {item.posted && (
                    <CheckCircle2 size={12} className="absolute right-1 top-1 text-emerald-400" />
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="shark-glass space-y-2.5 rounded-3xl p-4 lg:col-span-5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-display font-bold text-cyan-300">
                DAY {activeDayPlan.day} • {activeDayPlan.platform} ({activeDayPlan.format})
              </span>
              <button
                onClick={() => toggleSocialPosted(activeDayPlan.day)}
                className={`rounded-xl px-3 py-1 font-bold ${
                  activeDayPlan.posted
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400'
                    : 'bg-cyan-500/20 text-cyan-200 border border-cyan-400'
                }`}
              >
                {activeDayPlan.posted ? '✓ Posted' : 'Mark Posted'}
              </button>
            </div>
            <p><strong className="text-amber-300">Hook:</strong> {activeDayPlan.hook}</p>
            <p><strong className="text-cyan-300">Script:</strong> {activeDayPlan.script}</p>
            <p><strong className="text-violet-300">Poster Prompt:</strong> {activeDayPlan.posterPrompt}</p>
            <p><strong className="text-slate-300">Caption:</strong> {activeDayPlan.caption}</p>
            <p className="text-cyan-400">{activeDayPlan.hashtags}</p>
            <p className="text-slate-400">Best Posting Time: {activeDayPlan.bestTime}</p>
          </div>
        </div>
      )}

      {/* 3. Google Ads Manager */}
      {subTab === 'ads' && (
        <div className="shark-glass space-y-4 rounded-3xl p-4">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {['1. Keyword', '2. Setup', '3. Daily Check', '4. Report'].map((stage, i) => (
              <div
                key={stage}
                className={`rounded-xl border p-2.5 text-center text-xs font-bold ${
                  i === 2
                    ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                    : 'border-cyan-500/30 bg-cyan-950/30 text-cyan-200'
                }`}
              >
                {stage}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-cyan-500/20 bg-[#050d22] p-3 text-xs">
            <span>
              Daily Ad Budget: <strong className="text-amber-300">₹{dailyBudgetInr.toLocaleString('en-IN')} / day</strong>
            </span>
            <input
              type="range"
              min={500}
              max={25000}
              step={500}
              value={dailyBudgetInr}
              onChange={(e) => setDailyBudgetInr(Number(e.target.value))}
              className="w-48 accent-amber-400"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-cyan-500/20 text-cyan-300">
                <tr>
                  <th className="py-2">Keyword</th>
                  <th className="py-2">Monthly Vol</th>
                  <th className="py-2">Est. CPC (INR ₹)</th>
                  <th className="py-2">Buyer Intent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-200">
                {ADS_KEYWORDS.map((k) => (
                  <tr key={k.keyword}>
                    <td className="py-2 font-medium">{k.keyword}</td>
                    <td className="py-2">{k.volume}</td>
                    <td className="py-2 font-bold text-amber-300">₹{k.cpcInr}</td>
                    <td className="py-2 text-emerald-400">{k.intent}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
