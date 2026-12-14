import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DaylightR50iCaseSvg } from '../components/SwissHardware';
import { EditorialPlate, InkStamp, SwissSafeStage } from '../components/SwissMotionKit';
import { ANC_THEME, KEY_FRAMES, TIMELINE, V3_PALETTE } from '../timings';

const CTA_WORD = 'انکر';

/**
 * Scene 6 (Global 1260..1500 -> Local 0..240): 3-Point Authenticity Proof & Viral Comment/Save CTA
 * - 6A (0..150): Optical glass loupe sweep from Fake warning to Original + Live Soundcore App + 3-point real authenticity checklist
 * - 6B (150..240): Clean Gallery Closing Poster with Comment "انکر" interactive sheet + Save-for-later retention trigger (subtitles hidden!)
 */
export const Scene6CtaV3: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const is6A = frame < 150;
  const local6B = Math.max(0, frame - 150);

  // --- 6A (Local 0..150) ---
  const scanStart = KEY_FRAMES.s6PhoneSlide - TIMELINE.scene6.from; // 60
  const scanT = interpolate(frame, [scanStart, scanStart + 26], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const isVerified = scanT > 0.55;
  const verifyPop = spring({
    frame: Math.max(0, frame - (scanStart + 22)),
    fps,
    config: { damping: 14, stiffness: 250, mass: 0.7 },
  });

  // --- 6B (Local 150..240 -> local6B 0..90) ---
  const enter6B = spring({
    frame: local6B,
    fps,
    config: { damping: 16, stiffness: 220, mass: 0.8 },
  });
  const underlineSweep = spring({
    frame: Math.max(0, local6B - 6),
    fps,
    config: { damping: 16, stiffness: 240, mass: 0.7 },
  });

  const typeStart = KEY_FRAMES.s6TypeStart - TIMELINE.s6B.from; // 10
  const typeEnd = KEY_FRAMES.s6TypeEnd - TIMELINE.s6B.from; // 22
  const typedChars = Math.round(
    interpolate(local6B, [typeStart, typeEnd], [0, CTA_WORD.length], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );
  const typedText = CTA_WORD.slice(0, typedChars);

  const sendLocal = KEY_FRAMES.s6SendPulse - TIMELINE.s6B.from; // 26
  const sent = local6B >= sendLocal;
  const sendSpring = spring({
    frame: Math.max(0, local6B - sendLocal),
    fps,
    config: { damping: 11, stiffness: 280, mass: 0.64 },
  });

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      {/* ===================== PHASE 6A: OPTICAL LOUPE + 3-POINT AUTHENTICITY PROOF ===================== */}
      {is6A && (
        <SwissSafeStage whip="right">
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              paddingTop: 14,
              paddingBottom: 18,
            }}
          >
            {/* Compact Status Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <div
                style={{
                  fontSize: 44,
                  fontWeight: 900,
                  color: isVerified ? V3_PALETTE.teal : V3_PALETTE.vermilion,
                }}
              >
                {isVerified ? '✓ تشخیص نسخه اصلی' : '⚠ هشدار نسخه تقلبی'}
              </div>
              <div
                style={{
                  fontFamily: ANC_THEME.monoFamily,
                  fontSize: 22,
                  fontWeight: 900,
                  color: isVerified ? V3_PALETTE.cobalt : V3_PALETTE.vermilion,
                  direction: 'ltr',
                }}
              >
                {isVerified ? 'ORIGINAL' : 'FAKE'}
              </div>
            </div>

            {/* Inspection Card with Optical Glass Loupe Sweep */}
            <EditorialPlate
              accent={isVerified ? 'teal' : 'vermilion'}
              style={{
                position: 'relative',
                height: 670,
                overflow: 'hidden',
                padding: 0,
              }}
            >
              {/* LAYER A: Fake Version */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  padding: '38px 34px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: 'linear-gradient(180deg, #FFF5F5 0%, #FDE8E6 100%)',
                  clipPath: `inset(0 0 0 ${(scanT * 100).toFixed(1)}%)`,
                }}
              >
                <svg width="280" height="280" viewBox="0 0 290 290">
                  <rect
                    x="42"
                    y="36"
                    width="206"
                    height="220"
                    rx="64"
                    fill="rgba(226,59,45,0.06)"
                    stroke={V3_PALETTE.vermilion}
                    strokeWidth="4"
                    strokeDasharray="12 10"
                  />
                  <line x1="94" y1="90" x2="196" y2="192" stroke={V3_PALETTE.vermilion} strokeWidth="7" strokeLinecap="round" />
                  <line x1="196" y1="90" x2="94" y2="192" stroke={V3_PALETTE.vermilion} strokeWidth="7" strokeLinecap="round" />
                </svg>

                <InkStamp
                  label="فیک · بدون اتصال به اپ"
                  color={V3_PALETTE.vermilion}
                  rotation={-4}
                  enterFrame={8}
                  localFrame={frame}
                  style={{ fontSize: 34 }}
                />

                {/* 3 Red Flags of Counterfeit */}
                <div
                  style={{
                    width: '100%',
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr 1fr',
                    gap: 10,
                    textAlign: 'center',
                    fontSize: 19,
                    fontWeight: 900,
                    color: V3_PALETTE.vermilion,
                  }}
                >
                  <div>✗ بدون اپ Soundcore</div>
                  <div>✗ حذف نویز نمایشی</div>
                  <div>✗ استند لق و ضعیف</div>
                </div>
              </div>

              {/* LAYER B: Verified Original + Live Soundcore App */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  padding: '26px 28px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: 'linear-gradient(155deg, #FFFFFF 0%, #F4F8F6 100%)',
                  clipPath: `inset(0 ${((1 - scanT) * 100).toFixed(1)}% 0 0)`,
                }}
              >
                <div style={{ width: 344, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
                  <DaylightR50iCaseSvg width={276} lidOpen={0.78} budsLift={0.58} idSuffix="s6a" />
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 30, fontWeight: 900, color: V3_PALETTE.teal }}>
                      ✓ نسخه اصلی انکر
                    </div>
                  </div>
                </div>

                {/* Live Daylight Ceramic Phone running Soundcore App */}
                <div
                  style={{
                    width: 416,
                    height: 590,
                    borderRadius: 36,
                    background: 'linear-gradient(180deg, #FFFFFF 0%, #F5F2EB 100%)',
                    border: `4px solid ${V3_PALETTE.ink}`,
                    padding: '20px 22px',
                    boxShadow: '0 22px 42px -12px rgba(20,22,26,0.22)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    transform: `scale(${interpolate(verifyPop, [0, 1], [0.95, 1]).toFixed(3)})`,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'center' }}>
                    <div style={{ width: 92, height: 11, borderRadius: 6, backgroundColor: V3_PALETTE.ink }} />
                  </div>

                  <div style={{ textAlign: 'center' }}>
                    <div
                      style={{
                        fontFamily: ANC_THEME.monoFamily,
                        fontSize: 26,
                        fontWeight: 900,
                        color: V3_PALETTE.cobalt,
                        letterSpacing: '0.08em',
                        direction: 'ltr',
                      }}
                    >
                      soundcore
                    </div>
                    <div style={{ fontSize: 22, fontWeight: 900, color: V3_PALETTE.teal, marginTop: 6 }}>
                      ✓ اتصال فوری تأیید شد
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: 14,
                      padding: '14px 0',
                      borderTop: `1px solid ${V3_PALETTE.hairline}`,
                      borderBottom: `1px solid ${V3_PALETTE.hairline}`,
                    }}
                  >
                    {[
                      { side: 'L', pct: '100%' },
                      { side: 'R', pct: '100%' },
                    ].map((b) => (
                      <div
                        key={b.side}
                        style={{
                          backgroundColor: '#FFFFFF',
                          border: `1.5px solid rgba(10,135,92,0.4)`,
                          borderRadius: 14,
                          padding: '10px 8px',
                          textAlign: 'center',
                          direction: 'ltr',
                        }}
                      >
                        <div style={{ fontFamily: ANC_THEME.monoFamily, fontSize: 15, fontWeight: 700, color: V3_PALETTE.inkMuted }}>
                          BUD {b.side}
                        </div>
                        <div style={{ fontFamily: ANC_THEME.monoFamily, fontSize: 26, fontWeight: 900, color: V3_PALETTE.teal }}>
                          {b.pct}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div
                    style={{
                      backgroundColor: V3_PALETTE.cobaltSoft,
                      border: `1.5px solid rgba(22,88,214,0.36)`,
                      borderRadius: 14,
                      padding: '14px 16px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 18, fontWeight: 900, color: V3_PALETTE.cobalt }}>
                      <span>حذف نویز تطبیقی</span>
                      <span style={{ fontFamily: ANC_THEME.monoFamily, direction: 'ltr' }}>−42 dB</span>
                    </div>
                    <div style={{ marginTop: 10, width: '100%', height: 10, borderRadius: 5, backgroundColor: '#FFFFFF', overflow: 'hidden' }}>
                      <div style={{ width: '92%', height: '100%', background: `linear-gradient(to left, #3B82F6, ${V3_PALETTE.cobalt})` }} />
                    </div>
                  </div>

                  {/* Live 9-Band Dancing EQ */}
                  <div style={{ backgroundColor: '#FFFFFF', border: `1px solid ${V3_PALETTE.hairline}`, borderRadius: 14, padding: '12px 16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 17, fontWeight: 900, color: V3_PALETTE.ink, marginBottom: 8 }}>
                      <span>اکولایزر ۲۲ حالته</span>
                      <span style={{ color: V3_PALETTE.teal }}>فعال ✓</span>
                    </div>
                    <svg width="330" height="44" viewBox="0 0 330 44" style={{ width: '100%' }}>
                      {Array.from({ length: 9 }).map((_, idx) => {
                        const h = 10 + Math.abs(Math.sin(frame * 0.25 + idx * 0.9)) * 28;
                        return (
                          <rect
                            key={idx}
                            x={10 + idx * 36}
                            y={40 - h}
                            width="18"
                            height={h}
                            rx="6"
                            fill={idx % 2 === 0 ? V3_PALETTE.cobalt : V3_PALETTE.teal}
                            opacity="0.88"
                          />
                        );
                      })}
                    </svg>
                  </div>
                </div>
              </div>

              {/* Optical Glass Scanner Loupe Bar */}
              {scanT > 0.01 && scanT < 0.99 && (
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    bottom: 0,
                    left: `calc(${(scanT * 100).toFixed(1)}% - 14px)`,
                    width: 28,
                    background:
                      'linear-gradient(90deg, rgba(22,88,214,0) 0%, rgba(22,88,214,0.3) 38%, #1658D6 50%, rgba(255,255,255,0.9) 58%, rgba(22,88,214,0) 100%)',
                    boxShadow: '0 0 32px rgba(22, 88, 214, 0.5)',
                    zIndex: 10,
                  }}
                />
              )}
            </EditorialPlate>

            {/* 3-Point Verified Proof Strip */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 20,
                fontWeight: 900,
                color: isVerified ? V3_PALETTE.teal : V3_PALETTE.inkMuted,
                padding: '0 6px',
              }}
            >
              <span>✓ اتصال به اپ Soundcore</span>
              <span>✓ استند کشویی محکم</span>
              <span>✓ حذف نویز ۴۲dB</span>
            </div>
          </div>
        </SwissSafeStage>
      )}

      {/* ===================== PHASE 6B: VIRAL COMMENT + SAVE RETENTION CTA ===================== */}
      {!is6A && (
        <SwissSafeStage whip="zoom">
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingTop: 12,
              paddingBottom: 20,
              opacity: Math.min(1, enter6B * 1.4),
            }}
          >
            {/* Studio Daylight Product Hero */}
            <div
              style={{
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                transform: `scale(${interpolate(enter6B, [0, 1], [0.92, 1]).toFixed(3)})`,
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: 18,
                  width: 340,
                  height: 340,
                  borderRadius: '50%',
                  background:
                    'radial-gradient(circle, rgba(255,255,255,0.96) 0%, rgba(22,88,214,0.12) 56%, rgba(244,240,232,0) 76%)',
                  pointerEvents: 'none',
                }}
              />
              <DaylightR50iCaseSvg width={296} lidOpen={0.86} budsLift={0.78} idSuffix="s6b" />
              <div
                style={{
                  fontFamily: ANC_THEME.monoFamily,
                  fontSize: 20,
                  fontWeight: 800,
                  color: V3_PALETTE.cobalt,
                  letterSpacing: '0.16em',
                  marginTop: 2,
                  direction: 'ltr',
                }}
              >
                ANKER SOUNDCORE R50i NC
              </div>
            </div>

            {/* Primary Viral Comment Trigger Headline */}
            <div style={{ textAlign: 'center', padding: '0 8px' }}>
              <div
                style={{
                  fontSize: 68,
                  fontWeight: 900,
                  color: V3_PALETTE.ink,
                  lineHeight: 1.2,
                  letterSpacing: '-0.02em',
                }}
              >
                «
                <span style={{ position: 'relative', display: 'inline-block', color: V3_PALETTE.cobalt }}>
                  <span
                    style={{
                      position: 'absolute',
                      right: 0,
                      left: 0,
                      bottom: 6,
                      height: 18,
                      borderRadius: 6,
                      backgroundColor: V3_PALETTE.cobaltTint,
                      borderBottom: `4px solid ${V3_PALETTE.cobalt}`,
                      transformOrigin: 'right center',
                      transform: `scaleX(${underlineSweep.toFixed(3)})`,
                      zIndex: -1,
                    }}
                  />
                  انکر
                </span>
                » رو کامنت کن
              </div>
              <div style={{ fontSize: 26, fontWeight: 800, color: V3_PALETTE.inkSoft, marginTop: 12 }}>
                قیمت روز + لینک خرید مستقیم برات میاد
              </div>
            </div>

            {/* Interactive Comment Sheet + Save-for-Later Retention Trigger */}
            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
              <EditorialPlate
                accent={sent ? 'teal' : 'cobalt'}
                style={{
                  width: '100%',
                  padding: '20px 24px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 16,
                  background: sent
                    ? 'linear-gradient(155deg, #F3FBF7 0%, #DEF4EA 100%)'
                    : 'linear-gradient(180deg, #FFFFFF 0%, #FAF7F0 100%)',
                }}
              >
                <div
                  style={{
                    flex: 1,
                    height: 76,
                    borderRadius: 14,
                    backgroundColor: V3_PALETTE.paper,
                    border: `2px solid ${sent ? V3_PALETTE.teal : V3_PALETTE.hairlineStrong}`,
                    padding: '0 24px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <span style={{ fontSize: 38, fontWeight: 900, color: V3_PALETTE.ink }}>
                    {typedText}
                    {!sent && local6B % 14 < 8 && (
                      <span style={{ color: V3_PALETTE.cobalt, marginRight: 2 }}>|</span>
                    )}
                  </span>
                  <span style={{ fontSize: 19, fontWeight: 800, color: sent ? V3_PALETTE.teal : V3_PALETTE.inkMuted }}>
                    {sent ? 'ارسال شد ✓' : 'نوشتن کامنت...'}
                  </span>
                </div>

                <div
                  style={{
                    position: 'relative',
                    height: 76,
                    padding: '0 34px',
                    borderRadius: 14,
                    background: sent
                      ? `linear-gradient(180deg, #10B981 0%, ${V3_PALETTE.teal} 100%)`
                      : `linear-gradient(180deg, #2563EB 0%, ${V3_PALETTE.cobalt} 100%)`,
                    color: '#FFFFFF',
                    fontSize: 27,
                    fontWeight: 900,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transform: `scale(${sent ? interpolate(sendSpring, [0, 0.5, 1], [1, 1.1, 1]) : 1})`,
                    boxShadow: sent
                      ? '0 14px 28px -6px rgba(10, 135, 92, 0.42)'
                      : '0 14px 28px -6px rgba(22, 88, 214, 0.36)',
                  }}
                >
                  {sent ? 'ارسال شد ✓' : 'ارسال'}

                  {sent && (
                    <svg
                      width="180"
                      height="140"
                      viewBox="-90 -70 180 140"
                      style={{ position: 'absolute', pointerEvents: 'none', overflow: 'visible' }}
                    >
                      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, idx) => {
                        const rad = (deg * Math.PI) / 180;
                        const dist = 42 + sendSpring * 38;
                        return (
                          <circle
                            key={idx}
                            cx={Math.cos(rad) * dist}
                            cy={Math.sin(rad) * dist}
                            r={4.2 * (1 - sendSpring * 0.55)}
                            fill={idx % 2 === 0 ? V3_PALETTE.teal : V3_PALETTE.cobalt}
                            opacity={Math.max(0, 1 - sendSpring * 0.9)}
                          />
                        );
                      })}
                    </svg>
                  )}
                </div>
              </EditorialPlate>

              {/* High-Conversion Save/Share Retention Trigger */}
              <div
                style={{
                  fontSize: 22,
                  fontWeight: 800,
                  color: V3_PALETTE.inkMuted,
                  letterSpacing: '-0.01em',
                }}
              >
                ذخیره کن تا موقع خرید نسخه فیک بهت نندازن
              </div>
            </div>
          </div>
        </SwissSafeStage>
      )}
    </AbsoluteFill>
  );
};
