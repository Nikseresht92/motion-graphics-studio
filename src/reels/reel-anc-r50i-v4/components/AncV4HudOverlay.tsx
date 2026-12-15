import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  ANC_THEME,
  KEY_FRAMES,
  TIMELINE,
  V4_PALETTE,
  V4_SAFE_ZONE,
} from '../timings';
import { isV4LightBackdrop } from '../layoutMath';

export { isV4LightBackdrop };

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

const Ltr: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <span
    dir="ltr"
    style={{
      unicodeBidi: 'isolate',
      display: 'inline-block',
      fontVariantNumeric: 'tabular-nums',
      ...style,
    }}
  >
    {children}
  </span>
);

/**
 * Smooth Apple Keynote kinetic entrance for sub-scene beats.
 * Frame 0 renders immediately at opacity=1 for a clean Instagram Reels cover.
 */
const getBeatEntranceStyle = (frame: number, beatStartFrame: number, fps: number): React.CSSProperties => {
  if (beatStartFrame === 0) {
    return { opacity: 1, transform: 'translateY(0px)' };
  }
  const local = Math.max(0, frame - beatStartFrame);
  const s = spring({
    frame: local,
    fps,
    config: { damping: 20, stiffness: 210, mass: 0.72 },
  });
  return {
    opacity: clamp01(s),
    transform: `translateY(${(1 - clamp01(s)) * 14}px)`,
  };
};

/**
 * Ultra-clean luxury editorial HUD strictly inside V4_SAFE_ZONE (X: 64..928, Y: 260..1480).
 * Zero repetitive boxed metric cards, zero thick accent-border clichés, zero filler English badges,
 * zero backdrop-filter — giving maximum unobstructed breathing room to the 3D studio cinematography.
 */
