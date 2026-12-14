import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { LtrSpan } from '../../reel-anc-r50i/components/LtrSpan';
import { ANC_THEME, KEY_FRAMES, TIMELINE } from '../../reel-anc-r50i/cues';
import { V2_PALETTE } from '../timings';
import {
  CutFlashV2,
  SafeStageV2,
  getCutV2,
  getShakeV2,
  toPersianDigitsV2,
} from '../components/PureMotionKit';
import { AnimatedCaseAndBudsSvg } from '../components/VectorHardware';

const PRICE_SHARDS: readonly { x: number; y: number; dx: number; dy: number; r: number; rot: number }[] = [
  { x: 180, y: 210, dx: -110, dy: -75, r: 9, rot: -38 },
  { x: 290, y: 175, dx: -68, dy: -96, r: 7, rot: 26 },
  { x: 410, y: 150, dx: 24, dy: -115, r: 11, rot: -22 },
  { x: 520, y: 132, dx: 82, dy: -88, r: 8, rot: 45 },
  { x: 640, y: 108, dx: 124, dy: -62, r: 10, rot: 19 },
  { x: 240, y: 245, dx: -94, dy: 72, r: 8, rot: 31 },
  { x: 390, y: 215, dx: -20, dy: 105, r: 10, rot: -42 },
  { x: 540, y: 185, dx: 76, dy: 92, r: 7, rot: 54 },
  { x: 665, y: 152, dx: 130, dy: 58, r: 9, rot: -28 },
];

/**
 * Scene 5 V2 (930..1260) — Rebuilt High-Impact Product Showcase:
 *  - 5A Part 1 (930..1015) REBUILT: High-velocity escalating flagship price odometer (`۱۰ -> ۱۸ میلیون`)
 *    cleaved diagonally in half by an emerald-white blade and shattered into shards (zero SaaS cards!).
 *  - 5A Part 2 & 5B (1015..1170): Deeper 3D-shaded Anker R50i NC case opening + proportional two-tone
 *    energy breakdown bar (`۱۰ ساعت ایرباد` emerald + `۳۵ ساعت کیس` Soundcore blue = `۴۵ ساعت`).
 *  - 5C (1170..1260) REBUILT: 3-Quarter Side-Profile Isometric view showing the matte R50i NC pebble
 *    case backrest, the bottom-front pull-out slide-stand tray gliding forward, and the tilted 3/4
 *    titanium smartphone physically locking against the rubberized catch lip at a 65° viewing angle!
 */
