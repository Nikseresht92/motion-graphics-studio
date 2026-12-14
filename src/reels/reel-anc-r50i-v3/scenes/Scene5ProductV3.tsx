import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DaylightR50iCaseSvg } from '../components/SwissHardware';
import { InkStamp, SwissSafeStage } from '../components/SwissMotionKit';
import { ANC_THEME, V3_PALETTE } from '../timings';

function buildSerratedEdge(width: number, yBase: number, teeth = 26, amp = 9, closeTop: boolean): string {
  const step = width / teeth;
  const pts: string[] = [];
  for (let i = 0; i <= teeth; i++) {
    const x = i * step;
    const y = yBase + (i % 2 === 0 ? -amp : amp);
    pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  if (closeTop) {
    pts.push(`L ${width} 0 L 0 0 Z`);
  } else {
    pts.push(`L ${width} 260 L 0 260 Z`);
  }
  return pts.join(' ');
}

const UPPER_TEAR_PATH = buildSerratedEdge(650, 252, 28, 8, true);
const LOWER_TEAR_PATH = buildSerratedEdge(650, 12, 28, 8, false);

/**
 * Scene 5 (Global 930..1260 -> Local 0..330): High-Conversion Value Contrast & Open Studio Diorama
 * - 5A-1 (0..85): Serrated flagship receipt (+18M) stamped & violently torn apart
 * - 5A-2 (85..180): Open Daylight Gallery Reveal of Anker R50i NC + concrete Value Anchor ("با یک‌دهم قیمت پرچمدارها!")
 * - 5B (180..240): Oversized 45h sculptural typography + snapping volumetric frosted-glass energy tube
 * - 5C (240..330): Borderless 3/4 Tabletop Cinema Diorama with gentle camera follow-pan as stand tray slides out
 */
export const Scene5ProductV3: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const is5APrice = frame < 85;
  const is5AReveal = frame >= 85 && frame < 180;
  const is5BBattery = frame >= 180 && frame < 240;
  const is5CStand = frame >= 240;

  // --- 5A Part 1 (Local 0..85) ---
  const priceCounter = Math.round(
    interpolate(frame, [4, 36], [8, 18], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );
  const tearSpring = spring({
    frame: Math.max(0, frame - 54),
    fps,
    config: { damping: 13, stiffness: 220, mass: 0.8 },
  });

  // --- 5A Part 2 (Local 85..180 -> localReveal 0..95) ---
  const localReveal = Math.max(0, frame - 85);
  const caseReveal = spring({
    frame: localReveal,
    fps,
    config: { damping: 14, stiffness: 210, mass: 0.8 },
  });
  const lidOpen = interpolate(localReveal, [14, 42], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const budsLift = interpolate(localReveal, [28, 58], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const floatY = Math.sin(localReveal * 0.09) * 5;
  const revealZoom = interpolate(localReveal, [0, 95], [0.96, 1.05], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // --- 5B (Local 180..240 -> local5B 0..60) ---
  const local5B = Math.max(0, frame - 180);
  const cellFill = spring({
    frame: Math.max(0, local5B - 5),
    fps,
    config: { damping: 15, stiffness: 190, mass: 0.8 },
  });
  const totalHours = Math.round(
    interpolate(local5B, [2, 36], [10, 45], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );
  const zoom5B = interpolate(local5B, [0, 60], [0.98, 1.06], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // --- 5C (Local 240..330 -> local5C 0..90) ---
  const local5C = Math.max(0, frame - 240);
  const traySlide = spring({
    frame: Math.max(0, local5C - 10),
    fps,
    config: { damping: 14, stiffness: 210, mass: 0.78 },
  });
  const phoneDrop = spring({
    frame: Math.max(0, local5C - 24),
    fps,
    config: { damping: 13, stiffness: 195, mass: 0.82 },
  });

  const trayOffsetX = interpolate(traySlide, [0, 1], [0, 152]);
  const phoneOffsetY = interpolate(phoneDrop, [0, 1], [-200, 0]);
  const phoneOpacity = Math.min(1, phoneDrop * 1.65);
  const pan5C = interpolate(local5C, [0, 90], [16, -18], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      {/* ===================== PHASE 5A-1: SERRATED RECEIPT TEAR-OFF ===================== */}
      {is5APrice && (
        <SwissSafeStage whip="right" cameraZoom={interpolate(frame, [0, 54], [0.97, 1.05], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}>
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <div style={{ position: 'relative', width: 650, height: 530 }}>
              {/* Upper Torn Half */}
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: 650,
                  height: 266,
                  transform: `translate(${(-tearSpring * 42).toFixed(1)}px, ${(-tearSpring * 60).toFixed(1)}px) rotate(${(-tearSpring * 8.5).toFixed(2)}deg)`,
                  opacity: interpolate(tearSpring, [0.55, 1], [1, 0.1], {
                    extrapolateLeft: 'clamp',
                    extrapolateRight: 'clamp',
                  }),
                  filter: 'drop-shadow(0 20px 30px rgba(20,22,26,0.14))',
                }}
              >
                <svg width="650" height="266" viewBox="0 0 650 266" style={{ position: 'absolute', inset: 0 }}>
                  <path d={UPPER_TEAR_PATH} fill="#FFFDF9" stroke="rgba(20,22,26,0.22)" strokeWidth="2" />
                </svg>
                <div style={{ position: 'relative', padding: '32px 38px' }}>
                  <div style={{ fontSize: 28, fontWeight: 900, color: V3_PALETTE.inkSoft }}>
                    مدل‌های گران‌قیمت بازار
                  </div>
                  <div
                    style={{
                      marginTop: 14,
                      fontSize: 92,
                      fontWeight: 900,
                      color: V3_PALETTE.vermilion,
                      fontVariantNumeric: 'tabular-nums',
                      lineHeight: 1,
                    }}
                  >
                    +{priceCounter} میلیون
                  </div>
                </div>
              </div>

              {/* Lower Torn Half */}
              <div
                style={{
                  position: 'absolute',
                  top: 256,
                  left: 0,
                  width: 650,
                  height: 260,
                  transform: `translate(${(tearSpring * 46).toFixed(1)}px, ${(tearSpring * 68).toFixed(1)}px) rotate(${(tearSpring * 9.5).toFixed(2)}deg)`,
                  opacity: interpolate(tearSpring, [0.55, 1], [1, 0.1], {
                    extrapolateLeft: 'clamp',
                    extrapolateRight: 'clamp',
                  }),
                  filter: 'drop-shadow(0 20px 30px rgba(20,22,26,0.14))',
                }}
              >
                <svg width="650" height="260" viewBox="0 0 650 260" style={{ position: 'absolute', inset: 0 }}>
                  <path d={LOWER_TEAR_PATH} fill="#FFFDF9" stroke="rgba(20,22,26,0.22)" strokeWidth="2" />
                </svg>
                <div
                  style={{
                    position: 'relative',
                    padding: '40px 38px 28px',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 24, fontWeight: 800, color: V3_PALETTE.inkMuted }}>
                    <span>قیمت (تومان)</span>
                    <span style={{ fontFamily: ANC_THEME.monoFamily, direction: 'ltr' }}>18,000,000+</span>
                  </div>
                  <svg width="574" height="72" viewBox="0 0 574 72" style={{ width: '100%' }}>
                    {Array.from({ length: 48 }).map((_, i) => (
                      <rect key={i} x={i * 12} y="0" width={i % 3 === 0 ? 7 : i % 2 === 0 ? 3 : 5} height="64" fill={V3_PALETTE.ink} opacity="0.82" />
                    ))}
                  </svg>
                </div>
              </div>

              {frame >= 36 && (
                <div style={{ position: 'absolute', top: 204, left: 162, zIndex: 5 }}>
                  <InkStamp
                    label="لازم نیست!"
                    color={V3_PALETTE.vermilion}
                    rotation={-11}
                    enterFrame={36}
                    localFrame={frame}
                    style={{ fontSize: 48, padding: '14px 38px' }}
                  />
                </div>
              )}
            </div>
          </div>
        </SwissSafeStage>
      )}

      {/* ===================== PHASE 5A-2: OPEN DAYLIGHT GALLERY REVEAL + 1/10 VALUE ANCHOR ===================== */}
      {is5AReveal && (
        <SwissSafeStage whip="zoom" cameraZoom={revealZoom}>
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingTop: 10,
              paddingBottom: 18,
            }}
          >
            {/* Brand + Value Explosion Anchor */}
            <div style={{ textAlign: 'center' }}>
              <div
                style={{
                  fontSize: 64,
                  fontWeight: 900,
                  color: V3_PALETTE.ink,
                  lineHeight: 1.05,
                  direction: 'ltr',
                }}
              >
                Anker <span style={{ color: V3_PALETTE.cobalt }}>R50i NC</span>
              </div>
              <div
                style={{
                  marginTop: 12,
                  fontSize: 30,
                  fontWeight: 900,
                  color: V3_PALETTE.teal,
                }}
              >
                همان سکوت، با یک‌دهم قیمت پرچمدارها!
              </div>
            </div>

            {/* Borderless Gallery Plinth Reveal */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                position: 'relative',
                height: 520,
                width: '100%',
              }}
            >
              <svg width="760" height="500" viewBox="0 0 760 500" style={{ position: 'absolute', pointerEvents: 'none' }}>
                <defs>
                  <radialGradient id="v3-s5-open-spot" cx="50%" cy="46%" r="48%">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
                    <stop offset="58%" stopColor={V3_PALETTE.cobalt} stopOpacity="0.1" />
                    <stop offset="100%" stopColor={V3_PALETTE.paper} stopOpacity="0" />
                  </radialGradient>
                </defs>
                <circle cx="380" cy="240" r="280" fill="url(#v3-s5-open-spot)" />
                <g transform={`translate(380, 232) rotate(${(localReveal * 0.7).toFixed(1)})`}>
                  <circle cx="0" cy="0" r="220" fill="none" stroke={V3_PALETTE.cobalt} strokeWidth="1.6" strokeDasharray="10 14" opacity="0.34" />
                </g>
                <ellipse cx="380" cy="404" rx="280" ry="52" fill="rgba(20, 22, 26, 0.08)" />
                <ellipse cx="380" cy="392" rx="272" ry="48" fill="#FAF7F0" stroke="rgba(20, 22, 26, 0.16)" strokeWidth="1.5" />
              </svg>

              <div
                style={{
                  transform: `translateY(${(interpolate(caseReveal, [0, 1], [48, 0]) + floatY).toFixed(1)}px) scale(${interpolate(caseReveal, [0, 1], [0.9, 1.08]).toFixed(3)})`,
                }}
              >
                <DaylightR50iCaseSvg width={396} lidOpen={lidOpen} budsLift={budsLift} idSuffix="s5a" />
              </div>
            </div>

            {/* Clean Unboxed Minimal Spec Strip (No Heavy Card!) */}
            <div
              style={{
                width: '100%',
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 1fr',
                textAlign: 'center',
                borderTop: `1.5px solid ${V3_PALETTE.hairlineStrong}`,
                paddingTop: 18,
              }}
            >
              {[
                { val: '−42 dB', sub: 'حذف نویز', color: V3_PALETTE.teal },
                { val: '10 mm', sub: 'بیس قوی', color: V3_PALETTE.cobalt },
                { val: '4 Mic', sub: 'مکالمه شفاف', color: V3_PALETTE.ink },
              ].map((spec, idx) => (
                <div key={idx} style={{ borderLeft: idx < 2 ? `1px solid ${V3_PALETTE.hairline}` : 'none' }}>
                  <div style={{ fontFamily: ANC_THEME.monoFamily, fontSize: 34, fontWeight: 900, color: spec.color, direction: 'ltr' }}>
                    {spec.val}
                  </div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: V3_PALETTE.inkMuted, marginTop: 4 }}>
                    {spec.sub}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </SwissSafeStage>
      )}

      {/* ===================== PHASE 5B: OVERSIZED 45h VOLUMETRIC ENERGY TUBE ===================== */}
      {is5BBattery && (
        <SwissSafeStage whip="up" cameraZoom={zoom5B}>
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: 44,
            }}
          >
            <div style={{ textAlign: 'center' }}>
              <div
                style={{
                  fontSize: 164,
                  fontWeight: 900,
                  color: V3_PALETTE.ink,
                  lineHeight: 0.96,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {totalHours}
                <span style={{ fontSize: 56, color: V3_PALETTE.teal, marginRight: 10 }}>ساعت</span>
              </div>
            </div>

            {/* Volumetric Frosted-Glass Power Tube */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, direction: 'ltr' }}>
              <div
                style={{
                  flex: 1,
                  height: 142,
                  borderRadius: 22,
                  background: 'linear-gradient(180deg, #E2DDD2 0%, #EFEBE2 50%, #D9D2C4 100%)',
                  border: `3px solid ${V3_PALETTE.ink}`,
                  padding: 10,
                  display: 'flex',
                  gap: 10,
                  boxShadow: '0 22px 44px -12px rgba(20,22,26,0.18), inset 0 4px 12px rgba(20,22,26,0.14)',
                }}
              >
                <div
                  style={{
                    width: `${(22.2 * cellFill).toFixed(1)}%`,
                    height: '100%',
                    borderRadius: 14,
                    background: `linear-gradient(180deg, #14B881 0%, ${V3_PALETTE.teal} 100%)`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                  }}
                >
                  <span style={{ fontFamily: ANC_THEME.monoFamily, fontSize: 32, fontWeight: 900, color: '#FFFFFF' }}>
                    10h
                  </span>
                </div>

                <div
                  style={{
                    width: `${(77.8 * cellFill).toFixed(1)}%`,
                    height: '100%',
                    borderRadius: 14,
                    background: `linear-gradient(180deg, #3B82F6 0%, ${V3_PALETTE.cobalt} 100%)`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                    position: 'relative',
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      top: 8,
                      left: 16,
                      right: 16,
                      height: 16,
                      borderRadius: 8,
                      background: 'rgba(255,255,255,0.22)',
                    }}
                  />
                  <span style={{ fontFamily: ANC_THEME.monoFamily, fontSize: 42, fontWeight: 900, color: '#FFFFFF' }}>
                    +35h CASE
                  </span>
                </div>
              </div>

              <div
                style={{
                  width: 24,
                  height: 64,
                  borderRadius: '0 12px 12px 0',
                  background: 'linear-gradient(180deg, #E2C066 0%, #B48A2D 100%)',
                  border: `3px solid ${V3_PALETTE.ink}`,
                  borderLeft: 'none',
                }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-around', fontSize: 26, fontWeight: 900 }}>
              <span style={{ color: V3_PALETTE.teal }}>۱۰ ساعت ایرباد</span>
              <span style={{ color: V3_PALETTE.cobalt }}>۳۵ ساعت کیس شارژ</span>
            </div>
          </div>
        </SwissSafeStage>
      )}

      {/* ===================== PHASE 5C: OPEN 3/4 TABLETOP CINEMA DIORAMA ===================== */}
      {is5CStand && (
        <SwissSafeStage whip="left" cameraShiftX={pan5C} cameraZoom={1.03}>
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <svg width="864" height="680" viewBox="0 0 824 620" style={{ width: '100%', height: 'auto', overflow: 'visible' }}>
              <defs>
                <linearGradient id="v3-case-side-viral" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#4A5366" />
                  <stop offset="45%" stopColor="#212630" />
                  <stop offset="100%" stopColor="#12151C" />
                </linearGradient>
                <linearGradient id="v3-alpine-sky-viral" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#1E3A5F" />
                  <stop offset="48%" stopColor="#EA580C" />
                  <stop offset="100%" stopColor="#FBBF24" />
                </linearGradient>
                <linearGradient id="v3-table-top-viral" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#F5F0E6" />
                  <stop offset="100%" stopColor="#DFD5C3" />
                </linearGradient>
                <filter id="v3-diorama-blur-viral" x="-20%" y="-40%" width="140%" height="180%">
                  <feGaussianBlur stdDeviation="10" />
                </filter>
              </defs>

              {/* Open Architectural Tabletop Plane */}
              <polygon points="-20,506 844,506 774,404 50,404" fill="url(#v3-table-top-viral)" stroke="rgba(20, 22, 26, 0.16)" strokeWidth="1.5" />
              <ellipse cx="422" cy="480" rx="304" ry="26" fill="rgba(20, 22, 26, 0.24)" filter="url(#v3-diorama-blur-viral)" />

              {/* Pull-Out Slide-Stand Tray gliding smoothly right */}
              <g transform={`translate(${trayOffsetX.toFixed(1)}, 0)`}>
                <path
                  d="M 278 440 L 480 440 C 490 440, 496 446, 496 456 L 496 470 C 496 476, 490 480, 482 480 L 278 480 Z"
                  fill="#292F3B"
                  stroke="#0F1116"
                  strokeWidth="2"
                />
                <path
                  d="M 464 418 L 488 418 C 494 418, 498 422, 498 428 L 498 472 C 498 478, 492 480, 484 480 L 464 480 Z"
                  fill={V3_PALETTE.cobalt}
                  stroke="#0F1116"
                  strokeWidth="2"
                />
              </g>

              {/* Left-Rear Matte Black R50i NC Case Backrest */}
              <g>
                <rect x="114" y="230" width="224" height="252" rx="52" fill="url(#v3-case-side-viral)" stroke="#0F1116" strokeWidth="2.5" />
                <path d="M 148 248 C 178 236, 254 236, 298 248" fill="none" stroke="rgba(255,255,255,0.36)" strokeWidth="3.5" strokeLinecap="round" />
                <line x1="116" y1="324" x2="336" y2="324" stroke="#080A0E" strokeWidth="3.5" />
                <rect x="200" y="320" width="54" height="8" rx="4" fill="#080A0E" />
                <text x="226" y="396" textAnchor="middle" fill="rgba(248,250,252,0.68)" fontSize="20" fontWeight="700" fontFamily="system-ui, sans-serif" letterSpacing="0.14em">
                  soundcore
                </text>
              </g>

              {/* 3/4 Tilted Smartphone playing Alpine Sunset Movie */}
              <g transform={`translate(0, ${phoneOffsetY.toFixed(1)})`} opacity={phoneOpacity}>
                <g transform="translate(334, 178) skewY(-7)">
                  <rect x="0" y="22" width="330" height="244" rx="26" fill="#14171E" stroke="#475569" strokeWidth="3" />
                  <rect x="12" y="34" width="306" height="220" rx="18" fill="url(#v3-alpine-sky-viral)" />
                  <circle cx={166 + Math.sin(local5C * 0.04) * 10} cy="108" r="32" fill="#FEF3C7" opacity="0.95" />
                  <ellipse cx={96 + local5C * 0.65} cy="82" rx="38" ry="10" fill="rgba(255,255,255,0.34)" />
                  <polygon points="12,198 92,126 168,180 236,118 318,194 318,254 12,254" fill="#1E293B" />
                  <polygon points="12,208 118,158 210,200 318,164 318,254 12,254" fill="#0F172A" />
                  <rect x="12" y="206" width="306" height="48" fill="#0B1324" opacity="0.88" />
                  {[0, 1, 2, 3].map((r) => (
                    <line
                      key={r}
                      x1={134 + r * 6 + Math.sin(local5C * 0.22 + r) * 5}
                      y1={214 + r * 6}
                      x2={198 - r * 6 + Math.sin(local5C * 0.22 + r) * 5}
                      y2={214 + r * 6}
                      stroke="#FBBF24"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      opacity={0.78 - r * 0.14}
                    />
                  ))}
                  <rect x="28" y="242" width="274" height="4.5" rx="2" fill="rgba(255,255,255,0.3)" />
                  <rect
                    x="28"
                    y="242"
                    width={interpolate(local5C, [24, 90], [44, 218], {
                      extrapolateLeft: 'clamp',
                      extrapolateRight: 'clamp',
                    })}
                    height="4.5"
                    rx="2"
                    fill="#F59E0B"
                  />
                </g>
              </g>

              {/* Clean Pull-out Stand Motion Indicator */}
              <g opacity={traySlide}>
                <line x1="340" y1="538" x2="618" y2="538" stroke={V3_PALETTE.cobalt} strokeWidth="3.5" strokeLinecap="round" />
                <polyline points="604,528 620,538 604,548" fill="none" stroke={V3_PALETTE.cobalt} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                <text x="478" y="578" textAnchor="middle" fontSize="26" fontWeight="900" fill={V3_PALETTE.cobalt} fontFamily={ANC_THEME.fontFamily}>
                  استند مخفی کیس · زاویه ۶۵°
                </text>
              </g>
            </svg>
          </div>
        </SwissSafeStage>
      )}
    </AbsoluteFill>
  );
};