export const AncV4HudOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isLight = isV4LightBackdrop(frame);
  const primaryInk = isLight ? V4_PALETTE.inkDark : V4_PALETTE.inkLight;
  const mutedInk = isLight ? V4_PALETTE.inkMutedDark : V4_PALETTE.inkMutedLight;
  const hairlineRule = isLight ? 'rgba(15, 23, 42, 0.16)' : 'rgba(248, 250, 252, 0.16)';
  const cleanShadow = isLight
    ? '0 2px 14px rgba(255, 255, 255, 0.72)'
    : '0 3px 22px rgba(0, 0, 0, 0.78)';

  // Unboxed editorial bottom hairline strip — used ONLY when a real numeric measurement adds impact
  const hairlineFooterRow: React.CSSProperties = {
    display: 'flex',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    borderTop: `1px solid ${hairlineRule}`,
    paddingTop: 14,
  };

  const progressPct = (frame / 1500) * 100;
  const isScene1 = frame < TIMELINE.scene1.end;

  const beatStart =
    frame < KEY_FRAMES.s1Collide
      ? 0
      : frame < TIMELINE.scene2.from
        ? KEY_FRAMES.s1Collide
        : frame < TIMELINE.s2B.from
          ? TIMELINE.s2A.from
          : frame < TIMELINE.s2C.from
            ? TIMELINE.s2B.from
            : frame < TIMELINE.scene3.from
              ? TIMELINE.s2C.from
              : frame < TIMELINE.s3B.from
                ? TIMELINE.s3A.from
                : frame < TIMELINE.s3C.from
                  ? TIMELINE.s3B.from
                  : frame < TIMELINE.scene4.from
                    ? TIMELINE.s3C.from
                    : frame < TIMELINE.s4B.from
                      ? TIMELINE.s4A.from
                      : frame < KEY_FRAMES.s4TouchRipple
                        ? TIMELINE.s4B.from
                        : frame < TIMELINE.scene5.from
                          ? KEY_FRAMES.s4TouchRipple
                          : frame < KEY_FRAMES.s5ProductReveal
                            ? TIMELINE.s5A.from
                            : frame < TIMELINE.s5B.from
                              ? KEY_FRAMES.s5ProductReveal
                              : frame < TIMELINE.s5C.from
                                ? TIMELINE.s5B.from
                                : frame < TIMELINE.scene6.from
                                  ? TIMELINE.s5C.from
                                  : frame < KEY_FRAMES.s6PhoneSlide
                                    ? TIMELINE.s6A.from
                                    : frame < TIMELINE.s6B.from
                                      ? KEY_FRAMES.s6PhoneSlide
                                      : TIMELINE.s6B.from;

  const beatAnim = getBeatEntranceStyle(frame, beatStart, fps);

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
        {/* Whisper-thin Editorial Progress Hairline (Unified across all 6 scenes) */}
        <div
          style={{
            width: '100%',
            height: 2.5,
            backgroundColor: isLight ? 'rgba(15, 23, 42, 0.12)' : 'rgba(255, 255, 255, 0.11)',
            borderRadius: 999,
            overflow: 'hidden',
            marginBottom: 18,
          }}
        >
          <div
            style={{
              width: `${progressPct}%`,
              height: '100%',
              backgroundColor:
                isScene1 && frame < KEY_FRAMES.s1HighlightWord
                  ? V4_PALETTE.crimson
                  : isLight
                    ? V4_PALETTE.emeraldDeep
                    : V4_PALETTE.emerald,
            }}
          />
        </div>

        {/* ================================================================= */}
        {/* SCENE 1 (0..150): LIQUID STORM -> OBSIDIAN MIRROR (ZERO CLUTTER!) */}
        {/* ================================================================= */}
        {isScene1 && (() => {
          const locked = frame >= KEY_FRAMES.s1Collide;
          return (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-start' }}>
              <div style={beatAnim}>
                <div
                  style={{
                    fontSize: locked ? 66 : 58,
                    fontWeight: 900,
                    lineHeight: 1.18,
                    letterSpacing: -0.5,
                    color: locked ? V4_PALETTE.emerald : V4_PALETTE.inkLight,
                    textShadow: cleanShadow,
                  }}
                >
                  {locked ? 'سکوتِ مطلق.' : 'سکوت، با خودِ صدا'}
                </div>
              </div>
            </div>
          );
        })()}

        {/* ================================================================= */}
        {/* SCENE 2 (150..390): MEMS MIC -> QFN DSP -> (+1)+(-1)=0            */}
        {/* ================================================================= */}
        {frame >= TIMELINE.scene2.from && frame < TIMELINE.scene2.end && (() => {
          const is2A = frame < TIMELINE.s2B.from;
          const is2B = frame >= TIMELINE.s2B.from && frame < TIMELINE.s2C.from;
          const is2C = frame >= TIMELINE.s2C.from;
          const cancelled = frame >= KEY_FRAMES.s2CancelComplete;
          const accent = is2A ? V4_PALETTE.crimsonGlow : V4_PALETTE.emerald;

          return (
            <div
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                paddingBottom: 16,
              }}
            >
              <div style={beatAnim}>
                <div style={{ fontSize: 20, fontWeight: 700, color: accent, textShadow: cleanShadow }}>
                  {is2A ? '۰۱ · میکروفون بیرونی' : is2B ? '۰۲ · پردازنده DSP' : '۰۳ · حذفِ دو موج'}
                </div>
                <div
                  style={{
                    fontSize: 56,
                    fontWeight: 900,
                    color: cancelled ? V4_PALETTE.emerald : primaryInk,
                    textShadow: cleanShadow,
                    marginTop: 6,
                    lineHeight: 1.18,
                  }}
                >
                  {is2A
                    ? 'شکارِ موجِ نویز'
                    : is2B
                      ? 'وارونه‌سازیِ ۱۸۰° فاز'
                      : cancelled
                        ? 'هر دو محو شدن.'
                        : 'تلاقیِ دقیقِ دو موج'}
                </div>
              </div>

              {is2C ? (
                <div style={{ ...beatAnim, ...hairlineFooterRow }}>
                  <div style={{ fontSize: 22, fontWeight: 700, color: mutedInk, textShadow: cleanShadow }}>
                    برآیندِ دو موجِ هم‌اندازه
                  </div>
                  <div
                    style={{
                      fontSize: 40,
                      fontWeight: 800,
                      fontFamily: ANC_THEME.monoFamily,
                      color: V4_PALETTE.emerald,
                      textShadow: cleanShadow,
                    }}
                  >
                    <Ltr>(+1) + (−1) = 0</Ltr>
                  </div>
                </div>
              ) : (
                <div />
              )}
            </div>
          );
        })()}

        {/* ================================================================= */}
        {/* SCENE 3 (390..690): 15 μs CHRONO -> 20,000x BLINK -> −42 dB       */}
        {/* ================================================================= */}
        {frame >= TIMELINE.scene3.from && frame < TIMELINE.scene3.end && (() => {
          const is3A = frame < TIMELINE.s3B.from;
          const is3B = frame >= TIMELINE.s3B.from && frame < TIMELINE.s3C.from;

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
                paddingBottom: 16,
              }}
            >
              <div style={beatAnim}>
                <div style={{ fontSize: 20, fontWeight: 700, color: V4_PALETTE.emerald, textShadow: cleanShadow }}>
                  {is3A ? 'سرعت پردازش ANC' : is3B ? 'مقایسه با یک پلک زدن' : 'سپرِ صوتیِ فعال'}
                </div>
                <div
                  style={{
                    fontSize: is3A ? 84 : 56,
                    fontWeight: 900,
                    fontFamily: is3A ? ANC_THEME.monoFamily : ANC_THEME.fontFamily,
                    color: is3A ? V4_PALETTE.emerald : primaryInk,
                    textShadow: cleanShadow,
                    marginTop: 4,
                    lineHeight: 1.15,
                  }}
                >
                  {is3A ? (
                    <Ltr>{usCount} μs</Ltr>
                  ) : is3B ? (
                    '۲۰,۰۰۰ برابر سریع‌تر'
                  ) : (
                    'قبل از رسیدن به گوش'
                  )}
                </div>
                {is3A && (
                  <div style={{ fontSize: 26, fontWeight: 700, color: primaryInk, textShadow: cleanShadow, marginTop: 4 }}>
                    فقط ۱۵ میلیونمِ ثانیه
                  </div>
                )}
              </div>

              {is3B ? (
                <div style={{ ...beatAnim, ...hairlineFooterRow }}>
                  <div>
                    <div style={{ fontSize: 18, color: mutedInk, fontWeight: 700, textShadow: cleanShadow }}>
                      یک پلک زدن
                    </div>
                    <div
                      style={{
                        fontSize: 34,
                        fontWeight: 800,
                        fontFamily: ANC_THEME.monoFamily,
                        color: V4_PALETTE.amber,
                        textShadow: cleanShadow,
                      }}
                    >
                      <Ltr>300 ms</Ltr>
                    </div>
                  </div>
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ fontSize: 18, color: mutedInk, fontWeight: 700, textShadow: cleanShadow }}>
                      حذف نویز ANC
                    </div>
                    <div
                      style={{
                        fontSize: 34,
                        fontWeight: 800,
                        fontFamily: ANC_THEME.monoFamily,
                        color: V4_PALETTE.emerald,
                        textShadow: cleanShadow,
                      }}
                    >
                      <Ltr>15 μs</Ltr>
                    </div>
                  </div>
                </div>
              ) : !is3A ? (
                <div style={{ ...beatAnim, ...hairlineFooterRow }}>
                  <div style={{ fontSize: 22, fontWeight: 700, color: mutedInk, textShadow: cleanShadow }}>
                    کاهشِ فعالِ نویزِ محیط
                  </div>
                  <div
                    style={{
                      fontSize: 46,
                      fontWeight: 900,
                      fontFamily: ANC_THEME.monoFamily,
                      color: V4_PALETTE.emerald,
                      textShadow: cleanShadow,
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
        {/* SCENE 4 (690..930): 95 dB TRANSIENT -> ALABASTER DAYLIGHT         */}
        {/* ================================================================= */}
        {frame >= TIMELINE.scene4.from && frame < TIMELINE.scene4.end && (() => {
          const is4A = frame < TIMELINE.s4B.from;
          const spiked = frame >= KEY_FRAMES.s4SpikeJump;
          const touched = frame >= KEY_FRAMES.s4TouchRipple;
          const accent = is4A
            ? spiked
              ? V4_PALETTE.amber
              : V4_PALETTE.amberWarm
            : isLight
              ? '#B45309'
              : V4_PALETTE.amber;

          return (
            <div
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                paddingBottom: 16,
              }}
            >
              <div style={beatAnim}>
                <div style={{ fontSize: 20, fontWeight: 700, color: accent, textShadow: cleanShadow }}>
                  {is4A ? 'محدودیتِ فیزیکی ANC' : 'حالتِ شفافیت'}
                </div>
                <div
                  style={{
                    fontSize: 54,
                    fontWeight: 900,
                    color: primaryInk,
                    textShadow: cleanShadow,
                    marginTop: 6,
                    lineHeight: 1.18,
                  }}
                >
                  {is4A
                    ? spiked
                      ? 'صدای ناگهانی رد می‌شه'
                      : 'موجِ ناگهانی'
                    : touched
                      ? 'صدای محیط باز شد'
                      : 'فقط با یک لمس'}
                </div>
              </div>

              {is4A && spiked ? (
                <div style={{ ...beatAnim, ...hairlineFooterRow }}>
                  <div style={{ fontSize: 22, fontWeight: 700, color: mutedInk, textShadow: cleanShadow }}>
                    پیکِ لحظه‌ایِ صوتی
                  </div>
                  <div
                    style={{
                      fontSize: 42,
                      fontWeight: 800,
                      fontFamily: ANC_THEME.monoFamily,
                      color: V4_PALETTE.amber,
                      textShadow: cleanShadow,
                    }}
                  >
                    <Ltr>95 dB</Ltr>
                  </div>
                </div>
              ) : (
                <div />
              )}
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

          const accent = isPreReveal
            ? V4_PALETTE.crimsonGlow
            : is5B
              ? '#0284C7'
              : V4_PALETTE.emeraldDeep;

          return (
            <div
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                paddingBottom: 16,
              }}
            >
              <div style={beatAnim}>
                <div style={{ fontSize: 20, fontWeight: 700, color: accent, textShadow: cleanShadow }}>
                  {isPreReveal
                    ? 'پرچمدارهای گرانِ بازار'
                    : is5A
                      ? 'Soundcore by Anker'
                      : is5B
                        ? 'باتریِ بی‌رقیب'
                        : 'طراحیِ هوشمندِ کیس'}
                </div>
                <div
                  style={{
                    fontSize: isPreReveal ? 62 : 58,
                    fontWeight: 900,
                    color: isPreReveal ? V4_PALETTE.crimsonGlow : primaryInk,
                    textShadow: cleanShadow,
                    marginTop: 6,
                    lineHeight: 1.18,
                    textDecoration:
                      isPreReveal && frame > KEY_FRAMES.s5ProductReveal - 18 ? 'line-through' : 'none',
                  }}
                >
                  {isPreReveal ? (
                    '+۱۸ میلیون تومان'
                  ) : is5A ? (
                    <Ltr>Anker R50i NC</Ltr>
                  ) : is5B ? (
                    `${hrs} ساعت شارژدهی`
                  ) : (
                    'کیس = پایه گوشی'
                  )}
                </div>
              </div>

              {is5B ? (
                <div style={{ ...beatAnim, ...hairlineFooterRow }}>
                  <div style={{ fontSize: 22, fontWeight: 700, color: mutedInk, textShadow: cleanShadow }}>
                    ۱۰ ساعت گوشی · ۳۵ ساعت کیس
                  </div>
                  <div
                    style={{
                      fontSize: 42,
                      fontWeight: 900,
                      fontFamily: ANC_THEME.monoFamily,
                      color: '#0284C7',
                      textShadow: cleanShadow,
                    }}
                  >
                    <Ltr>45h</Ltr>
                  </div>
                </div>
              ) : !isPreReveal && is5A ? (
                <div style={{ ...beatAnim, ...hairlineFooterRow }}>
                  <div style={{ fontSize: 22, fontWeight: 700, color: mutedInk, textShadow: cleanShadow }}>
                    همان سکوت با یک‌دهمِ قیمت
                  </div>
                  <div
                    style={{
                      fontSize: 38,
                      fontWeight: 800,
                      fontFamily: ANC_THEME.monoFamily,
                      color: V4_PALETTE.emeraldDeep,
                      textShadow: cleanShadow,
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
        {/* SCENE 6 (1260..1500): X-RAY TEARDOWN (6A) -> SLEEK LUXURY CTA (6B)*/}
        {/* ================================================================= */}
        {frame >= TIMELINE.scene6.from && (() => {
          const is6A = frame < TIMELINE.s6B.from;
          const isOriginal = frame >= KEY_FRAMES.s6PhoneSlide;

          if (is6A) {
            const accent = isOriginal ? V4_PALETTE.emerald : V4_PALETTE.crimsonGlow;
            return (
              <div
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  paddingBottom: 16,
                }}
              >
                <div style={beatAnim}>
                  <div style={{ fontSize: 20, fontWeight: 700, color: accent, textShadow: cleanShadow }}>
                    {isOriginal ? 'نسخه اصلیِ انکر' : 'هشدارِ بازار'}
                  </div>
                  <div
                    style={{
                      fontSize: 54,
                      fontWeight: 900,
                      color: primaryInk,
                      textShadow: cleanShadow,
                      marginTop: 6,
                      lineHeight: 1.18,
                    }}
                  >
                    {isOriginal ? 'اتصال به اپ Soundcore' : 'نسخه فیکش زیاده!'}
                  </div>
                </div>

                {isOriginal ? (
                  <div style={{ ...beatAnim, ...hairlineFooterRow }}>
                    <div style={{ fontSize: 22, fontWeight: 700, color: mutedInk, textShadow: cleanShadow }}>
                      باتری واقعی ۴۵ ساعته · تراشه انکر
                    </div>
                    <div
                      style={{
                        fontSize: 34,
                        fontWeight: 800,
                        fontFamily: ANC_THEME.monoFamily,
                        color: V4_PALETTE.emerald,
                        textShadow: cleanShadow,
                      }}
                    >
                      <Ltr>Soundcore ✓</Ltr>
                    </div>
                  </div>
                ) : (
                  <div />
                )}
              </div>
            );
          }

          // 6B (1410..1500): SLEEK LUXURY CONVERSION CTA (Subtitles Auto-Hidden)
          const ctaIn = spring({
            frame: frame - TIMELINE.s6B.from,
            fps,
            config: { damping: 18, stiffness: 170 },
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
          const sendPulse = sent
            ? 1 + 0.07 * Math.sin(clamp01((frame - KEY_FRAMES.s6SendPulse) / 10) * Math.PI)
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
                transform: `translateY(${(1 - ctaIn) * 26}px)`,
              }}
            >
              <div
                style={{
                  backgroundColor: 'rgba(7, 10, 18, 0.94)',
                  border: '1px solid rgba(16, 217, 148, 0.34)',
                  borderRadius: 20,
                  padding: '28px 30px',
                  boxShadow: '0 24px 60px rgba(0, 0, 0, 0.72)',
                }}
              >
                <div
                  style={{
                    fontSize: 20,
                    fontWeight: 700,
                    color: V4_PALETTE.emerald,
                    marginBottom: 8,
                  }}
                >
                  نسخه ۱۰۰٪ اصلی با ضمانت اتصال به اپ Soundcore
                </div>
                <div
                  style={{
                    fontSize: 52,
                    fontWeight: 900,
                    color: V4_PALETTE.inkLight,
                    lineHeight: 1.2,
                  }}
                >
                  «انکر» رو کامنت کن
                </div>
                <div
                  style={{
                    fontSize: 24,
                    fontWeight: 600,
                    color: V4_PALETTE.inkMutedLight,
                    marginTop: 8,
                  }}
                >
                  قیمتِ امروز و لینکِ خرید مستقیم برات دایرکت می‌شه
                </div>

                <div
                  style={{
                    marginTop: 22,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor: 'rgba(13, 19, 32, 0.92)',
                    border: `1px solid ${sent ? V4_PALETTE.emerald : 'rgba(148, 163, 184, 0.24)'}`,
                    borderRadius: 14,
                    padding: '10px 16px',
                  }}
                >
                  <div
                    style={{
                      fontSize: 32,
                      fontWeight: 800,
                      color: V4_PALETTE.inkLight,
                      minHeight: 44,
                    }}
                  >
                    {typed || 'کامنت...'}
                  </div>
                  <div
                    style={{
                      backgroundColor: sent ? V4_PALETTE.emerald : '#F8FAFC',
                      color: '#05070C',
                      fontSize: 22,
                      fontWeight: 800,
                      padding: '10px 26px',
                      borderRadius: 10,
                      transform: `scale(${sendPulse})`,
                    }}
                  >
                    {sent ? 'ارسال شد ✓' : 'ارسال'}
                  </div>
                </div>

                <div
                  style={{
                    marginTop: 18,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: 20,
                    fontWeight: 700,
                    color: '#CBD5E1',
                  }}
                >
                  <span>ویدیو رو سیو کن تا موقع خرید فیک نخری</span>
                  <Ltr style={{ color: V4_PALETTE.emerald, fontWeight: 800 }}>R50i NC</Ltr>
                </div>
              </div>
            </div>
          );
        })()}
      </div>
    </AbsoluteFill>
  );
};
