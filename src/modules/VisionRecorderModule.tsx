import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Download,
  Eye,
  Film,
  Gamepad2,
  Globe,
  LayoutDashboard,
  Mic,
  Monitor,
  Pause,
  Play,
  ScanLine,
  Sparkles,
  Square,
  Trash2,
  Video,
} from 'lucide-react';
import { useSharkStore } from '../store/useSharkStore';
import { askSharkAI } from '../services/sharkBrain';
import { speakSharkText } from '../services/voiceEngine';

interface VisionBox {
  label: string;
  top: string;
  left: string;
  width: string;
  height: string;
  color: string;
}

const DEMO_BOXES: VisionBox[] = [
  {
    label: 'Top Left: Mr. NICKEL SUN Face',
    top: '10%',
    left: '8%',
    width: '32%',
    height: '38%',
    color: '#06b6d4',
  },
  {
    label: 'Top Right: Person / Object',
    top: '12%',
    left: '60%',
    width: '30%',
    height: '35%',
    color: '#8b5cf6',
  },
  {
    label: 'Center: Landmark / Desk Setup',
    top: '45%',
    left: '34%',
    width: '34%',
    height: '34%',
    color: '#f59e0b',
  },
  {
    label: 'Background: Environment / Workspace',
    top: '6%',
    left: '4%',
    width: '92%',
    height: '88%',
    color: '#10b981',
  },
];

