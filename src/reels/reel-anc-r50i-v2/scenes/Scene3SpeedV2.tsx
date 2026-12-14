import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { LtrSpan } from '../../reel-anc-r50i/components/LtrSpan';
import { SineWave } from '../../reel-anc-r50i/components/SineWave';
import { ANC_THEME, KEY_FRAMES, TIMELINE } from '../../reel-anc-r50i/cues';
import { formatMicrosecondCounter } from '../../reel-anc-r50i/math';
import {
  CutFlashV2,
  SafeStageV2,
  getCutV2,
  getShakeV2,
} from '../components/PureMotionKit';
import { SculptedEarbudSvg } from '../components/VectorHardware';
import { V2_PALETTE, V2_SAFE_ZONE } from '../timings';

const SPEED_MULTIPLIER_STEPS = ['5,000×', '10,000×', '15,000×', '20,000×'] as const;

function buildHexPoints(cx: number, cy: number, r: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 6; i++) {
    const ang = (Math.PI / 3) * i - Math.PI / 6;
    pts.push(`${(cx + Math.cos(ang) * r).toFixed(1)},${(cy + Math.sin(ang) * r).toFixed(1)}`);
  }
  return pts.join(' ');
}

interface HexCellSpec {
  readonly cx: number;
  readonly cy: number;
  readonly distFromImpact: number;
}

const SHIELD_IMPACT_X = 412;
const SHIELD_IMPACT_Y = 865;
const SHIELD_HEX_CELLS: readonly HexCellSpec[] = [
  ...[590, 658, 726, 794, 862, 930, 998, 1066, 1134].map((cy) => {
    const norm = (cy - SHIELD_IMPACT_Y) / 290;
    const cx = 392 + norm * norm * 82;
    return { cx, cy, distFromImpact: Math.hypot(cx - SHIELD_IMPACT_X, cy - SHIELD_IMPACT_Y) };
  }),
  ...[624, 692, 760, 828, 896, 964, 1032, 1100].map((cy) => {
    const norm = (cy - SHIELD_IMPACT_Y) / 290;
    const cx = 434 + norm * norm * 78;
    return { cx, cy, distFromImpact: Math.hypot(cx - SHIELD_IMPACT_X, cy - SHIELD_IMPACT_Y) };
  }),
];

const SHUTTER_BLADES = 8;
const PULSE_TICK_COUNT = 44;

/**
 * V2 Scene 3 (Speed — 15 Microseconds): Global frames 390..690
 * - 3A (390..540): Vernier ~5mm acoustic tunnel + 0.000015 s tabular chronometer.
 * - 3B (540..600) REBUILT FROM SCRATCH: Replaces vector human eye with an industrial Swiss-chronograph
 *   8-blade optical aperture shutter (1 slow blink = 0.300000 s) contrasted against a blazing 44-tick
 *   high-frequency emerald micro-pulse train & rapid phase-lock collapses (`20,000×`).
 * - 3C (600..690): Curved hexagonal honeycomb forcefield protecting the sculpted R50i NC earbud.
 */
