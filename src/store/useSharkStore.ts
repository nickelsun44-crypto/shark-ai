import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  AppearanceSettings,
  ApprovalItem,
  AuditLogEntry,
  ChatMessage,
  IntegrationSettings,
  InvoiceRecord,
  MemoryItem,
  NavTab,
  PersonaSettings,
  RecordedClip,
  RoleConfig,
  RoleId,
  SharkState,
  SocialDayPlan,
  ThemePreset,
  VoiceSettings,
  WhatsAppDraft,
} from '../types/shark';

export const THEME_PALETTES: Record<
  ThemePreset,
  { label: string; primary: string; secondary: string; gold: string }
> = {
  'ocean-cyan': {
    label: 'Ocean Cyan',
    primary: '#06b6d4',
    secondary: '#7c3aed',
    gold: '#f59e0b',
  },
  'cyber-violet': {
    label: 'Cyber Violet',
    primary: '#8b5cf6',
    secondary: '#06b6d4',
    gold: '#f59e0b',
  },
  'deep-emerald': {
    label: 'Deep Emerald',
    primary: '#10b981',
    secondary: '#0ea5e9',
    gold: '#f59e0b',
  },
  'crimson-shark': {
    label: 'Crimson Shark',
    primary: '#f43f5e',
    secondary: '#7c3aed',
    gold: '#f59e0b',
  },
  'solar-gold': {
    label: 'Solar Gold',
    primary: '#f59e0b',
    secondary: '#06b6d4',
    gold: '#fbbf24',
  },
};

const buildDemoSocialCalendar = (): SocialDayPlan[] => {
  const platforms: SocialDayPlan['platform'][] = ['Instagram', 'LinkedIn', 'YouTube Shorts', 'X / Twitter'];
  const formats: SocialDayPlan['format'][] = ['Reel', 'Carousel', 'Video', 'Poster'];
  const topics = [
    'AI Automation for Indian SMBs in 60 Seconds',
    'Power BI DAX Trick: Dynamic YoY Growth in 1 Formula',
    'Rust vs Python: When Performance Matters',
    'How We Rank Clients #1 on Google & ChatGPT (SEO+GEO)',
    'Excel XLOOKUP + Macro That Saves 5 Hours/Week',
    '3D Web Game Built Live with Three.js & AI',
    'SQL Window Functions Every Data Analyst Must Know',
    'Behind the Scenes: SHARK Command Center Workflow',
  ];

  return Array.from({ length: 30 }, (_, idx) => {
    const day = idx + 1;
    const topic = topics[idx % topics.length];
    return {
      day,
      platform: platforms[idx % platforms.length],
      format: formats[idx % formats.length],
      hook: `Day ${day}: Stop doing manual work — ${topic}!`,
      script: `Vanakkam! Indha video-la ${topic} pathi pakkalam. Step 1: Automate data pipeline. Step 2: Deploy fast. Save & follow for more!`,
      posterPrompt: `Futuristic deep-ocean cyber neon poster, glowing cyan & gold HUD typography: "${topic}", 4K clean composition`,
      caption: `${topic} — Built for speed & scale. Neenga try pannitingala? #SharkAI #MrNickelSun #TechIndia`,
      hashtags: '#SharkAI #AIAutomation #PowerBI #Python #SQL #RustLang #DigitalMarketingIndia',
      bestTime: idx % 2 === 0 ? '07:30 PM IST' : '11:00 AM IST',
      posted: day <= 4,
    };
  });
};

interface SharkStore {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;

  inspectorOpen: boolean;
  setInspectorOpen: (open: boolean) => void;

  sharkState: SharkState;
  setSharkState: (state: SharkState) => void;

  isRecording: boolean;
  recordingSeconds: number;
  setRecordingStatus: (isRecording: boolean, seconds?: number) => void;

  liveTranscript: string;
  setLiveTranscript: (text: string) => void;

  lastSharkReply: string;
  setLastSharkReply: (text: string) => void;

  visionPromptSeed: string;
  setVisionPromptSeed: (seed: string) => void;

  studioModeSeed: 'code' | 'data' | 'game';
  setStudioModeSeed: (mode: 'code' | 'data' | 'game') => void;

