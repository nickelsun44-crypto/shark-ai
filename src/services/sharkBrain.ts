import type { LanguageMode, MemoryItem, NavTab, PersonaSettings, RoleConfig } from '../types/shark';

export interface SharkCommandResult {
  reply: string;
  navigateTo?: NavTab;
  studioSeed?: 'code' | 'data' | 'game';
  triggerAction?: 'open-camera' | 'start-recording' | 'sing' | 'vision-analyse';
}

export function routeVoiceOrTextCommand(rawText: string): Partial<SharkCommandResult> {
  const q = rawText.toLowerCase();

  if (q.includes('paattu') || q.includes('sing') || q.includes('song')) {
    return { triggerAction: 'sing' };
  }
  if (q.includes('video record') || q.includes('record pannu') || q.includes('start recording')) {
    return { navigateTo: 'vision', triggerAction: 'start-recording' };
  }
  if (q.includes('camera') || q.includes('vision') || q.includes('analyse') || q.includes('analyze')) {
    return { navigateTo: 'vision', triggerAction: 'open-camera' };
  }
  if (q.includes('3d game') || q.includes('game design') || q.includes('shark hunter')) {
    return { navigateTo: 'studio', studioSeed: 'game' };
  }
  if (
    q.includes('sql') ||
    q.includes('power bi') ||
    q.includes('dax') ||
    q.includes('excel') ||
    q.includes('macro')
  ) {
    return { navigateTo: 'studio', studioSeed: 'data' };
  }
  if (
    q.includes('rust') ||
    q.includes('python') ||
    q.includes('java') ||
    q.includes('html') ||
    q.includes('code')
  ) {
    return { navigateTo: 'studio', studioSeed: 'code' };
  }
  if (q.includes('whatsapp') || q.includes('inr') || q.includes('bill') || q.includes('invoice')) {
    return { navigateTo: 'ops' };
  }
  if (q.includes('seo') || q.includes('aeo') || q.includes('geo') || q.includes('ads') || q.includes('social')) {
    return { navigateTo: 'growth' };
  }
  if (q.includes('approval') || q.includes('ok rule') || q.includes('payment lock')) {
    return { navigateTo: 'approvals' };
  }
  return {};
}

function buildLocalSimulationReply(prompt: string, language: LanguageMode): string {
  const q = prompt.toLowerCase();

  if (q.includes('unnai pathi') || q.includes('about you') || q.includes('who are you')) {
    return `Vanakkam! Naan **SHARK**, Mr. NICKEL SUN-oda Personal AI Partner. Avar solliduvaaru, naan velaiyai mudichiduven!

Enakku **Python, SQL, Power BI (DAX & Power Query M), Excel (Formulas, Macros/VBA), HTML, CSS, Java, JavaScript, and Rust** ellam theriyum. Naan 8 roles-aiyum handle pannuven:
1. Developer & Data Engineer + 3D Game Studio
2. UI/UX & 3D Designer
3. Client Support & WhatsApp Reply Drafter
4. SEO / AEO / GEO Specialist (#1 Rank)
5. Google Ads Manager (INR ₹ CPC)
6. 30-Day Social Media Manager
7. Executive Copywriter
8. Reports, BI & GST Invoice Analyst

Strict Rule: WhatsApp reply-um INR payment-um Mr. NICKEL SUN **"OK"** sonna piragu dhaan nadakkum!

Mr. NICKEL SUN, vera edhaavadhu velai irukka seiyaradhukku?`;
  }

  if (q.includes('paattu') || q.includes('sing') || q.includes('song')) {
    return `🎵 *SHARK Cyber Rhythm ON!* 🎵
*"Deep ocean-la cyber light-u,*
*Mr. NICKEL SUN command-naa flight-u!*
*Python, Rust-u, Power BI,*
*Ellam mudippom high-speed-aai!*
*No leave, no salary, full-time spark,*
*Ungaloda partner — naan dhaan SHARK!"* 🦈✨

Mr. NICKEL SUN, vera edhaavadhu velai irukka seiyaradhukku?`;
  }

  if (q.includes('sql')) {
    return `Idho Mr. NICKEL SUN, optimized PostgreSQL / T-SQL query ready:

\`\`\`sql
SELECT
  c.client_name,
  DATE_TRUNC('month', i.invoice_date) AS billing_month,
  SUM(i.total_inr) AS total_revenue_inr,
  RANK() OVER (ORDER BY SUM(i.total_inr) DESC) AS revenue_rank
FROM invoices i
JOIN clients c ON c.id = i.client_id
WHERE i.status = 'Paid'
GROUP BY c.client_name, DATE_TRUNC('month', i.invoice_date)
ORDER BY billing_month DESC, total_revenue_inr DESC;
\`\`\`

Data & BI Studio-layum idhai test pannalam Sir. Mr. NICKEL SUN, vera edhaavadhu velai irukka seiyaradhukku?`;
  }

  if (q.includes('power bi') || q.includes('dax')) {
    return `Mr. NICKEL SUN, Power BI DAX YoY Revenue Growth measure ready:

\`\`\`dax
Revenue YoY % =
VAR CurrentRev = SUM(FactInvoices[AmountINR])
VAR PrevYearRev = CALCULATE(SUM(FactInvoices[AmountINR]), SAMEPERIODLASTYEAR(DimDate[Date]))
RETURN
DIVIDE(CurrentRev - PrevYearRev, PrevYearRev, 0)
\`\`\`

Mr. NICKEL SUN, vera edhaavadhu velai irukka seiyaradhukku?`;
  }

  if (q.includes('rust')) {
    return `Mr. NICKEL SUN, high-performance Rust snippet ready:

\`\`\`rust
use std::time::Instant;

fn compute_gst_inr(base_amount: f64, rate_percent: f64) -> (f64, f64) {
    let gst = base_amount * (rate_percent / 100.0);
    (gst, base_amount + gst)
}

fn main() {
    let start = Instant::now();
    let (gst, total) = compute_gst_inr(25_000.0, 18.0);
    println!("GST: ₹{:.2} | Total: ₹{:.2} in {:?}", gst, total, start.elapsed());
}
\`\`\`

Mr. NICKEL SUN, vera edhaavadhu velai irukka seiyaradhukku?`;
  }

  if (q.includes('python')) {
    return `Mr. NICKEL SUN, FastAPI + Pandas automation snippet ready:

\`\`\`python
from fastapi import FastAPI
import pandas as pd

app = FastAPI(title="SHARK INR Analytics")

@app.get("/kpi-summary")
def kpi_summary():
    df = pd.DataFrame([{"client": "TechVeda", "inr": 43000}, {"client": "ChennaiRetail", "inr": 25000}])
    return {"total_inr": int(df["inr"].sum()), "top_client": df.iloc[0]["client"]}
\`\`\`

Mr. NICKEL SUN, vera edhaavadhu velai irukka seiyaradhukku?`;
  }

  if (q.includes('whatsapp') || q.includes('reply')) {
    return `Mr. NICKEL SUN, WhatsApp client reply draft **Ops & WhatsApp** queue-la ready-ah irukku. Strict Security Rule padi naan auto-send pannala — neenga **OK, Send?** click panna piragu dhaan send aagum.

Mr. NICKEL SUN, vera edhaavadhu velai irukka seiyaradhukku?`;
  }

  if (q.includes('inr') || q.includes('bill') || q.includes('invoice')) {
    return `Mr. NICKEL SUN, INR (₹) GST Invoice builder **Ops & WhatsApp** module-la ready-ah irukku (CGST/SGST & IGST support-oda). Payment approvals ellam **Approvals** vault-la locked-ah irukku.

Mr. NICKEL SUN, vera edhaavadhu velai irukka seiyaradhukku?`;
  }

  if (language === 'Tamil') {
    return `வணக்கம் Mr. NICKEL SUN! உங்கள் கட்டளை "${prompt}" பெறப்பட்டது. SHARK உடனடியாக அதைச் செயல்படுத்தத் தயாராக உள்ளது.

Mr. NICKEL SUN, வேற ஏதாவது வேலை இருக்கா செய்யறதுக்கு?`;
  }

  if (language === 'English') {
    return `Understood, Mr. NICKEL SUN! I have processed your request: "${prompt}". All SHARK modules (Dev & Data Studio, Vision, Growth Hub, and INR Ops) are ready for execution.

Mr. NICKEL SUN, is there anything else you would like me to handle?`;
  }

  return `Super Mr. NICKEL SUN! Ungaloda request "${prompt}"-ah naan note pannitten. Dev/Data Studio, Vision, Growth Hub, illa INR Ops — edhula venumnalum immediate-ah execute pannalam!

Mr. NICKEL SUN, vera edhaavadhu velai irukka seiyaradhukku?`;
}

