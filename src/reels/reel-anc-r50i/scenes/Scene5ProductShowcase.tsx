import React from 'react';
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { LtrSpan } from '../components/LtrSpan';
import {
  ANC_STUDIO_MEDIA,
  CinematicBackdrop,
  CutFlashOverlay,
  SafeStage,
  getCameraShake,
  getViralCutStyle,
  toPersianDigits,
} from '../components/ViralStage';
import { ANC_THEME, KEY_FRAMES, MEDIA_OVERRIDES, TIMELINE } from '../cues';

const EXPENSIVE_TAGS = [
  { label: 'پرچم‌دارهای اپل', price: '۱۸+ میلیون تومان', enterAt: 934, slashAt: 960, tilt: -3.2 },
  { label: 'مدل‌های سونی و بوز', price: '۱۵+ میلیون تومان', enterAt: 948, slashAt: 974, tilt: 2.4 },
  { label: 'مدل‌های لوکس بازار', price: '۱۰+ میلیون تومان', enterAt: 962, slashAt: 988, tilt: -1.8 },
];

/**
 * Scene 5 (Product Showcase — Anker Soundcore R50i NC): Global frames 930..1260 (local 0..330)
 * Zero kicker clutter, zero duplicated overlay sentences, cohesive Persian typography:
 * - 5A [930..1110]: Crimson-slashed flagship price comparison -> pure Apple Keynote reveal
 *   of Anker R50i NC floating cleanly above the subtitle lane.
 * - 5B [1110..1170]: Case shifts higher so cohesive Persian `۴۵ ساعت` sits cleanly BELOW the
 *   case with zero collision, paired with sleek liquid-mint charge bar.
 * - 5C [1170..1260]: Clean borderless movie-watching phone-stand photo with zero text stamped
 *   over the photography, anchored only by a crisp two-word title `کیسِ پایه‌دار`.
 */