  messages: ChatMessage[];
  addMessage: (msg: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  clearMessages: () => void;

  recordings: RecordedClip[];
  addRecording: (clip: RecordedClip) => void;
  renameRecording: (id: string, title: string) => void;
  setRecordingSummary: (id: string, summary: string) => void;
  deleteRecording: (id: string) => void;

  whatsappDrafts: WhatsAppDraft[];
  updateWhatsappDraft: (id: string, draftReply: string) => void;
  setWhatsappStatus: (id: string, status: WhatsAppDraft['status']) => void;
  addWhatsappDraft: (draft: Omit<WhatsAppDraft, 'id'>) => void;

  invoices: InvoiceRecord[];
  addInvoice: (invoice: InvoiceRecord) => void;
  updateInvoice: (id: string, patch: Partial<InvoiceRecord>) => void;

  approvals: ApprovalItem[];
  addApproval: (item: Omit<ApprovalItem, 'id' | 'createdAt' | 'status'>) => void;
  resolveApproval: (id: string, status: 'approved' | 'rejected', editedNote?: string) => void;

  auditLog: AuditLogEntry[];

  socialCalendar: SocialDayPlan[];
  toggleSocialPosted: (day: number) => void;

  roles: RoleConfig[];
  toggleRole: (id: RoleId) => void;

  memories: MemoryItem[];
  addMemory: (item: Omit<MemoryItem, 'id'>) => void;
  removeMemory: (id: string) => void;

  appearance: AppearanceSettings;
  updateAppearance: (patch: Partial<AppearanceSettings>) => void;

  voice: VoiceSettings;
  updateVoice: (patch: Partial<VoiceSettings>) => void;

  integrations: IntegrationSettings;
  updateIntegrations: (patch: Partial<IntegrationSettings>) => void;

  persona: PersonaSettings;
  updatePersona: (patch: Partial<PersonaSettings>) => void;
}

export const useSharkStore = create<SharkStore>()(
  persist(
    (set) => ({
      activeTab: 'home',
      setActiveTab: (activeTab) => set({ activeTab }),

      inspectorOpen: true,
      setInspectorOpen: (inspectorOpen) => set({ inspectorOpen }),

      sharkState: 'idle',
      setSharkState: (sharkState) => set({ sharkState }),

      isRecording: false,
      recordingSeconds: 0,
      setRecordingStatus: (isRecording, recordingSeconds = 0) =>
        set({ isRecording, recordingSeconds }),

      liveTranscript: 'Hey Shark, unnai pathi sollu!',
      setLiveTranscript: (liveTranscript) => set({ liveTranscript }),

      lastSharkReply:
        'Vanakkam Mr. NICKEL SUN! Naan SHARK, ungaloda Personal AI Partner. Python, SQL, Power BI, Excel, Java, JavaScript, Rust, 3D Game Design, Vision & Growth ellam ready-ah irukku. Neenga sollunga Sir, naan velaiyai mudichiduven!',
      setLastSharkReply: (lastSharkReply) => set({ lastSharkReply }),

      visionPromptSeed: '',
      setVisionPromptSeed: (visionPromptSeed) => set({ visionPromptSeed }),

      studioModeSeed: 'code',
      setStudioModeSeed: (studioModeSeed) => set({ studioModeSeed }),

      messages: [
        {
          id: 'msg-init-1',
          role: 'shark',
          content:
            'Vanakkam Mr. NICKEL SUN! Naan **SHARK**, ungaloda autonomous AI Partner. Enakku **Python, SQL, Power BI (DAX & M), Excel (Macros/VBA), HTML, CSS, Java, JavaScript, and Rust** ellam theriyum.\n\nPending alerts:\n- 1 WhatsApp client draft waiting for your **OK**\n- 1 INR payment lock (`₹15,000`) waiting in Approvals\n\nMr. NICKEL SUN, enna velai start pannalam?',
          timestamp: '11:30 AM',
          language: 'Tanglish',
        },
      ],
      addMessage: (msg) =>
        set((state) => ({
          messages: [
            ...state.messages,
            {
              ...msg,
              id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              timestamp: new Date().toLocaleTimeString('en-IN', {
                hour: '2-digit',
                minute: '2-digit',
              }),
            },
          ],
        })),
      clearMessages: () => set({ messages: [] }),

      recordings: [],
      addRecording: (clip) => set((state) => ({ recordings: [clip, ...state.recordings] })),
      renameRecording: (id, title) =>
        set((state) => ({
          recordings: state.recordings.map((r) => (r.id === id ? { ...r, title } : r)),
        })),
      setRecordingSummary: (id, aiSummary) =>
        set((state) => ({
          recordings: state.recordings.map((r) => (r.id === id ? { ...r, aiSummary } : r)),
        })),
      deleteRecording: (id) =>
        set((state) => ({
          recordings: state.recordings.filter((r) => r.id !== id),
        })),

      whatsappDrafts: [
        {
          id: 'wa-1',
          clientName: 'Arjun Mehta (TechVeda Pvt Ltd)',
          phone: '+91 98400 11223',
          incomingMessage: 'Hi Nickel Sir, can we meet tomorrow at 4 PM for the Power BI + SQL dashboard quote?',
          receivedAt: '10:42 AM',
          draftReply:
            'Vanakkam Arjun! Sure, tomorrow 4:00 PM works great for us. I will also share the INR project breakdown before the call. — Mr. NICKEL SUN (via SHARK)',
          language: 'English',
          status: 'pending',
        },
        {
          id: 'wa-2',
          clientName: 'Karthik Rajan (Chennai Retail)',
          phone: '+91 98841 55678',
          incomingMessage: 'Bro, Excel automation + GST billing tool quote anuppunga.',
          receivedAt: '11:15 AM',
          draftReply:
            'Vanakkam Karthik! Excel VBA + Automated GST Billing suite quote ready pannirukkom (₹25,000 + GST). Ungalukku PDF anuppatuma?',
          language: 'Tanglish',
          status: 'pending',
        },
      ],
      updateWhatsappDraft: (id, draftReply) =>
        set((state) => ({
          whatsappDrafts: state.whatsappDrafts.map((w) => (w.id === id ? { ...w, draftReply } : w)),
        })),
      setWhatsappStatus: (id, status) =>
        set((state) => ({
          whatsappDrafts: state.whatsappDrafts.map((w) => (w.id === id ? { ...w, status } : w)),
        })),
      addWhatsappDraft: (draft) =>
        set((state) => ({
          whatsappDrafts: [
            { ...draft, id: `wa-${Date.now()}` },
            ...state.whatsappDrafts,
          ],
        })),

      invoices: [
        {
          id: 'inv-1',
          invoiceNumber: 'SHARK-INV-001',
          clientName: 'TechVeda Analytics Pvt Ltd',
          clientGstin: '33AABCT1234F1Z5',
          date: '2026-12-29',
          currency: 'INR',
          gstEnabled: true,
          gstType: 'CGST+SGST',
          gstRate: 18,
          items: [
            { id: 'item-1', description: 'Power BI Executive Dashboard + DAX Modeling', qty: 1, rate: 25000 },
            { id: 'item-2', description: 'SQL Data Warehouse Optimization & Python ETL', qty: 1, rate: 18000 },
          ],
          status: 'Draft',
        },
      ],
      addInvoice: (invoice) => set((state) => ({ invoices: [invoice, ...state.invoices] })),
      updateInvoice: (id, patch) =>
        set((state) => ({
          invoices: state.invoices.map((inv) => (inv.id === id ? { ...inv, ...patch } : inv)),
        })),

      approvals: [
        {
          id: 'appr-pay-1',
          category: 'payment',
          title: 'Vendor Cloud & GPU Compute Settlement',
          recipientOrPayee: 'Zettabyte Cloud India Pvt Ltd',
          amountInr: 15000,
          purposeOrPreview: 'Monthly GPU & SQL Server cluster renewal (INR ₹15,000)',
          createdAt: '11:10 AM',
          status: 'pending',
        },
        {
          id: 'appr-wa-1',
          category: 'whatsapp',
          title: 'WhatsApp Reply to Arjun Mehta',
          recipientOrPayee: '+91 98400 11223',
          purposeOrPreview:
            'Vanakkam Arjun! Sure, tomorrow 4:00 PM works great for us. I will also share the INR project breakdown before the call.',
          createdAt: '10:45 AM',
          status: 'pending',
        },
      ],
      addApproval: (item) =>
        set((state) => ({
          approvals: [
            {
              ...item,
              id: `appr-${Date.now()}`,
              createdAt: new Date().toLocaleTimeString('en-IN', {
                hour: '2-digit',
                minute: '2-digit',
              }),
              status: 'pending',
            },
            ...state.approvals,
          ],
        })),
      resolveApproval: (id, status, editedNote) =>
        set((state) => {
          const target = state.approvals.find((a) => a.id === id);
          if (!target) return state;
          const now = new Date().toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
          });
          const logEntry: AuditLogEntry = {
            id: `log-${Date.now()}`,
            action: editedNote ? 'Edited' : status === 'approved' ? 'Approved' : 'Rejected',
            category: target.category,
            summary: `${target.title}${target.amountInr ? ` (₹${target.amountInr.toLocaleString('en-IN')})` : ''}`,
            timestamp: now,
            actor: 'Mr. NICKEL SUN',
          };
          return {
            approvals: state.approvals.map((a) =>
              a.id === id
                ? {
                    ...a,
                    status,
                    resolvedAt: now,
                    editedNote: editedNote ?? a.editedNote,
                    purposeOrPreview: editedNote ?? a.purposeOrPreview,
                  }
                : a
            ),
            auditLog: [logEntry, ...state.auditLog],
          };
        }),

      auditLog: [
        {
          id: 'log-init-1',
          action: 'Approved',
          category: 'email',
          summary: 'Sent Q4 BI Audit Proposal to Meridian Corp',
          timestamp: 'Yesterday, 06:15 PM',
          actor: 'Mr. NICKEL SUN',
        },
      ],

      socialCalendar: buildDemoSocialCalendar(),
      toggleSocialPosted: (day) =>
        set((state) => ({
          socialCalendar: state.socialCalendar.map((item) =>
            item.day === day ? { ...item, posted: !item.posted } : item
          ),
        })),

      roles: [
        { id: 'developer', label: 'Developer & Data Engineer', description: 'Python, SQL, Power BI, Excel, Java, JS, Rust, 3D Games', enabled: true },
        { id: 'designer', label: 'UI/UX & 3D Designer', description: 'Cyber HUDs, Landing Pages, Three.js Scenes', enabled: true },
        { id: 'support', label: 'Client Support & WhatsApp', description: 'Drafting polite Tanglish/English replies with OK lock', enabled: true },
        { id: 'seo', label: 'SEO / AEO / GEO Specialist', description: 'Google #1, FAQ Schema JSON-LD & AI Engine Citations', enabled: true },
        { id: 'ads', label: 'Google Ads Manager', description: 'INR CPC planning, Ad Copy & Daily ROAS checks', enabled: true },
        { id: 'social', label: 'Social Media Manager', description: '30-Day Reels, Carousels, Hooks & Poster Prompts', enabled: true },
        { id: 'writer', label: 'Executive Copywriter', description: 'Proposals, Video Summaries, Brand Storytelling', enabled: true },
        { id: 'reports', label: 'Reports & BI Analyst', description: 'DAX KPIs, Excel Pivot Dashboards & GST Invoices', enabled: true },
      ],
      toggleRole: (id) =>
        set((state) => ({
          roles: state.roles.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)),
        })),

