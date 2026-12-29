import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Music } from 'lucide-react';
import { THEME_PALETTES, useSharkStore } from '../store/useSharkStore';
import type { SharkState } from '../types/shark';

interface CyberSharkAvatarProps {
  size?: 'sm' | 'md' | 'lg';
  state?: SharkState;
  audioLevel?: number;
}

export const CyberSharkAvatar: React.FC<CyberSharkAvatarProps> = ({
  size = 'lg',
  state: propState,
  audioLevel = 0.25,
}) => {
  const storeState = useSharkStore((s) => s.sharkState);
  const appearance = useSharkStore((s) => s.appearance);
  const state = propState ?? storeState;
  const palette = THEME_PALETTES[appearance.theme];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const dims =
    size === 'sm'
      ? { box: 44, canvas: 44, svg: 30 }
      : size === 'md'
        ? { box: 140, canvas: 160, svg: 96 }
        : { box: 260, canvas: 310, svg: 164 };

  useEffect(() => {
    if (size === 'sm') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let phase = 0;

    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2;
      ctx.clearRect(0, 0, w, h);

      phase += 0.04 * appearance.sonarSpeed;

      // Concentric sonar rings
      const baseRadius = size === 'lg' ? 104 : 58;
      for (let i = 0; i < 3; i++) {
        const pulse = ((phase * 0.4 + i * 0.33) % 1) * 26;
        const r = baseRadius + pulse;
        const alpha = Math.max(0, 0.45 - pulse / 65);
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle =
          state === 'recording'
            ? `rgba(244, 63, 94, ${alpha})`
            : state === 'speaking'
              ? `rgba(124, 58, 237, ${alpha})`
              : `${palette.primary}${Math.round(alpha * 255)
                  .toString(16)
                  .padStart(2, '0')}`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Radial frequency equalizer bars
      const barCount = size === 'lg' ? 64 : 36;
      const innerR = size === 'lg' ? 92 : 50;
      const energyBoost =
        state === 'speaking'
          ? 0.85
          : state === 'listening'
            ? Math.max(0.4, audioLevel)
            : state === 'singing'
              ? 0.9
              : state === 'recording'
                ? 0.6
                : 0.18;

      for (let i = 0; i < barCount; i++) {
        const angle = (i / barCount) * Math.PI * 2 - Math.PI / 2;
        const wave =
          Math.sin(phase * 2.6 + i * 0.45) * 0.5 +
          Math.cos(phase * 1.7 - i * 0.3) * 0.5;
        const barLen = (size === 'lg' ? 6 : 3) + Math.abs(wave) * (size === 'lg' ? 26 : 12) * energyBoost;
        const x1 = cx + Math.cos(angle) * innerR;
        const y1 = cy + Math.sin(angle) * innerR;
        const x2 = cx + Math.cos(angle) * (innerR + barLen);
        const y2 = cy + Math.sin(angle) * (innerR + barLen);

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle =
          state === 'recording'
            ? '#f43f5e'
            : i % 3 === 0
              ? palette.secondary
              : palette.primary;
        ctx.lineWidth = size === 'lg' ? 2.5 : 1.8;
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [size, state, audioLevel, appearance.sonarSpeed, palette]);

  const glowAlpha = (appearance.glowIntensity / 100) * 0.7;
  const ringColor =
    state === 'recording'
      ? '#f43f5e'
      : state === 'speaking'
        ? palette.secondary
        : palette.primary;

  return (
    <div
      className="relative flex items-center justify-center select-none"
      style={{ width: dims.box, height: dims.box }}
    >
      {size !== 'sm' && (
        <canvas
          ref={canvasRef}
          width={dims.canvas}
          height={dims.canvas}
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
        />
      )}

      {state === 'singing' && size === 'lg' && (
        <div className="pointer-events-none absolute inset-0">
          {[0, 1, 2].map((i) => (
            <Music
              key={i}
              className="animate-float-note absolute text-amber-400"
              style={{
                left: `${25 + i * 25}%`,
                top: '20%',
                animationDelay: `${i * 0.65}s`,
              }}
              size={20}
            />
          ))}
        </div>
      )}

      <motion.div
        animate={{
          scale:
            state === 'speaking'
              ? [1, 1.04, 1]
              : state === 'listening'
                ? [1, 1.025, 1]
                : 1,
        }}
        transition={{ repeat: Infinity, duration: state === 'speaking' ? 0.7 : 2.2 }}
        className="relative flex items-center justify-center rounded-full border-2 bg-[#060f26]/90 p-2"
        style={{
          width: size === 'sm' ? 40 : size === 'md' ? 104 : 182,
          height: size === 'sm' ? 40 : size === 'md' ? 104 : 182,
          borderColor: ringColor,
          boxShadow: `0 0 ${size === 'sm' ? 14 : 36}px ${ringColor}${Math.round(glowAlpha * 255)
            .toString(16)
            .padStart(2, '0')}`,
        }}
      >
        {appearance.avatarStyle === 'custom-image' && appearance.customAvatarUrl ? (
          <img
            src={appearance.customAvatarUrl}
            alt="SHARK Avatar"
            className="h-full w-full rounded-full object-cover"
          />
        ) : (
          <svg
            viewBox="0 0 200 200"
            width={dims.svg}
            height={dims.svg}
            className="drop-shadow-[0_0_12px_rgba(6,182,212,0.55)]"
          >
            <defs>
              <linearGradient id="sharkBody" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop
                  offset="0%"
                  stopColor={appearance.avatarStyle === 'hologram-svg' ? '#22d3ee' : '#0f294a'}
                />
                <stop
                  offset="100%"
                  stopColor={appearance.avatarStyle === 'hologram-svg' ? '#818cf8' : '#061229'}
                />
              </linearGradient>
              <linearGradient id="sharkFin" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={palette.primary} />
                <stop offset="100%" stopColor={palette.secondary} />
              </linearGradient>
            </defs>

            {/* Outer cyber shield ring */}
            <circle
              cx="100"
              cy="100"
              r="90"
              fill="none"
              stroke={palette.primary}
              strokeOpacity="0.3"
              strokeWidth="2"
              strokeDasharray="10 6"
            />

            {/* Dorsal Fin */}
            <path
              d="M95 16 L132 62 L82 58 Z"
              fill="url(#sharkFin)"
              opacity="0.92"
            />

            {/* Armored Cyber Shark Head Silhouette */}
            <path
              d="M34 112 C48 64, 92 44, 148 56 C168 62, 180 80, 174 98 C162 118, 134 126, 108 128 C124 138, 142 140, 152 138 C132 158, 86 164, 52 142 L26 156 L40 126 Z"
              fill="url(#sharkBody)"
              stroke={palette.primary}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />

            {/* Cyber Armor Seam Lines */}
            <path
              d="M66 96 L112 88 M74 108 L108 102 M56 122 L88 120"
              stroke={palette.primary}
              strokeWidth="2"
              strokeOpacity="0.7"
              strokeLinecap="round"
            />

            {/* Gill Slits */}
            <path
              d="M78 96 Q74 108 78 120 M88 94 Q84 108 88 121 M98 92 Q94 107 98 120"
              fill="none"
              stroke={palette.secondary}
              strokeWidth="2.4"
              strokeLinecap="round"
            />

            {/* Glowing Cyber Eye (Gold + Cyan core) */}
            <polygon
              points="132,80 152,74 146,88 130,88"
              fill={palette.gold}
            />
            <circle cx="141" cy="82" r="2.6" fill="#ffffff" />

            {/* Razor Jaw Accent */}
            <path
              d="M118 118 L126 112 L134 118 L142 112 L150 116 L158 109"
              fill="none"
              stroke="#e2e8f0"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </motion.div>
    </div>
  );
};
