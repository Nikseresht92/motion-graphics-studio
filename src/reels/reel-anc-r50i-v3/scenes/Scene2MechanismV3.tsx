import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DaylightR50iEarbudSvg } from '../components/SwissHardware';
import {
  InkStamp,
  SwissSafeStage,
  buildSwissWaveAreaPath,
  buildSwissWavePath,
} from '../components/SwissMotionKit';
import { ANC_THEME, V3_PALETTE } from '../timings';

/**
 * Scene 2 (Global 150..390 -> Local 0..240): Pattern-Interrupt Acoustic Mechanism
 * - 2A (0..120): Borderless macro diagonal composition with smooth camera push-in (1.0 -> 1.1) as AC & Street waves slam into earbud mic
 * - 2B (120..150): HIGH-CONTRAST DARK OBSIDIAN PATTERN INTERRUPT (#11141B full-bleed!) zooming into the Braun 180° Phase Inverter!
 * - 2C (150..240): Snaps back to open daylight canvas as red & teal waves physically converge and annihilate into dead silence (synced to audio vacuum!)
 */
export const Scene2MechanismV3: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const is2A = frame < 120;
  const is2B = frame >= 120 && frame < 150;
  const is2C = frame >= 150;

  // --- 2A Continuous Camera Push-In (eliminates static 4-second feel!) ---
  const push2A = interpolate(frame, [0, 120], [1.0, 1.1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const micPickup = 0.5 + 0.5 * Math.sin(frame * 0.32);

  // --- 2B Dark Pattern Interrupt (Local 120..150 -> 0..30) ---
  const local2B = Math.max(0, frame - 120);
  const darkPunch = spring({
    frame: local2B,
    fps,
    config: { damping: 14, stiffness: 320, mass: 0.6 },
  });
  const flipSpring = spring({
    frame: Math.max(0, local2B - 3),
    fps,
    config: { damping: 11, stiffness: 290, mass: 0.6 },
  });
  const dialAngle = interpolate(flipSpring, [0, 1], [-60, 60]);

  // --- 2C Open Daylight Annihilation (Local 150..240 -> 0..90) ---
  const local2C = Math.max(0, frame - 150);
  const convergeT = spring({
    frame: Math.max(0, local2C - 6),
    fps,
    config: { damping: 15, stiffness: 155, mass: 0.85 },
  });
  const cancelT = interpolate(local2C, [40, 72], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const sepY = interpolate(convergeT, [0, 1], [176, 0]);
  const liveAmp = interpolate(cancelT, [0, 1], [86, 0]);
  const zoom2C = interpolate(local2C, [0, 72, 90], [1.0, 1.06, 1.02], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      {/* ===================== PHASE 2A: BORDERLESS MACRO NOISE CAPTURE ===================== */}
      {is2A && (
        <SwissSafeStage whip="left" cameraZoom={push2A}>
          <div
            style={{
              width: '100%',
              height: '100%',
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            {/* Right column: Compact Sculptural Emitters (Zero English Clutter!) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 48, width: 280, zIndex: 2 }}>
              {/* AC Turbine */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                <svg width="96" height="96" viewBox="0 0 96 96" style={{ flexShrink: 0 }}>
                  <circle cx="48" cy="48" r="44" fill={V3_PALETTE.vermilionSoft} stroke={V3_PALETTE.vermilion} strokeWidth="2.4" />
                  <g transform={`translate(48, 48) rotate(${(frame * 8).toFixed(1)})`}>
                    {[0, 60, 120, 180, 240, 300].map((deg) => (
                      <path
                        key={deg}
                        d="M 0 0 C 10 -10, 24 -24, 34 -8 C 30 6, 15 10, 0 0 Z"
                        fill={V3_PALETTE.vermilion}
                        opacity="0.86"
                        transform={`rotate(${deg})`}
                      />
                    ))}
                  </g>
                  <circle cx="48" cy="48" r="9" fill={V3_PALETTE.ink} />
                </svg>
                <div>
                  <div style={{ fontSize: 32, fontWeight: 900, color: V3_PALETTE.ink }}>کولر</div>
                  <div
                    style={{
                      fontFamily: ANC_THEME.monoFamily,
                      fontSize: 22,
                      fontWeight: 900,
                      color: V3_PALETTE.vermilion,
                      direction: 'ltr',
                      textAlign: 'right',
                    }}
                  >
                    120 Hz
                  </div>
                </div>
              </div>

              {/* Urban Traffic Equalizer */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                <svg width="96" height="96" viewBox="0 0 96 96" style={{ flexShrink: 0 }}>
                  <rect x="4" y="4" width="88" height="88" rx="22" fill={V3_PALETTE.vermilionSoft} stroke={V3_PALETTE.vermilion} strokeWidth="2.4" />
                  {[0, 1, 2, 3, 4].map((b) => {
                    const h = 18 + Math.abs(Math.sin(frame * 0.28 + b * 1.15)) * 46;
                    return (
                      <rect
                        key={b}
                        x={16 + b * 14}
                        y={74 - h}
                        width="9"
                        height={h}
                        rx="4.5"
                        fill={V3_PALETTE.vermilion}
                      />
                    );
                  })}
                </svg>
                <div>
                  <div style={{ fontSize: 32, fontWeight: 900, color: V3_PALETTE.ink }}>خیابون</div>
                  <div
                    style={{
                      fontFamily: ANC_THEME.monoFamily,
                      fontSize: 22,
                      fontWeight: 900,
                      color: V3_PALETTE.vermilion,
                      direction: 'ltr',
                      textAlign: 'right',
                    }}
                  >
                    380 Hz
                  </div>
                </div>
              </div>
            </div>

            {/* Center Curved Expanding Wavefront Arcs Slamming into Earbud Mic */}
            <svg
              width={320}
              height={620}
              viewBox="0 0 320 620"
              style={{ position: 'absolute', left: 266, top: 190, pointerEvents: 'none' }}
            >
              {[0, 0.25, 0.5, 0.75].map((off, idx) => {
                const t = (frame * 0.028 + off) % 1;
                const x = interpolate(t, [0, 1], [304, 16]);
                const arcH = interpolate(t, [0, 1], [190, 28]);
                return (
                  <path
                    key={idx}
                    d={`M ${x.toFixed(1)} ${(250 - arcH).toFixed(1)} Q ${(x - 42).toFixed(1)} 250 ${x.toFixed(1)} ${(250 + arcH).toFixed(1)}`}
                    fill="none"
                    stroke={V3_PALETTE.vermilion}
                    strokeWidth={interpolate(t, [0, 1], [3, 5.5])}
                    strokeLinecap="round"
                    opacity={Math.sin(t * Math.PI) * 0.9}
                  />
                );
              })}
            </svg>

            {/* Left Column: Giant Enlarged Macro Earbud */}
            <div
              style={{
                width: 340,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                zIndex: 2,
              }}
            >
              <DaylightR50iEarbudSvg
                size={330}
                accentColor={V3_PALETTE.vermilion}
                showMicGlow={micPickup}
                idSuffix="s2a"
              />
              <div
                style={{
                  marginTop: 12,
                  fontSize: 26,
                  fontWeight: 900,
                  color: V3_PALETTE.vermilion,
                }}
              >
                میکروفون بیرونی
              </div>
            </div>
          </div>
        </SwissSafeStage>
      )}

      {/* ===================== PHASE 2B: FULL-BLEED OBSIDIAN DARK PATTERN INTERRUPT! ===================== */}
      {is2B && (
        <AbsoluteFill
          style={{
            backgroundColor: '#11141B',
            overflow: 'hidden',
          }}
        >
          {/* Subtle radial emerald glow behind dark DSP module */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `radial-gradient(circle at 46% 48%, ${flipSpring > 0.5 ? 'rgba(16, 185, 129, 0.22)' : 'rgba(226, 59, 45, 0.2)'} 0%, rgba(17, 20, 27, 0) 62%)`,
            }}
          />

          <SwissSafeStage
            whip="none"
            cameraZoom={interpolate(darkPunch, [0, 1], [1.18, 1.03])}
          >
            <div
              style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                gap: 32,
              }}
            >
              {/* Punchy High-Contrast Dark Mode Headline */}
              <div
                style={{
                  fontSize: 64,
                  fontWeight: 900,
                  color: flipSpring > 0.5 ? '#34D399' : '#FB7185',
                  letterSpacing: '-0.02em',
                }}
              >
                قرینه‌ی ۱۸۰ درجه!
              </div>

              {/* Giant Macro Anodized Aluminum Phase-Inverter Module */}
              <svg width="860" height="520" viewBox="0 0 860 520" style={{ width: '100%', height: 'auto' }}>
                <defs>
                  <linearGradient id="v3-dark-alum" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#2A303D" />
                    <stop offset="100%" stopColor="#171B24" />
                  </linearGradient>
                </defs>

                {/* Incoming Vermilion Wave (Right) */}
                <g transform="translate(610, 170)">
                  <path
                    d={buildSwissWavePath({
                      width: 240,
                      centerY: 90,
                      amplitude: 62,
                      cycles: 2.2,
                      phase: frame * 0.38,
                      points: 60,
                      envelope: false,
                    })}
                    fill="none"
                    stroke="#FB7185"
                    strokeWidth="6.5"
                    strokeLinecap="round"
                  />
                </g>

                {/* Outgoing Glowing Emerald Anti-Wave (Left) */}
                <g transform="translate(10, 170)" opacity={Math.min(1, flipSpring * 1.5)}>
                  <path
                    d={buildSwissWavePath({
                      width: 240,
                      centerY: 90,
                      amplitude: 62,
                      cycles: 2.2,
                      phase: frame * 0.38,
                      inverted: true,
                      points: 60,
                      envelope: false,
                    })}
                    fill="none"
                    stroke="#34D399"
                    strokeWidth="6.5"
                    strokeLinecap="round"
                  />
                </g>

                {/* Center Tactile Hardware Unit */}
                <rect
                  x="260"
                  y="54"
                  width="340"
                  height="412"
                  rx="28"
                  fill="url(#v3-dark-alum)"
                  stroke={flipSpring > 0.5 ? '#34D399' : '#FB7185'}
                  strokeWidth="3"
                />
                {/* Glowing CRT Window */}
                <rect x="292" y="92" width="276" height="178" rx="16" fill="#090C11" stroke="rgba(255,255,255,0.16)" strokeWidth="2" />
                <line x1="306" y1="181" x2="554" y2="181" stroke="rgba(255,255,255,0.14)" strokeDasharray="6 6" />
                <g transform="translate(306, 114)">
                  <path
                    d={buildSwissWavePath({
                      width: 248,
                      centerY: 67,
                      amplitude: interpolate(flipSpring, [0, 0.5, 1], [54, 0, -54]),
                      cycles: 2,
                      phase: frame * 0.38,
                      points: 60,
                      envelope: false,
                    })}
                    fill="none"
                    stroke={flipSpring > 0.5 ? '#34D399' : '#FB7185'}
                    strokeWidth="14"
                    strokeLinecap="round"
                    opacity="0.24"
                  />
                  <path
                    d={buildSwissWavePath({
                      width: 248,
                      centerY: 67,
                      amplitude: interpolate(flipSpring, [0, 0.5, 1], [54, 0, -54]),
                      cycles: 2,
                      phase: frame * 0.38,
                      points: 60,
                      envelope: false,
                    })}
                    fill="none"
                    stroke={flipSpring > 0.5 ? '#34D399' : '#FB7185'}
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                </g>

                {/* Knurled Rotary Encoder Snapping to 180° */}
                <g transform="translate(430, 364)">
                  <circle cx="0" cy="0" r="56" fill="#0E1117" stroke="rgba(255,255,255,0.22)" strokeWidth="2.5" />
                  <g transform={`rotate(${dialAngle.toFixed(1)})`}>
                    <line
                      x1="0"
                      y1="-10"
                      x2="0"
                      y2="-42"
                      stroke={flipSpring > 0.5 ? '#34D399' : '#FB7185'}
                      strokeWidth="6.5"
                      strokeLinecap="round"
                    />
                  </g>
                  <circle cx="0" cy="0" r="9" fill="#F8FAFC" />
                </g>
                <text x="328" y="374" textAnchor="middle" fontSize="24" fontWeight="900" fill="#64748B" fontFamily={ANC_THEME.monoFamily}>
                  0°
                </text>
                <text x="532" y="374" textAnchor="middle" fontSize="28" fontWeight="900" fill="#34D399" fontFamily={ANC_THEME.monoFamily}>
                  180°
                </text>
              </svg>
            </div>
          </SwissSafeStage>
        </AbsoluteFill>
      )}

      {/* ===================== PHASE 2C: OPEN DAYLIGHT ANNIHILATION ===================== */}
      {is2C && (
        <SwissSafeStage whip="zoom" cameraZoom={zoom2C}>
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingTop: 22,
              paddingBottom: 26,
            }}
          >
            {/* Clean Mathematical Visual Anchor */}
            <div
              style={{
                fontFamily: ANC_THEME.monoFamily,
                fontSize: 44,
                fontWeight: 900,
                direction: 'ltr',
                display: 'flex',
                alignItems: 'center',
                gap: 16,
              }}
            >
              <span style={{ color: V3_PALETTE.vermilion }}>+A</span>
              <span style={{ color: V3_PALETTE.inkMuted }}>+</span>
              <span style={{ color: V3_PALETTE.teal }}>−A</span>
              <span style={{ color: V3_PALETTE.inkMuted }}>=</span>
              <span style={{ color: V3_PALETTE.teal, fontSize: 56 }}>0</span>
            </div>

            {/* Borderless Open-Air Dual-Wave Convergence Arena */}
            <svg width="864" height="640" viewBox="0 0 864 640" style={{ width: '100%', height: 'auto', overflow: 'visible' }}>
              <defs>
                <linearGradient id="v3-s2c-red-open" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor={V3_PALETTE.vermilion} stopOpacity="0.34" />
                  <stop offset="100%" stopColor={V3_PALETTE.vermilion} stopOpacity="0.01" />
                </linearGradient>
                <linearGradient id="v3-s2c-teal-open" x1="0%" y1="100%" x2="0%" y2="0%">
                  <stop offset="0%" stopColor={V3_PALETTE.teal} stopOpacity="0.34" />
                  <stop offset="100%" stopColor={V3_PALETTE.teal} stopOpacity="0.01" />
                </linearGradient>
              </defs>

              <line x1="0" y1="320" x2="864" y2="320" stroke={V3_PALETTE.hairlineStrong} strokeWidth="2" strokeDasharray="8 8" />

              {cancelT < 0.96 && (
                <g opacity={1 - cancelT * 0.88}>
                  <path
                    d={buildSwissWaveAreaPath({
                      width: 864,
                      centerY: 320 - sepY,
                      amplitude: liveAmp,
                      cycles: 3.4,
                      phase: frame * 0.26,
                      points: 100,
                    })}
                    fill="url(#v3-s2c-red-open)"
                  />
                  <path
                    d={buildSwissWavePath({
                      width: 864,
                      centerY: 320 - sepY,
                      amplitude: liveAmp,
                      cycles: 3.4,
                      phase: frame * 0.26,
                      points: 100,
                    })}
                    fill="none"
                    stroke={V3_PALETTE.vermilion}
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                </g>
              )}

              {cancelT < 0.96 && (
                <g opacity={1 - cancelT * 0.88}>
                  <path
                    d={buildSwissWaveAreaPath({
                      width: 864,
                      centerY: 320 + sepY,
                      amplitude: liveAmp,
                      cycles: 3.4,
                      phase: frame * 0.26,
                      inverted: true,
                      points: 100,
                    })}
                    fill="url(#v3-s2c-teal-open)"
                  />
                  <path
                    d={buildSwissWavePath({
                      width: 864,
                      centerY: 320 + sepY,
                      amplitude: liveAmp,
                      cycles: 3.4,
                      phase: frame * 0.26,
                      inverted: true,
                      points: 100,
                    })}
                    fill="none"
                    stroke={V3_PALETTE.teal}
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                </g>
              )}

              {/* Luminous Annihilation Horizon */}
              <g opacity={interpolate(cancelT, [0.3, 1], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}>
                <line x1="12" y1="320" x2="852" y2="320" stroke={V3_PALETTE.teal} strokeWidth="18" opacity="0.18" strokeLinecap="round" />
                <line x1="12" y1="320" x2="852" y2="320" stroke={V3_PALETTE.teal} strokeWidth="6" strokeLinecap="round" />
                <circle cx="432" cy="320" r={16 + cancelT * 110} fill="none" stroke={V3_PALETTE.teal} strokeWidth="3" opacity={1 - cancelT * 0.65} />
                <circle cx="432" cy="320" r="10" fill={V3_PALETTE.teal} />
                <circle cx="432" cy="320" r="4" fill="#FFFFFF" />
              </g>
            </svg>

            <div style={{ height: 80, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {local2C >= 60 && (
                <InkStamp
                  label="محو کامل · 0 dB"
                  color={V3_PALETTE.teal}
                  rotation={-4}
                  enterFrame={60}
                  localFrame={local2C}
                  style={{ fontSize: 34, padding: '12px 34px' }}
                />
              )}
            </div>
          </div>
        </SwissSafeStage>
      )}
    </AbsoluteFill>
  );
};