export const Scene3SpeedV2: React.FC = () => {
  const localFrame = useCurrentFrame(); // 0..300
  const globalFrame = TIMELINE.scene3.from + localFrame;
  const { fps } = useVideoConfig();

  const is3A = globalFrame < TIMELINE.s3B.from;
  const is3B = globalFrame >= TIMELINE.s3B.from && globalFrame < TIMELINE.s3C.from;
  const is3C = globalFrame >= TIMELINE.s3C.from;

  const cut = getCutV2(localFrame, TIMELINE.scene3.durationInFrames, { entry: 'tunnelPush' });
  const counterText = formatMicrosecondCounter(globalFrame);
  const isCounterLocked = globalFrame >= KEY_FRAMES.s3CounterLock;
  const lockSpring = spring({
    frame: Math.max(0, globalFrame - KEY_FRAMES.s3CounterLock),
    fps,
    config: { damping: 12, stiffness: 250 },
  });
  const shakeLock = getShakeV2(globalFrame, KEY_FRAMES.s3CounterLock, 9, 9);

  const travelProgress = ((localFrame * 2.8) % 100) / 100;

  // 3B Industrial Optical Aperture Shutter (1 slow blink cycle across 60 frames)
  const f3B = Math.max(0, globalFrame - TIMELINE.s3B.from);
  const blinkProgress = interpolate(f3B, [0, 58], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const shutterClose = Math.pow(Math.max(0, Math.sin(blinkProgress * Math.PI)), 2.0);
  const apertureRadius = interpolate(shutterClose, [0, 1], [66, 6]);
  const arcCircumference = 2 * Math.PI * 124;

  // 3B Rapid 4-Cycle Wave Cancellation + Micro-Pulse Train (20,000x)
  const cycleIndex = Math.min(3, Math.floor(f3B / 15));
  const cycleLocal = f3B % 15;
  const rapidCancel = interpolate(cycleLocal, [6, 13], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const rapidCountPop = spring({
    frame: cycleLocal,
    fps,
    config: { damping: 14, stiffness: 320 },
  });

  // 3C Hexagonal Forcefield Shield Impact
  const f3C = Math.max(0, globalFrame - TIMELINE.s3C.from);
  const redApproachEnd = interpolate(f3C, [0, 32], [0.06, 0.38], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const redDissolve = interpolate(f3C, [32, 62], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const impactRippleRadius = f3C >= 30 ? (f3C - 30) * 14 : -100;
  const shakeShield = getShakeV2(globalFrame, 632, 7, 9);

  return (
    <AbsoluteFill
      style={{
        opacity: cut.opacity,
        transform: `translate(${shakeLock.x + shakeShield.x + cut.tx}px, ${
          shakeLock.y + shakeShield.y + cut.ty
        }px) scale(${cut.scale})`,
      }}
    >
      <CutFlashV2 opacity={cut.flash} color={V2_PALETTE.antiMint} />

      {/* ===================== 3A: 3D TUNNEL + VERNIER 5mm + 0.000015 s CHRONOMETER ===================== */}
      {is3A ? (
        <SafeStageV2 style={{ justifyContent: 'space-between', paddingTop: 42, paddingBottom: 56 }}>
          <svg width={864} height={220} viewBox="0 0 864 220" style={{ overflow: 'visible' }}>
            <defs>
              <linearGradient id="v2VernierGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={V2_PALETTE.noiseRed} />
                <stop offset="50%" stopColor={V2_PALETTE.antiMint} />
                <stop offset="100%" stopColor="#FFFFFF" />
              </linearGradient>
            </defs>

            {[0, 1, 2, 3, 4].map((idx) => {
              const tx = 172 + idx * 130;
              const rx = 18 + idx * 2;
              const ry = 50 + idx * 4;
              const photonX = 116 + travelProgress * 632;
              const pulseNear = Math.max(0, 1 - Math.abs(photonX - tx) / 105);
              return (
                <ellipse
                  key={idx}
                  cx={tx}
                  cy={102}
                  rx={rx}
                  ry={ry}
                  fill="none"
                  stroke={pulseNear > 0.25 ? V2_PALETTE.antiMint : 'rgba(255,255,255,0.12)'}
                  strokeWidth={1.4 + pulseNear * 1.8}
                  opacity={0.28 + pulseNear * 0.65}
                />
              );
            })}

            {Array.from({ length: 21 }).map((_, idx) => {
              const tx = 96 + (idx / 20) * 672;
              const isMajor = idx % 5 === 0;
              return (
                <line
                  key={idx}
                  x1={tx}
                  y1={114}
                  x2={tx}
                  y2={isMajor ? 136 : 126}
                  stroke={isMajor ? 'rgba(16,232,154,0.78)' : 'rgba(255,255,255,0.2)'}
                  strokeWidth={isMajor ? 2.4 : 1.4}
                />
              );
            })}

            <circle cx={96} cy={102} r={11} fill={V2_PALETTE.noiseRed} />
            <circle
              cx={96}
              cy={102}
              r={22}
              fill="none"
              stroke={V2_PALETTE.noiseRed}
              strokeWidth={1.8}
              opacity={0.48}
            />
            <circle cx={768} cy={102} r={11} fill={V2_PALETTE.antiMint} />
            <circle
              cx={768}
              cy={102}
              r={22}
              fill="none"
              stroke={V2_PALETTE.antiMint}
              strokeWidth={1.8}
              opacity={0.58}
            />

            <line
              x1={116}
              y1={102}
              x2={748}
              y2={102}
              stroke="url(#v2VernierGrad)"
              strokeWidth={3.2}
              strokeDasharray="10 8"
              opacity={0.78}
            />

            <line
              x1={Math.max(116, 116 + travelProgress * 632 - 104)}
              y1={102}
              x2={116 + travelProgress * 632}
              y2={102}
              stroke="#FFFFFF"
              strokeWidth={5}
              strokeLinecap="round"
              opacity={0.9}
            />
            <circle
              cx={116 + travelProgress * 632}
              cy={102}
              r={9}
              fill="#FFFFFF"
              style={{ filter: `drop-shadow(0 0 16px ${V2_PALETTE.antiMint})` }}
            />

            <path
              d="M 96 54 L 96 34 L 768 34 L 768 54"
              fill="none"
              stroke="rgba(16,232,154,0.55)"
              strokeWidth={2}
            />
            <rect x={356} y={14} width={152} height={38} rx={8} fill={V2_PALETTE.bg} />
            <text
              x={432}
              y={41}
              textAnchor="middle"
              direction="ltr"
              unicodeBidi="isolate"
              fill={V2_PALETTE.antiMint}
              fontSize={27}
              fontWeight={900}
              fontFamily={ANC_THEME.monoFamily}
            >
              ~ 5 mm
            </text>

            <text
              x={96}
              y={186}
              textAnchor="middle"
              fill="#E2E8F0"
              fontSize={25}
              fontWeight={800}
              fontFamily={ANC_THEME.fontFamily}
            >
              میکروفون
            </text>
            <text
              x={768}
              y={186}
              textAnchor="middle"
              fill="#E2E8F0"
              fontSize={25}
              fontWeight={800}
              fontFamily={ANC_THEME.fontFamily}
            >
              پرده گوش
            </text>
          </svg>

          <div
            style={{
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 26,
              transform: `scale(${isCounterLocked ? 1 + lockSpring * 0.05 : 1})`,
            }}
          >
            <svg
              width={620}
              height={320}
              viewBox="0 0 620 320"
              style={{
                position: 'absolute',
                top: -96,
                pointerEvents: 'none',
                opacity: isCounterLocked ? 0.5 : 0.24,
              }}
            >
              <g transform={`rotate(${isCounterLocked ? 0 : localFrame * 4} 310 160)`}>
                <circle
                  cx={310}
                  cy={160}
                  r={148}
                  fill="none"
                  stroke={isCounterLocked ? V2_PALETTE.antiMint : '#94A3B8'}
                  strokeWidth={2}
                  strokeDasharray="12 18"
                />
              </g>
              <circle
                cx={310}
                cy={160}
                r={124}
                fill="none"
                stroke={isCounterLocked ? V2_PALETTE.antiMint : 'rgba(255,255,255,0.12)'}
                strokeWidth={1.4}
              />
            </svg>

            <LtrSpan
              style={{
                position: 'relative',
                zIndex: 2,
                fontFamily: ANC_THEME.monoFamily,
                fontSize: 112,
                fontWeight: 900,
                letterSpacing: '-0.03em',
                fontVariantNumeric: 'tabular-nums',
                color: isCounterLocked ? V2_PALETTE.antiMint : '#FFFFFF',
                textShadow: isCounterLocked
                  ? '0 0 50px rgba(16,232,154,0.82), 0 8px 30px rgba(0,0,0,0.95)'
                  : '0 8px 30px rgba(0,0,0,0.95)',
                lineHeight: 1,
              }}
            >
              {counterText}
            </LtrSpan>

            <div
              style={{
                width: `${isCounterLocked ? lockSpring * 620 : 120}px`,
                height: 3.5,
                borderRadius: 99,
                background: `linear-gradient(90deg, transparent 0%, ${V2_PALETTE.antiMint} 30%, #FFFFFF 50%, ${V2_PALETTE.antiMint} 70%, transparent 100%)`,
                boxShadow: `0 0 22px ${V2_PALETTE.antiMint}`,
              }}
            />

            <div
              style={{
                fontSize: 68,
                fontWeight: 900,
                color: '#FFFFFF',
                textAlign: 'center',
                lineHeight: 1.2,
                textShadow: '0 8px 34px rgba(0,0,0,0.98)',
              }}
            >
              <span style={{ color: V2_PALETTE.antiMint }}>۱۵ میلیونمِ</span> ثانیه!
            </div>
          </div>

          <div style={{ height: 24 }} />
        </SafeStageV2>
      ) : null}

      {/* ===================== 3B REBUILT: OPTICAL APERTURE SHUTTER vs 20,000x MICRO-PULSE TRAIN ===================== */}
      {is3B ? (
        <SafeStageV2 style={{ justifyContent: 'space-between', paddingTop: 14, paddingBottom: 22 }}>
          {/* TOP HALF: Precision Industrial Mechanical Shutter (1 Slow Human Blink = 0.300000 s) */}
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: 492,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '8px 0 18px',
            }}
          >
            <div
              style={{
                position: 'absolute',
                inset: -30,
                background:
                  'radial-gradient(56% 58% at 50% 52%, rgba(245,158,11,0.11) 0%, transparent 72%)',
                pointerEvents: 'none',
              }}
            />

            {/* Header row */}
            <div
              style={{
                width: '100%',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
              }}
            >
              <span style={{ fontSize: 36, fontWeight: 900, color: '#FFFFFF' }}>۱ پلک زدن انسان</span>
              <LtrSpan
                style={{
                  fontFamily: ANC_THEME.monoFamily,
                  fontSize: 28,
                  fontWeight: 900,
                  color: V2_PALETTE.spikeAmber,
                }}
              >
                0.300000 s
              </LtrSpan>
            </div>

            {/* Precision 8-Blade Mechanical Optical Aperture Dial */}
            <svg width={320} height={310} viewBox="0 0 320 310" style={{ overflow: 'visible' }}>
              <defs>
                <radialGradient id="v2ShutterHousing" cx="35%" cy="25%" r="75%">
                  <stop offset="0%" stopColor="#3B475E" />
                  <stop offset="55%" stopColor="#172030" />
                  <stop offset="100%" stopColor="#080C14" />
                </radialGradient>
                <linearGradient id="v2BladeMetal" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#334155" />
                  <stop offset="50%" stopColor="#1E293B" />
                  <stop offset="100%" stopColor="#0B101A" />
                </linearGradient>
                <clipPath id="v2ApertureCircle">
                  <circle cx={160} cy={155} r={104} />
                </clipPath>
              </defs>

              {/* Outer calibrated tick ring */}
              {Array.from({ length: 24 }).map((_, i) => {
                const ang = (i / 24) * Math.PI * 2;
                const major = i % 6 === 0;
                return (
                  <line
                    key={i}
                    x1={160 + Math.cos(ang) * 134}
                    y1={155 + Math.sin(ang) * 134}
                    x2={160 + Math.cos(ang) * (major ? 146 : 140)}
                    y2={155 + Math.sin(ang) * (major ? 146 : 140)}
                    stroke={major ? 'rgba(245,158,11,0.7)' : 'rgba(255,255,255,0.18)'}
                    strokeWidth={major ? 2.4 : 1.3}
                    strokeLinecap="round"
                  />
                );
              })}

              {/* Slow sweeping amber chronograph progress arc (0 -> 0.30s) */}
              <circle
                cx={160}
                cy={155}
                r={124}
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth={5}
              />
              <circle
                cx={160}
                cy={155}
                r={124}
                fill="none"
                stroke={V2_PALETTE.spikeAmber}
                strokeWidth={5}
                strokeLinecap="round"
                strokeDasharray={arcCircumference}
                strokeDashoffset={arcCircumference * (1 - blinkProgress)}
                transform="rotate(-90 160 155)"
                style={{ filter: `drop-shadow(0 0 12px ${V2_PALETTE.spikeAmber})` }}
              />

              {/* Dark machined barrel bezel */}
              <circle
                cx={160}
                cy={155}
                r={110}
                fill="url(#v2ShutterHousing)"
                stroke="rgba(255,255,255,0.22)"
                strokeWidth={2}
              />

              {/* 8 Interlocking Titanium Iris Aperture Blades closing slowly */}
              <g clipPath="url(#v2ApertureCircle)">
                <circle cx={160} cy={155} r={104} fill="#04070D" />
                <circle
                  cx={160}
                  cy={155}
                  r={apertureRadius}
                  fill="rgba(245,158,11,0.14)"
                  stroke={V2_PALETTE.spikeAmber}
                  strokeWidth={2}
                />
                {Array.from({ length: SHUTTER_BLADES }).map((_, i) => {
                  const baseAngle = (i / SHUTTER_BLADES) * 360;
                  const swing = interpolate(shutterClose, [0, 1], [34, 6]);
                  return (
                    <g key={i} transform={`rotate(${baseAngle} 160 155)`}>
                      <path
                        d={`M 160 ${155 - apertureRadius} L 270 ${155 - apertureRadius - 52} L 270 ${155 + 90} Z`}
                        fill="url(#v2BladeMetal)"
                        stroke="rgba(255,255,255,0.22)"
                        strokeWidth={1.3}
                        transform={`rotate(${swing} 160 ${155 - apertureRadius})`}
                      />
                    </g>
                  );
                })}
                {/* Inner optical glass glint */}
                <circle
                  cx={146}
                  cy={142}
                  r={Math.max(0, apertureRadius * 0.28)}
                  fill="#FFFFFF"
                  opacity={0.35 * (1 - shutterClose)}
                />
              </g>
            </svg>

            {/* Single slow human-blink timeline bar */}
            <div
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                direction: 'ltr',
              }}
            >
              <div
                style={{
                  flex: 1,
                  height: 8,
                  borderRadius: 99,
                  backgroundColor: 'rgba(255,255,255,0.1)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${blinkProgress * 100}%`,
                    height: '100%',
                    borderRadius: 99,
                    background: `linear-gradient(90deg, rgba(245,158,11,0.5) 0%, ${V2_PALETTE.spikeAmber} 100%)`,
                    boxShadow: `0 0 14px ${V2_PALETTE.spikeAmber}`,
                  }}
                />
              </div>
              <LtrSpan
                style={{
                  fontFamily: ANC_THEME.monoFamily,
                  fontSize: 22,
                  fontWeight: 800,
                  color: '#94A3B8',
                  minWidth: 74,
                  textAlign: 'right',
                }}
              >
                1×
              </LtrSpan>
            </div>
          </div>

          {/* Translucent Optical Glass Divider Beam */}
          <div
            style={{
              width: '100%',
              height: 2.5,
              borderRadius: 99,
              background: `linear-gradient(90deg, transparent 0%, ${V2_PALETTE.antiMint} 24%, rgba(255,255,255,0.92) 50%, ${V2_PALETTE.antiMint} 76%, transparent 100%)`,
              boxShadow: `0 0 22px ${V2_PALETTE.antiMint}`,
            }}
          />

          {/* BOTTOM HALF: High-Velocity 20,000x Micro-Pulse Train + Rapid Phase-Lock Wave Collapses */}
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: 492,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              padding: '20px 0 8px',
            }}
          >
            <div
              style={{
                position: 'absolute',
                inset: -30,
                background:
                  'radial-gradient(66% 58% at 50% 50%, rgba(16,232,154,0.12) 0%, transparent 74%)',
                pointerEvents: 'none',
              }}
            />

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span
                style={{
                  fontSize: 34,
                  fontWeight: 900,
                  color: V2_PALETTE.antiMint,
                  textShadow: '0 0 22px rgba(16,232,154,0.45)',
                }}
              >
                پردازش تراشه ANC
              </span>

              <LtrSpan
                style={{
                  fontFamily: ANC_THEME.monoFamily,
                  fontSize: 58,
                  fontWeight: 900,
                  color: '#FFFFFF',
                  fontVariantNumeric: 'tabular-nums',
                  transform: `scale(${0.88 + rapidCountPop * 0.12})`,
                  textShadow: `0 0 28px ${V2_PALETTE.antiMint}`,
                }}
              >
                {SPEED_MULTIPLIER_STEPS[cycleIndex]}
              </LtrSpan>
            </div>

            {/* Blazing 44-tick high-frequency emerald micro-pulse laser array */}
            <svg width={V2_SAFE_ZONE.width} height={74} viewBox="0 0 864 74">
              {Array.from({ length: PULSE_TICK_COUNT }).map((_, i) => {
                const x = 10 + (i / (PULSE_TICK_COUNT - 1)) * 844;
                const wave = (Math.sin(f3B * 0.85 - i * 0.55) + 1) * 0.5;
                const active = i / PULSE_TICK_COUNT <= blinkProgress + 0.12;
                const h = active ? 16 + wave * 48 : 8;
                return (
                  <rect
                    key={i}
                    x={x - 3}
                    y={37 - h / 2}
                    width={6}
                    height={h}
                    rx={3}
                    fill={wave > 0.78 && active ? '#FFFFFF' : V2_PALETTE.antiMint}
                    opacity={active ? 0.35 + wave * 0.65 : 0.12}
                  />
                );
              })}
            </svg>

            {/* Rapid 4-cycle destructive wave collapse */}
            <div style={{ position: 'relative', width: V2_SAFE_ZONE.width, height: 196 }}>
              <SineWave
                width={V2_SAFE_ZONE.width}
                height={196}
                amplitude={66}
                frequency={4.6}
                phase={f3B * 0.68 + cycleIndex * 1.4}
                color={V2_PALETTE.noiseRed}
                strokeWidth={5.2}
                cancelProgress={rapidCancel}
                opacity={1 - rapidCancel * 0.9}
                glowStrength={9}
                style={{ position: 'absolute', top: 0, left: 0 }}
              />
              <SineWave
                width={V2_SAFE_ZONE.width}
                height={196}
                amplitude={66}
                frequency={4.6}
                phase={f3B * 0.68 + cycleIndex * 1.4}
                color={V2_PALETTE.antiMint}
                strokeWidth={5.2}
                invertPhase
                cancelProgress={rapidCancel}
                glowStrength={11}
                doubleRibbon
                style={{ position: 'absolute', top: 0, left: 0 }}
              />
            </div>

            <div style={{ display: 'flex', gap: 12, direction: 'ltr' }}>
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  style={{
                    flex: 1,
                    height: 6,
                    borderRadius: 99,
                    backgroundColor:
                      idx <= cycleIndex ? V2_PALETTE.antiMint : 'rgba(255,255,255,0.12)',
                    boxShadow: idx === cycleIndex ? `0 0 16px ${V2_PALETTE.antiMint}` : 'none',
                  }}
                />
              ))}
            </div>
          </div>
        </SafeStageV2>
      ) : null}

      {/* ===================== 3C: CURVED HEXAGONAL SHIELD + SAFE-ZONE PROTECTED EARBUD ===================== */}
      {is3C ? (
        <>
          <div
            style={{
              position: 'absolute',
              top: 642,
              left: 536,
              perspective: 1000,
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                transform: `translateY(${Math.sin(f3C * 0.08) * 8}px) rotateY(${Math.sin(f3C * 0.05) * 8}deg)`,
              }}
            >
              <SculptedEarbudSvg
                width={326}
                height={440}
                rimLeftColor={V2_PALETTE.antiMint}
                rimRightColor={V2_PALETTE.antiMint}
                specularPhase={(f3C * 0.015) % 1}
              />
            </div>
          </div>

          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 715,
              width: 1080,
              height: 300,
              pointerEvents: 'none',
            }}
          >
            <SineWave
              width={1080}
              height={300}
              amplitude={72 * (1 - redDissolve * 0.85)}
              frequency={3.8}
              phase={globalFrame * 0.3}
              color={V2_PALETTE.noiseRed}
              strokeWidth={6.5}
              jaggedness={0.42}
              startRatio={0}
              endRatio={redApproachEnd}
              opacity={1 - redDissolve * 0.92}
              glowStrength={11}
              doubleRibbon
            />
          </div>

          <svg
            width={1080}
            height={1920}
            viewBox="0 0 1080 1920"
            style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
          >
            <defs>
              <linearGradient id="v2ShieldArc" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={V2_PALETTE.antiMint} stopOpacity="0" />
                <stop offset="28%" stopColor={V2_PALETTE.antiMint} stopOpacity="0.95" />
                <stop offset="50%" stopColor="#FFFFFF" stopOpacity="1" />
                <stop offset="72%" stopColor={V2_PALETTE.antiMint} stopOpacity="0.95" />
                <stop offset="100%" stopColor={V2_PALETTE.antiMint} stopOpacity="0" />
              </linearGradient>
              <filter id="v2ShieldGlow" x="-40%" y="-20%" width="180%" height="140%">
                <feGaussianBlur stdDeviation="11" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {SHIELD_HEX_CELLS.map((cell, idx) => {
              const waveHit = Math.max(0, 1 - Math.abs(cell.distFromImpact - impactRippleRadius) / 88);
              const baseOp = 0.22 + (1 - cell.distFromImpact / 370) * 0.2;
              return (
                <polygon
                  key={idx}
                  points={buildHexPoints(cell.cx, cell.cy, 27)}
                  fill={V2_PALETTE.antiMint}
                  fillOpacity={0.04 + waveHit * 0.3}
                  stroke={waveHit > 0.35 ? '#FFFFFF' : V2_PALETTE.antiMint}
                  strokeWidth={1.5 + waveHit * 2}
                  opacity={Math.min(1, baseOp + waveHit * 0.72)}
                />
              );
            })}

            <path
              d="M 470 535 Q 360 865 470 1195"
              fill="none"
              stroke={V2_PALETTE.antiMint}
              strokeWidth={22}
              strokeLinecap="round"
              opacity={0.22 + (1 - redDissolve) * 0.22}
              filter="url(#v2ShieldGlow)"
            />
            <path
              d="M 470 535 Q 360 865 470 1195"
              fill="none"
              stroke="url(#v2ShieldArc)"
              strokeWidth={5.5}
              strokeLinecap="round"
              filter="url(#v2ShieldGlow)"
            />

            {f3C >= 30 && f3C <= 78 ? (
              <>
                <circle
                  cx={SHIELD_IMPACT_X}
                  cy={SHIELD_IMPACT_Y}
                  r={interpolate(f3C - 30, [0, 8, 36], [11, 44, 4], {
                    extrapolateLeft: 'clamp',
                    extrapolateRight: 'clamp',
                  })}
                  fill="#FFFFFF"
                  opacity={interpolate(f3C - 30, [0, 6, 36], [0.88, 0.52, 0], {
                    extrapolateLeft: 'clamp',
                    extrapolateRight: 'clamp',
                  })}
                  filter="url(#v2ShieldGlow)"
                />
                {[-145, -96, -52, -16, 20, 60, 104, 148, -76, 80].map((dy, idx) => {
                  const dt = f3C - 30;
                  const dist = interpolate(dt, [0, 42], [0, 160 + (idx % 3) * 48], {
                    extrapolateLeft: 'clamp',
                    extrapolateRight: 'clamp',
                  });
                  const op = interpolate(dt, [0, 8, 42], [0, 1, 0], {
                    extrapolateLeft: 'clamp',
                    extrapolateRight: 'clamp',
                  });
                  return (
                    <circle
                      key={idx}
                      cx={SHIELD_IMPACT_X - dist * 0.78}
                      cy={SHIELD_IMPACT_Y + dy * (0.4 + dt * 0.03)}
                      r={Math.max(2, 6.4 - dt * 0.12)}
                      fill={
                        idx % 3 === 0
                          ? V2_PALETTE.noiseRed
                          : idx % 2 === 0
                            ? V2_PALETTE.antiMint
                            : '#FFFFFF'
                      }
                      opacity={op}
                    />
                  );
                })}
              </>
            ) : null}
          </svg>

          <SafeStageV2 style={{ justifyContent: 'flex-start', paddingTop: 32 }}>
            <div
              style={{
                fontSize: 66,
                fontWeight: 900,
                color: '#FFFFFF',
                lineHeight: 1.2,
                textAlign: 'center',
                textShadow: '0 8px 34px rgba(0,0,0,0.98)',
              }}
            >
              سپر <span style={{ color: V2_PALETTE.antiMint }}>ضدصدا</span>
            </div>
          </SafeStageV2>
        </>
      ) : null}
    </AbsoluteFill>
  );
};
