import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { ANC_SAFE_ZONE, ANC_THEME, KEY_FRAMES, TIMELINE, TOTAL_DURATION_FRAMES } from '../../reel-anc-r50i/cues';
import { V2_PALETTE } from '../timings';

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

/**
 * High-retention kinetic cut choreography (pure motion graphics punch-in & whip-out).
 */
export function getCutV2(
  localFrame: number,
  durationInFrames: number,
  options?: {
    skipEntry?: boolean;
    skipExit?: boolean;
    entry?: 'zoom' | 'slideLeft' | 'slideUp';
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

  if (!skipEntry && localFrame < 8) {
    const p = interpolate(localFrame, [0, 7], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const eased = 1 - Math.pow(1 - p, 3);
    opacity = interpolate(localFrame, [0, 3], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    flash = interpolate(localFrame, [0, 2, 6], [0.16, 0.08, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    if (entry === 'zoom') {
      scale = interpolate(eased, [0, 1], [1.08, 1]);
    } else if (entry === 'slideLeft') {
      tx = interpolate(eased, [0, 1], [84, 0]);
      scale = interpolate(eased, [0, 1], [1.03, 1]);
    } else {
      ty = interpolate(eased, [0, 1], [68, 0]);
      scale = interpolate(eased, [0, 1], [1.03, 1]);
    }
  }

  const exitStart = durationInFrames - 5;
  if (!skipExit && localFrame >= exitStart) {
    const p = interpolate(localFrame, [exitStart, durationInFrames], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    opacity = Math.min(opacity, 1 - p * p);
    scale *= interpolate(p, [0, 1], [1, 0.95]);
  }

  return { opacity, scale, tx, ty, flash };
}

interface AcousticParticle {
  readonly x: number;
  readonly y: number;
  readonly r: number;
  readonly depth: number; // 0.35 (far) .. 1.0 (near bokeh)
  readonly speed: number;
  readonly phase: number;
}

const ACOUSTIC_PARTICLES: readonly AcousticParticle[] = [
  { x: 112, y: 340, r: 2.4, depth: 0.55, speed: 0.52, phase: 0.2 },
  { x: 960, y: 420, r: 3.8, depth: 0.92, speed: 0.34, phase: 1.4 },
  { x: 224, y: 520, r: 2.0, depth: 0.45, speed: 0.62, phase: 2.3 },
  { x: 848, y: 610, r: 4.4, depth: 0.95, speed: 0.3, phase: 3.1 },
  { x: 162, y: 760, r: 3.2, depth: 0.78, speed: 0.48, phase: 0.9 },
  { x: 924, y: 840, r: 2.2, depth: 0.5, speed: 0.58, phase: 4.2 },
  { x: 310, y: 980, r: 4.6, depth: 0.96, speed: 0.28, phase: 1.9 },
  { x: 770, y: 1090, r: 2.6, depth: 0.62, speed: 0.44, phase: 5.1 },
  { x: 140, y: 1210, r: 3.6, depth: 0.85, speed: 0.38, phase: 2.7 },
  { x: 890, y: 1290, r: 2.5, depth: 0.58, speed: 0.5, phase: 3.8 },
  { x: 480, y: 310, r: 1.9, depth: 0.4, speed: 0.66, phase: 4.9 },
  { x: 640, y: 460, r: 3.0, depth: 0.72, speed: 0.41, phase: 0.6 },
  { x: 380, y: 690, r: 2.1, depth: 0.46, speed: 0.54, phase: 1.2 },
  { x: 710, y: 780, r: 3.4, depth: 0.82, speed: 0.36, phase: 2.5 },
  { x: 256, y: 1120, r: 2.3, depth: 0.52, speed: 0.47, phase: 3.6 },
  { x: 610, y: 1240, r: 4.0, depth: 0.9, speed: 0.32, phase: 5.5 },
  { x: 520, y: 920, r: 1.8, depth: 0.38, speed: 0.6, phase: 0.4 },
  { x: 820, y: 350, r: 2.7, depth: 0.64, speed: 0.43, phase: 2.1 },
];

/**
 * Scene-Aware Volumetric Atmospheric Backdrop Engine (100% Procedural SVG/CSS — Zero Photos):
 * Delivers a distinct, Apple Keynote + Zack D. Films atmosphere per scene:
 *  - Scene 1 (0..150): Anechoic Chamber Void with crimson->emerald spotlight & reactive particle freeze
 *  - Scene 2 (150..390): Precision X-Ray Lab with micro-blueprint crosshairs & macro top beam
 *  - Scene 3 (390..690): Chronometer Velocity Tunnel with subtle speed-depth light rays
 *  - Scene 4 (690..930): Warm Amber Acoustic Studio with golden volumetric bloom
 *  - Scene 5 (930..1260): Apple-Keynote Pedestal Stage with top spotlight cone & reflective obsidian floor
 *  - Scene 6 (1260..1500): Titanium Verification Vault -> pure obsidian silence horizon
 */
export const PureMotionBackdrop: React.FC = () => {
  const frame = useCurrentFrame();

  // Smooth crossfaded scene atmosphere weights (0..1)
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

  // Dynamic color energies synced to narrative tension
  const redEnergy = interpolate(
    frame,
    [0, 88, 136, 150, 266, 305, 930, 1006, 1024, 1260, 1316, 1340],
    [0.26, 0.32, 0.03, 0.14, 0.18, 0.03, 0.24, 0.28, 0.02, 0.26, 0.28, 0.02],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const mintEnergy = interpolate(
    frame,
    [0, 105, 142, 273, 378, 480, 690, 720, 810, 1018, 1170, 1330, 1500],
    [0.04, 0.18, 0.3, 0.3, 0.24, 0.3, 0.16, 0.04, 0.06, 0.28, 0.24, 0.28, 0.22],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const amberEnergy = interpolate(
    frame,
    [686, 725, 815, 862, 924, 944],
    [0, 0.3, 0.18, 0.34, 0.24, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // Physical particle agitation (high during chaos, freezes into calm stillness during silence!)
  const particleChaos =
    frame < KEY_FRAMES.s1Collide
      ? 1.15
      : frame < 150
        ? interpolate(frame, [KEY_FRAMES.s1Collide, 142], [1.15, 0.08], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        : frame >= KEY_FRAMES.s4SpikeJump && frame < 780
          ? 1.25
          : frame >= KEY_FRAMES.s4TouchRipple && frame < 930
            ? 0.55
            : 0.32;

  const progressPct = interpolate(frame, [0, TOTAL_DURATION_FRAMES - 1], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const railColor =
    frame >= TIMELINE.s4A.from && frame < TIMELINE.s5A.from
      ? V2_PALETTE.spikeAmber
      : (frame >= TIMELINE.s5A.from && frame < KEY_FRAMES.s5ProductReveal) ||
          (frame >= TIMELINE.s6A.from && frame < KEY_FRAMES.s6PhoneSlide) ||
          frame < TIMELINE.s1B.from
        ? V2_PALETTE.noiseRed
        : V2_PALETTE.antiMint;

  // Overhead volumetric spotlight color per scene
  const coneColor =
    amberEnergy > 0.14
      ? 'rgba(255,184,48,0.16)'
      : redEnergy > mintEnergy
        ? 'rgba(255,59,92,0.14)'
        : 'rgba(29,242,168,0.15)';

  return (
    <AbsoluteFill
      style={{
        backgroundColor: V2_PALETTE.bg,
        overflow: 'hidden',
        pointerEvents: 'none',
      }}
    >
      {/* Deep Obsidian Vertical Vignette Base */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(95% 75% at 50% 42%, #0D1424 0%, #060911 58%, #03050A 100%)',
        }}
      />

      {/* Dynamic Tonal Ambient Side Lighting */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(66% 48% at 12% 46%, rgba(255,59,92,${redEnergy}) 0%, transparent 72%)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(66% 52% at 88% 48%, rgba(29,242,168,${mintEnergy}) 0%, transparent 74%)`,
        }}
      />
      {amberEnergy > 0.01 ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `radial-gradient(68% 52% at 50% 50%, rgba(255,184,48,${amberEnergy}) 0%, transparent 74%)`,
          }}
        />
      ) : null}

      {/* Volumetric Overhead Studio Softbox Light Cone (Apple Keynote / Zack D. Films Depth) */}
      <div
        style={{
          position: 'absolute',
          top: -280,
          left: '50%',
          width: 1480,
          height: 1900,
          transform: `translateX(-50%) rotate(${Math.sin(frame * 0.018) * 1.8}deg)`,
          background: `conic-gradient(from 152deg at 50% 0%, transparent 0deg, ${coneColor} 18deg, rgba(255,255,255,0.05) 28deg, ${coneColor} 38deg, transparent 56deg)`,
          maskImage: 'linear-gradient(180deg, #000 0%, #000 58%, transparent 94%)',
          WebkitMaskImage: 'linear-gradient(180deg, #000 0%, #000 58%, transparent 94%)',
          opacity: 0.6 + s5Weight * 0.35 + s6Weight * 0.25,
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
            <stop offset="0%" stopColor={railColor} stopOpacity="0.22" />
            <stop offset="48%" stopColor="#1E293B" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#04060B" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="v2FloorHorizonLine" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="transparent" />
            <stop offset="25%" stopColor="rgba(255,255,255,0.12)" />
            <stop offset="50%" stopColor={railColor} stopOpacity="0.48" />
            <stop offset="75%" stopColor="rgba(255,255,255,0.12)" />
            <stop offset="100%" stopColor="transparent" />
          </linearGradient>
        </defs>

        {/* SCENE 1 ATMOSPHERE: Anechoic Chamber Concentric Acoustic Rings */}
        {s1Weight > 0.01 ? (
          <g opacity={s1Weight * 0.28}>
            <g transform={`rotate(${frame * 0.14} 540 870)`}>
              <circle
                cx={540}
                cy={870}
                r={360}
                fill="none"
                stroke="rgba(255,255,255,0.14)"
                strokeWidth={1.4}
                strokeDasharray="16 26"
              />
              <circle
                cx={540}
                cy={870}
                r={510}
                fill="none"
                stroke={railColor}
                strokeWidth={1.2}
                strokeDasharray="6 32"
                opacity={0.65}
              />
            </g>
          </g>
        ) : null}

        {/* SCENE 2 ATMOSPHERE: Precision X-Ray Lab Micro-Blueprint Crosshairs */}
        {s2Weight > 0.01 ? (
          <g opacity={s2Weight * 0.24}>
            {[360, 560, 760, 960, 1160].map((gy) => (
              <line
                key={`hy-${gy}`}
                x1={60}
                y1={gy}
                x2={1020}
                y2={gy}
                stroke="rgba(148,163,184,0.16)"
                strokeWidth={1}
                strokeDasharray="4 14"
              />
            ))}
            {[180, 360, 540, 720, 900].map((gx) => (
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
            {/* Precision lab registration ticks in safe-zone corners */}
            {[
              [96, 300],
              [984, 300],
              [96, 1290],
              [984, 1290],
            ].map(([cx, cy], idx) => (
              <g key={idx} stroke={V2_PALETTE.antiMint} strokeWidth={1.8} opacity={0.55}>
                <line x1={cx - 12} y1={cy} x2={cx + 12} y2={cy} />
                <line x1={cx} y1={cy - 12} x2={cx} y2={cy + 12} />
              </g>
            ))}
          </g>
        ) : null}

        {/* SCENE 3 ATMOSPHERE: Chronometer Velocity Tunnel Rays */}
        {s3Weight > 0.01 ? (
          <g opacity={s3Weight * 0.22}>
            {Array.from({ length: 12 }).map((_, i) => {
              const ang = (i / 12) * Math.PI * 2 + 0.14;
              const pulse = ((frame * 3.2 + i * 27) % 180) / 180;
              const rStart = 180 + pulse * 140;
              const rEnd = rStart + 190;
              return (
                <line
                  key={i}
                  x1={540 + Math.cos(ang) * rStart}
                  y1={820 + Math.sin(ang) * rStart}
                  x2={540 + Math.cos(ang) * rEnd}
                  y2={820 + Math.sin(ang) * rEnd}
                  stroke={V2_PALETTE.antiMint}
                  strokeWidth={1.6}
                  strokeLinecap="round"
                  opacity={(1 - pulse) * 0.75}
                />
              );
            })}
          </g>
        ) : null}

        {/* SCENE 4 ATMOSPHERE: Warm Acoustic Studio Soft Horizon Rings */}
        {s4Weight > 0.01 ? (
          <g opacity={s4Weight * 0.24}>
            <ellipse
              cx={540}
              cy={840}
              rx={460}
              ry={180}
              fill="none"
              stroke={V2_PALETTE.spikeAmber}
              strokeWidth={1.4}
              strokeDasharray="10 24"
              opacity={0.45}
            />
            <ellipse
              cx={540}
              cy={840}
              rx={330}
              ry={125}
              fill="none"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth={1.2}
            />
          </g>
        ) : null}

        {/* SCENE 5 & 6 ATMOSPHERE: Apple-Keynote Reflective Obsidian Studio Floor Plane */}
        {s5Weight + s6Weight > 0.01 ? (
          <g opacity={(s5Weight + s6Weight * 0.75) * 0.92}>
            <ellipse cx={540} cy={1210} rx={520} ry={135} fill="url(#v2StudioFloorGrad)" />
            <line
              x1={40}
              y1={1156}
              x2={1040}
              y2={1156}
              stroke="url(#v2FloorHorizonLine)"
              strokeWidth={1.6}
            />
          </g>
        ) : null}

        {/* Depth-of-Field Reactive Acoustic Particles (Foreground Bokeh + Crisp Mid-Plane) */}
        {ACOUSTIC_PARTICLES.map((pt, idx) => {
          const driftY = Math.sin(frame * 0.028 * pt.speed + pt.phase) * (16 + particleChaos * 22);
          const driftX = Math.cos(frame * 0.022 * pt.speed + pt.phase) * (12 + particleChaos * 16);
          const shimmer = 0.22 + (Math.sin(frame * 0.06 + pt.phase) + 1) * 0.28;
          const isBokeh = pt.depth > 0.85;
          const fill = idx % 3 === 0 ? '#FFFFFF' : railColor;
          return (
            <circle
              key={idx}
              cx={pt.x + driftX}
              cy={pt.y + driftY}
              r={pt.r * (isBokeh ? 1.45 : 1)}
              fill={fill}
              opacity={shimmer * (isBokeh ? 0.32 : 0.65)}
            />
          );
        })}
      </svg>

      {/* Razor-thin Instagram Story Progress Rail */}
      <div
        style={{
          position: 'absolute',
          top: 232,
          left: ANC_SAFE_ZONE.left,
          width: ANC_SAFE_ZONE.width,
          height: 3.5,
          borderRadius: 99,
          backgroundColor: 'rgba(255,255,255,0.12)',
          overflow: 'hidden',
          zIndex: 50,
          direction: 'ltr',
        }}
      >
        <div
          style={{
            width: `${progressPct}%`,
            height: '100%',
            borderRadius: 99,
            background: `linear-gradient(90deg, ${V2_PALETTE.noiseRed} 0%, ${railColor} 100%)`,
            boxShadow: `0 0 14px ${railColor}`,
          }}
        />
      </div>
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
        background: `radial-gradient(circle at 50% 48%, #FFFFFF 0%, ${color} 45%, transparent 80%)`,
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
}> = ({ frame, triggerFrame, color, centerX = 540, centerY = 860, maxRadius = 680 }) => {
  const dt = frame - triggerFrame;
  if (dt < 0 || dt > 26) {
    return null;
  }
  const p = interpolate(dt, [0, 24], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const radius = interpolate(p, [0, 1], [36, maxRadius]);
  const ringOp = interpolate(dt, [0, 4, 24], [0.95, 0.65, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const flash = interpolate(dt, [0, 2, 11], [0.34, 0.18, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(circle at ${centerX}px ${centerY}px, ${color} 0%, transparent 62%)`,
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
          border: `${Math.max(1.5, 4.5 * (1 - p))}px solid ${color}`,
          boxShadow: `0 0 36px ${color}`,
          opacity: ringOp,
        }}
      />
    </AbsoluteFill>
  );
};

export const SafeStageV2: React.FC<{
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ children, style }) => (
  <div
    style={{
      position: 'absolute',
      top: ANC_SAFE_ZONE.top,
      left: ANC_SAFE_ZONE.left,
      width: ANC_SAFE_ZONE.width,
      height: ANC_SAFE_ZONE.stageHeight,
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