      memories: [
        {
          id: 'mem-1',
          key: 'Owner Identity',
          value: 'Mr. NICKEL SUN (Primary Boss & Final Approver)',
          category: 'Business',
        },
        {
          id: 'mem-2',
          key: 'Core Tech Mastery',
          value: 'Python, SQL, Power BI (DAX/M), Excel (VBA/Formulas), HTML, CSS, Java, JavaScript, Rust',
          category: 'Tech Stack',
        },
        {
          id: 'mem-3',
          key: 'Billing Standard',
          value: 'Default Currency INR (₹) with 18% GST (CGST+SGST / IGST)',
          category: 'Finance',
        },
        {
          id: 'mem-4',
          key: 'Security Rule',
          value: 'Never send WhatsApp/Email or execute INR payment without explicit Mr. NICKEL SUN OK.',
          category: 'Brand',
        },
      ],
      addMemory: (item) =>
        set((state) => ({
          memories: [...state.memories, { ...item, id: `mem-${Date.now()}` }],
        })),
      removeMemory: (id) =>
        set((state) => ({
          memories: state.memories.filter((m) => m.id !== id),
        })),

      appearance: {
        theme: 'ocean-cyan',
        avatarStyle: 'cyber-svg',
        customAvatarUrl: '',
        glowIntensity: 80,
        sonarSpeed: 1,
        particleDensity: true,
        glassBlur: 16,
        uiSounds: true,
        compactLayout: false,
      },
      updateAppearance: (patch) =>
        set((state) => ({
          appearance: { ...state.appearance, ...patch },
        })),

