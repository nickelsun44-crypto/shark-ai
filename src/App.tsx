import React, { useCallback, useEffect, useRef, useState } from 'react';
import { InspectorPanel } from './components/InspectorPanel';
import { Sidebar } from './components/Sidebar';
import { TopHudBar } from './components/TopHudBar';
import { ApprovalsModule } from './modules/ApprovalsModule';
import { ChatModule } from './modules/ChatModule';
import { DevDataGameStudio } from './modules/DevDataGameStudio';
import { GrowthHubModule } from './modules/GrowthHubModule';
import { HomeModule } from './modules/HomeModule';
import { OpsWhatsAppModule } from './modules/OpsWhatsAppModule';
import { SettingsModule } from './modules/SettingsModule';
import { SkillsMemoryModule } from './modules/SkillsMemoryModule';
import { VisionRecorderModule } from './modules/VisionRecorderModule';
import { askSharkAI } from './services/sharkBrain';
import { playCyberBlip, playSharkSongMelody } from './services/soundFx';
import { createSpeechRecognizer, speakSharkText } from './services/voiceEngine';
import { THEME_PALETTES, useSharkStore } from './store/useSharkStore';

export function App() {
  const activeTab = useSharkStore((s) => s.activeTab);
  const setActiveTab = useSharkStore((s) => s.setActiveTab);
  const setStudioModeSeed = useSharkStore((s) => s.setStudioModeSeed);
  const setSharkState = useSharkStore((s) => s.setSharkState);
  const setLiveTranscript = useSharkStore((s) => s.setLiveTranscript);
  const setLastSharkReply = useSharkStore((s) => s.setLastSharkReply);
  const addMessage = useSharkStore((s) => s.addMessage);

  const appearance = useSharkStore((s) => s.appearance);
  const voice = useSharkStore((s) => s.voice);
  const integrations = useSharkStore((s) => s.integrations);
  const persona = useSharkStore((s) => s.persona);
  const roles = useSharkStore((s) => s.roles);
  const memories = useSharkStore((s) => s.memories);

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [micActive, setMicActive] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0.2);

  const recRef = useRef<ReturnType<typeof createSpeechRecognizer>>(null);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);

  // Sync theme CSS variables
  useEffect(() => {
    const palette = THEME_PALETTES[appearance.theme];
    const root = document.documentElement.style;
    root.setProperty('--shark-primary', palette.primary);
    root.setProperty('--shark-secondary', palette.secondary);
    root.setProperty('--shark-gold', palette.gold);
    root.setProperty('--shark-blur', `${appearance.glassBlur}px`);
  }, [appearance.theme, appearance.glassBlur]);

  const handleExecutePrompt = useCallback(
    async (text: string, imageBase64?: string) => {
      setLiveTranscript(text);
      addMessage({
        role: 'user',
        content: text,
        language: voice.language,
      });

      const res = await askSharkAI({
        prompt: text,
        apiKey: integrations.geminiApiKey,
        model: integrations.geminiModel,
        language: voice.language,
        persona,
        roles,
        memories,
        imageBase64,
      });

      setLastSharkReply(res.reply);
      addMessage({
        role: 'shark',
        content: res.reply,
        language: voice.language,
      });

      if (res.studioSeed) setStudioModeSeed(res.studioSeed);
      if (res.navigateTo) setActiveTab(res.navigateTo);

      if (res.triggerAction === 'sing') {
        setSharkState('singing');
        playSharkSongMelody();
        setTimeout(() => setSharkState('idle'), 3200);
        return;
      }

      speakSharkText(res.reply, {
        enabled: voice.autoSpeak,
        language: voice.language,
        pitch: voice.pitch,
        rate: voice.rate,
        onStart: () => setSharkState('speaking'),
        onEnd: () => setSharkState('idle'),
      });
    },
    [
      addMessage,
      integrations.geminiApiKey,
      integrations.geminiModel,
      memories,
      persona,
      roles,
      setActiveTab,
      setLastSharkReply,
      setLiveTranscript,
      setSharkState,
      setStudioModeSeed,
      voice.autoSpeak,
      voice.language,
      voice.pitch,
      voice.rate,
    ]
  );

  const stopMic = useCallback(() => {
    recRef.current?.stop();
    recRef.current = null;
    audioStreamRef.current?.getTracks().forEach((t) => t.stop());
    audioStreamRef.current = null;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setMicActive(false);
    setAudioLevel(0.2);
    setSharkState('idle');
  }, [setSharkState]);

  const toggleMic = useCallback(async () => {
    if (micActive) {
      stopMic();
      return;
    }

    playCyberBlip(appearance.uiSounds, 820, 0.06);
    setMicActive(true);
    setSharkState('listening');

    // Web Audio Analyser for live radial equalizer
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioStreamRef.current = stream;
      const ctx = new AudioContext();
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      src.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        analyser.getByteFrequencyData(data);
        const avg = data.reduce((a, b) => a + b, 0) / data.length;
        setAudioLevel(Math.min(1, Math.max(0.25, avg / 120)));
        rafRef.current = requestAnimationFrame(tick);
      };
      tick();
    } catch {
      // Mic analyser optional fallback
    }

    const rec = createSpeechRecognizer(
      voice.language,
      voice.wakeWordEnabled,
      (transcript, isFinal) => {
        setLiveTranscript(transcript);
        if (isFinal) {
          const clean = transcript.trim();
          if (clean) {
            handleExecutePrompt(clean);
          }
        }
      },
      () => {
        if (!voice.wakeWordEnabled) {
          stopMic();
        }
      }
    );

    if (rec) {
      recRef.current = rec;
      try {
        rec.start();
      } catch {
        stopMic();
      }
    }
  }, [
    appearance.uiSounds,
    handleExecutePrompt,
    micActive,
    setLiveTranscript,
    setSharkState,
    stopMic,
    voice.language,
    voice.wakeWordEnabled,
  ]);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key.toLowerCase() === 'm') {
        e.preventDefault();
        toggleMic();
      } else if (e.ctrlKey && e.key.toLowerCase() === 'r') {
        e.preventDefault();
        setActiveTab('vision');
      } else if (e.key === 'Escape') {
        setMobileSidebarOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setActiveTab, toggleMic]);

  return (
    <div className="cyber-grid-bg flex min-h-screen w-full text-slate-100">
      <Sidebar
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col gap-3 p-3 sm:p-4">
        <TopHudBar
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          micActive={micActive}
          onToggleMic={toggleMic}
        />

        <div className="flex min-h-0 flex-1 gap-4">
          <main className="min-w-0 flex-1 overflow-y-auto">
            {activeTab === 'home' && (
              <HomeModule
                onExecutePrompt={handleExecutePrompt}
                micActive={micActive}
                onToggleMic={toggleMic}
                audioLevel={audioLevel}
              />
            )}
            {activeTab === 'chat' && <ChatModule onExecutePrompt={handleExecutePrompt} />}
            {activeTab === 'vision' && <VisionRecorderModule />}
            {activeTab === 'studio' && <DevDataGameStudio />}
            {activeTab === 'growth' && <GrowthHubModule />}
            {activeTab === 'ops' && <OpsWhatsAppModule />}
            {activeTab === 'approvals' && <ApprovalsModule />}
            {activeTab === 'skills' && <SkillsMemoryModule />}
            {activeTab === 'settings' && <SettingsModule />}
          </main>

          <InspectorPanel />
        </div>
      </div>
    </div>
  );
}

export default App;
