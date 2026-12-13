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
import { V2_PALETTE } from '../timings';

const SPEED_MULTIPLIER_STEPS = ['5,000×', '10,000×', '15,000×', '20,000×'] as const;

/**
 * Generates an SVG polygon path for a pointy-top hexagon centered at (cx, cy).
 */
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

// Curved hexagonal energy lattice aligned along the 3C shield arc (impact at x=446, y=870)
const SHIELD_HEX_CELLS: readonly HexCellSpec[] = [
  // Primary front arc column
  ...[590, 660, 730, 800, 870, 940, 1010, 1080, 1150].map((cy) => {
    const norm = (cy - 870) / 300;
    const cx = 424 + norm * norm * 88;
    return { cx, cy, distFromImpact: Math.hypot(cx - 446, cy - 870) };
  }),
  // Secondary recessed armor column
  ...[625, 695, 765, 835, 905, 975, 1045, 1115].map((cy) => {
    const norm = (cy - 870) / 300;
    const cx = 468 + norm * norm * 84;
    return { cx, cy, distFromImpact: Math.hypot(cx - 446, cy - 870) };
  }),
];

/**
 * V2 Scene 3 (Speed — 15 Microseconds): Global frames 390..690 — Volumetric Precision Motion
 * - 3A [390..540]: 3D acoustic tunnel depth rings + Vernier ~5mm caliper + chronometer orbital
 *   ring locking cleanly onto `0.000015 s` at frame 480.
 * - 3B [540..600]: Sculpted 2.5D animated vector eye with curved eyelashes, corneal glass sweep,
 *   and slow-motion shutter arc vs. 4 rapid phase-lock emerald ring collapses (`20,000×`).
 * - 3C [600..690]: Curved Hexagonal Honeycomb Energy Lattice dynamically illuminating outward
 *   from the crimson impact point while shattering incoming noise into volumetric light shards.
 */