export const Scene5ProductV2: React.FC = () => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const globalFrame = TIMELINE.scene5.from + localFrame;

  const cut = getCutV2(localFrame, TIMELINE.scene5.durationInFrames, { entry: 'keynoteLift' });

  const isPricePhase = globalFrame < KEY_FRAMES.s5ProductReveal;
  const isStandPhase = globalFrame >= TIMELINE.s5C.from;

  // ---- 5A Part 1: Kinetic Price Odometer + Diagonal Optical Cleave & Split ----
  const priceRoll = interpolate(localFrame, [0, 44], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const priceEased = 1 - Math.pow(1 - priceRoll, 2.2);
  const displayMillions = Math.round(interpolate(priceEased, [0, 1], [8, 18]));
  const activeTierIdx = localFrame < 16 ? 0 : localFrame < 32 ? 1 : 2;
  const tierLabels = ['مدل‌های لوکس', 'سونی و بوز', 'پرچم‌دارهای اپل'] as const;

  const cleaveProgress = interpolate(localFrame, [50, 60], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const splitProgress = spring({
    frame: Math.max(0, localFrame - 55),
    fps,
    config: { damping: 14, stiffness: 190, mass: 0.72 },
  });
  const priceShake = getShakeV2(localFrame, 55, 11, 10);
  const priceExitOp = interpolate(
    globalFrame,
    [KEY_FRAMES.s5ProductReveal - 10, KEY_FRAMES.s5ProductReveal],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // ---- 5A Part 2 + 5B: Sealed Case -> Smooth Open -> Buds Rise + 45h Split Energy ----
  const revealDt = Math.max(0, globalFrame - KEY_FRAMES.s5ProductReveal);
  const caseReveal = spring({
    frame: revealDt,
    fps,
    config: { damping: 14, stiffness: 145, mass: 0.9 },
  });
  const lidOpen = interpolate(revealDt, [12, 40], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const budsRise = spring({
    frame: Math.max(0, revealDt - 24),
    fps,
    config: { damping: 12, stiffness: 120, mass: 0.9 },
  });
  const floatOffset = Math.sin(revealDt * 0.085) * 9;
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
  // Proportional split: 10h earbuds (22.2%) + 35h charging case (77.8%)
  const budSegmentFill = Math.min(1, batteryFill / (10 / 45));
  const caseSegmentFill = Math.max(0, (batteryFill - 10 / 45) / (35 / 45));

  // ---- 5C REBUILT: 3/4 Side-Profile Pull-Out Slide-Stand Rig ----
  const standDt = Math.max(0, globalFrame - TIMELINE.s5C.from);
  const standEnter = spring({
    frame: standDt,
    fps,
    config: { damping: 15, stiffness: 160, mass: 0.85 },
  });
  const standPull = spring({
    frame: Math.max(0, standDt - 8),
    fps,
    config: { damping: 14, stiffness: 160, mass: 0.8 },
  });
  const phoneDrop = spring({
    frame: Math.max(0, standDt - 22),
    fps,
    config: { damping: 14, stiffness: 145, mass: 0.82 },
  });
  const screenOn = interpolate(standDt, [35, 47], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const playheadPct = interpolate(standDt, [42, 88], [18, 76], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const seatClickShake = getShakeV2(standDt, 31, 4, 7);

  // Pull-out tray slides horizontally forward (+162px right) in 3/4 side profile
  const trayPullX = standPull * 162;

  const renderPriceCore = () => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 10,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          gap: 16,
          direction: 'rtl',
        }}
      >
        <span
          style={{
            fontSize: 164,
            fontWeight: 900,
            lineHeight: 0.9,
            color: '#FFFFFF',
            textShadow: `0 0 54px ${V2_PALETTE.noiseRedGlow}, 0 12px 34px rgba(0,0,0,0.95)`,
          }}
        >
          {toPersianDigitsV2(displayMillions)}+
        </span>
        <span
          style={{
            fontSize: 64,
            fontWeight: 900,
            color: V2_PALETTE.noiseRed,
            textShadow: `0 0 32px ${V2_PALETTE.noiseRedGlow}`,
          }}
        >
          میلیون
        </span>
      </div>
      <div
        style={{
          fontSize: 34,
          fontWeight: 800,
          color: '#CBD5E1',
          letterSpacing: '0.02em',
        }}
      >
        تومان فقط برای حذف نویز!
      </div>
    </div>
  );

  return (
    <AbsoluteFill
      style={{
        opacity: cut.opacity,
        transform: `translate(${cut.tx + (isPricePhase ? priceShake.x : 0) + (isStandPhase ? seatClickShake.x : 0)}px, ${
          cut.ty + (isPricePhase ? priceShake.y : 0) + (isStandPhase ? seatClickShake.y : 0)
        }px) scale(${cut.scale})`,
      }}
    >
      {isPricePhase ? (
        /* 5A Part 1 REBUILT: High-Velocity Kinetic Price Odometer + Diagonal Emerald Cleave & Split */
        <SafeStageV2
          style={{
            justifyContent: 'center',
            gap: 36,
            opacity: priceExitOp,
            transform: `scale(${0.95 + priceExitOp * 0.05})`,
          }}
        >
          {/* Minimalist top flagship tier switcher */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 18,
              opacity: 1 - splitProgress * 0.85,
            }}
          >
            {tierLabels.map((tier, idx) => {
              const isActive = idx === activeTierIdx;
              return (
                <div
                  key={tier}
                  style={{
                    padding: '8px 20px',
                    borderRadius: 99,
                    fontSize: 24,
                    fontWeight: 800,
                    color: isActive ? '#FFFFFF' : '#64748B',
                    backgroundColor: isActive ? 'rgba(255,69,87,0.22)' : 'rgba(255,255,255,0.04)',
                    border: `1.5px solid ${isActive ? V2_PALETTE.noiseRed : 'rgba(255,255,255,0.08)'}`,
                    transform: `scale(${isActive ? 1.06 : 0.96})`,
                  }}
                >
                  {tier}
                </div>
              );
            })}
          </div>

          {/* Center Shattering Price Stage */}
          <div
            style={{
              position: 'relative',
              width: 820,
              height: 340,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {/* Crimson Tension Arc behind price figure */}
            <svg
              width={820}
              height={340}
              viewBox="0 0 820 340"
              style={{ position: 'absolute', inset: 0, overflow: 'visible', pointerEvents: 'none' }}
            >
              <circle
                cx={410}
                cy={170}
                r={154}
                fill="none"
                stroke="rgba(255,69,87,0.16)"
                strokeWidth={2}
                strokeDasharray="12 18"
                opacity={1 - splitProgress}
              />
              <circle
                cx={410}
                cy={170}
                r={186}
                fill="none"
                stroke={V2_PALETTE.noiseRed}
                strokeWidth={3}
                strokeDasharray="1168"
                strokeDashoffset={1168 * (1 - priceEased)}
                opacity={(1 - splitProgress * 0.9) * 0.55}
                transform="rotate(-90 410 170)"
              />
            </svg>

            {/* TOP DIAGONAL HALF (slides up-left on cleave!) */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                clipPath: 'polygon(0% 0%, 100% 0%, 100% 28%, 0% 82%)',
                opacity: 1 - splitProgress * 0.52,
                transform: `translate(${-splitProgress * 34}px, ${-splitProgress * 28}px) rotate(${-splitProgress * 3.5}deg)`,
              }}
            >
              {renderPriceCore()}
            </div>

            {/* BOTTOM DIAGONAL HALF (slides down-right on cleave!) */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                clipPath: 'polygon(0% 82%, 100% 28%, 100% 100%, 0% 100%)',
                opacity: 1 - splitProgress * 0.62,
                transform: `translate(${splitProgress * 34}px, ${splitProgress * 30}px) rotate(${splitProgress * 4}deg)`,
              }}
            >
              {renderPriceCore()}
            </div>

            {/* Diagonal Emerald-White Optical Blade + Flying Shatter Shards */}
            {cleaveProgress > 0.01 ? (
              <svg
                width={820}
                height={340}
                viewBox="0 0 820 340"
                style={{ position: 'absolute', inset: 0, overflow: 'visible', pointerEvents: 'none' }}
              >
                <line
                  x1={10}
                  y1={278}
                  x2={10 + 800 * cleaveProgress}
                  y2={278 - 184 * cleaveProgress}
                  stroke={V2_PALETTE.antiMint}
                  strokeWidth={11}
                  strokeLinecap="round"
                  opacity={Math.max(0, 1 - splitProgress * 0.6)}
                  style={{ filter: `drop-shadow(0 0 22px ${V2_PALETTE.antiMint})` }}
                />
                <line
                  x1={10}
                  y1={278}
                  x2={10 + 800 * cleaveProgress}
                  y2={278 - 184 * cleaveProgress}
                  stroke="#FFFFFF"
                  strokeWidth={3.5}
                  strokeLinecap="round"
                  opacity={Math.max(0, 1 - splitProgress * 0.5)}
                />
                {splitProgress > 0.02
                  ? PRICE_SHARDS.map((s, idx) => (
                      <polygon
                        key={idx}
                        points="0,-1 1,0.8 -1,0.8"
                        fill={idx % 3 === 0 ? '#FFFFFF' : idx % 2 === 0 ? V2_PALETTE.noiseRed : V2_PALETTE.antiMint}
                        opacity={(1 - splitProgress) * 0.95}
                        transform={`translate(${s.x + s.dx * splitProgress} ${s.y + s.dy * splitProgress}) rotate(${s.rot * splitProgress * 3}) scale(${s.r})`}
                      />
                    ))
                  : null}
              </svg>
            ) : null}
          </div>

          <div
            style={{
              fontSize: 32,
              fontWeight: 900,
              color: splitProgress > 0.25 ? V2_PALETTE.antiMint : '#64748B',
              opacity: 0.4 + splitProgress * 0.6,
              transform: `scale(${0.92 + splitProgress * 0.1})`,
              textShadow: splitProgress > 0.25 ? `0 0 26px ${V2_PALETTE.antiMintGlow}` : 'none',
            }}
          >
            {splitProgress > 0.25 ? 'لازم نیست اینقدر هزینه کنی!' : 'قیمت مدل‌های پرچم‌دار...'}
          </div>
        </SafeStageV2>
      ) : !isStandPhase ? (
        /* 5A Part 2 (1015..1110) & 5B (1110..1170): Apple-Keynote Case Reveal + Split 10h+35h=45h Tube */
        <SafeStageV2
          style={{
            justifyContent: 'space-between',
            paddingTop: 22,
            paddingBottom: 34,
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
                fontSize: 66,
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
            <div
              style={{
                marginTop: 6,
                fontSize: 22,
                fontWeight: 700,
                color: V2_PALETTE.soundcoreBlue,
                letterSpacing: '0.16em',
                opacity: 0.88,
              }}
            >
              <LtrSpan>SOUNDCORE BY ANKER</LtrSpan>
            </div>
          </div>

          {/* 3D-Shaded Sealed Pebble Case Opening -> Industrial Earbuds Emerging */}
          <div
            style={{
              position: 'relative',
              perspective: 1100,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: caseReveal,
              transform: `translateY(${(1 - caseReveal) * 66 - shiftUp * 86}px) scale(${(0.9 + caseReveal * 0.12) * (1 - shiftUp * 0.17)})`,
            }}
          >
            <svg
              width={620}
              height={620}
              viewBox="0 0 620 620"
              style={{
                position: 'absolute',
                top: -54,
                opacity: 0.42 * budsRise,
                pointerEvents: 'none',
              }}
            >
              <g transform={`rotate(${revealDt * 0.65} 310 310)`}>
                <circle
                  cx={310}
                  cy={310}
                  r={246}
                  fill="none"
                  stroke={V2_PALETTE.antiMint}
                  strokeWidth={1.8}
                  strokeDasharray="16 26"
                />
                <circle
                  cx={310}
                  cy={310}
                  r={186}
                  fill="none"
                  stroke="rgba(31,162,255,0.28)"
                  strokeWidth={1.4}
                  strokeDasharray="6 22"
                />
              </g>
              {[170, 238, 310, 382, 450].map((mx, idx) => {
                const rise = ((revealDt * 2.3 + idx * 38) % 180) / 180;
                return (
                  <circle
                    key={idx}
                    cx={mx + Math.sin(revealDt * 0.08 + idx) * 10}
                    cy={370 - rise * 250}
                    r={2.5 + (idx % 2) * 1.2}
                    fill={idx % 2 === 0 ? '#FFFFFF' : V2_PALETTE.antiMint}
                    opacity={(1 - rise) * 0.72}
                  />
                );
              })}
            </svg>

            <div style={{ transform: `rotateY(${Math.sin(revealDt * 0.04) * 7.5}deg)` }}>
              <AnimatedCaseAndBudsSvg
                lidOpen={lidOpen}
                budsRise={budsRise}
                floatOffset={floatOffset}
                specularPhase={specularPhase}
              />
            </div>
          </div>

          {/* 5B UPGRADED: Proportional 10h Earbuds (Mint) + 35h Case (Soundcore Blue) = 45h Breakdown */}
          <div
            style={{
              width: 780,
              minHeight: 244,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: 16,
              opacity: shiftUp,
              transform: `translateY(${(1 - shiftUp) * 56}px)`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 16 }}>
              <span
                style={{
                  fontSize: 108,
                  fontWeight: 900,
                  lineHeight: 0.92,
                  color: V2_PALETTE.antiMint,
                  textShadow: `0 0 36px ${V2_PALETTE.antiMintGlow}`,
                }}
              >
                {toPersianDigitsV2(batteryHours)}
              </span>
              <span
                style={{
                  fontSize: 44,
                  fontWeight: 900,
                  color: V2_PALETTE.textPrimary,
                }}
              >
                ساعت شارژ
              </span>
            </div>

            {/* Dual-Segment Proportional Volumetric Glass Energy Bar */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                width: 700,
                direction: 'ltr',
              }}
            >
              <div
                style={{
                  position: 'relative',
                  flex: 1,
                  height: 40,
                  borderRadius: 15,
                  padding: 5,
                  backgroundColor: 'rgba(10,16,28,0.92)',
                  border: '2px solid rgba(255,255,255,0.22)',
                  boxShadow: 'inset 0 4px 12px rgba(0,0,0,0.65)',
                  display: 'flex',
                  gap: 6,
                  overflow: 'hidden',
                }}
              >
                {/* Segment 1: 10h Earbuds (22.2% width) */}
                <div
                  style={{
                    width: '22.2%',
                    height: '100%',
                    borderRadius: 9,
                    backgroundColor: 'rgba(255,255,255,0.05)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${budSegmentFill * 100}%`,
                      height: '100%',
                      borderRadius: 9,
                      background: `linear-gradient(90deg, #059669 0%, ${V2_PALETTE.antiMint} 100%)`,
                      boxShadow: `0 0 20px ${V2_PALETTE.antiMint}`,
                    }}
                  />
                </div>

                {/* Segment 2: 35h Charging Case (77.8% width) */}
                <div
                  style={{
                    flex: 1,
                    height: '100%',
                    borderRadius: 9,
                    backgroundColor: 'rgba(255,255,255,0.05)',
                    overflow: 'hidden',
                    position: 'relative',
                  }}
                >
                  <div
                    style={{
                      position: 'relative',
                      width: `${caseSegmentFill * 100}%`,
                      height: '100%',
                      borderRadius: 9,
                      background: `linear-gradient(90deg, ${V2_PALETTE.antiMint} 0%, ${V2_PALETTE.soundcoreBlue} 65%, #7DD3FC 100%)`,
                      boxShadow: `0 0 24px ${V2_PALETTE.soundcoreBlue}`,
                      overflow: 'hidden',
                    }}
                  >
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
                  width: 10,
                  height: 18,
                  borderRadius: '0 5px 5px 0',
                  backgroundColor: 'rgba(255,255,255,0.36)',
                }}
              />
            </div>

            {/* Dual Color-Coded Breakdown Pills */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '8px 18px',
                  borderRadius: 99,
                  backgroundColor: 'rgba(16,232,154,0.12)',
                  border: '1.5px solid rgba(16,232,154,0.4)',
                  fontSize: 23,
                  fontWeight: 800,
                  color: V2_PALETTE.antiMint,
                }}
              >
                <span
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    backgroundColor: V2_PALETTE.antiMint,
                  }}
                />
                ۱۰ ساعت ایرباد
              </div>
              <span style={{ fontSize: 26, fontWeight: 900, color: '#64748B' }}>+</span>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '8px 18px',
                  borderRadius: 99,
                  backgroundColor: 'rgba(31,162,255,0.12)',
                  border: '1.5px solid rgba(31,162,255,0.42)',
                  fontSize: 23,
                  fontWeight: 800,
                  color: '#7DD3FC',
                }}
              >
                <span
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    backgroundColor: V2_PALETTE.soundcoreBlue,
                  }}
                />
                ۳۵ ساعت کیس شارژ
              </div>
            </div>
          </div>
        </SafeStageV2>
      ) : (
        /* 5C REBUILT FROM SCRATCH (1170..1260): Crystal-Clear 3/4 Side-Profile Built-In Pull-Out Stand! */
        <SafeStageV2
          style={{
            justifyContent: 'space-between',
            paddingTop: 24,
            paddingBottom: 42,
            opacity: standEnter,
            transform: `scale(${0.94 + standEnter * 0.06})`,
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <div
              style={{
                fontSize: 60,
                fontWeight: 900,
                color: V2_PALETTE.textPrimary,
                textShadow: `0 6px 28px rgba(0,0,0,0.85), 0 0 24px ${V2_PALETTE.antiMintGlow}`,
              }}
            >
              کیسِ <span style={{ color: V2_PALETTE.antiMint }}>پایه‌دار</span>
            </div>
          </div>

          {/* 3-Quarter Side-Profile Mechanical Demonstration Stage (Case + Pull-Out Tray + 65° Tilted Phone All 100% Visible!) */}
          <div
            style={{
              position: 'relative',
              width: 840,
              height: 760,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg width={840} height={760} viewBox="0 0 840 760" style={{ overflow: 'visible' }}>
              <defs>
                {/* 3/4 Matte Charcoal Pebble Case Backrest Shading */}
                <radialGradient id="v2SideCaseBody" cx="30%" cy="22%" r="82%">
                  <stop offset="0%" stopColor="#56657D" />
                  <stop offset="38%" stopColor="#242E40" />
                  <stop offset="82%" stopColor="#101623" />
                  <stop offset="100%" stopColor="#070B12" />
                </radialGradient>
                <linearGradient id="v2SideCaseSide" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#3B475E" />
                  <stop offset="60%" stopColor="#172030" />
                  <stop offset="100%" stopColor="#080C14" />
                </linearGradient>
                {/* Pull-out Slide-Stand Rail Metal Gradient */}
                <linearGradient id="v2SlideRail" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#141C2B" />
                  <stop offset="65%" stopColor="#2B374C" />
                  <stop offset="100%" stopColor="#3B4962" />
                </linearGradient>
                <linearGradient id="v2TitaniumEdge" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#94A3B8" />
                  <stop offset="48%" stopColor="#475569" />
                  <stop offset="100%" stopColor="#1E293B" />
                </linearGradient>
                <linearGradient id="v2SunsetSky3Q" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#0F172A" />
                  <stop offset="36%" stopColor="#431407" />
                  <stop offset="72%" stopColor="#C2410C" />
                  <stop offset="100%" stopColor="#F59E0B" />
                </linearGradient>
                <radialGradient id="v2TableGlow3Q" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor={V2_PALETTE.antiMint} stopOpacity="0.28" />
                  <stop offset="62%" stopColor={V2_PALETTE.soundcoreBlue} stopOpacity="0.08" />
                  <stop offset="100%" stopColor="transparent" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="v2AmberTableBounce" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#F59E0B" stopOpacity={0.34 * screenOn} />
                  <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
                </radialGradient>
                {/* Clip path matching the angled 3/4 OLED screen polygon */}
                <clipPath id="v2Screen3QClip">
                  <polygon points="440,264 734,200 634,536 376,580" />
                </clipPath>
              </defs>

              {/* Studio Table Horizon + Grounded Ambient Contact Shadows */}
              <ellipse cx={420} cy={636} rx={360} ry={40} fill="url(#v2TableGlow3Q)" />
              <ellipse cx={585} cy={636} rx={190} ry={26} fill="url(#v2AmberTableBounce)" />
              <line
                x1={40}
                y1={636}
                x2={800}
                y2={636}
                stroke="rgba(255,255,255,0.16)"
                strokeWidth={1.8}
              />

              {/* Ground shadow under R50i NC case + extended slide stand */}
              <ellipse cx={256} cy={632} rx={154} ry={13} fill="#000000" opacity={0.86} />
              <ellipse
                cx={360 + trayPullX * 0.55}
                cy={633}
                rx={90 + trayPullX * 0.48}
                ry={9}
                fill="#000000"
                opacity={0.78}
              />

              {/* ============ 1. PULL-OUT SLIDE-STAND TRAY (Glides horizontally right out of case base!) ============ */}
              <g transform={`translate(${trayPullX} 0)`}>
                {/* Horizontal sliding support bed resting flush on the studio table */}
                <path
                  d="M 240 598 L 418 598 C 430 598 438 606 438 616 L 438 624 C 438 630 432 634 424 634 L 240 634 Z"
                  fill="url(#v2SlideRail)"
                  stroke="rgba(255,255,255,0.26)"
                  strokeWidth={2}
                />
                {/* Raised rubberized front stop-lip catch locking the smartphone bottom bezel! */}
                <path
                  d="M 406 576 L 424 576 C 434 576 440 584 440 594 L 440 626 C 440 631 434 634 426 634 L 398 634 L 398 598 L 406 598 Z"
                  fill="#1C2538"
                  stroke={V2_PALETTE.antiMint}
                  strokeWidth={2.2}
                />
                {/* Glowing emerald engineering accent stripe along the pull-out slide rail */}
                <line
                  x1={256}
                  y1={616}
                  x2={412}
                  y2={616}
                  stroke={V2_PALETTE.antiMint}
                  strokeWidth={3.5}
                  strokeLinecap="round"
                  opacity={0.25 + standPull * 0.75}
                  style={{ filter: `drop-shadow(0 0 10px ${V2_PALETTE.antiMint})` }}
                />
              </g>

              {/* ============ 2. 3/4 SIDE-PROFILE MATTE ANKER R50i NC PEBBLE CASE (Always 100% Visible!) ============ */}
              <g>
                {/* Rear rounded 3/4 silhouette of the pebble case */}
                <path
                  d="M 108 492 C 108 424 156 392 238 392 L 326 392 C 384 392 414 432 414 504 L 414 574 C 414 614 388 632 344 632 L 166 632 C 126 632 108 606 108 564 Z"
                  fill="url(#v2SideCaseBody)"
                  stroke="rgba(255,255,255,0.24)"
                  strokeWidth={2.2}
                />
                {/* 3/4 sculpted front-left face bevel for unmistakable 3D volume */}
                <path
                  d="M 118 496 C 118 438 158 408 228 408 L 288 408 C 334 408 358 442 358 504 L 358 568 C 358 602 336 620 298 620 L 170 620 C 134 620 118 596 118 558 Z"
                  fill="url(#v2SideCaseSide)"
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth={1.4}
                />
                {/* Crisp overhead softbox crown reflection */}
                <path
                  d="M 162 405 C 204 396 294 396 348 406"
                  fill="none"
                  stroke="rgba(255,255,255,0.44)"
                  strokeWidth={2.6}
                  strokeLinecap="round"
                />
                {/* Iconic lid parting groove wrapping around the 3/4 pebble profile */}
                <path
                  d="M 110 478 Q 238 492 358 476 Q 388 472 412 466"
                  fill="none"
                  stroke="#05080F"
                  strokeWidth={3.2}
                />
                <path
                  d="M 110 481 Q 238 495 358 479 Q 388 475 412 469"
                  fill="none"
                  stroke="rgba(255,255,255,0.2)"
                  strokeWidth={1.2}
                />

                {/* Embossed Soundcore 'd' note logo + glowing emerald LED on visible left face */}
                <g opacity={0.68} transform="translate(232 544)">
                  <circle cx={-3} cy={8} r={9} fill="none" stroke="#E2E8F0" strokeWidth={2.8} />
                  <path
                    d="M 6 8 L 6 -16 C 6 -16 14 -13 14 -6"
                    fill="none"
                    stroke="#E2E8F0"
                    strokeWidth={2.8}
                    strokeLinecap="round"
                  />
                </g>
                <circle
                  cx={232}
                  cy={508}
                  r={4.2}
                  fill={V2_PALETTE.antiMint}
                  style={{ filter: `drop-shadow(0 0 10px ${V2_PALETTE.antiMint})` }}
                />

                {/* Recessed pull-out slot shadow on lower-right corner of case */}
                <rect
                  x={344}
                  y={594}
                  width={68}
                  height={34}
                  rx={8}
                  fill="#05080F"
                  opacity={0.75}
                />
              </g>

              {/* Animated Pull-Out Directional Arrow Hint (while stand slides out, fades once phone seats) */}
              {standPull > 0.15 && phoneDrop < 0.75 ? (
                <g opacity={standPull * (1 - phoneDrop * 1.2)}>
                  <path
                    d="M 456 544 L 548 544"
                    stroke={V2_PALETTE.antiMint}
                    strokeWidth={3.2}
                    strokeDasharray="8 6"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 538 534 L 554 544 L 538 554"
                    fill="none"
                    stroke={V2_PALETTE.antiMint}
                    strokeWidth={3.2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>
              ) : null}

              {/* ============ 3. 3/4 PERSPECTIVE TITANIUM SMARTPHONE SEATING AT 65° ANGLE! ============ */}
              {/* Phone back leans directly on case corner (~408,450), bottom seats directly against catch lip (~574,600)! */}
              <g
                transform={`translate(${interpolate(phoneDrop, [0, 1], [34, 0])} ${interpolate(phoneDrop, [0, 1], [-220, 0])})`}
                opacity={Math.min(1, phoneDrop * 1.45)}
              >
                {/* Grounded contact shadow cast by phone spine onto pebble case backrest */}
                <path
                  d="M 392 436 L 418 446 L 418 594 L 382 594 Z"
                  fill="#000000"
                  opacity={0.55 * phoneDrop}
                />

                {/* 3D Metallic Side Chassis Edge (shows authentic smartphone thickness leaning back at 65°) */}
                <polygon
                  points="414,252 430,248 362,598 344,592"
                  fill="url(#v2TitaniumEdge)"
                  stroke="rgba(255,255,255,0.4)"
                  strokeWidth={1.6}
                />
                {/* Bottom metallic edge resting inside the pull-out rubberized stand catch! */}
                <polygon
                  points="344,592 362,598 648,548 632,542"
                  fill="#0F172A"
                  stroke="rgba(255,255,255,0.28)"
                  strokeWidth={1.5}
                />

                {/* Outer 3/4 Angled Titanium Bezel Face */}
                <polygon
                  points="430,248 752,180 648,548 362,598"
                  fill="#0B111E"
                  stroke="rgba(255,255,255,0.38)"
                  strokeWidth={2.8}
                  strokeLinejoin="round"
                />

                {/* Inner OLED Black Screen Frame */}
                <polygon points="440,264 734,200 634,536 376,580" fill="#050810" />

                {/* Rich Procedural Animated Dusk Campfire Movie Playing Inside 3/4 Angled OLED! */}
                <g clipPath="url(#v2Screen3QClip)" opacity={screenOn}>
                  <rect x={360} y={190} width={390} height={400} fill="url(#v2SunsetSky3Q)" />

                  {[
                    [465, 290],
                    [535, 268],
                    [620, 248],
                    [685, 240],
                  ].map(([sx, sy], idx) => (
                    <circle
                      key={idx}
                      cx={sx}
                      cy={sy}
                      r={2.2}
                      fill="#FEF3C7"
                      opacity={0.45 + Math.sin(standDt * 0.22 + idx * 1.5) * 0.45}
                    />
                  ))}

                  {/* Setting Sun */}
                  <circle cx={585 + standDt * 0.28} cy={350} r={48} fill="#FDE68A" opacity={0.94} />
                  <circle cx={585 + standDt * 0.28} cy={350} r={86} fill="#F59E0B" opacity={0.32} />

                  {/* Parallax Mountains angled naturally with screen horizon */}
                  <path
                    d={`M ${350 - standDt * 0.35} 585 L ${485 - standDt * 0.35} 375 L ${580 - standDt * 0.35} 440 L ${685 - standDt * 0.35} 326 L ${775 - standDt * 0.35} 535 Z`}
                    fill="#3B1D36"
                    opacity={0.86}
                  />
                  <path
                    d={`M ${345 - standDt * 0.65} 590 L ${462 - standDt * 0.65} 436 L ${558 - standDt * 0.65} 472 L ${665 - standDt * 0.65} 388 L ${770 - standDt * 0.65} 550 Z`}
                    fill="#141124"
                  />

                  {/* Glowing Campfire + Rising Warm Sparks */}
                  <circle
                    cx={514}
                    cy={498}
                    r={28 + Math.sin(standDt * 0.42) * 4}
                    fill="#F59E0B"
                    opacity={0.38}
                  />
                  <path
                    d={`M 505 506 Q 514 ${478 - Math.sin(standDt * 0.5) * 6} 524 506 Z`}
                    fill="#FDE68A"
                  />
                  {[0, 1, 2, 3].map((idx) => {
                    const p = ((standDt * 2.4 + idx * 18) % 56) / 56;
                    return (
                      <circle
                        key={idx}
                        cx={514 + Math.sin(standDt * 0.2 + idx * 2.1) * 12}
                        cy={494 - p * 74}
                        r={Math.max(1.2, 3 * (1 - p))}
                        fill="#FEF3C7"
                        opacity={(1 - p) * 0.92}
                      />
                    );
                  })}

                  {/* Angled Player Scrubber Bar along bottom of tilted screen */}
                  <line
                    x1={404}
                    y1={556}
                    x2={618}
                    y2={518}
                    stroke="rgba(255,255,255,0.28)"
                    strokeWidth={4.5}
                    strokeLinecap="round"
                  />
                  <line
                    x1={404}
                    y1={556}
                    x2={404 + (618 - 404) * (playheadPct / 100)}
                    y2={556 + (518 - 556) * (playheadPct / 100)}
                    stroke={V2_PALETTE.antiMint}
                    strokeWidth={4.5}
                    strokeLinecap="round"
                  />
                </g>

                {/* Crisp diagonal glass reflection across angled OLED */}
                <polygon
                  points="440,264 560,238 456,566 376,580"
                  fill="rgba(255,255,255,0.06)"
                />
              </g>

              {/* Foreground Rubberized Catch-Lip Overlay (physically holds the front-bottom phone bezel!) */}
              <g transform={`translate(${trayPullX} 0)`}>
                <path
                  d="M 412 586 L 428 586 C 436 586 441 592 441 600 L 441 625 C 441 631 435 634 427 634 L 412 634 Z"
                  fill="#232E42"
                  stroke={V2_PALETTE.antiMint}
                  strokeWidth={2}
                />
              </g>

              {/* Precision Angle Callout Arc (65° ergonomic viewing tilt) */}
              {screenOn > 0.2 ? (
                <g opacity={screenOn}>
                  <path
                    d="M 272 346 L 272 288 L 364 288"
                    fill="none"
                    stroke={V2_PALETTE.antiMint}
                    strokeWidth={2}
                    strokeDasharray="5 5"
                  />
                  <circle cx={272} cy={352} r={5} fill={V2_PALETTE.antiMint} />
                  <rect
                    x={106}
                    y={254}
                    width={194}
                    height={46}
                    rx={12}
                    fill="rgba(10,16,28,0.92)"
                    stroke="rgba(16,232,154,0.48)"
                    strokeWidth={1.5}
                  />
                  <text
                    x={203}
                    y={285}
                    textAnchor="middle"
                    fill={V2_PALETTE.antiMint}
                    fontSize={22}
                    fontWeight={900}
                    fontFamily={ANC_THEME.fontFamily}
                  >
                    استند مخفی کیس
                  </text>
                </g>
              ) : null}
            </svg>
          </div>

          <div
            style={{
              fontSize: 27,
              fontWeight: 700,
              color: V2_PALETTE.textMuted,
              opacity: screenOn,
            }}
          >
            پایه کشویی داخلی · زاویه ایده‌آل برای فیلم دیدن
          </div>
        </SafeStageV2>
      )}

      <CutFlashV2 opacity={cut.flash} color={isPricePhase ? V2_PALETTE.noiseRed : V2_PALETTE.antiMint} />
    </AbsoluteFill>
  );
};
