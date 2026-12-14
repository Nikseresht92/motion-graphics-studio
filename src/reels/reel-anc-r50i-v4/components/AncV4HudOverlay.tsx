import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  ANC_THEME,
  KEY_FRAMES,
  TIMELINE,
  V4_PALETTE,
  V4_SAFE_ZONE,
} from '../timings';

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

const Ltr: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <span
    dir="ltr"
    style={{
      unicodeBidi: 'isolate',
      display: 'inline-block',
      ...style,
    }}
  >
    {children}
  </span>
);

/**
 * Determine whether the 3D studio backdrop is currently bright (Daylight Transparency / Travertine Studio)
 * so DOM typography smoothly switches between ceramic light ink and crisp dark ink for maximum contrast.
 */
export const isV4LightBackdrop = (frame: number): boolean => {
  const inGoldenDaylight = frame >= KEY_FRAMES.s4TouchRipple + 12 && frame < TIMELINE.scene5.from;
  const inTravertineStudio = frame >= KEY_FRAMES.s5ProductReveal + 4 && frame < TIMELINE.scene6.from;
  return inGoldenDaylight || inTravertineStudio;
};

/**
 * Minimal, non-occluding Apple Keynote style kinetic HUD overlay strictly inside V4_SAFE_ZONE.
 * Zero backdrop-filter over WebGL; relies on crisp typography, subtle text-shadows, and clean hairline rules.
 */
