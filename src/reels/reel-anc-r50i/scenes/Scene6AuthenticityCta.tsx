import React from 'react';
import {
  AbsoluteFill,
  Img,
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
} from '../components/ViralStage';
import { ANC_THEME, KEY_FRAMES, MEDIA_OVERRIDES, TIMELINE } from '../cues';
import { computeTypedComment } from '../math';

/**
 * Scene 6 (Authenticity & CTA): Global frames 1260..1500 (local 0..240)
 * - 6A [1260..1410]: Cohesive single titanium iPhone 16 Pro demonstrating REAL Soundcore
 *   authenticity verification:
 *     1260..1320 (Fake unit): Soundcore app displays "دستگاه شناسایی نشد / Device Not Found"
 *     with red failure state — zero cheesy empty red X slide!
 *     1320..1410 (Original unit): Seamless transition inside the SAME phone into emerald
 *     "اتصال رسمی تأیید شد" + animated green checkmark + real product preview & battery levels.
 * - 6B [1410..1500]: Ultra-clean viral CTA — zero green pill clutter, zero shockwave spam.
 *   Authentic Instagram white comment bar types "انکر" (1420..1432), send press (1436), and
 *   clean Anker R50i NC brand hold through frame 1500.
 */
export const Scene6AuthenticityCta: React.FC = () => {
  const localFrame = useCurrentFrame(); // 0..240
  const globalFrame = TIMELINE.scene6.from + localFrame;
  const { fps } = useVideoConfig();

  const is6A = globalFrame < TIMELINE.s6B.from;
  const isOriginalVerified = globalFrame >= KEY_FRAMES.s6PhoneSlide && is6A;
  const is6B = globalFrame >= TIMELINE.s6B.from;

  const cut = getViralCutStyle(localFrame, TIMELINE.scene6.durationInFrames, {
    entryDirection: 'zoom',
    skipExit: true,
  });

  // 6A Phone entry & fail-to-verified transition inside the same iPhone frame
  const phoneEnter = spring({
    frame: localFrame,
    fps,
    config: { damping: 16, stiffness: 165 },
  });
  const shakeFail = getCameraShake(globalFrame, TIMELINE.s6A.from + 6, 9, 9);
  const failPulse = 0.55 + Math.sin(localFrame * 0.4) * 0.45;

  const fVerified = Math.max(0, globalFrame - KEY_FRAMES.s6PhoneSlide);
  const verifiedSpring = spring({
    frame: fVerified,
    fps,
    config: { damping: 14, stiffness: 200 },
  });
  const checkDraw = interpolate(fVerified, [10, 28], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const checkPop = spring({
    frame: Math.max(0, fVerified - 8),
    fps,
    config: { damping: 11, stiffness: 240 },
  });
  const radarRing = (fVerified * 2.4) % 100;

  // 6B Instagram Comment Bar & CTA Climax
  const f6B = Math.max(0, globalFrame - TIMELINE.s6B.from);
  const ctaPop = spring({
    frame: f6B,
    fps,
    config: { damping: 15, stiffness: 185 },
  });
  const barEnter = spring({
    frame: f6B,
    fps,
    config: { damping: 14, stiffness: 220 },
  });
  const typedText = computeTypedComment(globalFrame).text;
  const showCaret =
    globalFrame >= KEY_FRAMES.s6TypeStart &&
    globalFrame < KEY_FRAMES.s6SendPulse &&
    Math.floor(globalFrame / 4) % 2 === 0;

  const sendPulseScale = interpolate(
    globalFrame,
    [KEY_FRAMES.s6SendPulse - 2, KEY_FRAMES.s6SendPulse + 2, KEY_FRAMES.s6SendPulse + 8],
    [1, 0.82, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const sentDone = globalFrame >= KEY_FRAMES.s6SendPulse;
  const shakeSend = getCameraShake(globalFrame, KEY_FRAMES.s6SendPulse, 6, 7);
  const arrowBounceY = Math.sin(f6B * 0.25) * 8;

  return (
    <AbsoluteFill
      style={{
        opacity: cut.opacity,
        transform: `translate(${shakeFail.x + shakeSend.x + cut.tx}px, ${
          shakeFail.y + shakeSend.y + cut.ty
        }px) scale(${cut.scale})`,
      }}
    >
      <CutFlashOverlay opacity={cut.flashOpacity} color={ANC_THEME.noiseRed} />

      {/* ===================== 6A: REALISTIC SOUNDCORE APP PAIRING (FAKE FAIL -> ORIGINAL PASS) ===================== */}
      {is6A ? (
        <>
          <AbsoluteFill
            style={{
              background: isOriginalVerified
                ? 'radial-gradient(64% 48% at 50% 52%, rgba(46,230,166,0.18) 0%, #05070C 72%)'
                : `radial-gradient(64% 48% at 50% 52%, rgba(255,77,90,${
                    0.16 + failPulse * 0.1
                  }) 0%, #05070C 72%)`,
            }}
          />

          <SafeStage style={{ justifyContent: 'space-between', paddingTop: 28, paddingBottom: 24 }}>
            {/* Minimal crisp top title (no kicker clutter!) */}
            <div
              style={{
                fontSize: 64,
                fontWeight: 900,
                color: '#FFFFFF',
                lineHeight: 1.2,
                textAlign: 'center',
                textShadow: '0 6px 26px rgba(0,0,0,0.95)',
              }}
            >
              {isOriginalVerified ? (
                <>
                  نسخه اصلی · اپ{' '}
                  <LtrSpan style={{ color: ANC_THEME.antiMint, fontWeight: 900 }}>
                    Soundcore
                  </LtrSpan>
                </>
              ) : (
                <>
                  مراقب <span style={{ color: ANC_THEME.noiseRed }}>نسخه فیک</span> باش!
                </>
              )}
            </div>

            {/* Single Persistent Floating Titanium iPhone 16 Pro Mockup */}
            <div
              style={{
                width: 486,
                height: 780,
                borderRadius: 62,
                background: 'linear-gradient(180deg, #101726 0%, #070B13 100%)',
                border: `6px solid ${isOriginalVerified ? '#2D4056' : '#45242C'}`,
                boxShadow: isOriginalVerified
                  ? `0 38px 96px rgba(0,0,0,0.85), 0 0 64px rgba(46,230,166,0.22), inset 0 0 0 1.5px rgba(255,255,255,0.12)`
                  : `0 38px 96px rgba(0,0,0,0.85), 0 0 54px rgba(255,77,90,0.24), inset 0 0 0 1.5px rgba(255,255,255,0.1)`,
                padding: '24px 32px 36px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: phoneEnter,
                transform: `translateY(${(1 - phoneEnter) * 56}px) scale(${
                  0.93 + phoneEnter * 0.07
                })`,
                position: 'relative',
              }}
            >
              {/* Dynamic Island */}
              <div
                style={{
                  width: 132,
                  height: 30,
                  borderRadius: 99,
                  backgroundColor: '#020408',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  paddingRight: 12,
                }}
              >
                <div
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    backgroundColor: '#132238',
                  }}
                />
              </div>

              {/* Soundcore App Header */}
              <div style={{ textAlign: 'center', marginTop: 4 }}>
                <LtrSpan
                  style={{
                    fontSize: 34,
                    fontWeight: 900,
                    color: isOriginalVerified ? ANC_THEME.antiMint : '#94A3B8',
                    letterSpacing: '0.06em',
                  }}
                >
                  soundcore
                </LtrSpan>
                <div style={{ marginTop: 4 }}>
                  <LtrSpan style={{ fontSize: 22, fontWeight: 700, color: '#E2E8F0' }}>
                    {isOriginalVerified ? 'Anker R50i NC' : 'Searching Bluetooth...'}
                  </LtrSpan>
                </div>
              </div>

              {/* Center Pairing State: Fake Unit Fails vs Original Unit Connects */}
              {!isOriginalVerified ? (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 26,
                  }}
                >
                  {/* Dimmed unrecognized earbud with crimson failure ring & X badge */}
                  <div
                    style={{
                      position: 'relative',
                      width: 220,
                      height: 220,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <div
                      style={{
                        width: 196,
                        height: 196,
                        borderRadius: '50%',
                        overflow: 'hidden',
                        border: `3px dashed rgba(255,77,90,${0.45 + failPulse * 0.45})`,
                        backgroundColor: '#05070C',
                        filter: 'grayscale(1) brightness(0.45)',
                      }}
                    >
                      <Img
                        src={ANC_STUDIO_MEDIA.r50iProductHero}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          transform: 'scale(1.2)',
                        }}
                      />
                    </div>

                    <div
                      style={{
                        position: 'absolute',
                        bottom: 6,
                        right: 10,
                        width: 70,
                        height: 70,
                        borderRadius: '50%',
                        backgroundColor: ANC_THEME.noiseRed,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: `0 8px 28px rgba(255,77,90,0.65)`,
                      }}
                    >
                      <svg width={36} height={36} viewBox="0 0 36 36">
                        <path
                          d="M 10 10 L 26 26 M 26 10 L 10 26"
                          stroke="#FFFFFF"
                          strokeWidth={5}
                          strokeLinecap="round"
                        />
                      </svg>
                    </div>
                  </div>

                  <div style={{ textAlign: 'center', padding: '0 10px' }}>
                    <div
                      style={{
                        fontSize: 32,
                        fontWeight: 900,
                        color: ANC_THEME.noiseRed,
                      }}
                    >
                      دستگاه شناسایی نشد!
                    </div>
                    <div
                      style={{
                        fontSize: 21,
                        fontWeight: 700,
                        color: '#94A3B8',
                        marginTop: 8,
                        lineHeight: 1.5,
                        textWrap: 'balance',
                      }}
                    >
                      نسخه فیک به اپلیکیشن رسمی وصل نمی‌شود
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 24,
                    opacity: verifiedSpring,
                    transform: `scale(${0.92 + verifiedSpring * 0.08})`,
                  }}
                >
                  <div
                    style={{
                      position: 'relative',
                      width: 250,
                      height: 250,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <div
                      style={{
                        position: 'absolute',
                        width: 160 + radarRing * 1.1,
                        height: 160 + radarRing * 1.1,
                        borderRadius: '50%',
                        border: `2px solid ${ANC_THEME.antiMint}`,
                        opacity: 1 - radarRing / 100,
                      }}
                    />

                    <div
                      style={{
                        width: 196,
                        height: 196,
                        borderRadius: '50%',
                        overflow: 'hidden',
                        border: `3px solid ${ANC_THEME.antiMint}`,
                        boxShadow: `0 0 40px rgba(46,230,166,0.4)`,
                        backgroundColor: '#05070C',
                      }}
                    >
                      <Img
                        src={ANC_STUDIO_MEDIA.r50iProductHero}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          transform: 'scale(1.22)',
                        }}
                      />
                    </div>

                    <div
                      style={{
                        position: 'absolute',
                        bottom: 10,
                        right: 14,
                        width: 72,
                        height: 72,
                        borderRadius: '50%',
                        backgroundColor: ANC_THEME.antiMint,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transform: `scale(${checkPop})`,
                        boxShadow: `0 8px 28px rgba(46,230,166,0.65)`,
                      }}
                    >
                      <svg width={44} height={44} viewBox="0 0 44 44">
                        <path
                          d="M 10 23 L 19 32 L 35 14"
                          fill="none"
                          stroke="#05070C"
                          strokeWidth={5.5}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeDasharray={60}
                          strokeDashoffset={60 * (1 - checkDraw)}
                        />
                      </svg>
                    </div>
                  </div>

                  <div style={{ textAlign: 'center' }}>
                    <div
                      style={{
                        fontSize: 32,
                        fontWeight: 900,
                        color: ANC_THEME.antiMint,
                        textShadow: `0 0 20px rgba(46,230,166,0.4)`,
                      }}
                    >
                      اتصال رسمی تأیید شد
                    </div>
                    <div style={{ fontSize: 20, fontWeight: 700, color: '#94A3B8', marginTop: 4 }}>
                      نسخه اورجینال · EQ و ANC فعال
                    </div>
                  </div>
                </div>
              )}

              {/* Bottom Status Bar inside Phone */}
              <div
                style={{
                  width: '100%',
                  borderTop: '1px solid rgba(255,255,255,0.1)',
                  paddingTop: 18,
                  display: 'flex',
                  justifyContent: 'space-around',
                  alignItems: 'center',
                  direction: 'ltr',
                  fontFamily: ANC_THEME.monoFamily,
                }}
              >
                {isOriginalVerified ? (
                  [
                    { label: 'L', val: '100%' },
                    { label: 'R', val: '100%' },
                    { label: 'CASE', val: '95%' },
                  ].map((item) => (
                    <div
                      key={item.label}
                      style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}
                    >
                      <span style={{ fontSize: 15, fontWeight: 700, color: '#64748B' }}>
                        {item.label}
                      </span>
                      <span style={{ fontSize: 24, fontWeight: 900, color: '#FFFFFF' }}>
                        {item.val}
                      </span>
                    </div>
                  ))
                ) : (
                  <span
                    style={{
                      fontSize: 20,
                      fontWeight: 800,
                      color: ANC_THEME.noiseRed,
                      letterSpacing: '0.03em',
                    }}
                  >
                    DEVICE NOT FOUND
                  </span>
                )}
              </div>
            </div>

            <div style={{ height: 4 }} />
          </SafeStage>
        </>
      ) : null}

      {/* ===================== 6B: CLEAN HIGH-CONVERTING INSTAGRAM CTA ===================== */}
      {is6B ? (
        <>
          <CinematicBackdrop
            src={ANC_STUDIO_MEDIA.r50iProductHero}
            frame={f6B}
            durationInFrames={90}
            scaleFrom={1.06}
            scaleTo={1.14}
            opacity={0.48}
            blurPx={5}
            topScrimStrength={0.86}
            bottomScrimStrength={0.95}
          />

          <SafeStage style={{ justifyContent: 'space-between', paddingTop: 34, paddingBottom: 30 }}>
            {/* Bold Clean Viral CTA — ZERO kicker, ZERO redundant pill */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 16,
                textAlign: 'center',
                opacity: ctaPop,
                transform: `translateY(${(1 - ctaPop) * 26}px)`,
              }}
            >
              <div
                style={{
                  fontSize: 82,
                  fontWeight: 900,
                  color: '#FFFFFF',
                  lineHeight: 1.18,
                  textShadow: '0 8px 36px rgba(0,0,0,0.98)',
                }}
              >
                <span
                  style={{
                    color: ANC_THEME.antiMint,
                    textShadow: `0 0 38px rgba(46,230,166,0.75), 0 6px 24px rgba(0,0,0,0.98)`,
                  }}
                >
                  «انکر»
                </span>{' '}
                رو
                <br />
                کامنت کن!
              </div>

              <div
                style={{
                  fontSize: 30,
                  fontWeight: 700,
                  color: '#CBD5E1',
                  textShadow: '0 4px 18px rgba(0,0,0,0.96)',
                }}
              >
                قیمت و لینک نسخه اصلی در دایرکت
              </div>
            </div>

            {/* Clean Brand Mark + Gentle Downward Arrow */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 20,
              }}
            >
              {MEDIA_OVERRIDES.useBrandLogoImage ? (
                <Img
                  src={staticFile(MEDIA_OVERRIDES.brandLogoFile)}
                  style={{ height: 96, objectFit: 'contain' }}
                />
              ) : (
                <LtrSpan
                  style={{
                    fontSize: 52,
                    fontWeight: 900,
                    color: '#FFFFFF',
                    letterSpacing: '0.03em',
                    opacity: ctaPop,
                    textShadow: '0 8px 32px rgba(0,0,0,0.98)',
                  }}
                >
                  Anker R50i NC
                </LtrSpan>
              )}

              {!sentDone ? (
                <div style={{ transform: `translateY(${arrowBounceY}px)`, opacity: 0.85 }}>
                  <svg width={44} height={44} viewBox="0 0 44 44">
                    <path
                      d="M 10 14 L 22 28 L 34 14"
                      fill="none"
                      stroke={ANC_THEME.antiMint}
                      strokeWidth={4.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{ filter: `drop-shadow(0 0 12px ${ANC_THEME.antiMint})` }}
                    />
                  </svg>
                </div>
              ) : null}
            </div>

            {/* Authentic White Instagram Reels Comment Composer Bar */}
            <div
              style={{
                width: '100%',
                height: 112,
                borderRadius: 99,
                backgroundColor: '#FFFFFF',
                boxShadow:
                  '0 24px 64px rgba(0,0,0,0.72), 0 0 0 2px rgba(255,255,255,0.45)',
                padding: '0 18px 0 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 20,
                opacity: barEnter,
                transform: `translateY(${(1 - barEnter) * 90}px)`,
              }}
            >
              <div
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: '50%',
                  background:
                    'linear-gradient(135deg, #F58529 0%, #DD2A7B 50%, #8134AF 100%)',
                  padding: 3.5,
                  flexShrink: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    borderRadius: '50%',
                    overflow: 'hidden',
                    border: '2px solid #FFFFFF',
                  }}
                >
                  <Img
                    src={ANC_STUDIO_MEDIA.reelViewerAvatar}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: 'center top',
                    }}
                  />
                </div>
              </div>

              <div
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  fontSize: 40,
                  fontWeight: 900,
                  color: '#0F172A',
                  minHeight: 54,
                }}
              >
                {typedText ? (
                  <span>{typedText}</span>
                ) : (
                  <span style={{ color: '#94A3B8', fontWeight: 600, fontSize: 32 }}>
                    کامنت بنویسید...
                  </span>
                )}
                {showCaret ? (
                  <span
                    style={{
                      display: 'inline-block',
                      width: 3.5,
                      height: 44,
                      backgroundColor: '#0095F6',
                      marginRight: 5,
                      borderRadius: 2,
                    }}
                  />
                ) : null}
              </div>

              <div
                style={{
                  width: 78,
                  height: 78,
                  borderRadius: '50%',
                  backgroundColor: sentDone ? ANC_THEME.antiMint : '#0095F6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  transform: `scale(${sendPulseScale})`,
                  boxShadow: sentDone
                    ? `0 8px 28px rgba(46,230,166,0.65)`
                    : '0 8px 24px rgba(0,149,246,0.5)',
                }}
              >
                <svg width={34} height={34} viewBox="0 0 24 24" fill="none">
                  {sentDone ? (
                    <path
                      d="M5 13l4 4L19 7"
                      stroke="#05070C"
                      strokeWidth={3.2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  ) : (
                    <path
                      d="M12 19V5M12 5L6 11M12 5L18 11"
                      stroke="#FFFFFF"
                      strokeWidth={3}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}
                </svg>
              </div>
            </div>
          </SafeStage>
        </>
      ) : null}
    </AbsoluteFill>
  );
};