export const Scene5ProductShowcase: React.FC = () => {
  const localFrame = useCurrentFrame(); // 0..330
  const globalFrame = TIMELINE.scene5.from + localFrame;
  const { fps } = useVideoConfig();

  const isPricePhase = globalFrame < KEY_FRAMES.s5ProductReveal;
  const isProductHero = globalFrame >= KEY_FRAMES.s5ProductReveal && globalFrame < TIMELINE.s5C.from;
  const is5B = globalFrame >= TIMELINE.s5B.from && globalFrame < TIMELINE.s5C.from;
  const is5C = globalFrame >= TIMELINE.s5C.from;

  const cut = getViralCutStyle(localFrame, TIMELINE.scene5.durationInFrames, {
    entryDirection: 'zoom',
  });

  const shake1 = getCameraShake(globalFrame, 960, 7, 8);
  const shake2 = getCameraShake(globalFrame, 974, 7, 8);
  const shake3 = getCameraShake(globalFrame, 988, 9, 9);
  const shakeReveal = getCameraShake(globalFrame, KEY_FRAMES.s5ProductReveal, 7, 9);

  const priceExit = interpolate(globalFrame, [998, KEY_FRAMES.s5ProductReveal], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const revealSpring = spring({
    frame: Math.max(0, globalFrame - KEY_FRAMES.s5ProductReveal),
    fps,
    config: { damping: 16, stiffness: 135 },
  });
  const shiftUp5B = spring({
    frame: Math.max(0, globalFrame - TIMELINE.s5B.from),
    fps,
    config: { damping: 17, stiffness: 150 },
  });

  const f5B = Math.max(0, globalFrame - TIMELINE.s5B.from);
  const batteryHours = Math.round(
    interpolate(f5B, [4, 42], [0, 45], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );
  const batteryFillPct = interpolate(f5B, [4, 42], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const f5C = Math.max(0, globalFrame - TIMELINE.s5C.from);
  const standSpring = spring({
    frame: f5C,
    fps,
    config: { damping: 16, stiffness: 145 },
  });
  const standKenBurns = interpolate(f5C, [0, 90], [1.09, 1.01], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const productFloatY = Math.sin((globalFrame - KEY_FRAMES.s5ProductReveal) * 0.08) * 10;

  return (
    <AbsoluteFill
      style={{
        opacity: cut.opacity,
        transform: `translate(${shake1.x + shake2.x + shake3.x + shakeReveal.x + cut.tx}px, ${
          shake1.y + shake2.y + shake3.y + shakeReveal.y + cut.ty
        }px) scale(${cut.scale})`,
      }}
    >
      <CutFlashOverlay opacity={cut.flashOpacity} color={ANC_THEME.noiseRed} />

      {/* ===================== 5A FIRST HALF: EXPENSIVE PRICE SLASH MONTAGE ===================== */}
      {isPricePhase ? (
        <SafeStage
          style={{
            justifyContent: 'center',
            gap: 34,
            opacity: priceExit,
            transform: `scale(${0.92 + priceExit * 0.08})`,
          }}
        >
          <div
            style={{
              fontSize: 72,
              fontWeight: 900,
              color: '#FFFFFF',
              lineHeight: 1.2,
              marginBottom: 14,
              textAlign: 'center',
              textShadow: '0 8px 30px rgba(0,0,0,0.95)',
            }}
          >
            مدل‌های <span style={{ color: ANC_THEME.noiseRed }}>گرون؟</span>
          </div>

          {EXPENSIVE_TAGS.map((tag, idx) => {
            const pop = spring({
              frame: Math.max(0, globalFrame - tag.enterAt),
              fps,
              config: { damping: 13, stiffness: 230 },
            });
            const slash = interpolate(globalFrame, [tag.slashAt, tag.slashAt + 9], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });

            return (
              <div
                key={idx}
                style={{
                  position: 'relative',
                  width: 820,
                  padding: '30px 44px',
                  borderRadius: 24,
                  background:
                    'linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.02) 100%)',
                  border: `1.5px solid ${
                    slash > 0.1 ? 'rgba(255,77,90,0.55)' : 'rgba(255,255,255,0.14)'
                  }`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  opacity: pop * (1 - slash * 0.35),
                  transform: `translateY(${(1 - pop) * 70}px) rotate(${tag.tilt}deg) scale(${
                    0.9 + pop * 0.1 - slash * 0.04
                  })`,
                  boxShadow: '0 24px 56px rgba(0,0,0,0.55)',
                }}
              >
                <span style={{ fontSize: 32, fontWeight: 700, color: '#94A3B8' }}>{tag.label}</span>
                <span
                  style={{
                    fontSize: 44,
                    fontWeight: 900,
                    color: '#FFFFFF',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {tag.price}
                </span>

                {slash > 0 ? (
                  <svg
                    width={820}
                    height={116}
                    viewBox="0 0 820 116"
                    style={{
                      position: 'absolute',
                      inset: 0,
                      overflow: 'visible',
                      pointerEvents: 'none',
                    }}
                  >
                    <line
                      x1={26}
                      y1={96}
                      x2={26 + 768 * slash}
                      y2={96 - 76 * slash}
                      stroke={ANC_THEME.noiseRed}
                      strokeWidth={11}
                      strokeLinecap="round"
                      style={{ filter: `drop-shadow(0 0 18px ${ANC_THEME.noiseRed})` }}
                    />
                    <line
                      x1={26}
                      y1={96}
                      x2={26 + 768 * slash}
                      y2={96 - 76 * slash}
                      stroke="#FFFFFF"
                      strokeWidth={3}
                      strokeLinecap="round"
                      opacity={0.85}
                    />
                  </svg>
                ) : null}
              </div>
            );
          })}
        </SafeStage>
      ) : null}

      {/* ===================== 5A SECOND HALF + 5B: HERO ANKER R50i NC + 45h BATTERY ===================== */}
      {isProductHero ? (
        <>
          <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden' }}>
            <Img
              src={
                MEDIA_OVERRIDES.useProductImage
                  ? staticFile(MEDIA_OVERRIDES.productImageFile)
                  : ANC_STUDIO_MEDIA.r50iProductHero
              }
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                opacity: revealSpring,
                // Elevated higher in 5B (-250px, scale 0.80) so the Persian 45h readout clears the charging case completely!
                transform: `translateY(${
                  -92 + (1 - revealSpring) * 90 + productFloatY - shiftUp5B * 160
                }px) scale(${interpolate(revealSpring, [0, 1], [1.08, 0.93]) - shiftUp5B * 0.14})`,
              }}
            />

            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: `linear-gradient(180deg,
                  rgba(5,7,12,0.88) 0%,
                  rgba(5,7,12,0.34) 20%,
                  rgba(5,7,12,0.02) 42%,
                  rgba(5,7,12,${0.2 + shiftUp5B * 0.62}) 58%,
                  rgba(5,7,12,0.96) 76%,
                  rgba(5,7,12,0.99) 100%)`,
              }}
            />
          </AbsoluteFill>

          <SafeStage style={{ justifyContent: 'space-between', paddingTop: 28, paddingBottom: 24 }}>
            {/* Pure Apple-Keynote Wordmark — ZERO kicker or redundant subline */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                opacity: revealSpring,
                transform: `translateY(${(1 - revealSpring) * 26}px)`,
                textAlign: 'center',
              }}
            >
              <LtrSpan
                style={{
                  fontSize: is5B ? 54 : 82,
                  fontWeight: 900,
                  color: '#FFFFFF',
                  letterSpacing: '-0.02em',
                  textShadow: '0 8px 34px rgba(0,0,0,0.95)',
                  lineHeight: 1.08,
                }}
              >
                Anker R50i NC
              </LtrSpan>
            </div>

            {/* 5B Bottom Stage: Cohesive Persian Vazirmatn `۴۵ ساعت` cleanly BELOW the case */}
            {is5B ? (
              <div
                style={{
                  width: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 18,
                  opacity: shiftUp5B,
                  transform: `translateY(${(1 - shiftUp5B) * 65}px)`,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'baseline',
                    justifyContent: 'center',
                    gap: 16,
                    lineHeight: 1,
                  }}
                >
                  <span
                    style={{
                      fontSize: 144,
                      fontWeight: 900,
                      color: ANC_THEME.antiMint,
                      fontVariantNumeric: 'tabular-nums',
                      textShadow: `0 0 56px rgba(46,230,166,0.72), 0 10px 32px rgba(0,0,0,0.98)`,
                    }}
                  >
                    {toPersianDigits(batteryHours)}
                  </span>
                  <span
                    style={{
                      fontSize: 64,
                      fontWeight: 900,
                      color: '#FFFFFF',
                      textShadow: '0 6px 24px rgba(0,0,0,0.98)',
                    }}
                  >
                    ساعت
                  </span>
                </div>

                <div
                  style={{
                    width: '100%',
                    height: 16,
                    borderRadius: 99,
                    backgroundColor: 'rgba(255,255,255,0.12)',
                    overflow: 'hidden',
                    direction: 'ltr',
                  }}
                >
                  <div
                    style={{
                      width: `${batteryFillPct}%`,
                      height: '100%',
                      borderRadius: 99,
                      background: `linear-gradient(90deg, #059669 0%, ${ANC_THEME.antiMint} 78%, #FFFFFF 100%)`,
                      boxShadow: `0 0 28px ${ANC_THEME.antiMint}`,
                    }}
                  />
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 16,
                    fontSize: 26,
                    fontWeight: 700,
                    color: '#CBD5E1',
                    textShadow: '0 4px 16px rgba(0,0,0,0.96)',
                  }}
                >
                  <span>۱۰ ساعت گوشی</span>
                  <span style={{ color: ANC_THEME.antiMint }}>·</span>
                  <span>۳۵ ساعت کیس</span>
                </div>
              </div>
            ) : (
              <div style={{ height: 40 }} />
            )}
          </SafeStage>
        </>
      ) : null}

      {/* ===================== 5C: CLEAN PHOTOGRAPH PHONE STAND (ZERO OVERLAY TEXT CLUTTER) ===================== */}
      {is5C ? (
        <>
          <CinematicBackdrop
            src={ANC_STUDIO_MEDIA.casePhoneStand}
            frame={f5C}
            durationInFrames={90}
            scaleFrom={1.18}
            scaleTo={1.08}
            opacity={0.26}
            blurPx={18}
            topScrimStrength={0.9}
            bottomScrimStrength={0.95}
          />

          <SafeStage style={{ justifyContent: 'space-between', paddingTop: 32, paddingBottom: 34 }}>
            <div
              style={{
                fontSize: 74,
                fontWeight: 900,
                color: '#FFFFFF',
                lineHeight: 1.18,
                textAlign: 'center',
                opacity: standSpring,
                transform: `translateY(${(1 - standSpring) * 26}px)`,
                textShadow: '0 8px 34px rgba(0,0,0,0.98)',
              }}
            >
              کیسِ <span style={{ color: ANC_THEME.antiMint }}>پایه‌دار</span>
            </div>

            {/* Pristine borderless cinema viewport — zero text printed over the movie photograph! */}
            <div
              style={{
                width: 920,
                height: 690,
                borderRadius: 34,
                overflow: 'hidden',
                position: 'relative',
                opacity: standSpring,
                transform: `scale(${0.92 + standSpring * 0.08})`,
                boxShadow: `0 36px 90px rgba(0,0,0,0.85), 0 0 0 1.5px rgba(255,255,255,0.14)`,
              }}
            >
              {MEDIA_OVERRIDES.useCaseStandVideo ? (
                <OffthreadVideo
                  src={staticFile(MEDIA_OVERRIDES.caseStandVideoFile)}
                  muted
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <Img
                  src={ANC_STUDIO_MEDIA.casePhoneStand}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    transform: `scale(${standKenBurns})`,
                  }}
                />
              )}
            </div>

            <div style={{ height: 8 }} />
          </SafeStage>
        </>
      ) : null}
    </AbsoluteFill>
  );
};
