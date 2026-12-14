import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  ANC_THEME,
  KEY_FRAMES,
  TIMELINE,
  TOTAL_DURATION_FRAMES,
  V3_PALETTE,
  V3_SAFE_ZONE,
} from '../timings';

/**
 * Generates a deterministic multi-harmonic SVG path for lush layered silk/ink acoustic waves.
 */
export function buildSwissWavePath({
  width,
  centerY,
  amplitude,
  cycles,
  phase,
  inverted = false,
  harmonics = 0,
  points = 96,
  envelope = true,
}: {
  width: number;
  centerY: number;
  amplitude: number;
  cycles: number;
  phase: number;
  inverted?: boolean;
  harmonics?: number;
  points?: number;
  envelope?: boolean;
}): string {
  const sign = inverted ? -1 : 1;
  const cmds: string[] = [];

  for (let i = 0; i <= points; i++) {
    const t = i / points;
    const x = t * width;
    const edgeWindow = envelope ? Math.sin(Math.PI * t) ** 0.45 : 1;
    const primary = Math.sin(t * Math.PI * 2 * cycles + phase);
    const overtone =
      harmonics > 0
        ? harmonics *
          (0.55 * Math.sin(t * Math.PI * 2 * cycles * 2.18 - phase * 1.45) +
            0.35 * Math.sin(t * Math.PI * 2 * cycles * 3.7 + phase * 0.85))
        : 0;
    const y = centerY + sign * amplitude * edgeWindow * (primary + overtone);
    cmds.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }

  return cmds.join(' ');
}

/**
 * Generates a closed area ribbon path beneath a wave to the baseline (for translucent ink-wash fills).
 */
export function buildSwissWaveAreaPath(params: Parameters<typeof buildSwissWavePath>[0]): string {
  const line = buildSwissWavePath(params);
  return `${line} L ${params.width.toFixed(1)} ${params.centerY.toFixed(1)} L 0 ${params.centerY.toFixed(1)} Z`;
}

/**
 * Decluttered, High-Craft Swiss Daylight Studio Backdrop:
 * - Warm 300gsm archival cotton paper with fractal micro-grain & drifting gallery window sunbeam
 * - Scene-reactive subtle ambient mood wash (including calm eucalyptus vacuum at f=132!)
 * - Ultra-clean single 3px top progress bar (ZERO noisy text headers competing with subtitles!)
 */