export const Scene3SpeedV2: React.FC = () => {
  const localFrame = useCurrentFrame(); // 0..300
  const globalFrame = TIMELINE.scene3.from + localFrame;
  const { fps } = useVideoConfig();

  const is3A = globalFrame < TIMELINE.s3B.from;
  const is3B = globalFrame >= TIMELINE.s3B.from && globalFrame < TIMELINE.s3C.from;
  const is3C = globalFrame >= TIMELINE.s3C.from;

  const cut = getCutV2(localFrame, TIMELINE.scene3.durationInFrames, { entry: 'zoom' });
  const counterText = formatMicrosecondCounter(globalFrame);
  const isCounterLocked = globalFrame >= KEY_FRAMES.s3CounterLock;
  const lockSpring = spring({
    frame: Math.max(0, globalFrame - KEY_FRAMES.s3CounterLock),
    fps,
    config: { damping: 11, stiffness: 260 },
  });
  const shakeLock = getShakeV2(globalFrame, KEY_FRAMES.s3CounterLock, 10, 10);

  const travelProgress = ((localFrame * 2.8) % 100) / 100;

  // 3B Pure Vector Animated Eye Blink
  const f3B = Math.max(0, globalFrame - TIMELINE.s3B.from);
  const blinkClosed = Math.pow(Math.max(0, Math.sin((f3B / 60) * Math.PI)), 2.6);
  const eyeOpenness = 1 - blinkClosed; // 1 = wide open, 0 = shut
  const upperLidControlY = interpolate(eyeOpenness, [0, 1], [170, 34]);
  const lowerLidControlY = interpolate(eyeOpenness, [0, 1], [170, 306]);
  const pupilRadius = 35 + Math.sin(f3B * 0.14) * 3.5;

  // 3B Rapid 4-Cycle Wave Cancellation (true 20,000x scale)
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
  const redApproachEnd = interpolate(f3C, [0, 32], [0.06, 0.41], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const redDissolve = interpolate(f3C, [32, 62], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const impactRippleRadius = f3C >= 30 ? (f3C - 30) * 14 : -100;
  const shakeShield = getShakeV2(globalFrame, 632, 8, 9);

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
          {/* Precision Animated Vernier Acoustic Scale + 3D Tunnel Slices */}
          <svg width={920} height={220} viewBox="0 0 920 220" style={{ overflow: 'visible' }}>
            <defs>
              <linearGradient id="v2VernierGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={V2_PALETTE.noiseRed} />
                <stop offset="50%" stopColor={V2_PALETTE.antiMint} />
                <stop offset="100%" stopColor="#FFFFFF" />
              </linearGradient>
            </defs>

            {/* 3D Cylindrical Acoustic Tunnel Perspective Ellipses */}
            {[0, 1, 2, 3, 4].map((idx) => {
              const tx = 190 + idx * 135;
              const rx = 20 + idx * 2;
              const ry = 54 + idx * 4;
              const pulseNear = Math.max(0, 1 - Math.abs(134 + travelProgress * 652 - tx) / 110);
              return (
                <ellipse
                  key={idx}
                  cx={tx}
                  cy={102}
                  rx={rx}
                  ry={ry}
                  fill="none"
                  stroke={pulseNear > 0.25 ? V2_PALETTE.antiMint : 'rgba(255,255,255,0.12)'}
                  strokeWidth={1.5 + pulseNear * 2}
                  opacity={0.28 + pulseNear * 0.65}
                />
              );
            })}

            {/* Caliper tick marks along 5mm acoustic tunnel */}
            {Array.from({ length: 21 }).map((_, idx) => {
              const tx = 110 + (idx / 20) * 700;
              const isMajor = idx % 5 === 0;
              return (
                <line
                  key={idx}
                  x1={tx}
                  y1={114}
                  x2={tx}
                  y2={isMajor ? 136 : 126}
                  stroke={isMajor ? 'rgba(29,242,168,0.78)' : 'rgba(255,255,255,0.22)'}
                  strokeWidth={isMajor ? 2.5 : 1.5}
                />
              );
            })}

            {/* Mic & Eardrum nodes */}
            <circle cx={110} cy={102} r={12} fill={V2_PALETTE.noiseRed} />
            <circle
              cx={110}
              cy={102}
              r={24}
              fill="none"
              stroke={V2_PALETTE.noiseRed}
              strokeWidth={2}
              opacity={0.48}
            />
            <circle cx={810} cy={102} r={12} fill={V2_PALETTE.antiMint} />
            <circle
              cx={810}
              cy={102}
              r={24}
              fill="none"
              stroke={V2_PALETTE.antiMint}
              strokeWidth={2}
              opacity={0.58}
            />

            <line
              x1={134}
              y1={102}
              x2={786}
              y2={102}
              stroke="url(#v2VernierGrad)"
              strokeWidth={3.5}
              strokeDasharray="10 8"
              opacity={0.78}
            />

            {/* Racing acoustic wavefront photon with volumetric trail */}
            <line
              x1={Math.max(134, 134 + travelProgress * 652 - 110)}
              y1={102}
              x2={134 + travelProgress * 652}
              y2={102}
              stroke="#FFFFFF"
              strokeWidth={5.5}
              strokeLinecap="round"
              opacity={0.9}
            />
            <circle
              cx={134 + travelProgress * 652}
              cy={102}
              r={9.5}
              fill="#FFFFFF"
              style={{ filter: `drop-shadow(0 0 18px ${V2_PALETTE.antiMint})` }}
            />

            <path
              d="M 110 54 L 110 34 L 810 34 L 810 54"
              fill="none"
              stroke="rgba(29,242,168,0.58)"
              strokeWidth={2}
            />
            <rect x={382} y={14} width={156} height={38} rx={8} fill={V2_PALETTE.bg} />
            <text
              x={460}
              y={41}
              textAnchor="middle"
              direction="ltr"
              unicodeBidi="isolate"
              fill={V2_PALETTE.antiMint}
              fontSize={28}
              fontWeight={900}
              fontFamily={ANC_THEME.monoFamily}
            >
              ~ 5 mm
            </text>

            <text
              x={110}
              y={186}
              textAnchor="middle"
              fill="#E2E8F0"
              fontSize={26}
              fontWeight={800}
              fontFamily={ANC_THEME.fontFamily}
            >
              میکروفون
            </text>
            <text
              x={810}
              y={186}
              textAnchor="middle"
              fill="#E2E8F0"
              fontSize={26}
              fontWeight={800}
              fontFamily={ANC_THEME.fontFamily}
            >
              پرده گوش
            </text>
          </svg>

          {/* COLOSSAL Tabular Counter + Precision Chronometer Orbital Dial */}
          <div
            style={{
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 28,
              transform: `scale(${isCounterLocked ? 1 + lockSpring * 0.06 : 1})`,
            }}
          >
            {/* Segmented Precision Chronometer Ring behind readout */}
            <svg
              width={660}
              height={340}
              viewBox="0 0 660 340"
              style={{
                position: 'absolute',
                top: -102,
                pointerEvents: 'none',
                opacity: isCounterLocked ? 0.52 : 0.25,
              }}
            >
              <g transform={`rotate(${isCounterLocked ? 0 : localFrame * 4} 330 170)`}>
                <circle
                  cx={330}
                  cy={170}
                  r={156}
                  fill="none"
                  stroke={isCounterLocked ? V2_PALETTE.antiMint : '#94A3B8'}
                  strokeWidth={2}
                  strokeDasharray="12 18"
                />
              </g>
              <circle
                cx={330}
                cy={170}
                r={132}
                fill="none"
                stroke={isCounterLocked ? V2_PALETTE.antiMint : 'rgba(255,255,255,0.12)'}
                strokeWidth={1.5}
              />
            </svg>

            <LtrSpan
              style={{
                position: 'relative',
                zIndex: 2,
                fontFamily: ANC_THEME.monoFamily,
                fontSize: 124,
                fontWeight: 900,
                letterSpacing: '-0.03em',
                fontVariantNumeric: 'tabular-nums',
                color: isCounterLocked ? V2_PALETTE.antiMint : '#FFFFFF',
                textShadow: isCounterLocked
                  ? `0 0 58px rgba(29,242,168,0.88), 0 8px 30px rgba(0,0,0,0.95)`
                  : '0 8px 30px rgba(0,0,0,0.95)',
                lineHeight: 1,
              }}
            >
              {counterText}
            </LtrSpan>

            <div
              style={{
                width: `${isCounterLocked ? lockSpring * 680 : 120}px`,
                height: 4,
                borderRadius: 99,
                background: `linear-gradient(90deg, transparent 0%, ${V2_PALETTE.antiMint} 30%, #FFFFFF 50%, ${V2_PALETTE.antiMint} 70%, transparent 100%)`,
                boxShadow: `0 0 24px ${V2_PALETTE.antiMint}`,
              }}
            />

            <div
              style={{
                fontSize: 74,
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

      {/* ===================== 3B: SCULPTED VECTOR EYE BLINK vs 20,000x PHASE-LOCK ===================== */}
      {is3B ? (
        <AbsoluteFill>
          {/* TOP HALF (Y: 256..796): Sculpted Animated Vector Human Eye with Eyelashes & Corneal Sweep */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 256,
              width: 1080,
              height: 540,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              background:
                'radial-gradient(64% 64% at 50% 54%, rgba(255,184,48,0.11) 0%, #060911 72%)',
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: 24,
                left: 80,
                right: 80,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
              }}
            >
              <span style={{ fontSize: 38, fontWeight: 900, color: '#FFFFFF' }}>۱ پلک زدن</span>
              <LtrSpan
                style={{
                  fontFamily: ANC_THEME.monoFamily,
                  fontSize: 28,
                  fontWeight: 800,
                  color: '#94A3B8',
                }}
              >
                0.300000 s
              </LtrSpan>
            </div>

            <svg width={680} height={360} viewBox="0 0 680 360" style={{ marginTop: 32 }}>
              <defs>
                <clipPath id="v2EyeClip">
                  <path
                    d={`M 76 180 Q 340 ${upperLidControlY + 10} 604 180 Q 340 ${lowerLidControlY + 10} 76 180 Z`}
                  />
                </clipPath>
                <radialGradient id="v2Sclera" cx="50%" cy="46%" r="56%">
                  <stop offset="0%" stopColor="#F8FAFC" />
                  <stop offset="68%" stopColor="#CBD5E1" />
                  <stop offset="100%" stopColor="#334155" />
                </radialGradient>
                <radialGradient id="v2IrisGrad" cx="50%" cy="50%" r="50%">
                  <stop offset="22%" stopColor="#0F172A" />
                  <stop offset="48%" stopColor="#D97706" />
                  <stop offset="76%" stopColor="#059669" />
                  <stop offset="100%" stopColor="#043927" />
                </radialGradient>
                <linearGradient id="v2CorneaSweep" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
                  <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.34" />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* Clipped Eyeball + Intricate Radial Iris Fibers + Glass Cornea Sweep */}
              <g clipPath="url(#v2EyeClip)">
                <rect x={60} y={24} width={560} height={312} fill="url(#v2Sclera)" />

                {/* Subtle warm anatomical tear-duct highlight */}
                <ellipse cx={102} cy={180} rx={26} ry={16} fill="#FCA5A5" opacity={0.28} />

                {/* Iris Disk + Limbal Ring */}
                <circle
                  cx={340}
                  cy={180}
                  r={98}
                  fill="url(#v2IrisGrad)"
                  stroke="#022C22"
                  strokeWidth={5}
                />
                {/* 36 Fine Radial Iris Fibers */}
                {Array.from({ length: 36 }).map((_, i) => {
                  const ang = (i / 36) * Math.PI * 2;
                  const r1 = pupilRadius + 4;
                  const r2 = i % 2 === 0 ? 94 : 80;
                  return (
                    <line
                      key={i}
                      x1={340 + Math.cos(ang) * r1}
                      y1={180 + Math.sin(ang) * r1}
                      x2={340 + Math.cos(ang) * r2}
                      y2={180 + Math.sin(ang) * r2}
                      stroke={i % 3 === 0 ? '#FDE68A' : V2_PALETTE.antiMint}
                      strokeWidth={i % 2 === 0 ? 2 : 1.2}
                      opacity={0.5}
                    />
                  );
                })}
                {/* Deep Responsive Pupil */}
                <circle cx={340} cy={180} r={pupilRadius} fill="#020408" />

                {/* Sweeping Corneal Glass Light Reflection */}
                <rect
                  x={150 + f3B * 6.5}
                  y={60}
                  width={68}
                  height={240}
                  fill="url(#v2CorneaSweep)"
                  transform="rotate(22 340 180)"
                />

                {/* Specular Studio Catchlights */}
                <ellipse
                  cx={304}
                  cy={146}
                  rx={24}
                  ry={15}
                  fill="#FFFFFF"
                  opacity={0.88}
                  transform="rotate(-24 304 146)"
                />
                <circle cx={376} cy={206} r={7.5} fill={V2_PALETTE.antiMint} opacity={0.78} />
              </g>

              {/* Sculpted Curved Upper Eyelashes tracking eyelid openness */}
              {Array.from({ length: 9 }).map((_, i) => {
                const t = 0.16 + (i / 8) * 0.68;
                const bx = (1 - t) * (1 - t) * 76 + 2 * (1 - t) * t * 340 + t * t * 604;
                const by =
                  (1 - t) * (1 - t) * 180 +
                  2 * (1 - t) * t * (upperLidControlY + 10) +
                  t * t * 180;
                const spread = (t - 0.5) * 48;
                const lashLen = 22 * (0.45 + eyeOpenness * 0.55);
                return (
                  <path
                    key={i}
                    d={`M ${bx} ${by} Q ${bx + spread * 0.5} ${by - lashLen * 0.6} ${bx + spread} ${by - lashLen}`}
                    fill="none"
                    stroke="rgba(248,250,252,0.75)"
                    strokeWidth={2.6}
                    strokeLinecap="round"
                  />
                );
              })}

              {/* Crisp Anatomical Upper & Lower Eyelid Contours */}
              <path
                d={`M 76 180 Q 340 ${upperLidControlY + 10} 604 180`}
                fill="none"
                stroke="#F8FAFC"
                strokeWidth={5.2}
                strokeLinecap="round"
              />
              <path
                d={`M 76 180 Q 340 ${lowerLidControlY + 10} 604 180`}
                fill="none"
                stroke="rgba(148,163,184,0.68)"
                strokeWidth={3.5}
                strokeLinecap="round"
              />
              {/* Upper eyelid anatomical crease */}
              <path
                d={`M 108 ${156 - eyeOpenness * 14} Q 340 ${upperLidControlY - 18} 572 ${156 - eyeOpenness * 14}`}
                fill="none"
                stroke="rgba(255,255,255,0.18)"
                strokeWidth={2}
                strokeLinecap="round"
              />
            </svg>
          </div>

          {/* Glowing Emerald Split Beam */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 795,
              width: 1080,
              height: 3,
              background: `linear-gradient(90deg, transparent 0%, ${V2_PALETTE.antiMint} 20%, #FFFFFF 50%, ${V2_PALETTE.antiMint} 80%, transparent 100%)`,
              boxShadow: `0 0 24px ${V2_PALETTE.antiMint}`,
              zIndex: 10,
            }}
          />

          {/* BOTTOM HALF (Y: 798..1338): Rapid Wave Cancellation + High-Speed Phase-Lock Rings */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 798,
              width: 1080,
              height: 540,
              background:
                'radial-gradient(80% 70% at 50% 48%, rgba(29,242,168,0.14) 0%, #060911 74%)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              padding: '28px 0 36px',
            }}
          >
            <div
              style={{
                padding: '0 80px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span
                style={{
                  fontSize: 36,
                  fontWeight: 900,
                  color: V2_PALETTE.antiMint,
                  textShadow: `0 0 24px rgba(29,242,168,0.5)`,
                }}
              >
                سریع‌تر از پلک زدن
              </span>

              <LtrSpan
                style={{
                  fontFamily: ANC_THEME.monoFamily,
                  fontSize: 58,
                  fontWeight: 900,
                  color: '#FFFFFF',
                  fontVariantNumeric: 'tabular-nums',
                  transform: `scale(${0.88 + rapidCountPop * 0.12})`,
                  textShadow: `0 0 30px ${V2_PALETTE.antiMint}`,
                }}
              >
                {SPEED_MULTIPLIER_STEPS[cycleIndex]}
              </LtrSpan>
            </div>

            <div style={{ position: 'relative', width: 1080, height: 220 }}>
              {/* High-speed phase-lock emerald collapse ring pulsing each cycle */}
              <div
                style={{
                  position: 'absolute',
                  left: 540 - (70 + rapidCancel * 110),
                  top: 110 - (70 + rapidCancel * 110),
                  width: (70 + rapidCancel * 110) * 2,
                  height: (70 + rapidCancel * 110) * 2,
                  borderRadius: '50%',
                  border: `2.5px solid ${V2_PALETTE.antiMint}`,
                  opacity: (1 - rapidCancel) * 0.45,
                  pointerEvents: 'none',
                }}
              />
              <SineWave
                width={1080}
                height={220}
                amplitude={76}
                frequency={4.6}
                phase={f3B * 0.65 + cycleIndex * 1.4}
                color={V2_PALETTE.noiseRed}
                strokeWidth={6}
                cancelProgress={rapidCancel}
                opacity={1 - rapidCancel * 0.9}
                glowStrength={10}
                style={{ position: 'absolute', top: 0, left: 0 }}
              />
              <SineWave
                width={1080}
                height={220}
                amplitude={76}
                frequency={4.6}
                phase={f3B * 0.65 + cycleIndex * 1.4}
                color={V2_PALETTE.antiMint}
                strokeWidth={6}
                invertPhase
                cancelProgress={rapidCancel}
                glowStrength={12}
                doubleRibbon
                style={{ position: 'absolute', top: 0, left: 0 }}
              />
            </div>

            <div style={{ padding: '0 80px', display: 'flex', gap: 14, direction: 'ltr' }}>
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  style={{
                    flex: 1,
                    height: 6,
                    borderRadius: 99,
                    backgroundColor:
                      idx <= cycleIndex ? V2_PALETTE.antiMint : 'rgba(255,255,255,0.12)',
                    boxShadow: idx === cycleIndex ? `0 0 18px ${V2_PALETTE.antiMint}` : 'none',
                  }}
                />
              ))}
            </div>
          </div>
        </AbsoluteFill>
      ) : null}

      {/* ===================== 3C: CURVED HEXAGONAL HONEYCOMB FORCEFIELD BARRIER ===================== */}
      {is3C ? (
        <>
          {/* Sculpted 3D Vector Earbud resting calmly behind the hex shield on the right */}
          <div
            style={{
              position: 'absolute',
              top: 635,
              left: 565,
              perspective: 1000,
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                transform: `translateY(${Math.sin(f3C * 0.08) * 8}px) rotateY(${Math.sin(f3C * 0.05) * 8}deg) scale(1.06)`,
              }}
            >
              <SculptedEarbudSvg
                width={360}
                height={480}
                rimLeftColor={V2_PALETTE.antiMint}
                rimRightColor={V2_PALETTE.antiMint}
                specularPhase={(f3C * 0.015) % 1}
              />
            </div>
          </div>

          {/* Incoming Crimson Shockwave stopped cleanly at the barrier (x=440) */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 720,
              width: 1080,
              height: 300,
              pointerEvents: 'none',
            }}
          >
            <SineWave
              width={1080}
              height={300}
              amplitude={76 * (1 - redDissolve * 0.85)}
              frequency={3.8}
              phase={globalFrame * 0.3}
              color={V2_PALETTE.noiseRed}
              strokeWidth={7}
              jaggedness={0.44}
              startRatio={0}
              endRatio={redApproachEnd}
              opacity={1 - redDissolve * 0.92}
              glowStrength={12}
              doubleRibbon
            />
          </div>

          {/* Curved Hexagonal Honeycomb Lattice + Volumetric Arc + Shatter Shards */}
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
                <feGaussianBlur stdDeviation="12" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Reactive Hexagonal Honeycomb Forcefield Cells rippling outward from impact */}
            {SHIELD_HEX_CELLS.map((cell, idx) => {
              const waveHit = Math.max(0, 1 - Math.abs(cell.distFromImpact - impactRippleRadius) / 90);
              const baseOp = 0.24 + (1 - cell.distFromImpact / 380) * 0.22;
              return (
                <polygon
                  key={idx}
                  points={buildHexPoints(cell.cx, cell.cy, 28)}
                  fill={V2_PALETTE.antiMint}
                  fillOpacity={0.04 + waveHit * 0.32}
                  stroke={waveHit > 0.35 ? '#FFFFFF' : V2_PALETTE.antiMint}
                  strokeWidth={1.6 + waveHit * 2.2}
                  opacity={Math.min(1, baseOp + waveHit * 0.72)}
                />
              );
            })}

            {/* Primary Curved Holographic Shield Arc */}
            <path
              d="M 505 530 Q 392 870 505 1210"
              fill="none"
              stroke={V2_PALETTE.antiMint}
              strokeWidth={24}
              strokeLinecap="round"
              opacity={0.24 + (1 - redDissolve) * 0.22}
              filter="url(#v2ShieldGlow)"
            />
            <path
              d="M 505 530 Q 392 870 505 1210"
              fill="none"
              stroke="url(#v2ShieldArc)"
              strokeWidth={6}
              strokeLinecap="round"
              filter="url(#v2ShieldGlow)"
            />

            {/* Impact Glow Core + Shattering Volumetric Light Shards */}
            {f3C >= 30 && f3C <= 78 ? (
              <>
                <circle
                  cx={446}
                  cy={870}
                  r={interpolate(f3C - 30, [0, 8, 36], [12, 48, 4], {
                    extrapolateLeft: 'clamp',
                    extrapolateRight: 'clamp',
                  })}
                  fill="#FFFFFF"
                  opacity={interpolate(f3C - 30, [0, 6, 36], [0.9, 0.55, 0], {
                    extrapolateLeft: 'clamp',
                    extrapolateRight: 'clamp',
                  })}
                  filter="url(#v2ShieldGlow)"
                />
                {[-155, -104, -58, -18, 22, 64, 112, 160, -82, 86].map((dy, idx) => {
                  const dt = f3C - 30;
                  const dist = interpolate(dt, [0, 42], [0, 170 + (idx % 3) * 52], {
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
                      cx={446 - dist * 0.78}
                      cy={870 + dy * (0.4 + dt * 0.03)}
                      r={Math.max(2, 6.8 - dt * 0.12)}
                      fill={idx % 3 === 0 ? V2_PALETTE.noiseRed : idx % 2 === 0 ? V2_PALETTE.antiMint : '#FFFFFF'}
                      opacity={op}
                    />
                  );
                })}
              </>
            ) : null}
          </svg>

          <SafeStageV2 style={{ justifyContent: 'flex-start', paddingTop: 34 }}>
            <div
              style={{
                fontSize: 70,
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
