import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { LtrSpan } from '../../reel-anc-r50i/components/LtrSpan';
import { ANC_THEME, KEY_FRAMES, TIMELINE } from '../../reel-anc-r50i/cues';
import { V2_PALETTE } from '../timings';
import {
  CutFlashV2,
  SafeStageV2,
  getCutV2,
  toPersianDigitsV2,
} from '../components/PureMotionKit';
import { AnimatedCaseAndBudsSvg } from '../components/VectorHardware';

interface PriceTagItem {
  readonly label: string;
  readonly price: string;
  readonly tilt: number;
  readonly enterAt: number;
  readonly slashAt: number;
}

const EXPENSIVE_TAGS: readonly PriceTagItem[] = [
  { label: 'پرچم‌دارهای اپل', price: '۱۸+ میلیون تومان', tilt: -3.2, enterAt: 6, slashAt: 26 },
  { label: 'سونی و بوز', price: '۱۵+ میلیون تومان', tilt: 2.6, enterAt: 18, slashAt: 42 },
  { label: 'مدل‌های لوکس بازار', price: '۱۰+ میلیون تومان', tilt: -2.2, enterAt: 30, slashAt: 56 },
];

/**
 * Scene 5 V2 (930..1260) — Apple-Keynote Pedestal Stage & Volumetric Mechanical Rig:
 *  - 5A (930..1110): 3D-tilted flagship price cards slashed with laser sparks -> hinged vector case
 *    opens on reflective obsidian floor with sweeping specular sheen & symmetrical levitating buds.
 *  - 5B (1110..1170): Open case shifts up while `۴۵ ساعت شارژ` rockets 0->45 inside a volumetric
 *    liquid-mint glass energy tube with live internal shimmer highlight.
 *  - 5C (1170..1260): Mechanical built-in phone stand unfolds -> titanium phone locks in and plays
 *    an atmospheric dusk cinema scene (stars, drifting clouds, glowing campfire embers) casting a
 *    subtle warm amber reflection onto the matte-black charging case below!
 */
