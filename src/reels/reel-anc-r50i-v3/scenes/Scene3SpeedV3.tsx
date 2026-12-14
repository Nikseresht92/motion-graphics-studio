import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DaylightR50iEarbudSvg } from '../components/SwissHardware';
import {
  InkStamp,
  SwissSafeStage,
  buildSwissWaveAreaPath,
  buildSwissWavePath,
} from '../components/SwissMotionKit';
import { ANC_THEME, V3_PALETTE, V3_SAFE_ZONE } from '../timings';

/**
 * Oversized 3D Hinged Solari Split-Flap Mechanical Digit Tile (Viral Scale!)
 */
const GiantSplitFlapTile: React.FC<{ digit: string; locked: boolean; flipPhase: number }> = ({
  digit,
  locked,
  flipPhase,
}) => {
  const flapFold = locked ? 0 : Math.sin(flipPhase * Math.PI) * 34;

  return (
    <div
      style={{
        width: 244,
        height: 312,
        borderRadius: 26,
        background: 'linear-gradient(180deg, #272B36 0%, #151820 50%, #1C2029 50.5%, #11141B 100%)',
        border: `3px solid ${locked ? V3_PALETTE.teal : '#0D0F14'}`,
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: locked
          ? '0 28px 54px -10px rgba(10, 135, 92, 0.4), inset 0 2px 0 rgba(255,255,255,0.18)'
          : '0 28px 54px -10px rgba(20, 22, 26, 0.36), inset 0 2px 0 rgba(255,255,255,0.18)',
        overflow: 'hidden',
        perspective: 620,
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '50%',
          background: 'linear-gradient(180deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.01) 100%)',
          transformOrigin: 'bottom center',
          transform: `rotateX(${(-flapFold).toFixed(1)}deg)`,
          pointerEvents: 'none',
        }}
      />
      <span
        style={{
          fontFamily: ANC_THEME.monoFamily,
          fontSize: 196,
          fontWeight: 900,
          color: locked ? '#34D399' : '#F8FAFC',
          fontVariantNumeric: 'tabular-nums',
          lineHeight: 1,
          textShadow: locked ? '0 0 28px rgba(52, 211, 153, 0.4)' : '0 6px 14px rgba(0,0,0,0.48)',
        }}
      >
        {digit}
      </span>
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: 0,
          right: 0,
          height: 6,
          backgroundColor: '#07090D',
          transform: 'translateY(-50%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: 12,
          width: 11,
          height: 26,
          borderRadius: 4,
          background: 'linear-gradient(180deg, #E2C066, #9E7B2C)',
          transform: 'translateY(-50%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: '50%',
          right: 12,
          width: 11,
          height: 26,
          borderRadius: 4,
          background: 'linear-gradient(180deg, #E2C066, #9E7B2C)',
          transform: 'translateY(-50%)',
        }}
      />
    </div>
  );
};

/**
 * Scene 3 (Global 390..690 -> Local 0..300): Viral Pattern-Interrupt Speed Sequence
 * - 3A (0..150): Giant Borderless 3D Solari Split-Flap (15 μs) dominating the viewport + punch-in on lock at local 90 (global 480)
 * - 3B (150..210): TRUE FULL-BLEED 50/50 CONTRAST SPLIT-SCREEN (Warm Amber Blink Stopwatch Top vs Deep Forest-Teal 20,000x Laser Bottom!)
 * - 3C (210..300): Borderless Bauhaus Ear Sanctuary + Curved Emerald Energy Shield with steady zoom-in
 */
