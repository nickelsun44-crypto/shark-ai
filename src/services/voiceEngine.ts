import type { LanguageMode } from '../types/shark';

export function speakSharkText(
  text: string,
  options: {
    enabled: boolean;
    language: LanguageMode;
    pitch: number;
    rate: number;
    onStart?: () => void;
    onEnd?: () => void;
  }
) {
  if (!options.enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    options.onEnd?.();
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const clean = text.replace(/```[\s\S]*?```/g, 'Code snippet generated.').replace(/[*_#`]/g, '');
    const utterance = new SpeechSynthesisUtterance(clean.slice(0, 500));
    utterance.lang = options.language === 'Tamil' ? 'ta-IN' : 'en-IN';
    utterance.pitch = options.pitch;
    utterance.rate = options.rate;
    utterance.onstart = () => options.onStart?.();
    utterance.onend = () => options.onEnd?.();
    utterance.onerror = () => options.onEnd?.();
    window.speechSynthesis.speak(utterance);
  } catch {
    options.onEnd?.();
  }
}

export function stopSharkSpeech() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

interface SpeechRecInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((ev: { results: ArrayLike<{ 0: { transcript: string }; isFinal: boolean }> }) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function createSpeechRecognizer(
  language: LanguageMode,
  continuous: boolean,
  onTranscript: (text: string, isFinal: boolean) => void,
  onEnd: () => void,
  onError?: (err: string) => void
): SpeechRecInstance | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: new () => SpeechRecInstance;
    webkitSpeechRecognition?: new () => SpeechRecInstance;
  };
  const Rec = win.SpeechRecognition || win.webkitSpeechRecognition;
  if (!Rec) return null;

  const rec = new Rec();
  rec.continuous = continuous;
  rec.interimResults = true;
  rec.lang = language === 'Tamil' ? 'ta-IN' : 'en-IN';
  rec.onresult = (ev) => {
    const lastIdx = ev.results.length - 1;
    if (lastIdx >= 0) {
      const res = ev.results[lastIdx];
      onTranscript(res[0].transcript, res.isFinal);
    }
  };
  rec.onerror = (ev) => {
    onError?.(ev.error);
  };
  rec.onend = () => onEnd();
  return rec;
}
