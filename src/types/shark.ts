export type NavTab =
  | 'home'
  | 'chat'
  | 'vision'
  | 'studio'
  | 'growth'
  | 'ops'
  | 'approvals'
  | 'skills'
  | 'settings';

export type SharkState = 'idle' | 'listening' | 'speaking' | 'recording' | 'singing';

export type ThemePreset = 'ocean-cyan' | 'cyber-violet' | 'deep-emerald' | 'crimson-shark' | 'solar-gold';

export type SharkAvatarStyle = 'cyber-svg' | 'hologram-svg' | 'custom-image';

export type LanguageMode = 'Tanglish' | 'Tamil' | 'English';

export type PersonaTone = 'Loyal Cyber Partner' | 'Friendly Tanglish' | 'Executive Pro';

export type CoreTech =
  | 'Python'
  | 'SQL'
  | 'Power BI'
  | 'Excel'
  | 'HTML'
  | 'CSS'
  | 'Java'
  | 'JavaScript'
  | 'Rust';

export type RoleId =
  | 'developer'
  | 'designer'
  | 'support'
  | 'seo'
  | 'ads'
  | 'social'
  | 'writer'
  | 'reports';

export interface RoleConfig {
  id: RoleId;
  label: string;
  description: string;
  enabled: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'shark';
  content: string;
  timestamp: string;
  language?: LanguageMode;
  attachmentName?: string;
}

export interface RecordedClip {
  id: string;
  title: string;
  url: string;
  durationSec: number;
  source: 'Webcam' | 'Screen' | 'PiP';
  createdAt: string;
  sizeLabel: string;
  aiSummary?: string;
}

export interface WhatsAppDraft {
  id: string;
  clientName: string;
  phone: string;
  incomingMessage: string;
  receivedAt: string;
  draftReply: string;
  language: LanguageMode;
  status: 'pending' | 'approved' | 'sent' | 'rejected';
}

export interface InvoiceItem {
  id: string;
  description: string;
  qty: number;
  rate: number;
}

export interface InvoiceRecord {
  id: string;
  invoiceNumber: string;
  clientName: string;
  clientGstin?: string;
  date: string;
  currency: 'INR' | 'USD' | 'AED' | 'EUR';
  gstEnabled: boolean;
  gstType: 'CGST+SGST' | 'IGST';
  gstRate: number;
  items: InvoiceItem[];
  status: 'Draft' | 'Pending Approval' | 'Paid';
}

export interface ApprovalItem {
  id: string;
  category: 'payment' | 'whatsapp' | 'email';
  title: string;
  recipientOrPayee: string;
  amountInr?: number;
  purposeOrPreview: string;
  createdAt: string;
  status: 'pending' | 'approved' | 'rejected';
  resolvedAt?: string;
  editedNote?: string;
}

export interface AuditLogEntry {
  id: string;
  action: 'Approved' | 'Edited' | 'Rejected';
  category: 'payment' | 'whatsapp' | 'email';
  summary: string;
  timestamp: string;
  actor: string;
}

export interface SocialDayPlan {
  day: number;
  platform: 'Instagram' | 'LinkedIn' | 'YouTube Shorts' | 'X / Twitter';
  format: 'Reel' | 'Poster' | 'Carousel' | 'Video';
  hook: string;
  script: string;
  posterPrompt: string;
  caption: string;
  hashtags: string;
  bestTime: string;
  posted: boolean;
}

export interface MemoryItem {
  id: string;
  key: string;
  value: string;
  category: 'Business' | 'Tech Stack' | 'Finance' | 'Brand';
}

export interface AppearanceSettings {
  theme: ThemePreset;
  avatarStyle: SharkAvatarStyle;
  customAvatarUrl: string;
  glowIntensity: number;
  sonarSpeed: number;
  particleDensity: boolean;
  glassBlur: number;
  uiSounds: boolean;
  compactLayout: boolean;
}

export interface VoiceSettings {
  wakeWordEnabled: boolean;
  wakeWord: string;
  autoSpeak: boolean;
  language: LanguageMode;
  pitch: number;
  rate: number;
  ownerVoiceVerified: boolean;
  ownerPassphrase: string;
}

export interface IntegrationSettings {
  geminiApiKey: string;
  geminiModel: string;
  whatsappWebhookUrl: string;
  whatsappBusinessNumber: string;
  ownerPin: string;
}

export interface PersonaSettings {
  assistantName: string;
  ownerName: string;
  defaultCurrency: 'INR';
  greeting: string;
  tone: PersonaTone;
}