      voice: {
        wakeWordEnabled: false,
        wakeWord: 'Hey Shark',
        autoSpeak: true,
        language: 'Tanglish',
        pitch: 1.0,
        rate: 1.05,
        ownerVoiceVerified: false,
        ownerPassphrase: 'Hey Shark, Nickel Sun speaking',
      },
      updateVoice: (patch) =>
        set((state) => ({
          voice: { ...state.voice, ...patch },
        })),

      integrations: {
        geminiApiKey: '',
        geminiModel: 'gemini-2.5-flash',
        whatsappWebhookUrl: '',
        whatsappBusinessNumber: '+91 98400 00000',
        ownerPin: '1234',
      },
      updateIntegrations: (patch) =>
        set((state) => ({
          integrations: { ...state.integrations, ...patch },
        })),

      persona: {
        assistantName: 'SHARK',
        ownerName: 'Mr. NICKEL SUN',
        defaultCurrency: 'INR',
        greeting: 'Vanakkam Mr. NICKEL SUN! Neenga sollunga, SHARK velaiyai mudichiduvan.',
        tone: 'Loyal Cyber Partner',
      },
      updatePersona: (patch) =>
        set((state) => ({
          persona: { ...state.persona, ...patch },
        })),
    }),
    {
      name: 'shark-ai-partner-store-v1',
      partialize: (state) => ({
        messages: state.messages,
        whatsappDrafts: state.whatsappDrafts,
        invoices: state.invoices,
        approvals: state.approvals,
        auditLog: state.auditLog,
        socialCalendar: state.socialCalendar,
        roles: state.roles,
        memories: state.memories,
        appearance: state.appearance,
        voice: state.voice,
        integrations: state.integrations,
        persona: state.persona,
      }),
    }
  )
);