export const AncV4HudOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isLight = isV4LightBackdrop(frame);
  const primaryInk = isLight ? V4_PALETTE.inkDark : V4_PALETTE.inkLight;
  const mutedInk = isLight ? V4_PALETTE.inkMutedDark : V4_PALETTE.inkMutedLight;
  const textShadow = isLight
    ? '0 2px 14px rgba(236, 230, 218, 0.72)'
    : '0 4px 20px rgba(4, 7, 15, 0.88)';

  // Progress thin top cinema bar inside safe zone
  const progressPct = (frame / 1500) * 100;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', direction: 'rtl', fontFamily: ANC_THEME.fontFamily }}>
      {/* Safe-Zone Bounded Container (X: 64..928, Y: 260..1480) */}
      <div
        style={{
          position: 'absolute',
          top: V4_SAFE_ZONE.top,
          left: V4_SAFE_ZONE.left,
          width: V4_SAFE_ZONE.width,
          height: V4_SAFE_ZONE.stageHeight,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        {/* Ultra-clean 2px progress hairline */}
        <div
          style={{
            width: '100%',
            height: 3,
            backgroundColor: isLight ? 'rgba(18, 22, 31, 0.12)' : 'rgba(248, 250, 252, 0.12)',
            overflow: 'hidden',
            marginBottom: 14,
          }}
        >
          <div
            style={{
              width: `${progressPct}%`,
              height: '100%',
              backgroundColor: isLight ? V4_PALETTE.emeraldDeep : V4_PALETTE.emerald,
            }}
          />
        </div>

        {/* ================================================================= */}
        {/* SCENE 1 (0..150): HOOK & DECIBEL DROP                             */}
        {/* ================================================================= */}
        {frame < TIMELINE.scene1.end && (() => {
          const collide = frame >= KEY_FRAMES.s1Collide;
          const dbVal = collide
            ? 0
            : Math.round(
                interpolate(frame, [0, 90, 128], [86, 84, 78], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                }) + Math.sin(frame * 0.7) * 2
              );
          const lockScale = collide
            ? 0.92 +
              0.08 *
                spring({
                  frame: frame - KEY_FRAMES.s1Collide,
                  fps,
                  config: { damping: 14, stiffness: 220 },
                })
            : 1;

          return (
            <div
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                paddingBottom: 24,
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: 22,
                    fontWeight: 700,
                    letterSpacing: 1.5,
                    color: collide ? V4_PALETTE.emerald : V4_PALETTE.crimsonGlow,
                    textShadow,
                  }}
                >
                  <Ltr>ACTIVE NOISE CANCELLATION</Ltr>
                </div>
                <div
                  style={{
                    fontSize: 64,
                    fontWeight: 900,
                    lineHeight: 1.15,
                    color: primaryInk,
                    textShadow,
                    marginTop: 6,
                  }}
                >
                  {collide ? 'سکوتِ مطلق!' : 'صدا، صدا رو می‌کُشه!'}
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  justifyContent: 'space-between',
                  borderTop: `1px solid ${collide ? 'rgba(16,232,159,0.45)' : 'rgba(255,59,78,0.45)'}`,
                  paddingTop: 14,
                  transform: `scale(${lockScale})`,
                  transformOrigin: 'right bottom',
                }}
              >
                <div style={{ fontSize: 28, fontWeight: 700, color: mutedInk, textShadow }}>
                  {collide ? 'نویزِ محیط حذف شد' : 'شدتِ نویزِ اطراف'}
                </div>
                <div
                  style={{
                    fontSize: 64,
                    fontWeight: 900,
                    fontFamily: ANC_THEME.monoFamily,
                    color: collide ? V4_PALETTE.emerald : V4_PALETTE.crimson,
                    textShadow,
                  }}
                >
                  <Ltr>{dbVal} dB</Ltr>
                </div>
              </div>
            </div>
          );
        })()}

        {/* ================================================================= */}
        {/* SCENE 2 (150..390): MEMS MIC -> 180° DSP FLIP -> (+1)+(-1)=0      */}
        {/* ================================================================= */}
        {frame >= TIMELINE.scene2.from && frame < TIMELINE.scene2.end && (() => {
          const is2A = frame < TIMELINE.s2B.from;
          const is2B = frame >= TIMELINE.s2B.from && frame < TIMELINE.s2C.from;
          const cancelled = frame >= KEY_FRAMES.s2CancelComplete;

          return (
            <div
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                paddingBottom: 24,
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: 22,
                    fontWeight: 700,
                    color: is2A ? V4_PALETTE.crimsonGlow : V4_PALETTE.emerald,
                    textShadow,
                  }}
                >
                  {is2A ? 'مرحله ۱ · میکروفون بیرونی (MEMS)' : is2B ? 'مرحله ۲ · تراشه DSP' : 'مرحله ۳ · برخوردِ موج‌ها'}
                </div>
                <div
                  style={{
                    fontSize: 58,
                    fontWeight: 900,
                    color: primaryInk,
                    textShadow,
                    marginTop: 6,
                  }}
                >
                  {is2A
                    ? 'شکارِ موجِ نویز'
                    : is2B
                      ? 'تولیدِ موجِ ۱۸۰° معکوس'
                      : cancelled
                        ? 'هر دو محو شدن!'
                        : 'تلاقیِ دقیقِ دو موج'}
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  borderTop: `1px solid ${is2A ? 'rgba(255,59,78,0.4)' : 'rgba(16,232,159,0.45)'}`,
                  paddingTop: 14,
                }}
              >
                <div style={{ fontSize: 26, fontWeight: 700, color: mutedInk, textShadow }}>
                  {is2A ? 'صدای کولر و خیابان' : is2B ? 'قرینه‌سازی لحظه‌ای فاز' : 'برآیندِ دو موجِ هم‌اندازه'}
                </div>
                <div
                  style={{
                    fontSize: 48,
                    fontWeight: 900,
                    fontFamily: ANC_THEME.monoFamily,
                    color: is2A ? V4_PALETTE.crimson : V4_PALETTE.emerald,
                    textShadow,
                  }}
                >
                  <Ltr>{is2A ? 'INPUT +' : is2B ? '180° INVERT' : '(+1) + (−1) = 0'}</Ltr>
                </div>
              </div>
            </div>
          );
        })()}

        {/* ================================================================= */}
        {/* SCENE 3 (390..690): 15 μs -> 20,000x VS BLINK -> −42 dB SHIELD     */}
        {/* ================================================================= */}
        {frame >= TIMELINE.scene3.from && frame < TIMELINE.scene3.end && (() => {
          const is3A = frame < TIMELINE.s3B.from;
          const is3B = frame >= TIMELINE.s3B.from && frame < TIMELINE.s3C.from;

          // Countdown to lock sharply at 15 μs on f=480
          const usCount =
            frame >= KEY_FRAMES.s3CounterLock
              ? 15
              : Math.round(
                  interpolate(frame, [TIMELINE.s3A.from, KEY_FRAMES.s3CounterLock], [990, 15], {
                    extrapolateLeft: 'clamp',
                    extrapolateRight: 'clamp',
                  })
                );

          return (
            <div
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                paddingBottom: 24,
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: 22,
                    fontWeight: 700,
                    color: V4_PALETTE.emerald,
                    textShadow,
                  }}
                >
                  {is3A ? 'سرعتِ پردازشِ ANC' : is3B ? 'مقایسه با پلک زدنِ انسان' : 'حفاظتِ پرده گوش'}
                </div>
                <div
                  style={{
                    fontSize: is3A ? 82 : 56,
                    fontWeight: 900,
                    fontFamily: is3A ? ANC_THEME.monoFamily : ANC_THEME.fontFamily,
                    color: is3A ? V4_PALETTE.emerald : primaryInk,
                    textShadow,
                    marginTop: 6,
                  }}
                >
                  {is3A ? (
                    <Ltr>{usCount} μs</Ltr>
                  ) : is3B ? (
                    '۲۰,۰۰۰ برابر سریع‌تر!'
                  ) : (
                    'سپرِ سکوتِ فعال'
                  )}
                </div>
                {is3A && (
                  <div style={{ fontSize: 32, fontWeight: 800, color: primaryInk, textShadow }}>
                    فقط ۱۵ میلیونمِ ثانیه!
                  </div>
                )}
              </div>

              {is3B ? (
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    borderTop: '1px solid rgba(255,255,255,0.2)',
                    paddingTop: 14,
                  }}
                >
                  <div>
                    <div style={{ fontSize: 22, color: V4_PALETTE.amber, fontWeight: 700, textShadow }}>
                      یک پلک زدن
                    </div>
                    <div
                      style={{
                        fontSize: 40,
                        fontWeight: 900,
                        fontFamily: ANC_THEME.monoFamily,
                        color: V4_PALETTE.amber,
                        textShadow,
                      }}
                    >
                      <Ltr>300 ms · 1×</Ltr>
                    </div>
                  </div>
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ fontSize: 22, color: V4_PALETTE.emerald, fontWeight: 700, textShadow }}>
                      حذف نویز ANC
                    </div>
                    <div
                      style={{
                        fontSize: 40,
                        fontWeight: 900,
                        fontFamily: ANC_THEME.monoFamily,
                        color: V4_PALETTE.emerald,
                        textShadow,
                      }}
                    >
                      <Ltr>15 μs · 20,000×</Ltr>
                    </div>
                  </div>
                </div>
              ) : !is3A ? (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'baseline',
                    justifyContent: 'space-between',
                    borderTop: '1px solid rgba(16,232,159,0.45)',
                    paddingTop: 14,
                  }}
                >
                  <div style={{ fontSize: 26, fontWeight: 700, color: mutedInk, textShadow }}>
                    قبل از رسیدنِ صدا به گوشت
                  </div>
                  <div
                    style={{
                      fontSize: 56,
                      fontWeight: 900,
                      fontFamily: ANC_THEME.monoFamily,
                      color: V4_PALETTE.emerald,
                      textShadow,
                    }}
                  >
                    <Ltr>−42 dB</Ltr>
                  </div>
                </div>
              ) : (
                <div />
              )}
            </div>
          );
        })()}

        {/* ================================================================= */}
        {/* SCENE 4 (690..930): 95 dB SPIKE -> TRANSPARENCY DAYLIGHT LOUVERS  */}
        {/* ================================================================= */}
        {frame >= TIMELINE.scene4.from && frame < TIMELINE.scene4.end && (() => {
          const is4A = frame < TIMELINE.s4B.from;
          const spiked = frame >= KEY_FRAMES.s4SpikeJump;
          const touched = frame >= KEY_FRAMES.s4TouchRipple;

          return (
            <div
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                paddingBottom: 24,
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: 22,
                    fontWeight: 700,
                    color: is4A ? V4_PALETTE.amber : isLight ? '#B45309' : V4_PALETTE.amber,
                    textShadow,
                  }}
                >
                  {is4A ? 'محدودیتِ فیزیکیِ ANC' : 'حالتِ شفافیت (TRANSPARENCY)'}
                </div>
                <div
                  style={{
                    fontSize: 56,
                    fontWeight: 900,
                    color: primaryInk,
                    textShadow,
                    marginTop: 6,
                  }}
                >
                  {is4A
                    ? spiked
                      ? 'صدای ناگهانی رد می‌شه!'
                      : 'موجِ ناگهانی (Transient)'
                    : touched
                      ? 'صدای محیط باز شد!'
                      : 'فقط با یک لمسِ ساقه'}
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  justifyContent: 'space-between',
                  borderTop: `1px solid ${isLight ? 'rgba(180,83,9,0.35)' : 'rgba(255,176,32,0.45)'}`,
                  paddingTop: 14,
                }}
              >
                <div style={{ fontSize: 26, fontWeight: 700, color: mutedInk, textShadow }}>
                  {is4A ? 'فرصتِ حذف کامل نداره و می‌شنوی' : 'مکالمه بدون درآوردن هندزفری'}
                </div>
                <div
                  style={{
                    fontSize: 50,
                    fontWeight: 900,
                    fontFamily: ANC_THEME.monoFamily,
                    color: is4A ? (spiked ? V4_PALETTE.crimson : V4_PALETTE.amber) : isLight ? '#B45309' : V4_PALETTE.amber,
                    textShadow,
                  }}
                >
                  <Ltr>{is4A ? (spiked ? '95 dB !' : 'IDLE') : touched ? 'OPEN' : 'TOUCH'}</Ltr>
                </div>
              </div>
            </div>
          );
        })()}

        {/* ================================================================= */}
        {/* SCENE 5 (930..1260): +18M SHATTER -> R50i NC -> 45h -> STAND      */}
        {/* ================================================================= */}
        {frame >= TIMELINE.scene5.from && frame < TIMELINE.scene5.end && (() => {
          const isPreReveal = frame < KEY_FRAMES.s5ProductReveal;
          const is5A = frame < TIMELINE.s5B.from;
          const is5B = frame >= TIMELINE.s5B.from && frame < TIMELINE.s5C.from;

          const hrs = Math.round(
            interpolate(frame, [TIMELINE.s5B.from + 4, TIMELINE.s5B.from + 38], [0, 45], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            })
          );

          return (
            <div
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                paddingBottom: 24,
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: 22,
                    fontWeight: 800,
                    color: isPreReveal
                      ? V4_PALETTE.crimsonGlow
                      : is5B
                        ? V4_PALETTE.cobalt
                        : V4_PALETTE.emeraldDeep,
                    textShadow,
                  }}
                >
                  {isPreReveal
                    ? 'مدل‌های پرچمدارِ بازار'
                    : is5A
                      ? 'SOUNDCORE BY ANKER'
                      : is5B
                        ? 'باتریِ فوق‌العاده'
                        : 'طراحیِ هوشمندِ کیس'}
                </div>
                <div
                  style={{
                    fontSize: isPreReveal ? 64 : 60,
                    fontWeight: 900,
                    color: isPreReveal ? V4_PALETTE.crimson : primaryInk,
                    textShadow,
                    marginTop: 6,
                    textDecoration:
                      isPreReveal && frame > KEY_FRAMES.s5ProductReveal - 18 ? 'line-through' : 'none',
                  }}
                >
                  {isPreReveal ? (
                    '+۱۸ میلیون تومان!'
                  ) : is5A ? (
                    <Ltr>Anker R50i NC</Ltr>
                  ) : is5B ? (
                    `${hrs} ساعت شارژدهی`
                  ) : (
                    'کیس = پایه گوشی!'
                  )}
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  justifyContent: 'space-between',
                  borderTop: `1px solid ${isLight ? 'rgba(18,22,31,0.2)' : 'rgba(255,59,78,0.4)'}`,
                  paddingTop: 14,
                }}
              >
                <div style={{ fontSize: 27, fontWeight: 800, color: mutedInk, textShadow }}>
                  {isPreReveal
                    ? 'لازم نیست این همه هزینه کنی!'
                    : is5A
                      ? 'یک‌دهمِ قیمت پرچمدارها!'
                      : is5B
                        ? '۱۰ ساعت گوشی + ۳۵ ساعت کیس'
                        : 'کشوی مخفی برای فیلم دیدن'}
                </div>
                <div
                  style={{
                    fontSize: 44,
                    fontWeight: 900,
                    fontFamily: ANC_THEME.monoFamily,
                    color: isPreReveal
                      ? V4_PALETTE.crimson
                      : is5B
                        ? V4_PALETTE.cobalt
                        : V4_PALETTE.emeraldDeep,
                    textShadow,
                  }}
                >
                  <Ltr>{isPreReveal ? '×10 COST' : is5A ? '−42 dB ANC' : is5B ? '10h + 35h' : 'BUILT-IN STAND'}</Ltr>
                </div>
              </div>
            </div>
          );
        })()}

        {/* ================================================================= */}
        {/* SCENE 6 (1260..1500): 3D X-RAY SCAN (6A) -> CLEAN CTA (6B)        */}
        {/* ================================================================= */}
        {frame >= TIMELINE.scene6.from && (() => {
          const is6A = frame < TIMELINE.s6B.from;
          const isOriginal = frame >= KEY_FRAMES.s6PhoneSlide;

          if (is6A) {
            return (
              <div
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  paddingBottom: 24,
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: 22,
                      fontWeight: 800,
                      color: isOriginal ? V4_PALETTE.emerald : V4_PALETTE.crimsonGlow,
                      textShadow,
                    }}
                  >
                    {isOriginal ? 'اسکنِ X-RAY · نسخه اصلی تایید شد ✓' : 'اسکنِ X-RAY · هشدارِ بازار'}
                  </div>
                  <div
                    style={{
                      fontSize: 56,
                      fontWeight: 900,
                      color: primaryInk,
                      textShadow,
                      marginTop: 6,
                    }}
                  >
                    {isOriginal ? 'اتصال به اپ Soundcore' : 'نسخه فیکش خیلی زیاده!'}
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'baseline',
                    justifyContent: 'space-between',
                    borderTop: `1px solid ${isOriginal ? 'rgba(16,232,159,0.45)' : 'rgba(255,59,78,0.45)'}`,
                    paddingTop: 14,
                  }}
                >
                  <div style={{ fontSize: 26, fontWeight: 700, color: mutedInk, textShadow }}>
                    {isOriginal ? 'باتری واقعی ۴۵ ساعته + تراشه انکر' : 'بدنه خالی · باتری ضعیف · بدون اپ'}
                  </div>
                  <div
                    style={{
                      fontSize: 42,
                      fontWeight: 900,
                      fontFamily: ANC_THEME.monoFamily,
                      color: isOriginal ? V4_PALETTE.emerald : V4_PALETTE.crimson,
                      textShadow,
                    }}
                  >
                    <Ltr>{isOriginal ? 'VERIFIED ✓' : 'FAKE ✕'}</Ltr>
                  </div>
                </div>
              </div>
            );
          }

          // 6B (1410..1500): CLEAN HIGH-CONVERSION CTA (Subtitles Auto-Hidden)
          const ctaIn = spring({
            frame: frame - TIMELINE.s6B.from,
            fps,
            config: { damping: 16, stiffness: 160 },
          });
          const word = 'انکر';
          const charCount = Math.floor(
            interpolate(frame, [KEY_FRAMES.s6TypeStart, KEY_FRAMES.s6TypeEnd], [0, word.length], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            })
          );
          const typed = word.slice(0, charCount);
          const sent = frame >= KEY_FRAMES.s6SendPulse;
          const sendBounce = sent
            ? 1 +
              0.12 *
                Math.sin(
                  clamp01((frame - KEY_FRAMES.s6SendPulse) / 10) * Math.PI
                )
            : 1;

          return (
            <div
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
                paddingBottom: 16,
                opacity: clamp01(ctaIn),
                transform: `translateY(${(1 - ctaIn) * 32}px)`,
              }}
            >
              {/* Solid crisp obsidian card (NO backdrop-filter over WebGL!) */}
              <div
                style={{
                  backgroundColor: 'rgba(11, 16, 28, 0.94)',
                  border: '2px solid rgba(16, 232, 159, 0.55)',
                  borderRadius: 28,
                  padding: '32px 34px',
                  boxShadow: '0 22px 50px rgba(0, 0, 0, 0.65)',
                }}
              >
                <div
                  style={{
                    fontSize: 22,
                    fontWeight: 800,
                    color: V4_PALETTE.emerald,
                    marginBottom: 8,
                  }}
                >
                  نسخه ۱۰۰٪ اصلی با ضمانت اتصال به اپ Soundcore
                </div>
                <div
                  style={{
                    fontSize: 54,
                    fontWeight: 900,
                    color: V4_PALETTE.inkLight,
                    lineHeight: 1.2,
                  }}
                >
                  «انکر» رو کامنت کن
                </div>
                <div
                  style={{
                    fontSize: 26,
                    fontWeight: 600,
                    color: V4_PALETTE.inkMutedLight,
                    marginTop: 10,
                  }}
                >
                  قیمتِ امروز و لینکِ خرید مستقیم برات دایرکت می‌شه
                </div>

                {/* Live Comment Typing Simulation Bar */}
                <div
                  style={{
                    marginTop: 24,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor: '#151E32',
                    border: `2px solid ${sent ? V4_PALETTE.emerald : 'rgba(148, 163, 184, 0.35)'}`,
                    borderRadius: 18,
                    padding: '14px 20px',
                  }}
                >
                  <div
                    style={{
                      fontSize: 34,
                      fontWeight: 800,
                      color: V4_PALETTE.inkLight,
                      minHeight: 46,
                    }}
                  >
                    {typed || 'کامنت...'}
                  </div>
                  <div
                    style={{
                      backgroundColor: sent ? V4_PALETTE.emerald : V4_PALETTE.cobalt,
                      color: sent ? '#06120D' : '#FFFFFF',
                      fontSize: 24,
                      fontWeight: 900,
                      padding: '10px 26px',
                      borderRadius: 14,
                      transform: `scale(${sendBounce})`,
                    }}
                  >
                    {sent ? 'ارسال شد ✓' : 'ارسال'}
                  </div>
                </div>

                {/* Save Trigger Line */}
                <div
                  style={{
                    marginTop: 18,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: 22,
                    fontWeight: 700,
                    color: V4_PALETTE.amber,
                  }}
                >
                  <span>این ویدیو رو سیو کن تا موقع خرید فیک نخری!</span>
                  <Ltr style={{ color: V4_PALETTE.emerald }}>R50i NC</Ltr>
                </div>
              </div>
            </div>
          );
        })()}
      </div>
    </AbsoluteFill>
  );
};