export const Scene5ProductV2: React.FC = () => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const globalFrame = TIMELINE.scene5.from + localFrame;

  const cut = getCutV2(localFrame, TIMELINE.scene5.durationInFrames, { entry: 'slideUp' });

  const isPricePhase = globalFrame < KEY_FRAMES.s5ProductReveal;
  const isStandPhase = globalFrame >= TIMELINE.s5C.from;

  // ---- 5A Part 2 + 5B: Case Reveal & Liquid-Mint Battery ----
  const revealDt = Math.max(0, globalFrame - KEY_FRAMES.s5ProductReveal);
  const caseReveal = spring({
    frame: revealDt,
    fps,
    config: { damping: 14, stiffness: 140, mass: 0.9 },
  });
  const lidOpen = interpolate(revealDt, [14, 42], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const budsRise = spring({
    frame: Math.max(0, revealDt - 24),
    fps,
    config: { damping: 12, stiffness: 120, mass: 0.9 },
  });
  const floatOffset = Math.sin(revealDt * 0.085) * 10;
  const specularPhase = (revealDt * 0.011 + 0.15) % 1;

  const batteryDt = Math.max(0, globalFrame - TIMELINE.s5B.from);
  const isBatteryActive = globalFrame >= TIMELINE.s5B.from && !isStandPhase;
  const shiftUp = isBatteryActive
    ? spring({
        frame: batteryDt,
        fps,
        config: { damping: 16, stiffness: 150, mass: 0.85 },
      })
    : 0;

  const batteryFill = interpolate(batteryDt, [4, 44], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const batteryHours = Math.round(batteryFill * 45);

  // ---- 5C: Mechanical Built-In Phone Stand + Atmospheric Campfire Cinema ----
  const standDt = Math.max(0, globalFrame - TIMELINE.s5C.from);
  const standEnter = spring({
    frame: standDt,
    fps,
    config: { damping: 15, stiffness: 160, mass: 0.85 },
  });
  const flapAngle = spring({
    frame: Math.max(0, standDt - 10),
    fps,
    config: { damping: 14, stiffness: 150, mass: 0.8 },
  });
  const phoneDrop = spring({
    frame: Math.max(0, standDt - 26),
    fps,
    config: { damping: 13, stiffness: 140, mass: 0.85 },
  });
  const screenOn = interpolate(standDt, [38, 50], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const playheadPct = interpolate(standDt, [44, 88], [18, 76], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const priceExitOp = interpolate(
    globalFrame,
    [KEY_FRAMES.s5ProductReveal - 12, KEY_FRAMES.s5ProductReveal],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  return (
    <AbsoluteFill
      style={{
        opacity: cut.opacity,
        transform: `translate(${cut.tx}px, ${cut.ty}px) scale(${cut.scale})`,
      }}
    >
      {isPricePhase ? (
        /* 5A Part 1: 3D-Tilted Expensive Price Cards Slammed & Laser-Slashed */
        <SafeStageV2
          style={{
            justifyContent: 'center',
            gap: 34,
            perspective: 1100,
            opacity: priceExitOp,
            transform: `scale(${0.96 + priceExitOp * 0.04})`,
          }}
        >
          {EXPENSIVE_TAGS.map((item, idx) => {
            const cardPop = spring({
              frame: Math.max(0, localFrame - item.enterAt),
              fps,
              config: { damping: 14, stiffness: 200, mass: 0.75 },
            });
            const slashProgress = interpolate(
              localFrame,
              [item.slashAt, item.slashAt + 10],
              [0, 1],
              { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
            );
            const dimAfterSlash = interpolate(slashProgress, [0, 1], [1, 0.54]);
            const tipX = 26 + 728 * slashProgress;
            const tipY = 102 - 84 * slashProgress;

            return (
              <div
                key={idx}
                style={{
                  position: 'relative',
                  width: 780,
                  padding: '32px 42px',
                  borderRadius: 28,
                  background:
                    'linear-gradient(135deg, rgba(30,41,59,0.92) 0%, rgba(15,23,42,0.92) 100%)',
                  border: `1.5px solid ${slashProgress > 0.2 ? 'rgba(255,59,92,0.55)' : 'rgba(255,255,255,0.14)'}`,
                  boxShadow: '0 24px 54px rgba(0,0,0,0.55)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  opacity: cardPop,
                  transform: `translateY(${(1 - cardPop) * 56}px) rotateX(${(1 - cardPop) * 18}deg) rotateY(${idx % 2 === 0 ? -4 : 4}deg) rotate(${item.tilt}deg) scale(${0.92 + cardPop * 0.08})`,
                }}
              >
                <span
                  style={{
                    fontSize: 38,
                    fontWeight: 900,
                    color: V2_PALETTE.textPrimary,
                    opacity: dimAfterSlash,
                  }}
                >
                  {item.label}
                </span>
                <span
                  style={{
                    fontSize: 40,
                    fontWeight: 900,
                    color: V2_PALETTE.noiseRed,
                    opacity: dimAfterSlash,
                    fontFamily: ANC_THEME.fontFamily,
                  }}
                >
                  {item.price}
                </span>

                {/* Crimson laser slash SVG + glowing tip spark */}
                {slashProgress > 0.01 ? (
                  <svg
                    width={780}
                    height={120}
                    viewBox="0 0 780 120"
                    style={{
                      position: 'absolute',
                      inset: 0,
                      width: '100%',
                      height: '100%',
                      overflow: 'visible',
                      pointerEvents: 'none',
                    }}
                  >
                    <line
                      x1={26}
                      y1={102}
                      x2={tipX}
                      y2={tipY}
                      stroke={V2_PALETTE.noiseRed}
                      strokeWidth={9}
                      strokeLinecap="round"
                      style={{ filter: `drop-shadow(0 0 18px ${V2_PALETTE.noiseRed})` }}
                    />
                    <line
                      x1={26}
                      y1={102}
                      x2={tipX}
                      y2={tipY}
                      stroke="#FFFFFF"
                      strokeWidth={2.8}
                      strokeLinecap="round"
                      opacity={0.78}
                    />
                    {slashProgress < 0.98 ? (
                      <circle
                        cx={tipX}
                        cy={tipY}
                        r={10}
                        fill="#FFFFFF"
                        style={{ filter: `drop-shadow(0 0 14px ${V2_PALETTE.noiseRed})` }}
                      />
                    ) : null}
                  </svg>
                ) : null}
              </div>
            );
          })}
        </SafeStageV2>
      ) : !isStandPhase ? (
        /* 5A Part 2 (1015..1110) & 5B (1110..1170): Apple-Keynote Case Reveal + Liquid-Mint Battery */
        <SafeStageV2
          style={{
            justifyContent: 'space-between',
            paddingTop: 22,
            paddingBottom: 38,
          }}
        >
          <div
            style={{
              textAlign: 'center',
              opacity: caseReveal,
              transform: `translateY(${(1 - caseReveal) * -20 - shiftUp * 14}px)`,
            }}
          >
            <div
              style={{
                fontSize: 72,
                fontWeight: 900,
                color: V2_PALETTE.textPrimary,
                letterSpacing: '-0.025em',
                textShadow: '0 8px 32px rgba(0,0,0,0.85)',
              }}
            >
              <LtrSpan>
                Anker <span style={{ color: V2_PALETTE.antiMint }}>R50i NC</span>
              </LtrSpan>
            </div>
          </div>

          {/* 3D Levitating Case Opening + Symmetrical Floating Earbuds + Rising Emerald Dust */}
          <div
            style={{
              position: 'relative',
              perspective: 1100,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: caseReveal,
              transform: `translateY(${(1 - caseReveal) * 70 - shiftUp * 82}px) scale(${(0.9 + caseReveal * 0.14) * (1 - shiftUp * 0.16)})`,
            }}
          >
            <svg
              width={660}
              height={640}
              viewBox="0 0 660 640"
              style={{
                position: 'absolute',
                top: -60,
                opacity: 0.5 * budsRise,
                pointerEvents: 'none',
              }}
            >
              <g transform={`rotate(${revealDt * 0.7} 330 320)`}>
                <circle
                  cx={330}
                  cy={320}
                  r={255}
                  fill="none"
                  stroke={V2_PALETTE.antiMint}
                  strokeWidth={2}
                  strokeDasharray="18 28"
                />
                <circle
                  cx={330}
                  cy={320}
                  r={192}
                  fill="none"
                  stroke="rgba(255,255,255,0.22)"
                  strokeWidth={1.5}
                  strokeDasharray="6 22"
                />
              </g>
              {/* Rising emerald motes lifting alongside the earbuds */}
              {[180, 248, 330, 412, 480].map((mx, idx) => {
                const rise = ((revealDt * 2.4 + idx * 38) % 180) / 180;
                return (
                  <circle
                    key={idx}
                    cx={mx + Math.sin(revealDt * 0.08 + idx) * 12}
                    cy={380 - rise * 260}
                    r={2.8 + (idx % 2) * 1.4}
                    fill={idx % 2 === 0 ? '#FFFFFF' : V2_PALETTE.antiMint}
                    opacity={(1 - rise) * 0.78}
                  />
                );
              })}
            </svg>

            <div style={{ transform: `rotateY(${Math.sin(revealDt * 0.04) * 7}deg)` }}>
              <AnimatedCaseAndBudsSvg
                lidOpen={lidOpen}
                budsRise={budsRise}
                floatOffset={floatOffset}
                specularPhase={specularPhase}
              />
            </div>
          </div>

          {/* 5B: Cohesive Persian 45-Hour Counter + Volumetric Liquid-Mint Glass Energy Tube */}
          <div
            style={{
              width: 820,
              minHeight: 230,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: 18,
              opacity: shiftUp,
              transform: `translateY(${(1 - shiftUp) * 60}px)`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 18 }}>
              <span
                style={{
                  fontSize: 112,
                  fontWeight: 900,
                  lineHeight: 0.95,
                  color: V2_PALETTE.antiMint,
                  textShadow: `0 0 38px ${V2_PALETTE.antiMintGlow}`,
                }}
              >
                {toPersianDigitsV2(batteryHours)}
              </span>
              <span
                style={{
                  fontSize: 48,
                  fontWeight: 900,
                  color: V2_PALETTE.textPrimary,
                }}
              >
                ساعت شارژ
              </span>
            </div>

            {/* Volumetric Glass Tube Battery Rail with Gloss Highlight & Shimmer */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                width: 720,
                direction: 'ltr',
              }}
            >
              <div
                style={{
                  position: 'relative',
                  flex: 1,
                  height: 40,
                  borderRadius: 16,
                  padding: 5,
                  backgroundColor: 'rgba(10,16,28,0.92)',
                  border: '2px solid rgba(255,255,255,0.24)',
                  boxShadow: 'inset 0 4px 12px rgba(0,0,0,0.65)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    position: 'relative',
                    width: `${batteryFill * 100}%`,
                    height: '100%',
                    borderRadius: 10,
                    background: `linear-gradient(90deg, #059669 0%, ${V2_PALETTE.antiMint} 60%, #A7F3D0 100%)`,
                    boxShadow: `0 0 28px ${V2_PALETTE.antiMint}`,
                    overflow: 'hidden',
                  }}
                >
                  {/* Animated moving liquid light shimmer inside energy bar */}
                  <div
                    style={{
                      position: 'absolute',
                      top: 0,
                      bottom: 0,
                      left: `${((batteryDt * 18) % 160) - 40}%`,
                      width: '32%',
                      background:
                        'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.45) 50%, transparent 100%)',
                    }}
                  />
                </div>
                {/* Top specular glass tube reflection */}
                <div
                  style={{
                    position: 'absolute',
                    top: 3,
                    left: 14,
                    right: 14,
                    height: 6,
                    borderRadius: 99,
                    background:
                      'linear-gradient(180deg, rgba(255,255,255,0.34) 0%, transparent 100%)',
                    pointerEvents: 'none',
                  }}
                />
              </div>
              <div
                style={{
                  width: 11,
                  height: 20,
                  borderRadius: '0 5px 5px 0',
                  backgroundColor: 'rgba(255,255,255,0.38)',
                }}
              />
            </div>

            <div
              style={{
                fontSize: 27,
                fontWeight: 700,
                color: V2_PALETTE.textMuted,
              }}
            >
              ۱۰ ساعت گوشی · ۳۵ ساعت کیس شارژ
            </div>
          </div>
        </SafeStageV2>
      ) : (
        /* 5C (1170..1260): Mechanical Built-In Phone Stand + Atmospheric Cinema & Case Glow Reflection */
        <SafeStageV2
          style={{
            justifyContent: 'space-between',
            paddingTop: 28,
            paddingBottom: 56,
            opacity: standEnter,
            transform: `scale(${0.94 + standEnter * 0.06})`,
          }}
        >
          <div
            style={{
              fontSize: 66,
              fontWeight: 900,
              color: V2_PALETTE.textPrimary,
              textShadow: `0 6px 28px rgba(0,0,0,0.85), 0 0 24px ${V2_PALETTE.antiMintGlow}`,
            }}
          >
            کیسِ <span style={{ color: V2_PALETTE.antiMint }}>پایه‌دار</span>
          </div>

          <div
            style={{
              position: 'relative',
              width: 880,
              height: 760,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg width={880} height={760} viewBox="0 0 880 760" style={{ overflow: 'visible' }}>
              <defs>
                <linearGradient id="v2StandCaseGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#3B475C" />
                  <stop offset="48%" stopColor="#18202E" />
                  <stop offset="100%" stopColor="#080C14" />
                </linearGradient>
                <linearGradient id="v2PhoneFrameGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#64748B" />
                  <stop offset="45%" stopColor="#1E293B" />
                  <stop offset="100%" stopColor="#0F172A" />
                </linearGradient>
                <linearGradient id="v2SunsetSky" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#0F172A" />
                  <stop offset="35%" stopColor="#431407" />
                  <stop offset="72%" stopColor="#C2410C" />
                  <stop offset="100%" stopColor="#F59E0B" />
                </linearGradient>
                <radialGradient id="v2TableGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor={V2_PALETTE.antiMint} stopOpacity="0.34" />
                  <stop offset="65%" stopColor={V2_PALETTE.antiMint} stopOpacity="0.06" />
                  <stop offset="100%" stopColor={V2_PALETTE.antiMint} stopOpacity="0" />
                </radialGradient>
                <radialGradient id="v2ScreenCastGlow" cx="50%" cy="0%" r="70%">
                  <stop offset="0%" stopColor="#F59E0B" stopOpacity={0.34 * screenOn} />
                  <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
                </radialGradient>
                <clipPath id="v2LandscapeScreenClip">
                  <rect x={148} y={142} width={584} height={328} rx={22} />
                </clipPath>
              </defs>

              <ellipse cx={440} cy={636} rx={360} ry={44} fill="url(#v2TableGlow)" />
              <line
                x1={60}
                y1={648}
                x2={820}
                y2={648}
                stroke="rgba(255,255,255,0.14)"
                strokeWidth={2}
              />

              {/* STEP 1: Compact Matte-Black R50i NC Charging Case Base */}
              <g transform="translate(0 28)">
                <rect
                  x={260}
                  y={482}
                  width={360}
                  height={132}
                  rx={42}
                  fill="url(#v2StandCaseGrad)"
                  stroke="rgba(255,255,255,0.24)"
                  strokeWidth={2.5}
                />
                {/* Warm amber light bouncing off OLED screen onto top of matte case */}
                <rect
                  x={260}
                  y={482}
                  width={360}
                  height={76}
                  rx={42}
                  fill="url(#v2ScreenCastGlow)"
                />
                <line
                  x1={274}
                  y1={542}
                  x2={606}
                  y2={542}
                  stroke="rgba(255,255,255,0.14)"
                  strokeWidth={2}
                />
                <rect
                  x={418}
                  y={564}
                  width={44}
                  height={6}
                  rx={3}
                  fill={V2_PALETTE.antiMint}
                  style={{ filter: `drop-shadow(0 0 10px ${V2_PALETTE.antiMint})` }}
                />

                {/* STEP 2: Hidden Hinged Rear Stand Flap Unfolding Open */}
                <g
                  transform={`translate(440 486) rotate(${interpolate(flapAngle, [0, 1], [0, -68])}) translate(-440 -486)`}
                >
                  <path
                    d="M 440 486 L 592 486 C 606 486 614 496 610 510 L 598 526 L 440 526 Z"
                    fill="#263143"
                    stroke={V2_PALETTE.antiMint}
                    strokeWidth={2.5}
                  />
                </g>

                <path
                  d="M 326 484 L 554 484"
                  stroke={V2_PALETTE.antiMint}
                  strokeWidth={5}
                  strokeLinecap="round"
                  opacity={flapAngle}
                  style={{ filter: `drop-shadow(0 0 12px ${V2_PALETTE.antiMint})` }}
                />
              </g>

              {/* STEP 3: Bezel-less Titanium Landscape Smartphone Gliding Down Into Stand Groove */}
              <g
                transform={`translate(0 ${interpolate(phoneDrop, [0, 1], [-220, 14])}) rotate(${interpolate(phoneDrop, [0, 1], [-6, -2])} 440 310)`}
                opacity={Math.min(1, phoneDrop * 1.4)}
              >
                <rect
                  x={132}
                  y={126}
                  width={616}
                  height={360}
                  rx={36}
                  fill="url(#v2PhoneFrameGrad)"
                  stroke="rgba(255,255,255,0.36)"
                  strokeWidth={3}
                />
                <rect x={148} y={142} width={584} height={328} rx={22} fill="#050810" />

                {/* Rich Procedural Animated Cinema Film Playing on Screen */}
                <g clipPath="url(#v2LandscapeScreenClip)" opacity={screenOn}>
                  <rect x={148} y={142} width={584} height={328} fill="url(#v2SunsetSky)" />

                  {/* Twinkling dusk sky stars */}
                  {[
                    [200, 184],
                    [292, 198],
                    [364, 178],
                    [582, 186],
                    [660, 204],
                  ].map(([sx, sy], idx) => (
                    <circle
                      key={idx}
                      cx={sx}
                      cy={sy}
                      r={1.8 + (idx % 2)}
                      fill="#FEF3C7"
                      opacity={0.45 + Math.sin(standDt * 0.2 + idx * 1.6) * 0.45}
                    />
                  ))}

                  {/* Drifting dusk clouds */}
                  <ellipse
                    cx={260 + standDt * 0.65}
                    cy={222}
                    rx={72}
                    ry={14}
                    fill="#FDBA74"
                    opacity={0.22}
                  />
                  <ellipse
                    cx={590 + standDt * 0.45}
                    cy={246}
                    rx={88}
                    ry={16}
                    fill="#FDE68A"
                    opacity={0.18}
                  />

                  {/* Glowing setting sun */}
                  <circle cx={460 + standDt * 0.35} cy={262} r={60} fill="#FDE68A" opacity={0.94} />
                  <circle cx={460 + standDt * 0.35} cy={262} r={108} fill="#F59E0B" opacity={0.3} />

                  {/* Parallax mountain ranges */}
                  <path
                    d={`M ${120 - standDt * 0.4} 470 L ${280 - standDt * 0.4} 274 L ${430 - standDt * 0.4} 382 L ${580 - standDt * 0.4} 252 L ${780 - standDt * 0.4} 470 Z`}
                    fill="#3B1D36"
                    opacity={0.86}
                  />
                  <path
                    d={`M ${110 - standDt * 0.8} 470 L ${240 - standDt * 0.8} 336 L ${390 - standDt * 0.8} 404 L ${565 - standDt * 0.8} 312 L ${790 - standDt * 0.8} 470 Z`}
                    fill="#141124"
                  />

                  {/* Glowing foreground campfire + rising warm sparks */}
                  <circle
                    cx={364}
                    cy={432}
                    r={32 + Math.sin(standDt * 0.4) * 5}
                    fill="#F59E0B"
                    opacity={0.36}
                  />
                  <path
                    d={`M 354 438 Q 364 ${410 - Math.sin(standDt * 0.5) * 6} 374 438 Z`}
                    fill="#FDE68A"
                  />
                  {[0, 1, 2, 3].map((idx) => {
                    const p = ((standDt * 2.4 + idx * 18) % 56) / 56;
                    return (
                      <circle
                        key={idx}
                        cx={364 + Math.sin(standDt * 0.2 + idx * 2.1) * 14}
                        cy={426 - p * 84}
                        r={Math.max(1.2, 3.2 * (1 - p))}
                        fill="#FEF3C7"
                        opacity={(1 - p) * 0.9}
                      />
                    );
                  })}

                  {/* Cinematic 2.39:1 top & bottom letterbox bars */}
                  <rect x={148} y={142} width={584} height={26} fill="#000000" opacity={0.84} />
                  <rect x={148} y={444} width={584} height={26} fill="#000000" opacity={0.84} />

                  {/* Video player scrubber */}
                  <rect x={182} y={454} width={516} height={5} rx={3} fill="rgba(255,255,255,0.28)" />
                  <rect
                    x={182}
                    y={454}
                    width={516 * (playheadPct / 100)}
                    height={5}
                    rx={3}
                    fill={V2_PALETTE.antiMint}
                  />
                  <circle
                    cx={182 + 516 * (playheadPct / 100)}
                    cy={456.5}
                    r={6.5}
                    fill="#FFFFFF"
                  />
                </g>

                <path
                  d="M 164 142 L 320 142 L 210 470 L 148 470 Z"
                  fill="rgba(255,255,255,0.06)"
                />
              </g>
            </svg>
          </div>

          <div
            style={{
              fontSize: 28,
              fontWeight: 700,
              color: V2_PALETTE.textMuted,
              opacity: screenOn,
            }}
          >
            پایه مخفی روی کیس · آماده برای فیلم دیدن
          </div>
        </SafeStageV2>
      )}

      <CutFlashV2 opacity={cut.flash} color={isPricePhase ? V2_PALETTE.noiseRed : V2_PALETTE.antiMint} />
    </AbsoluteFill>
  );
};
