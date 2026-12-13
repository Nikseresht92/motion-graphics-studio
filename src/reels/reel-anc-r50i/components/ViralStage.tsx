import React from 'react';
import { AbsoluteFill, Img, interpolate } from 'remotion';
import heroEarbudMacro from '../../../assets/images/anc_hero_earbud_macro_1797182347134.jpg';
import cutawayXray from '../../../assets/images/anc_cutaway_accurate_1797184724442.jpg';
import humanEyeMacro from '../../../assets/images/anc_human_eye_macro_1797182339799.jpg';
import fingerTouchStem from '../../../assets/images/anc_touch_r50i_clean_1797183911159.jpg';
import r50iProductHero from '../../../assets/images/anc_r50i_product_hero_1797182339968.jpg';
import casePhoneStand from '../../../assets/images/anc_r50i_stand_authentic_1797183914984.jpg';
import reelViewerAvatar from '../../../assets/images/anc_reel_viewer_avatar_1797183915138.jpg';
import { ANC_SAFE_ZONE, ANC_THEME } from '../cues';

export const ANC_STUDIO_MEDIA = {
  heroEarbudMacro,
  cutawayXray,
  humanEyeMacro,
  fingerTouchStem,
  r50iProductHero,
  casePhoneStand,
  reelViewerAvatar,
} as const;

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'] as const;

export function toPersianDigits(value: number | string): string {
  return String(value).replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)] ?? d);
}

/**
 * Pure deterministic damped micro-shake for viral impact beats (collisions, DSP flips, spikes).
 * 100% frame-driven — zero randomness, zero CSS animations.
 */
export function getCameraShake(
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
  const x = Math.sin(dt * 2.4) * intensity * decay;
  const y = Math.cos(dt * 3.1) * intensity * 0.7 * decay;
  const rotate = Math.sin(dt * 2.8) * (intensity * 0.08) * decay;
  return { x, y, rotate };
}

/**
 * High-retention Instagram Reels kinetic cut transition helper.
 * Snappy 4-5 frame zoom-punch + subtle light-flash entry and rapid kinetic whip-out exit.
 */
export function getViralCutStyle(
  localFrame: number,
  durationInFrames: number,
  options?: {
    skipEntry?: boolean;
    skipExit?: boolean;
    entryDirection?: 'zoom' | 'slideLeft' | 'slideUp';
  }
): {
  opacity: number;
  scale: number;
  tx: number;
  ty: number;
  flashOpacity: number;
} {
  const skipEntry = options?.skipEntry ?? false;
  const skipExit = options?.skipExit ?? false;
  const dir = options?.entryDirection ?? 'zoom';

  let opacity = 1;
  let scale = 1;
  let tx = 0;
  let ty = 0;
  let flashOpacity = 0;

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
    flashOpacity = interpolate(localFrame, [0, 2, 6], [0.16, 0.1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    if (dir === 'zoom') {
      scale = interpolate(eased, [0, 1], [1.08, 1]);
    } else if (dir === 'slideLeft') {
      tx = interpolate(eased, [0, 1], [88, 0]);
      scale = interpolate(eased, [0, 1], [1.03, 1]);
    } else {
      ty = interpolate(eased, [0, 1], [64, 0]);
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

  return { opacity, scale, tx, ty, flashOpacity };
}

/**
 * Full-bleed cinema image backdrop with deterministic Ken Burns dolly zoom,
 * subtle color grading, and protective top/bottom scrims for crisp safe-zone typography.
 */
export const CinematicBackdrop: React.FC<{
  src: string;
  frame: number;
  durationInFrames: number;
  scaleFrom?: number;
  scaleTo?: number;
  translateYFrom?: number;
  translateYTo?: number;
  translateXFrom?: number;
  translateXTo?: number;
  opacity?: number;
  blurPx?: number;
  topScrimStrength?: number;
  bottomScrimStrength?: number;
  objectPosition?: string;
  filterExtra?: string;
}> = ({
  src,
  frame,
  durationInFrames,
  scaleFrom = 1.02,
  scaleTo = 1.12,
  translateYFrom = 0,
  translateYTo = 0,
  translateXFrom = 0,
  translateXTo = 0,
  opacity = 1,
  blurPx = 0,
  topScrimStrength = 0.86,
  bottomScrimStrength = 0.94,
  objectPosition = 'center center',
  filterExtra = '',
}) => {
  const progress = interpolate(frame, [0, Math.max(1, durationInFrames)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const scale = interpolate(progress, [0, 1], [scaleFrom, scaleTo]);
  const ty = interpolate(progress, [0, 1], [translateYFrom, translateYTo]);
  const tx = interpolate(progress, [0, 1], [translateXFrom, translateXTo]);

  const filterValue = [blurPx > 0 ? `blur(${blurPx}px)` : '', filterExtra]
    .filter(Boolean)
    .join(' ');

  return (
    <AbsoluteFill style={{ overflow: 'hidden', opacity, pointerEvents: 'none' }}>
      <Img
        src={src}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition,
          transform: `translate(${tx}px, ${ty}px) scale(${scale})`,
          filter: filterValue || undefined,
        }}
      />

      {/* Editorial top & bottom contrast scrims protecting safe-zone headlines and captions */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `linear-gradient(180deg,
            rgba(5,7,12,${topScrimStrength}) 0%,
            rgba(5,7,12,${topScrimStrength * 0.56}) 22%,
            rgba(5,7,12,0.06) 44%,
            rgba(5,7,12,0.1) 60%,
            rgba(5,7,12,${bottomScrimStrength * 0.78}) 74%,
            rgba(5,7,12,${bottomScrimStrength}) 88%,
            rgba(5,7,12,0.98) 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};

/**
 * Brief radial kinetic flash overlay for high-retention scene cuts.
 */
export const CutFlashOverlay: React.FC<{ opacity: number; color?: string }> = ({
  opacity,
  color = '#2EE6A6',
}) => {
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

/**
 * Expanding shockwave ring + additive flash pulse — reserved strictly for the 2 signature
 * physical collisions in the Reel (Scene 1B wave cancel & Scene 4A sudden spike).
 */
export const ImpactShockwave: React.FC<{
  frame: number;
  triggerFrame: number;
  color: string;
  centerX?: number;
  centerY?: number;
  maxRadius?: number;
  flashOpacity?: number;
}> = ({
  frame,
  triggerFrame,
  color,
  centerX = 540,
  centerY = 860,
  maxRadius = 620,
  flashOpacity = 0.28,
}) => {
  const dt = frame - triggerFrame;
  if (dt < 0 || dt > 26) {
    return null;
  }

  const ringP = interpolate(dt, [0, 24], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const radius = interpolate(ringP, [0, 1], [36, maxRadius]);
  const ringOpacity = interpolate(dt, [0, 4, 24], [0.92, 0.65, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const flash = interpolate(dt, [0, 2, 11], [flashOpacity, flashOpacity * 0.55, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(circle at ${centerX}px ${centerY}px, ${color} 0%, transparent 64%)`,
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
          border: `${Math.max(1.5, 4.5 * (1 - ringP))}px solid ${color}`,
          boxShadow: `0 0 32px ${color}`,
          opacity: ringOpacity,
        }}
      />
    </AbsoluteFill>
  );
};

/**
 * Clean safe-zone editorial stage container (X: 80..1000, Y: 260..1340).
 */
export const SafeStage: React.FC<{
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