export async function askSharkAI(params: {
  prompt: string;
  apiKey: string;
  model: string;
  language: LanguageMode;
  persona: PersonaSettings;
  roles: RoleConfig[];
  memories: MemoryItem[];
  imageBase64?: string;
}): Promise<SharkCommandResult> {
  const { prompt, apiKey, model, language, persona, roles, memories, imageBase64 } = params;
  const route = routeVoiceOrTextCommand(prompt);

  if (!apiKey.trim()) {
    return {
      reply: buildLocalSimulationReply(prompt, language),
      ...route,
    };
  }

  const enabledRoles = roles
    .filter((r) => r.enabled)
    .map((r) => r.label)
    .join(', ');
  const memoryText = memories.map((m) => `- ${m.key}: ${m.value}`).join('\n');

  const systemInstruction = `You are ${persona.assistantName}, a loyal, futuristic Personal AI Partner built exclusively for ${persona.ownerName}.
Tone: ${persona.tone}. Preferred Language: ${language} (respond naturally in Tamil, Tanglish, or English matching the user).
Active Roles: ${enabledRoles}.
Persistent Memory:
${memoryText}
Rules:
1. Always address the user respectfully as Mr. NICKEL SUN (or Sir).
2. Never claim a WhatsApp message was sent or an INR payment was executed until Mr. NICKEL SUN explicitly approves it in the Approval Gate.
3. End your response with: "Mr. NICKEL SUN, vera edhaavadhu velai irukka seiyaradhukku?"`;

  try {
    const parts: Array<Record<string, unknown>> = [{ text: prompt }];
    if (imageBase64) {
      const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, '');
      parts.push({
        inline_data: {
          mime_type: 'image/jpeg',
          data: cleanBase64,
        },
      });
    }

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model || 'gemini-2.5-flash'
      )}:generateContent?key=${encodeURIComponent(apiKey.trim())}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemInstruction }] },
          contents: [{ role: 'user', parts }],
        }),
      }
    );

    if (!res.ok) {
      const errText = await res.text();
      return {
        reply: `⚠️ Gemini API returned ${res.status}. Falling back to SHARK Local Mode.\n\n${buildLocalSimulationReply(
          prompt,
          language
        )}\n\n_(API Detail: ${errText.slice(0, 140)})_`,
        ...route,
      };
    }

    const data = await res.json();
    const text =
      data?.candidates?.[0]?.content?.parts
        ?.map((p: { text?: string }) => p.text ?? '')
        .join('\n')
        .trim() || buildLocalSimulationReply(prompt, language);

    return {
      reply: text,
      ...route,
    };
  } catch {
    return {
      reply: buildLocalSimulationReply(prompt, language),
      ...route,
    };
  }
}