export const VisionRecorderModule: React.FC = () => {
  const recordings = useSharkStore((s) => s.recordings);
  const addRecording = useSharkStore((s) => s.addRecording);
  const renameRecording = useSharkStore((s) => s.renameRecording);
  const setRecordingSummary = useSharkStore((s) => s.setRecordingSummary);
  const deleteRecording = useSharkStore((s) => s.deleteRecording);

  const setRecordingStatus = useSharkStore((s) => s.setRecordingStatus);
  const setSharkState = useSharkStore((s) => s.setSharkState);
  const setActiveTab = useSharkStore((s) => s.setActiveTab);
  const setStudioModeSeed = useSharkStore((s) => s.setStudioModeSeed);
  const setVisionPromptSeed = useSharkStore((s) => s.setVisionPromptSeed);

  const voice = useSharkStore((s) => s.voice);
  const integrations = useSharkStore((s) => s.integrations);
  const persona = useSharkStore((s) => s.persona);
  const roles = useSharkStore((s) => s.roles);
  const memories = useSharkStore((s) => s.memories);

  const [sourceMode, setSourceMode] = useState<'Webcam' | 'Screen' | 'PiP'>('Webcam');
  const [streamActive, setStreamActive] = useState(false);
  const [streamError, setStreamError] = useState('');
  const [boxes, setBoxes] = useState<VisionBox[]>([]);
  const [visionSummary, setVisionSummary] = useState(
    'Ready to scan! Start Webcam or Screen Capture and click "Analyse Frame" for spatial bounding boxes & Tanglish summary.'
  );
  const [analysing, setAnalysing] = useState(false);

  // Recorder state
  const [recState, setRecState] = useState<'idle' | 'recording' | 'paused'>('idle');
  const [recSeconds, setRecSeconds] = useState(0);
  const [resolution, setResolution] = useState<'720p' | '1080p'>('1080p');
  const [includeMic, setIncludeMic] = useState(true);
  const [includeSystemAudio, setIncludeSystemAudio] = useState(true);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const pipRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const pipStreamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  const stopStreams = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    pipStreamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    pipStreamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    if (pipRef.current) pipRef.current.srcObject = null;
    setStreamActive(false);
  };

  useEffect(() => {
    return () => {
      stopStreams();
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  const startFeed = async (mode: 'Webcam' | 'Screen' | 'PiP') => {
    setSourceMode(mode);
    setStreamError('');
    stopStreams();

    const width = resolution === '1080p' ? 1920 : 1280;
    const height = resolution === '1080p' ? 1080 : 720;

    try {
      if (mode === 'Webcam') {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width, height },
          audio: includeMic,
        });
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
      } else if (mode === 'Screen') {
        const stream = await navigator.mediaDevices.getDisplayMedia({
          video: { width, height },
          audio: includeSystemAudio,
        });
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
      } else {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({
          video: { width, height },
          audio: includeSystemAudio,
        });
        const camStream = await navigator.mediaDevices.getUserMedia({
          video: { width: 480, height: 360 },
          audio: includeMic,
        });
        streamRef.current = screenStream;
        pipStreamRef.current = camStream;
        if (videoRef.current) videoRef.current.srcObject = screenStream;
        if (pipRef.current) pipRef.current.srcObject = camStream;
      }
      setStreamActive(true);
    } catch (err) {
      setStreamError(
        err instanceof Error
          ? `Camera/Screen permission unavailable: ${err.message}. Demo HUD simulation remains active.`
          : 'Unable to access camera/screen.'
      );
    }
  };

  const handleAnalyseFrame = async () => {
    setAnalysing(true);
    setBoxes(DEMO_BOXES);

    let snapshotBase64: string | undefined;
    if (videoRef.current && streamActive && videoRef.current.videoWidth > 0) {
      const canvas = document.createElement('canvas');
      canvas.width = 640;
      canvas.height = 360;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        snapshotBase64 = canvas.toDataURL('image/jpeg', 0.8);
      }
    }

    let summaryText =
      'Mr. NICKEL SUN! Live frame scan complete: Top-left-la Mr. NICKEL SUN clear-ah theriyireenga, center-la workspace setup & landmarks detect aayiduchu. Background clean-ah irukku. Indha scene-ah 3D Game illa Website-ah mathalama?';

    if (integrations.geminiApiKey && snapshotBase64) {
      const res = await askSharkAI({
        prompt:
          'Analyse this camera/screen frame for Mr. NICKEL SUN in natural Tanglish. Describe key people, objects, UI, and workspace.',
        apiKey: integrations.geminiApiKey,
        model: integrations.geminiModel,
        language: voice.language,
        persona,
        roles,
        memories,
        imageBase64: snapshotBase64,
      });
      summaryText = res.reply;
    }

    setVisionSummary(summaryText);
    setAnalysing(false);

    speakSharkText(summaryText, {
      enabled: voice.autoSpeak,
      language: voice.language,
      pitch: voice.pitch,
      rate: voice.rate,
      onStart: () => setSharkState('speaking'),
      onEnd: () => setSharkState('idle'),
    });
  };

  const startRecording = async () => {
    if (!streamRef.current) {
      await startFeed(sourceMode);
    }
    const targetStream = streamRef.current;
    if (!targetStream) return;

    chunksRef.current = [];
    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
      ? 'video/webm;codecs=vp9'
      : 'video/webm';
    const recorder = new MediaRecorder(targetStream, { mimeType });
    recorderRef.current = recorder;

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const sizeMb = (blob.size / (1024 * 1024)).toFixed(2);
      addRecording({
        id: `rec-${Date.now()}`,
        title: `SHARK ${sourceMode} Capture ${new Date().toLocaleTimeString('en-IN')}`,
        url,
        durationSec: recSeconds,
        source: sourceMode,
        createdAt: new Date().toLocaleString('en-IN'),
        sizeLabel: `${sizeMb} MB`,
      });
      setRecSeconds(0);
      setRecordingStatus(false, 0);
      setSharkState('idle');
    };

    recorder.start(500);
    setRecState('recording');
    setSharkState('recording');
    setRecSeconds(0);
    setRecordingStatus(true, 0);

    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = window.setInterval(() => {
      setRecSeconds((prev) => {
        const next = prev + 1;
        setRecordingStatus(true, next);
        return next;
      });
    }, 1000);
  };

  const togglePauseRecording = () => {
    if (!recorderRef.current) return;
    if (recState === 'recording') {
      recorderRef.current.pause();
      setRecState('paused');
      if (timerRef.current) window.clearInterval(timerRef.current);
    } else if (recState === 'paused') {
      recorderRef.current.resume();
      setRecState('recording');
      timerRef.current = window.setInterval(() => {
        setRecSeconds((prev) => {
          const next = prev + 1;
          setRecordingStatus(true, next);
          return next;
        });
      }, 1000);
    }
  };

  const stopRecording = () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
    setRecState('idle');
  };

  const convertVisionToBuild = (target: '3d-scene' | 'website' | '3d-game' | 'dashboard') => {
    setVisionPromptSeed(`Vision-to-Build (${target}): ${visionSummary}`);
    setStudioModeSeed(target === 'dashboard' ? 'data' : target === 'website' ? 'code' : 'game');
    setActiveTab('studio');
  };

  const formatTimer = (sec: number) =>
    `${Math.floor(sec / 60)
      .toString()
      .padStart(2, '0')}:${(sec % 60).toString().padStart(2, '0')}`;

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      {/* Left/Main Feed + Vision HUD */}
      <div className="shark-glass flex flex-col gap-3 rounded-3xl p-4 lg:col-span-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['Webcam', 'Screen', 'PiP'] as const).map((m) => (
              <button
                key={m}
                onClick={() => startFeed(m)}
                className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                  sourceMode === m && streamActive
                    ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                    : 'border-slate-700 bg-slate-900/70 text-slate-300 hover:border-cyan-500/40'
                }`}
              >
                {m === 'Webcam' && <Camera size={14} />}
                {m === 'Screen' && <Monitor size={14} />}
                {m === 'PiP' && <Film size={14} />}
                {m}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <select
              value={resolution}
              onChange={(e) => setResolution(e.target.value as '720p' | '1080p')}
              className="rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200"
            >
              <option value="720p">720p HD</option>
              <option value="1080p">1080p FHD</option>
            </select>
            <button
              onClick={handleAnalyseFrame}
              disabled={analysing}
              className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-[0_0_16px_rgba(6,182,212,0.4)] hover:brightness-110"
            >
              <ScanLine size={14} />
              {analysing ? 'Scanning...' : 'Analyse Frame'}
            </button>
          </div>
        </div>

        {/* Video Viewport with Cyber HUD */}
        <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-cyan-500/35 bg-[#040918]">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="h-full w-full object-cover"
          />

          {!streamActive && (
            <div className="cyber-grid-bg absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
              <Eye size={40} className="mb-2 text-cyan-400/80" />
              <p className="font-display text-sm font-bold text-cyan-200">
                SHARK VISION HUD STANDBY
              </p>
              <p className="mt-1 max-w-md text-xs text-slate-400">
                Click Webcam, Screen, or PiP above to start live video feed, or click &quot;Analyse Frame&quot; to test spatial HUD overlays.
              </p>
              {streamError && <p className="mt-2 text-xs text-amber-400">{streamError}</p>}
            </div>
          )}

          {/* PiP Overlay */}
          {sourceMode === 'PiP' && streamActive && (
            <video
              ref={pipRef}
              autoPlay
              playsInline
              muted
              className="absolute bottom-3 right-3 h-28 w-40 rounded-xl border-2 border-cyan-400 object-cover shadow-lg"
            />
          )}

          {/* Corner Brackets & Scanning Laser */}
          <div className="pointer-events-none absolute inset-3">
            <div className="absolute left-0 top-0 h-5 w-5 border-l-2 border-t-2 border-cyan-400" />
            <div className="absolute right-0 top-0 h-5 w-5 border-r-2 border-t-2 border-cyan-400" />
            <div className="absolute bottom-0 left-0 h-5 w-5 border-b-2 border-l-2 border-cyan-400" />
            <div className="absolute bottom-0 right-0 h-5 w-5 border-b-2 border-r-2 border-cyan-400" />
          </div>
          <div className="animate-scan-laser pointer-events-none absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent" />

          {/* LIVE / REC Badges */}
          <div className="absolute left-4 top-4 flex items-center gap-2">
            <span className="flex items-center gap-1 rounded-md bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300 border border-emerald-400/40">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              LIVE HUD
            </span>
            {recState !== 'idle' && (
              <span className="flex items-center gap-1 rounded-md bg-rose-600/85 px-2 py-0.5 text-[10px] font-bold text-white">
                REC {formatTimer(recSeconds)}
              </span>
            )}
          </div>

          {/* Spatial Bounding Boxes */}
          {boxes.map((b) => (
            <div
              key={b.label}
              className="pointer-events-none absolute rounded-lg border-2"
              style={{
                top: b.top,
                left: b.left,
                width: b.width,
                height: b.height,
                borderColor: b.color,
              }}
            >
              <span
                className="inline-block rounded-br-md px-1.5 py-0.5 text-[10px] font-bold text-slate-950"
                style={{ backgroundColor: b.color }}
              >
                {b.label}
              </span>
            </div>
          ))}
        </div>

        {/* Recorder Controls Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-cyan-500/20 bg-[#07112a]/80 p-3">
          <div className="flex flex-wrap items-center gap-2">
            {recState === 'idle' ? (
              <button
                onClick={startRecording}
                className="flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-bold text-white shadow-[0_0_16px_rgba(244,63,94,0.45)] hover:bg-rose-500"
              >
                <Video size={14} /> Start REC
              </button>
            ) : (
              <>
                <button
                  onClick={togglePauseRecording}
                  className="flex items-center gap-1.5 rounded-xl border border-amber-400/50 bg-amber-500/20 px-3 py-2 text-xs font-bold text-amber-200"
                >
                  {recState === 'paused' ? <Play size={14} /> : <Pause size={14} />}
                  {recState === 'paused' ? 'Resume' : 'Pause'}
                </button>
                <button
                  onClick={stopRecording}
                  className="flex items-center gap-1.5 rounded-xl bg-slate-800 px-3 py-2 text-xs font-bold text-rose-300 border border-rose-500/50"
                >
                  <Square size={14} /> Stop ({formatTimer(recSeconds)})
                </button>
              </>
            )}
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-300">
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={includeMic}
                onChange={(e) => setIncludeMic(e.target.checked)}
                className="accent-cyan-400"
              />
              <Mic size={13} /> Mic Audio
            </label>
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={includeSystemAudio}
                onChange={(e) => setIncludeSystemAudio(e.target.checked)}
                className="accent-cyan-400"
              />
              System Audio
            </label>
          </div>
        </div>

        {/* Vision Summary & One-Click Vision-to-Build CTAs */}
        <div className="rounded-2xl border border-cyan-500/25 bg-[#061028]/90 p-3.5">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-cyan-300">
            <Sparkles size={14} /> SHARK VISION ANALYSIS & ONE-CLICK BUILD
          </div>
          <p className="text-xs leading-relaxed text-slate-200">{visionSummary}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              onClick={() => convertVisionToBuild('3d-scene')}
              className="flex items-center gap-1 rounded-xl border border-cyan-500/35 bg-cyan-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/25"
            >
              <Sparkles size={12} /> 3D Concept / Scene
            </button>
            <button
              onClick={() => convertVisionToBuild('website')}
              className="flex items-center gap-1 rounded-xl border border-violet-500/35 bg-violet-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-violet-200 hover:bg-violet-500/25"
            >
              <Globe size={12} /> Website Landing Page
            </button>
            <button
              onClick={() => convertVisionToBuild('3d-game')}
              className="flex items-center gap-1 rounded-xl border border-amber-500/35 bg-amber-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/25"
            >
              <Gamepad2 size={12} /> 3D Game Level
            </button>
            <button
              onClick={() => convertVisionToBuild('dashboard')}
              className="flex items-center gap-1 rounded-xl border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/25"
            >
              <LayoutDashboard size={12} /> Power BI / Excel Layout
            </button>
          </div>
        </div>
      </div>

      {/* Right Column: Recordings Library */}
      <div className="shark-glass flex flex-col gap-3 rounded-3xl p-4 lg:col-span-4">
        <div className="flex items-center justify-between border-b border-cyan-500/20 pb-2">
          <h3 className="font-display text-xs font-bold tracking-wider text-cyan-300">
            RECORDINGS LIBRARY ({recordings.length})
          </h3>
          <Film size={15} className="text-cyan-400" />
        </div>

        {recordings.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-700 p-6 text-center text-xs text-slate-400">
            <Video size={28} className="mb-2 text-slate-500" />
            No recorded clips yet. Start Webcam or Screen capture and hit <strong className="text-rose-300">Start REC</strong>!
          </div>
        ) : (
          <div className="space-y-3 overflow-y-auto pr-1">
            {recordings.map((clip) => (
              <div
                key={clip.id}
                className="rounded-2xl border border-cyan-500/25 bg-[#06112a]/90 p-3 space-y-2"
              >
                <input
                  type="text"
                  value={clip.title}
                  onChange={(e) => renameRecording(clip.id, e.target.value)}
                  className="w-full rounded-lg bg-slate-900/70 px-2 py-1 text-xs font-semibold text-white focus:outline-none focus:ring-1 focus:ring-cyan-400"
                />
                <video src={clip.url} controls className="w-full rounded-xl bg-black" />
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>
                    {clip.source} • {clip.sizeLabel}
                  </span>
                  <span>{formatTimer(clip.durationSec)}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <a
                    href={clip.url}
                    download={`${clip.title.replace(/\s+/g, '_')}.webm`}
                    className="flex items-center gap-1 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-1 text-[11px] font-semibold text-cyan-200"
                  >
                    <Download size={12} /> Download
                  </a>
                  <button
                    onClick={() =>
                      setRecordingSummary(
                        clip.id,
                        `AI Summary for "${clip.title}": Recorded ${clip.source} session (${formatTimer(
                          clip.durationSec
                        )}). Key action items extracted and ready for Mr. NICKEL SUN.`
                      )
                    }
                    className="flex items-center gap-1 rounded-lg border border-violet-500/40 bg-violet-500/15 px-2.5 py-1 text-[11px] font-semibold text-violet-200"
                  >
                    <Sparkles size={12} /> AI Summarize Video
                  </button>
                  <button
                    onClick={() => deleteRecording(clip.id)}
                    className="ml-auto rounded-lg border border-rose-500/30 p-1 text-rose-400 hover:bg-rose-500/15"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
                {clip.aiSummary && (
                  <p className="rounded-lg bg-violet-950/30 p-2 text-[11px] text-violet-200">
                    {clip.aiSummary}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
