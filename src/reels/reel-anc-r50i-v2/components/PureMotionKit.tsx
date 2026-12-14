import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { ANC_THEME, KEY_FRAMES, TIMELINE } from '../../reel-anc-r50i/cues';
import { V2_PALETTE, V2_SAFE_ZONE } from '../timings';

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'] as const;

export function toPersianDigitsV2(value: number | string): string {
  return String(value).replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)] ?? d);
}

/**
 * Pure deterministic micro-shake for kinetic impact frames.
 */
export function getShakeV2(
  frame: number,
  triggerFrame: number,
  intensity = 10,
  duration = 12
): { x: number; y: number; rotate: number } {
  const dt = frame - triggerFrame;
  if (dt < 0 || dt > duration) {
    return { x: 0, y: 0, rotate: 0 };
  }
  const decay = Math.pow(1 - dt / duration, 2);
  return {
    x: Math.sin(dt * 2.5) * intensity * decay,
    y: Math.cos(dt * 3.2) * intensity * 0.7 * decay,
    rotate: Math.sin(dt * 2.7) * (intensity * 0.08) * decay,
  };
}

export type CutStyleV2 =
  | 'zoom'
  | 'xrayMorph'
  | 'tunnelPush'
  | 'slideLeft'
  | 'keynoteLift'
  | 'vaultFocus';

/**
 * Varied match-cut choreography per scene handoff (replaces repetitive dip-to-dark + white flash):
 * - xrayMorph: smooth optical dive into X-ray cutaway (S1 -> S2)
 * - tunnelPush: forward Z-acceleration into 15-microsecond chronometer (S2 -> S3)
 * - slideLeft: crisp directional whip across the acoustic axis (S3 -> S4)
 * - keynoteLift: smooth Apple-Keynote upward pedestal reveal (S4 -> S5)
 * - vaultFocus: clean optical depth focus onto the titanium iPhone (S5 -> S6)
 */