export const SwissEditorialBackdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [0, TOTAL_DURATION_FRAMES], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Scene-reactive ambient gallery wash
  let moodColor = 'rgba(226, 59, 45, 0.11)';
  if (
    (frame >= KEY_FRAMES.s1Collide && frame < TIMELINE.scene2.from) ||
    (frame >= 300 && frame < 690)
  ) {
    moodColor = 'rgba(10, 135, 92, 0.12)';
  } else if (frame >= TIMELINE.scene4.from && frame < TIMELINE.scene5.from) {
    moodColor = 'rgba(217, 119, 6, 0.11)';
  } else if (frame >= TIMELINE.scene5.from) {
    moodColor = 'rgba(22, 88, 214, 0.095)';
  }

  const sunShiftX = Math.sin(frame * 0.015) * 64;
  const sunShiftY = Math.cos(frame * 0.011) * 40;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: V3_PALETTE.paper,
        overflow: 'hidden',
      }}
    >
      {/* Layered Daylight Gallery Illumination + Scene-Reactive Atmospheric Wash */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `
            radial-gradient(ellipse 74% 50% at ${(28 + sunShiftX * 0.08).toFixed(1)}% ${(16 + sunShiftY * 0.08).toFixed(1)}%, rgba(255, 254, 249, 0.96) 0%, rgba(244, 240, 232, 0) 64%),
            radial-gradient(ellipse 70% 54% at ${(68 - sunShiftX * 0.07).toFixed(1)}% ${(52 + sunShiftY * 0.06).toFixed(1)}%, ${moodColor} 0%, rgba(244, 240, 232, 0) 68%),
            radial-gradient(ellipse 85% 46% at 50% 96%, rgba(210, 198, 178, 0.56) 0%, rgba(244, 240, 232, 0) 62%)
          `,
        }}
      />

      {/* Soft Diagonal Architectural Window Sunbeam */}
      <div
        style={{
          position: 'absolute',
          top: -180,
          left: -140 + sunShiftX,
          width: 680,
          height: 2280,
          background:
            'linear-gradient(108deg, rgba(255,255,255,0) 0%, rgba(255,253,245,0.44) 48%, rgba(255,255,255,0) 100%)',
          transform: 'rotate(-14deg)',
          pointerEvents: 'none',
        }}
      />

      {/* Precision Drafting Dot-Grid + Cotton Paper Grain */}
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        <defs>
          <pattern id="swissDotGridV3" width="48" height="48" patternUnits="userSpaceOnUse">
            <path
              d="M 48 0 L 0 0 0 48"
              fill="none"
              stroke="rgba(20, 22, 26, 0.032)"
              strokeWidth="1"
            />
            <circle cx="0" cy="0" r="1.15" fill="rgba(20, 22, 26, 0.13)" />
          </pattern>
          <pattern id="swissMajorGridV3" width="192" height="192" patternUnits="userSpaceOnUse">
            <rect width="192" height="192" fill="url(#swissDotGridV3)" />
            <path
              d="M 192 0 L 0 0 0 192"
              fill="none"
              stroke="rgba(20, 22, 26, 0.06)"
              strokeWidth="1.1"
            />
          </pattern>
          <filter id="v3CottonGrain">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.78"
              numOctaves="3"
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>

        <rect width="1080" height="1920" fill="url(#swissMajorGridV3)" />
        <rect width="1080" height="1920" filter="url(#v3CottonGrain)" opacity="0.035" />
      </svg>

      {/* Ultra-Minimal Hairline Progress Bar Only (Zero Text Header Clutter!) */}
      <div
        style={{
          position: 'absolute',
          top: V3_SAFE_ZONE.top + 2,
          left: V3_SAFE_ZONE.left,
          width: V3_SAFE_ZONE.width,
          height: 3.5,
          backgroundColor: 'rgba(20, 22, 26, 0.1)',
          borderRadius: 3,
          overflow: 'hidden',
          zIndex: 55,
        }}
      >
        <div
          style={{
            position: 'absolute',
            right: 0,
            top: 0,
            bottom: 0,
            width: `${(progress * 100).toFixed(2)}%`,
            background: `linear-gradient(to left, ${V3_PALETTE.cobalt}, ${V3_PALETTE.teal})`,
            borderRadius: 3,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

export type WhipDirection = 'none' | 'left' | 'right' | 'up' | 'zoom';

/**
 * Dynamic Viral Camera Stage:
 * - Honors the true Instagram Reels asymmetric safe zone (X: 64..928, Y: 274..1342)
 * - Supports energetic Whip-Pan & Zoom-Punch scene entrances + subtle continuous Ken-Burns camera motion
 */
export const SwissSafeStage: React.FC<{
  children: React.ReactNode;
  style?: React.CSSProperties;
  whip?: WhipDirection;
  cameraZoom?: number;
  cameraShiftX?: number;
  cameraShiftY?: number;
}> = ({
  children,
  style,
  whip = 'up',
  cameraZoom = 1,
  cameraShiftX = 0,
  cameraShiftY = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 310, mass: 0.62 },
  });

  let whipX = 0;
  let whipY = 0;
  let whipScale = 1;

  if (whip === 'left') {
    whipX = (1 - enter) * 160;
  } else if (whip === 'right') {
    whipX = (1 - enter) * -160;
  } else if (whip === 'up') {
    whipY = (1 - enter) * 56;
  } else if (whip === 'zoom') {
    whipScale = interpolate(enter, [0, 1], [1.14, 1]);
  }

  return (
    <div
      style={{
        position: 'absolute',
        top: V3_SAFE_ZONE.top + 16,
        left: V3_SAFE_ZONE.left,
        width: V3_SAFE_ZONE.width,
        height: V3_SAFE_ZONE.stageHeight - 16,
        direction: 'rtl',
        fontFamily: ANC_THEME.fontFamily,
        opacity: whip === 'none' ? 1 : Math.min(1, enter * 1.9),
        transform: `translate3d(${(whipX + cameraShiftX).toFixed(2)}px, ${(whipY + cameraShiftY).toFixed(2)}px, 0) scale(${(whipScale * cameraZoom).toFixed(4)})`,
        transformOrigin: 'center center',
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/**
 * Refined tactile archival studio plate (used selectively—never cookie-cutter across every scene!).
 */
export const EditorialPlate: React.FC<{
  children: React.ReactNode;
  style?: React.CSSProperties;
  accent?: 'none' | 'ink' | 'teal' | 'vermilion' | 'cobalt' | 'ochre';
}> = ({ children, style, accent = 'none' }) => {
  const borderMap = {
    none: 'rgba(20, 22, 26, 0.14)',
    ink: 'rgba(20, 22, 26, 0.28)',
    teal: 'rgba(10, 135, 92, 0.38)',
    vermilion: 'rgba(226, 59, 45, 0.38)',
    cobalt: 'rgba(22, 88, 214, 0.38)',
    ochre: 'rgba(217, 119, 6, 0.4)',
  };

  const glowMap = {
    none: 'rgba(20, 22, 26, 0.08)',
    ink: 'rgba(20, 22, 26, 0.12)',
    teal: 'rgba(10, 135, 92, 0.13)',
    vermilion: 'rgba(226, 59, 45, 0.13)',
    cobalt: 'rgba(22, 88, 214, 0.13)',
    ochre: 'rgba(217, 119, 6, 0.13)',
  };

  return (
    <div
      style={{
        background: 'linear-gradient(180deg, #FFFFFF 0%, #FAF7F0 100%)',
        border: `1.5px solid ${borderMap[accent]}`,
        borderRadius: 24,
        boxShadow: `0 24px 48px -14px ${glowMap[accent]}, 0 4px 12px rgba(20, 22, 26, 0.05), inset 0 1.5px 0 rgba(255, 255, 255, 0.95)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/**
 * Tactile Letterpress Ink Seal Stamp with punchy spring impact.
 */
export const InkStamp: React.FC<{
  label: string;
  color: string;
  rotation?: number;
  enterFrame?: number;
  localFrame: number;
  style?: React.CSSProperties;
}> = ({ label, color, rotation = -5, enterFrame = 0, localFrame, style }) => {
  const { fps } = useVideoConfig();
  const s = spring({
    frame: Math.max(0, localFrame - enterFrame),
    fps,
    config: { damping: 12, stiffness: 320, mass: 0.62 },
  });

  if (localFrame < enterFrame) return null;

  return (
    <div
      style={{
        display: 'inline-block',
        padding: '9px 24px',
        border: `3px solid ${color}`,
        borderRadius: 12,
        color,
        fontSize: 28,
        fontWeight: 900,
        letterSpacing: '-0.01em',
        background: 'rgba(255, 253, 249, 0.95)',
        transform: `rotate(${rotation}deg) scale(${interpolate(s, [0, 1], [1.5, 1]).toFixed(3)})`,
        opacity: Math.min(1, s * 1.5),
        boxShadow: `0 14px 28px -8px ${color}46, inset 0 0 0 2px ${color}18`,
        ...style,
      }}
    >
      {label}
    </div>
  );
};