export const Scene3SpeedV3: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const is3A = frame < 150;
  const is3B = frame >= 150 && frame < 210;
  const is3C = frame >= 210;

  // --- 3A (Local 0..150): Lock at local 90 (global 480) ---
  const locked3A = frame >= 90;
  const countdownVal = locked3A
    ? 15
    : Math.max(
        15,
        Math.round(
          interpolate(frame, [6, 88], [96, 16], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        )
      );
  const digits = String(countdownVal).padStart(2, '0');
  const lockPop = spring({
    frame: Math.max(0, frame - 90),
    fps,
    config: { damping: 12, stiffness: 300, mass: 0.62 },
  });
  const zoom3A = locked3A
    ? interpolate(lockPop, [0, 0.45, 1], [1.0, 1.07, 1.03])
    : interpolate(frame, [0, 90], [0.96, 1.02]);

  // --- 3B (Local 150..210 -> local3B 0..60): Full-Bleed Split Screen ---
  const local3B = Math.max(0, frame - 150);
  const splitEnter = spring({
    frame: local3B,
    fps,
    config: { damping: 15, stiffness: 280, mass: 0.65 },
  });
  const blinkSweepDeg = interpolate(local3B, [0, 60], [0, 122], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const cyclesCount = Math.round(
    interpolate(local3B, [4, 54], [400, 20000], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );

  // --- 3C (Local 210..300 -> local3C 0..90) ---
  const local3C = Math.max(0, frame - 210);
  const shieldUp = spring({
    frame: Math.max(0, local3C - 14),
    fps,
    config: { damping: 13, stiffness: 260, mass: 0.7 },
  });
  const zoom3C = interpolate(local3C, [0, 90], [0.98, 1.07], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      {/* ===================== PHASE 3A: GIANT BORDERLESS SOLARI 15 μs ===================== */}
      {is3A && (
        <SwissSafeStage whip="right" cameraZoom={zoom3A}>
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 40,
            }}
          >
            {/* Giant 3D Split-Flap Pair */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 22, direction: 'ltr' }}>
              <GiantSplitFlapTile digit={digits[0]} locked={locked3A} flipPhase={(frame % 5) / 5} />
              <GiantSplitFlapTile digit={digits[1]} locked={locked3A} flipPhase={((frame + 2) % 5) / 5} />
              <div style={{ display: 'flex', flexDirection: 'column', paddingLeft: 10 }}>
                <span
                  style={{
                    fontFamily: ANC_THEME.monoFamily,
                    fontSize: 82,
                    fontWeight: 900,
                    color: locked3A ? V3_PALETTE.teal : V3_PALETTE.ink,
                    lineHeight: 1,
                  }}
                >
                  μs
                </span>
                <span style={{ fontSize: 24, fontWeight: 900, color: V3_PALETTE.inkMuted, marginTop: 10 }}>
                  میکروثانیه
                </span>
              </div>
            </div>

            {/* Clean Decimal Precision Anchor (Zero Subtitle Duplication!) */}
            <div style={{ textAlign: 'center' }}>
              <div
                style={{
                  fontFamily: ANC_THEME.monoFamily,
                  fontSize: 52,
                  fontWeight: 900,
                  color: locked3A ? V3_PALETTE.teal : V3_PALETTE.ink,
                  fontVariantNumeric: 'tabular-nums',
                  direction: 'ltr',
                  letterSpacing: '0.03em',
                }}
              >
                0.0000{digits} s
              </div>
              <div
                style={{
                  fontSize: 26,
                  fontWeight: 900,
                  color: V3_PALETTE.cobalt,
                  marginTop: 12,
                }}
              >
                ۶۶٬۶۰۰ بار پردازش در هر ثانیه
              </div>
            </div>
          </div>
        </SwissSafeStage>
      )}

      {/* ===================== PHASE 3B: TRUE FULL-BLEED 50/50 CONTRAST SPLIT-SCREEN! ===================== */}
      {is3B && (
        <AbsoluteFill>
          {/* TOP HALF: Warm Golden-Amber Slow Blink Field */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: 810,
              background: 'linear-gradient(180deg, #FEF3C7 0%, #FDE68A 100%)',
              transform: `translateX(${((1 - splitEnter) * -140).toFixed(1)}px)`,
              borderBottom: `4px solid ${V3_PALETTE.ink}`,
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: V3_SAFE_ZONE.top + 38,
                left: V3_SAFE_ZONE.left,
                width: V3_SAFE_ZONE.width,
                height: 490,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                direction: 'rtl',
                fontFamily: ANC_THEME.fontFamily,
              }}
            >
              <div>
                <div style={{ fontSize: 44, fontWeight: 900, color: '#78350F' }}>
                  ۱ پلک زدن
                </div>
                <div
                  style={{
                    fontFamily: ANC_THEME.monoFamily,
                    fontSize: 42,
                    fontWeight: 900,
                    color: '#B45309',
                    marginTop: 10,
                    direction: 'ltr',
                    textAlign: 'right',
                  }}
                >
                  0.30 s · 1×
                </div>
              </div>

              {/* Luxury Mechanical Stopwatch */}
              <svg width={246} height={246} viewBox="0 0 196 196">
                <rect x="86" y="6" width="24" height="14" rx="4" fill="#451A03" />
                <circle cx="98" cy="104" r="82" fill="#451A03" />
                <circle cx="98" cy="104" r="75" fill="#FFFBEB" />
                <path
                  d={`M 98 104 L 98 36 A 68 68 0 0 1 ${(98 + Math.sin((blinkSweepDeg * Math.PI) / 180) * 68).toFixed(1)} ${(104 - Math.cos((blinkSweepDeg * Math.PI) / 180) * 68).toFixed(1)} Z`}
                  fill="#D97706"
                  opacity="0.28"
                />
                <g transform={`translate(98, 104) rotate(${blinkSweepDeg.toFixed(1)})`}>
                  <line x1="0" y1="14" x2="0" y2="-58" stroke="#B45309" strokeWidth="5.5" strokeLinecap="round" />
                </g>
                <circle cx="98" cy="104" r="8" fill="#451A03" />
              </svg>
            </div>
          </div>

          {/* BOTTOM HALF: Deep High-Contrast Forest-Teal Blazing 20,000x Field */}
          <div
            style={{
              position: 'absolute',
              top: 810,
              left: 0,
              right: 0,
              height: 528,
              background: 'linear-gradient(180deg, #064E3B 0%, #022C22 100%)',
              transform: `translateX(${((1 - splitEnter) * 140).toFixed(1)}px)`,
              borderBottom: `4px solid ${V3_PALETTE.ink}`,
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: 38,
                left: V3_SAFE_ZONE.left,
                width: V3_SAFE_ZONE.width,
                height: 450,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                direction: 'rtl',
                fontFamily: ANC_THEME.fontFamily,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <div style={{ fontSize: 40, fontWeight: 900, color: '#ECFDF5' }}>
                  پردازش ANC
                </div>
                <div
                  style={{
                    fontFamily: ANC_THEME.monoFamily,
                    fontSize: 72,
                    fontWeight: 900,
                    color: '#34D399',
                    fontVariantNumeric: 'tabular-nums',
                    direction: 'ltr',
                  }}
                >
                  {cyclesCount.toLocaleString('en-US')}×
                </div>
              </div>

              {/* Blazing Emerald High-Speed Pulse Array */}
              <svg width="864" height="250" viewBox="0 0 864 250" style={{ width: '100%' }}>
                {Array.from({ length: 52 }).map((_, idx) => {
                  const x = 6 + idx * 16.5;
                  const h = 34 + Math.abs(Math.sin(idx * 0.72 + local3B * 1.15)) * 184;
                  return (
                    <rect
                      key={idx}
                      x={x}
                      y={125 - h / 2}
                      width="10"
                      height={h}
                      rx="5"
                      fill="#34D399"
                      opacity={0.35 + 0.65 * Math.abs(Math.cos(idx * 0.45 - local3B * 0.9))}
                    />
                  );
                })}
              </svg>
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* ===================== PHASE 3C: BORDERLESS BAUHAUS EAR SHIELD ===================== */}
      {is3C && (
        <SwissSafeStage whip="zoom" cameraZoom={zoom3C}>
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              position: 'relative',
            }}
          >
            <svg width="864" height="680" viewBox="0 0 864 680" style={{ width: '100%', height: 'auto', overflow: 'visible' }}>
              <defs>
                <radialGradient id="v3-s3c-open-sanctuary" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor={V3_PALETTE.teal} stopOpacity="0.24" />
                  <stop offset="70%" stopColor={V3_PALETTE.teal} stopOpacity="0.06" />
                  <stop offset="100%" stopColor={V3_PALETTE.teal} stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Left Quiet Ear Sanctuary */}
              <g transform="translate(154, 340)">
                <circle cx="0" cy="0" r="190" fill="url(#v3-s3c-open-sanctuary)" />
                <circle cx="0" cy="0" r="142" fill="#F3FBF7" stroke={V3_PALETTE.teal} strokeWidth="2.5" />
                <circle cx="0" cy="0" r="96" fill="#FFFFFF" stroke={V3_PALETTE.teal} strokeWidth="2" strokeDasharray="6 6" />
                <circle cx="0" cy="0" r="54" fill={V3_PALETTE.tealTint} stroke={V3_PALETTE.teal} strokeWidth="2.4" />
                <path
                  d="M 14 -34 C -24 -34, -36 16, -6 32 C 12 42, 26 24, 16 10 C 8 0, -6 4, -4 14"
                  fill="none"
                  stroke={V3_PALETTE.ink}
                  strokeWidth="5.5"
                  strokeLinecap="round"
                />
              </g>

              {/* Center-Left Earbud */}
              <g transform="translate(296, 178) scale(0.95)">
                <DaylightR50iEarbudSvg size={226} accentColor={V3_PALETTE.teal} idSuffix="s3c" />
              </g>

              {/* Curved Emerald Energy Shield */}
              <g opacity={shieldUp}>
                <path
                  d="M 488 86 Q 570 340 488 594"
                  fill="none"
                  stroke={V3_PALETTE.teal}
                  strokeWidth="34"
                  strokeLinecap="round"
                  opacity="0.16"
                />
                <path
                  d="M 488 86 Q 570 340 488 594"
                  fill="none"
                  stroke={V3_PALETTE.teal}
                  strokeWidth="11"
                  strokeLinecap="round"
                />
                <text
                  x="524"
                  y="56"
                  textAnchor="middle"
                  fontSize="28"
                  fontWeight="900"
                  fill={V3_PALETTE.teal}
                  fontFamily={ANC_THEME.monoFamily}
                >
                  −42 dB
                </text>
              </g>

              {/* Right Incoming Vermilion Noise Blocked at Shield */}
              <g transform="translate(544, 190)">
                <path
                  d={buildSwissWaveAreaPath({
                    width: 310,
                    centerY: 150,
                    amplitude: 86,
                    cycles: 3.1,
                    phase: -local3C * 0.36,
                    harmonics: 0.35,
                    points: 72,
                    envelope: false,
                  })}
                  fill={V3_PALETTE.vermilion}
                  opacity="0.18"
                />
                <path
                  d={buildSwissWavePath({
                    width: 310,
                    centerY: 150,
                    amplitude: 86,
                    cycles: 3.1,
                    phase: -local3C * 0.36,
                    harmonics: 0.35,
                    points: 72,
                    envelope: false,
                  })}
                  fill="none"
                  stroke={V3_PALETTE.vermilion}
                  strokeWidth="6.5"
                  strokeLinecap="round"
                />
                {[82, 128, 174, 220].map((y, idx) => {
                  const drift = (local3C * 3.2 + idx * 14) % 38;
                  return (
                    <circle
                      key={idx}
                      cx={8 + drift * 0.9}
                      cy={y + (idx % 2 === 0 ? -drift * 0.6 : drift * 0.6)}
                      r={6 - drift * 0.12}
                      fill={V3_PALETTE.vermilion}
                      opacity={shieldUp * (1 - drift / 38)}
                    />
                  );
                })}
              </g>
            </svg>

            {local3C >= 30 && (
              <div style={{ position: 'absolute', left: 16, top: 28 }}>
                <InkStamp
                  label="مسدود شد · 42dB−"
                  color={V3_PALETTE.teal}
                  rotation={-4}
                  enterFrame={30}
                  localFrame={local3C}
                  style={{ fontSize: 32 }}
                />
              </div>
            )}
          </div>
        </SwissSafeStage>
      )}
    </AbsoluteFill>
  );
};