export function getCutV2(
  localFrame: number,
  durationInFrames: number,
  options?: {
    skipEntry?: boolean;
    skipExit?: boolean;
    entry?: CutStyleV2;
  }
): { opacity: number; scale: number; tx: number; ty: number; flash: number } {
  const skipEntry = options?.skipEntry ?? false;
  const skipExit = options?.skipExit ?? false;
  const entry = options?.entry ?? 'zoom';

  let opacity = 1;
  let scale = 1;
  let tx = 0;
  let ty = 0;
  let flash = 0;

  if (!skipEntry && localFrame < 9) {
    const p = interpolate(localFrame, [0, 8], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const eased = 1 - Math.pow(1 - p, 3);
    opacity = interpolate(localFrame, [0, 3], [0.08, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

    if (entry === 'xrayMorph') {
      scale = interpolate(eased, [0, 1], [1.11, 1]);
      flash = interpolate(localFrame, [0, 3, 7], [0.09, 0.04, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
    } else if (entry === 'tunnelPush') {
      scale = interpolate(eased, [0, 1], [0.91, 1]);
      flash = 0;
    } else if (entry === 'slideLeft') {
      tx = interpolate(eased, [0, 1], [96, 0]);
      scale = interpolate(eased, [0, 1], [1.02, 1]);
      flash = 0;
    } else if (entry === 'keynoteLift') {
      ty = interpolate(eased, [0, 1], [74, 0]);
      scale = interpolate(eased, [0, 1], [0.97, 1]);
      flash = 0;
    } else if (entry === 'vaultFocus') {
      scale = interpolate(eased, [0, 1], [1.05, 1]);
      ty = interpolate(eased, [0, 1], [-18, 0]);
      flash = 0;
    } else {
      scale = interpolate(eased, [0, 1], [1.06, 1]);
      flash = 0;
    }
  }

  // Brisk 4-frame handoff without heavy dip-to-black
  const exitStart = durationInFrames - 4;
  if (!skipExit && localFrame >= exitStart) {
    const p = interpolate(localFrame, [exitStart, durationInFrames], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    opacity = Math.min(opacity, 1 - p * p * 0.85);
    scale *= interpolate(p, [0, 1], [1, 0.98]);
  }

  return { opacity, scale, tx, ty, flash };
}

interface AcousticParticle {
  readonly x: number;
  readonly y: number;
  readonly r: number;
  readonly depth: number;
  readonly speed: number;
  readonly phase: number;
}

const ACOUSTIC_PARTICLES: readonly AcousticParticle[] = [
  { x: 108, y: 340, r: 2.2, depth: 0.55, speed: 0.48, phase: 0.2 },
  { x: 880, y: 420, r: 3.2, depth: 0.9, speed: 0.34, phase: 1.4 },
  { x: 214, y: 520, r: 1.9, depth: 0.45, speed: 0.58, phase: 2.3 },
  { x: 810, y: 610, r: 3.6, depth: 0.92, speed: 0.3, phase: 3.1 },
  { x: 148, y: 760, r: 2.8, depth: 0.78, speed: 0.44, phase: 0.9 },
  { x: 864, y: 840, r: 2.0, depth: 0.5, speed: 0.54, phase: 4.2 },
  { x: 290, y: 980, r: 3.8, depth: 0.94, speed: 0.28, phase: 1.9 },
  { x: 740, y: 1090, r: 2.4, depth: 0.62, speed: 0.42, phase: 5.1 },
  { x: 132, y: 1210, r: 3.0, depth: 0.85, speed: 0.36, phase: 2.7 },
  { x: 842, y: 1290, r: 2.2, depth: 0.58, speed: 0.48, phase: 3.8 },
  { x: 460, y: 310, r: 1.8, depth: 0.4, speed: 0.6, phase: 4.9 },
  { x: 620, y: 460, r: 2.6, depth: 0.72, speed: 0.4, phase: 0.6 },
  { x: 360, y: 690, r: 1.9, depth: 0.46, speed: 0.52, phase: 1.2 },
  { x: 690, y: 780, r: 2.9, depth: 0.82, speed: 0.35, phase: 2.5 },
];

/**
 * Scene-Aware Apple-Keynote Obsidian Studio Backdrop Engine (100% Procedural SVG/CSS — Zero Photos):
 * - Removes the Reels-header-colliding top Stories progress rail completely.
 * - Aligns subtle architectural backdrops around the true safe-zone optical center (x = 496).
 */
export const PureMotionBackdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const cx = V2_SAFE_ZONE.centerX;

  const s1Weight = interpolate(frame, [0, 138, 152], [1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const s2Weight = interpolate(frame, [146, 160, 378, 392], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const s3Weight = interpolate(frame, [386, 400, 678, 692], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const s4Weight = interpolate(frame, [686, 700, 918, 932], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const s5Weight = interpolate(frame, [926, 942, 1248, 1262], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const s6Weight = interpolate(frame, [1256, 1270, 1500], [0, 1, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const redEnergy = interpolate(
    frame,
    [0, 88, 136, 150, 266, 305, 930, 1006, 1024, 1260, 1316, 1344],
    [0.2, 0.26, 0.02, 0.12, 0.15, 0.02, 0.2, 0.24, 0.02, 0.22, 0.24, 0.02],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const mintEnergy = interpolate(
    frame,
    [0, 105, 142, 273, 378, 480, 690, 720, 810, 1018, 1170, 1330, 1500],
    [0.03, 0.14, 0.24, 0.24, 0.2, 0.24, 0.12, 0.03, 0.05, 0.22, 0.2, 0.24, 0.18],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const blueEnergy = interpolate(
    frame,
    [995, 1030, 1255, 1315, 1350, 1500],
    [0, 0.14, 0.12, 0.04, 0.14, 0.1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const amberEnergy = interpolate(
    frame,
    [686, 725, 815, 862, 924, 944],
    [0, 0.24, 0.14, 0.26, 0.2, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const particleChaos =
    frame < KEY_FRAMES.s1Collide
      ? 1.05
      : frame < 150
        ? interpolate(frame, [KEY_FRAMES.s1Collide, 142], [1.05, 0.06], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        : frame >= KEY_FRAMES.s4SpikeJump && frame < 780
          ? 1.15
          : frame >= KEY_FRAMES.s4TouchRipple && frame < 930
            ? 0.45
            : 0.26;

  const accentTone =
    frame >= TIMELINE.s4A.from && frame < TIMELINE.s5A.from
      ? V2_PALETTE.spikeAmber
      : (frame >= TIMELINE.s5A.from && frame < KEY_FRAMES.s5ProductReveal) ||
          (frame >= TIMELINE.s6A.from && frame < KEY_FRAMES.s6PhoneSlide) ||
          frame < TIMELINE.s1B.from
        ? V2_PALETTE.noiseRed
        : V2_PALETTE.antiMint;

  const coneColor =
    amberEnergy > 0.12
      ? 'rgba(245,158,11,0.13)'
      : redEnergy > mintEnergy
        ? 'rgba(255,69,87,0.11)'
        : 'rgba(16,232,154,0.12)';

  return (
    <AbsoluteFill
      style={{
        backgroundColor: V2_PALETTE.bg,
        overflow: 'hidden',
        pointerEvents: 'none',
      }}
    >
      {/* Deep Obsidian Studio Vignette Base */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(92% 72% at 46% 42%, #0E1526 0%, #070B13 56%, #03050A 100%)',
        }}
      />

      {/* Restrained Tonal Ambient Studio Lighting */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(62% 46% at 10% 46%, rgba(255,69,87,${redEnergy}) 0%, transparent 72%)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(62% 48% at 82% 48%, rgba(16,232,154,${mintEnergy}) 0%, transparent 74%)`,
        }}
      />
      {blueEnergy > 0.01 ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `radial-gradient(56% 42% at 46% 32%, rgba(31,162,255,${blueEnergy}) 0%, transparent 72%)`,
          }}
        />
      ) : null}
      {amberEnergy > 0.01 ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `radial-gradient(64% 48% at 46% 48%, rgba(245,158,11,${amberEnergy}) 0%, transparent 74%)`,
          }}
        />
      ) : null}

      {/* Overhead Apple-Keynote Softbox Beam */}
      <div
        style={{
          position: 'absolute',
          top: -300,
          left: cx,
          width: 1380,
          height: 1860,
          transform: `translateX(-50%) rotate(${Math.sin(frame * 0.015) * 1.4}deg)`,
          background: `conic-gradient(from 154deg at 50% 0%, transparent 0deg, ${coneColor} 18deg, rgba(255,255,255,0.045) 26deg, ${coneColor} 34deg, transparent 52deg)`,
          maskImage: 'linear-gradient(180deg, #000 0%, #000 56%, transparent 92%)',
          WebkitMaskImage: 'linear-gradient(180deg, #000 0%, #000 56%, transparent 92%)',
          opacity: 0.55 + s5Weight * 0.35 + s6Weight * 0.2,
        }}
      />

      {/* Scene-Specific Architectural Depth SVG Layer */}
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0 }}
      >
        <defs>
          <radialGradient id="v2StudioFloorGrad" cx="50%" cy="0%" r="75%">
            <stop offset="0%" stopColor={accentTone} stopOpacity="0.18" />
            <stop offset="48%" stopColor="#1E293B" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#04060B" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="v2FloorHorizonLine" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="transparent" />
            <stop offset="22%" stopColor="rgba(255,255,255,0.1)" />
            <stop offset="46%" stopColor={accentTone} stopOpacity="0.42" />
            <stop offset="72%" stopColor="rgba(255,255,255,0.1)" />
            <stop offset="100%" stopColor="transparent" />
          </linearGradient>
        </defs>

        {/* SCENE 1 ATMOSPHERE: Minimal Anechoic Chamber Outer Ring */}
        {s1Weight > 0.01 ? (
          <g opacity={s1Weight * 0.2}>
            <g transform={`rotate(${frame * 0.12} ${cx} 865)`}>
              <circle
                cx={cx}
                cy={865}
                r={420}
                fill="none"
                stroke="rgba(255,255,255,0.14)"
                strokeWidth={1.2}
                strokeDasharray="12 28"
              />
            </g>
          </g>
        ) : null}

        {/* SCENE 2 ATMOSPHERE: Precision X-Ray Lab Micro-Blueprint Grid */}
        {s2Weight > 0.01 ? (
          <g opacity={s2Weight * 0.2}>
            {[360, 560, 760, 960, 1160].map((gy) => (
              <line
                key={`hy-${gy}`}
                x1={V2_SAFE_ZONE.left}
                y1={gy}
                x2={V2_SAFE_ZONE.left + V2_SAFE_ZONE.width}
                y2={gy}
                stroke="rgba(148,163,184,0.16)"
                strokeWidth={1}
                strokeDasharray="4 14"
              />
            ))}
            {[160, 328, 496, 664, 832].map((gx) => (
              <line
                key={`vx-${gx}`}
                x1={gx}
                y1={280}
                x2={gx}
                y2={1320}
                stroke="rgba(148,163,184,0.12)"
                strokeWidth={1}
                strokeDasharray="4 18"
              />
            ))}
            {[
              [84, 300],
              [908, 300],
              [84, 1290],
              [908, 1290],
            ].map(([rx, ry], idx) => (
              <g key={idx} stroke={V2_PALETTE.antiMint} strokeWidth={1.6} opacity={0.5}>
                <line x1={rx - 10} y1={ry} x2={rx + 10} y2={ry} />
                <line x1={rx} y1={ry - 10} x2={rx} y2={ry + 10} />
              </g>
            ))}
          </g>
        ) : null}

        {/* SCENE 3 ATMOSPHERE: Chronometer Velocity Rays */}
        {s3Weight > 0.01 ? (
          <g opacity={s3Weight * 0.18}>
            {Array.from({ length: 12 }).map((_, i) => {
              const ang = (i / 12) * Math.PI * 2 + 0.14;
              const pulse = ((frame * 3.0 + i * 27) % 180) / 180;
              const rStart = 180 + pulse * 140;
              const rEnd = rStart + 180;
              return (
                <line
                  key={i}
                  x1={cx + Math.cos(ang) * rStart}
                  y1={820 + Math.sin(ang) * rStart}
                  x2={cx + Math.cos(ang) * rEnd}
                  y2={820 + Math.sin(ang) * rEnd}
                  stroke={V2_PALETTE.antiMint}
                  strokeWidth={1.4}
                  strokeLinecap="round"
                  opacity={(1 - pulse) * 0.7}
                />
              );
            })}
          </g>
        ) : null}

        {/* SCENE 4 ATMOSPHERE: Warm Studio Soft Horizon Ellipses */}
        {s4Weight > 0.01 ? (
          <g opacity={s4Weight * 0.2}>
            <ellipse
              cx={cx}
              cy={840}
              rx={430}
              ry={165}
              fill="none"
              stroke={V2_PALETTE.spikeAmber}
              strokeWidth={1.3}
              strokeDasharray="10 24"
              opacity={0.42}
            />
          </g>
        ) : null}

        {/* SCENE 5 & 6 ATMOSPHERE: Apple-Keynote Reflective Obsidian Studio Floor Plane */}
        {s5Weight + s6Weight > 0.01 ? (
          <g opacity={(s5Weight + s6Weight * 0.72) * 0.9}>
            <ellipse cx={cx} cy={1210} rx={480} ry={130} fill="url(#v2StudioFloorGrad)" />
            <line
              x1={40}
              y1={1156}
              x2={980}
              y2={1156}
              stroke="url(#v2FloorHorizonLine)"
              strokeWidth={1.5}
            />
          </g>
        ) : null}

        {/* Subtle Depth-of-Field Ambient Particles */}
        {ACOUSTIC_PARTICLES.map((pt, idx) => {
          const driftY = Math.sin(frame * 0.026 * pt.speed + pt.phase) * (12 + particleChaos * 16);
          const driftX = Math.cos(frame * 0.02 * pt.speed + pt.phase) * (10 + particleChaos * 12);
          const shimmer = 0.16 + (Math.sin(frame * 0.055 + pt.phase) + 1) * 0.22;
          const isBokeh = pt.depth > 0.85;
          const fill = idx % 3 === 0 ? '#FFFFFF' : accentTone;
          return (
            <circle
              key={idx}
              cx={pt.x + driftX}
              cy={pt.y + driftY}
              r={pt.r * (isBokeh ? 1.35 : 1)}
              fill={fill}
              opacity={shimmer * (isBokeh ? 0.24 : 0.5)}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

export const CutFlashV2: React.FC<{ opacity: number; color: string }> = ({ opacity, color }) => {
  if (opacity <= 0.005) {
    return null;
  }
  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        opacity,
        background: `radial-gradient(circle at 46% 48%, #FFFFFF 0%, ${color} 45%, transparent 80%)`,
        mixBlendMode: 'screen',
      }}
    />
  );
};

export const ShockwaveV2: React.FC<{
  frame: number;
  triggerFrame: number;
  color: string;
  centerX?: number;
  centerY?: number;
  maxRadius?: number;
}> = ({
  frame,
  triggerFrame,
  color,
  centerX = V2_SAFE_ZONE.centerX,
  centerY = 860,
  maxRadius = 640,
}) => {
  const dt = frame - triggerFrame;
  if (dt < 0 || dt > 26) {
    return null;
  }
  const p = interpolate(dt, [0, 24], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const radius = interpolate(p, [0, 1], [36, maxRadius]);
  const ringOp = interpolate(dt, [0, 4, 24], [0.9, 0.58, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const flash = interpolate(dt, [0, 2, 10], [0.26, 0.14, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(circle at ${centerX}px ${centerY}px, ${color} 0%, transparent 60%)`,
          opacity: flash,
          mixBlendMode: 'screen',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: centerX - radius,
          top: centerY - radius,
          width: radius * 2,
          height: radius * 2,
          borderRadius: '50%',
          border: `${Math.max(1.5, 4 * (1 - p))}px solid ${color}`,
          boxShadow: `0 0 30px ${color}`,
          opacity: ringOp,
        }}
      />
    </AbsoluteFill>
  );
};

/**
 * True Instagram Reels Safe Stage Container (X: 64..928, Y: 260..1340).
 */
export const SafeStageV2: React.FC<{
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ children, style }) => (
  <div
    style={{
      position: 'absolute',
      top: V2_SAFE_ZONE.top,
      left: V2_SAFE_ZONE.left,
      width: V2_SAFE_ZONE.width,
      height: V2_SAFE_ZONE.stageHeight,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      direction: 'rtl',
      fontFamily: ANC_THEME.fontFamily,
      ...style,
    }}
  >
    {children}
  </div>
);
