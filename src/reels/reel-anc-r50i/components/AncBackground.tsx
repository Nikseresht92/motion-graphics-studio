import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { ANC_SAFE_ZONE, ANC_THEME, TIMELINE, TOTAL_DURATION_FRAMES } from '../cues';

/**
 * Pure obsidian cinema stage backdrop with dynamic scene-reactive rim ambience,
 * subtle vignette framing, and a razor-thin Instagram Story progress rail.
 * Zero SaaS dashboard grid clutter or status counters.
 */
export const AncBackground: React.FC = () => {
  const frame = useCurrentFrame();

  const redEnergy = interpolate(
    frame,
    [0, 90, 145, 268, 310, 930, 1005, 1030, 1260, 1318, 1345],
    [0.24, 0.28, 0.04, 0.16, 0.03, 0.2, 0.24, 0.02, 0.24, 0.28, 0.02],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const mintEnergy = interpolate(
    frame,
    [0, 110, 145, 273, 380, 480, 690, 720, 810, 1020, 1170, 1335, 1500],
    [0.05, 0.18, 0.26, 0.28, 0.22, 0.28, 0.16, 0.04, 0.06, 0.26, 0.22, 0.26, 0.2],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const amberEnergy = interpolate(
    frame,
    [685, 725, 815, 860, 925, 950],
    [0, 0.28, 0.18, 0.3, 0.22, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const progressPct = interpolate(frame, [0, TOTAL_DURATION_FRAMES - 1], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Active rail accent smoothly tracks the story's emotional tone
  const railColor =
    frame >= TIMELINE.s4A.from && frame < TIMELINE.s5A.from
      ? ANC_THEME.spikeYellow
      : (frame >= TIMELINE.s5A.from && frame < 1015) ||
          (frame >= TIMELINE.s6A.from && frame < 1320) ||
          frame < 90
        ? ANC_THEME.noiseRed
        : ANC_THEME.antiMint;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#05070C',
        overflow: 'hidden',
        pointerEvents: 'none',
      }}
    >
      {/* Dynamic crimson acoustic ambience (left rim) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(64% 48% at 14% 46%, rgba(255,77,90,${redEnergy}) 0%, transparent 72%)`,
        }}
      />

      {/* Dynamic emerald silence ambience (right/center rim) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(66% 52% at 84% 48%, rgba(46,230,166,${mintEnergy}) 0%, transparent 74%)`,
        }}
      />

      {/* Warm golden ambience during sudden shout & transparency mode */}
      {amberEnergy > 0.01 ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `radial-gradient(62% 50% at 50% 52%, rgba(255,200,87,${amberEnergy}) 0%, transparent 72%)`,
          }}
        />
      ) : null}

      {/* Razor-thin viral top progress line right above the Instagram safe zone */}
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
            background: `linear-gradient(90deg, ${ANC_THEME.noiseRed} 0%, ${railColor} 100%)`,
            boxShadow: `0 0 14px ${railColor}`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
