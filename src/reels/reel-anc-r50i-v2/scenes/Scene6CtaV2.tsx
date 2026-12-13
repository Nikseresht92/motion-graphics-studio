import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { LtrSpan } from '../../reel-anc-r50i/components/LtrSpan';
import { ANC_THEME, KEY_FRAMES, TIMELINE } from '../../reel-anc-r50i/cues';
import { computeTypedComment } from '../../reel-anc-r50i/math';
import { V2_PALETTE } from '../timings';
import {
  CutFlashV2,
  SafeStageV2,
  getCutV2,
  getShakeV2,
} from '../components/PureMotionKit';
import { SculptedEarbudSvg } from '../components/VectorHardware';

/**
 * Scene 6 V2 (1260..1500) — Titanium Verification Vault & High-Conversion Viral CTA:
 *  - 6A (1260..1410): Single persistent 3D-perspective sculpted titanium vector iPhone 16 Pro
 *    with sweeping metallic/glass sheen and rotating volumetric Bluetooth radar sector:
 *      • 1260..1320 (Fake): Soundcore search fails -> crimson X + `دستگاه شناسایی نشد!`
 *      • 1320..1410 (Original): Emerald verification aurora + symmetrical floating vector buds
 *        with dynamic specular highlights + animated checkmark + `L 100% · R 100% · CASE 95%`.
 *  - 6B (1410..1500): Minimal volumetric silence emblem, viral `«انکر» رو کامنت کن!` CTA, and
 *    crisp white native Instagram comment bar with shimmer sweep upon send (`f=1436..1500`).
 */
export const Scene6CtaV2: React.FC = () => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const globalFrame = TIMELINE.scene6.from + localFrame;

  const isCta = globalFrame >= TIMELINE.s6B.from;
  const isAuthentic = globalFrame >= KEY_FRAMES.s6PhoneSlide;

  const cut = getCutV2(localFrame, TIMELINE.scene6.durationInFrames, {
    entry: 'zoom',
    skipExit: true,
  });

  // ---- 6A: Single Persistent 3D Titanium iPhone Fail -> Pass ----
  const phoneEnter = spring({
    frame: localFrame,
    fps,
    config: { damping: 15, stiffness: 150, mass: 0.85 },
  });
  const fakeRejectShake = getShakeV2(globalFrame, TIMELINE.s6A.from + 22, 10, 12);
  const authDt = Math.max(0, globalFrame - KEY_FRAMES.s6PhoneSlide);
  const authSpring = isAuthentic
    ? spring({
        frame: authDt,
        fps,
        config: { damping: 14, stiffness: 180, mass: 0.75 },
      })
    : 0;
  const checkDraw = interpolate(authDt, [14, 34], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const phoneYaw =
    (1 - phoneEnter) * -14 + Math.sin(localFrame * 0.045) * 4.2 + (isAuthentic ? (1 - authSpring) * 10 : 0);
  const glassSheenX = -160 + ((localFrame * 7) % 680);

  // ---- 6B: Viral Comment Bar CTA (1410..1500) ----
  const ctaDt = Math.max(0, globalFrame - TIMELINE.s6B.from);
  const ctaEnter = spring({
    frame: ctaDt,
    fps,
    config: { damping: 15, stiffness: 185, mass: 0.75 },
  });
  const barSlide = interpolate(
    globalFrame,
    [TIMELINE.s6B.from, KEY_FRAMES.s6CommentEnterEnd],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const typed = computeTypedComment(globalFrame);
  const sendDt = globalFrame - KEY_FRAMES.s6SendPulse;
  const isSent = globalFrame >= KEY_FRAMES.s6SendPulse;
  const sendScale =
    sendDt >= 0 && sendDt < 14
      ? interpolate(sendDt, [0, 3, 8, 14], [1, 0.84, 1.14, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;
  const sentConfirm = isSent
    ? spring({
        frame: sendDt,
        fps,
        config: { damping: 14, stiffness: 200, mass: 0.7 },
      })
    : 0;

  return (
    <AbsoluteFill
      style={{
        opacity: cut.opacity,
        transform: `translate(${cut.tx}px, ${cut.ty}px) scale(${cut.scale})`,
      }}
    >
      {!isCta ? (
        /* 6A: Single Persistent 3D Titanium Vector iPhone */
        <SafeStageV2
          style={{
            justifyContent: 'space-between',
            paddingTop: 18,
            paddingBottom: 24,
            perspective: 1200,
          }}
        >
          <div
            style={{
              textAlign: 'center',
              transform: `translateY(${(1 - phoneEnter) * -18}px)`,
              opacity: phoneEnter,
            }}
          >
            {!isAuthentic ? (
              <div
                style={{
                  fontSize: 56,
                  fontWeight: 900,
                  color: V2_PALETTE.noiseRed,
                  textShadow: `0 6px 26px ${V2_PALETTE.noiseRedGlow}`,
                }}
              >
                هشدار نسخه فیک
              </div>
            ) : (
              <div
                style={{
                  fontSize: 52,
                  fontWeight: 900,
                  color: V2_PALETTE.textPrimary,
                  textShadow: `0 6px 26px ${V2_PALETTE.antiMintGlow}`,
                }}
              >
                اصلی = اتصال به اپ{' '}
                <LtrSpan style={{ color: V2_PALETTE.antiMint }}>Soundcore</LtrSpan>
              </div>
            )}
          </div>

          {/* Sculpted 3D-Perspective Pure-Vector Titanium iPhone 16 Pro */}
          <div
            style={{
              position: 'relative',
              width: 468,
              height: 890,
              borderRadius: 64,
              padding: 14,
              background:
                'linear-gradient(145deg, #94A3B8 0%, #334155 24%, #1E293B 58%, #0F172A 100%)',
              boxShadow: isAuthentic
                ? `0 28px 84px rgba(0,0,0,0.78), 0 0 60px rgba(29,242,168,0.32)`
                : `0 28px 84px rgba(0,0,0,0.78), 0 0 50px rgba(255,59,92,0.26)`,
              transform: `translate(${isAuthentic ? 0 : fakeRejectShake.x}px, ${(1 - phoneEnter) * 70 + (isAuthentic ? 0 : fakeRejectShake.y)}px) rotateY(${phoneYaw}deg) scale(${0.92 + phoneEnter * 0.08})`,
              opacity: phoneEnter,
            }}
          >
            {/* OLED Inner Screen */}
            <div
              style={{
                position: 'relative',
                width: '100%',
                height: '100%',
                borderRadius: 52,
                backgroundColor: '#070B13',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '24px 28px 34px',
              }}
            >
              {/* Dynamic Screen Tonal Wash */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: isAuthentic
                    ? 'radial-gradient(85% 55% at 50% 24%, rgba(29,242,168,0.24) 0%, transparent 72%)'
                    : 'radial-gradient(85% 55% at 50% 24%, rgba(255,59,92,0.26) 0%, transparent 72%)',
                  pointerEvents: 'none',
                }}
              />

              {/* Sweeping Diagonal OLED Glass Specular Sheen */}
              <div
                style={{
                  position: 'absolute',
                  top: -80,
                  bottom: -80,
                  left: glassSheenX,
                  width: 96,
                  transform: 'rotate(20deg)',
                  background:
                    'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.08) 50%, transparent 100%)',
                  pointerEvents: 'none',
                  zIndex: 8,
                }}
              />

              {/* Dynamic Island + Soundcore App Header */}
              <div
                style={{
                  position: 'relative',
                  zIndex: 2,
                  width: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 20,
                }}
              >
                <div
                  style={{
                    width: 122,
                    height: 30,
                    borderRadius: 99,
                    backgroundColor: '#000000',
                    border: '1px solid rgba(255,255,255,0.1)',
                  }}
                />
                <div
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    direction: 'ltr',
                    padding: '0 6px',
                  }}
                >
                  <span
                    style={{
                      fontSize: 28,
                      fontWeight: 900,
                      color: V2_PALETTE.textPrimary,
                      letterSpacing: '-0.02em',
                    }}
                  >
                    soundcore
                  </span>
                  <span
                    style={{
                      fontSize: 18,
                      fontWeight: 800,
                      color: isAuthentic ? V2_PALETTE.antiMint : V2_PALETTE.noiseRed,
                      letterSpacing: '0.06em',
                    }}
                  >
                    {isAuthentic ? 'CONNECTED' : 'FAILED'}
                  </span>
                </div>
              </div>

              {/* Center Volumetric Bluetooth Radar + Vector Hardware Status */}
              <div
                style={{
                  position: 'relative',
                  zIndex: 2,
                  width: 360,
                  height: 390,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <svg
                  width={360}
                  height={360}
                  viewBox="0 0 360 360"
                  style={{ position: 'absolute', inset: '15px 0 0 0' }}
                >
                  <defs>
                    <linearGradient id="v2RadarBeam" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop
                        offset="0%"
                        stopColor={isAuthentic ? V2_PALETTE.antiMint : V2_PALETTE.noiseRed}
                        stopOpacity="0.32"
                      />
                      <stop
                        offset="100%"
                        stopColor={isAuthentic ? V2_PALETTE.antiMint : V2_PALETTE.noiseRed}
                        stopOpacity="0"
                      />
                    </linearGradient>
                  </defs>

                  {/* Rotating Volumetric Radar Sweep Sector */}
                  <g transform={`rotate(${localFrame * 4.5} 180 180)`}>
                    <path
                      d="M 180 180 L 180 28 A 152 152 0 0 1 312 104 Z"
                      fill="url(#v2RadarBeam)"
                    />
                  </g>

                  {[0, 1, 2].map((idx) => {
                    const p = ((localFrame * 1.4 + idx * 32) % 96) / 96;
                    return (
                      <circle
                        key={idx}
                        cx={180}
                        cy={180}
                        r={64 + p * 108}
                        fill="none"
                        stroke={isAuthentic ? V2_PALETTE.antiMint : V2_PALETTE.noiseRed}
                        strokeWidth={2}
                        opacity={(1 - p) * 0.54}
                      />
                    );
                  })}
                </svg>

                {!isAuthentic ? (
                  /* FAKE PHASE: Dimmed grayscale silhouette + sharp crimson X */
                  <div
                    style={{
                      position: 'relative',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <div style={{ opacity: 0.28, filter: 'grayscale(100%)' }}>
                      <SculptedEarbudSvg
                        width={210}
                        height={284}
                        rimLeftColor="#64748B"
                        rimRightColor="#64748B"
                      />
                    </div>
                    <svg
                      width={160}
                      height={160}
                      viewBox="0 0 160 160"
                      style={{ position: 'absolute' }}
                    >
                      <circle
                        cx={80}
                        cy={80}
                        r={66}
                        fill="rgba(255,59,92,0.18)"
                        stroke={V2_PALETTE.noiseRed}
                        strokeWidth={6}
                      />
                      <path
                        d="M 54 54 L 106 106 M 106 54 L 54 106"
                        stroke={V2_PALETTE.noiseRed}
                        strokeWidth={11}
                        strokeLinecap="round"
                        style={{ filter: `drop-shadow(0 0 16px ${V2_PALETTE.noiseRed})` }}
                      />
                    </svg>
                  </div>
                ) : (
                  /* ORIGINAL PHASE: Symmetrical floating vector R50i NC pair + emerald checkmark */
                  <div
                    style={{
                      position: 'relative',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 10,
                      transform: `scale(${0.86 + authSpring * 0.14})`,
                      opacity: authSpring,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 8,
                        transform: `translateY(${Math.sin(authDt * 0.1) * 6}px)`,
                      }}
                    >
                      <SculptedEarbudSvg
                        width={150}
                        height={202}
                        rimLeftColor={V2_PALETTE.antiMint}
                        rimRightColor="#94A3B8"
                        specularPhase={(authDt * 0.015) % 1}
                        mirror
                      />
                      <SculptedEarbudSvg
                        width={150}
                        height={202}
                        rimLeftColor="#94A3B8"
                        rimRightColor={V2_PALETTE.antiMint}
                        specularPhase={(authDt * 0.015 + 0.35) % 1}
                      />
                    </div>

                    <svg
                      width={86}
                      height={86}
                      viewBox="0 0 86 86"
                      style={{
                        marginTop: -24,
                        filter: `drop-shadow(0 0 20px ${V2_PALETTE.antiMint})`,
                      }}
                    >
                      <circle cx={43} cy={43} r={38} fill={V2_PALETTE.antiMint} />
                      <path
                        d="M 26 44 L 38 56 L 62 30"
                        fill="none"
                        stroke="#06120E"
                        strokeWidth={7}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeDasharray={64}
                        strokeDashoffset={64 * (1 - checkDraw)}
                      />
                    </svg>
                  </div>
                )}
              </div>

              {/* Bottom In-App Verification Card */}
              <div
                style={{
                  position: 'relative',
                  zIndex: 2,
                  width: '100%',
                  padding: '22px 20px',
                  borderRadius: 24,
                  backgroundColor: isAuthentic
                    ? 'rgba(29,242,168,0.12)'
                    : 'rgba(255,59,92,0.12)',
                  border: `1.5px solid ${isAuthentic ? 'rgba(29,242,168,0.48)' : 'rgba(255,59,92,0.48)'}`,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 10,
                  textAlign: 'center',
                }}
              >
                {!isAuthentic ? (
                  <>
                    <div
                      style={{
                        fontSize: 30,
                        fontWeight: 900,
                        color: V2_PALETTE.noiseRed,
                      }}
                    >
                      دستگاه شناسایی نشد!
                    </div>
                    <LtrSpan
                      style={{
                        fontSize: 20,
                        fontWeight: 700,
                        color: V2_PALETTE.textMuted,
                        fontFamily: ANC_THEME.monoFamily,
                        letterSpacing: '0.06em',
                      }}
                    >
                      DEVICE NOT FOUND
                    </LtrSpan>
                  </>
                ) : (
                  <>
                    <div
                      style={{
                        fontSize: 29,
                        fontWeight: 900,
                        color: V2_PALETTE.antiMint,
                      }}
                    >
                      اتصال رسمی تأیید شد
                    </div>
                    <LtrSpan
                      style={{
                        fontSize: 21,
                        fontWeight: 800,
                        color: V2_PALETTE.textPrimary,
                        fontFamily: ANC_THEME.monoFamily,
                        letterSpacing: '0.02em',
                      }}
                    >
                      L 100% · R 100% · CASE 95%
                    </LtrSpan>
                  </>
                )}
              </div>
            </div>
          </div>
        </SafeStageV2>
      ) : (
        /* 6B (1410..1500): High-Conversion Pure-Vector Viral Instagram Comment CTA */
        <SafeStageV2
          style={{
            justifyContent: 'center',
            gap: 54,
            opacity: ctaEnter,
            transform: `scale(${0.94 + ctaEnter * 0.06})`,
          }}
        >
          {/* Minimalist Rotating Acoustic Silence Brand Emblem + Wordmark */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 24,
            }}
          >
            <svg width={196} height={196} viewBox="0 0 196 196" style={{ overflow: 'visible' }}>
              <g transform={`rotate(${ctaDt * 0.9} 98 98)`}>
                <circle
                  cx={98}
                  cy={98}
                  r={88}
                  fill="none"
                  stroke={V2_PALETTE.antiMint}
                  strokeWidth={2.5}
                  strokeDasharray="18 22"
                  opacity={0.78}
                />
              </g>
              <g transform={`rotate(${-ctaDt * 0.6} 98 98)`}>
                <circle
                  cx={98}
                  cy={98}
                  r={72}
                  fill="none"
                  stroke="rgba(255,255,255,0.22)"
                  strokeWidth={1.5}
                  strokeDasharray="8 16"
                />
              </g>
              <circle
                cx={98}
                cy={98}
                r={58}
                fill="rgba(29,242,168,0.12)"
                stroke="rgba(29,242,168,0.5)"
                strokeWidth={2}
              />
              <line
                x1={52}
                y1={98}
                x2={144}
                y2={98}
                stroke={V2_PALETTE.antiMint}
                strokeWidth={6}
                strokeLinecap="round"
                style={{ filter: `drop-shadow(0 0 16px ${V2_PALETTE.antiMint})` }}
              />
              <circle cx={98} cy={98} r={7.5} fill="#FFFFFF" />
            </svg>

            <div
              style={{
                fontSize: 40,
                fontWeight: 900,
                color: V2_PALETTE.textMuted,
                letterSpacing: '0.04em',
              }}
            >
              <LtrSpan>
                Anker <span style={{ color: V2_PALETTE.antiMint }}>R50i NC</span>
              </LtrSpan>
            </div>
          </div>

          <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div
              style={{
                fontSize: 74,
                fontWeight: 900,
                lineHeight: 1.2,
                color: V2_PALETTE.textPrimary,
                textShadow: `0 8px 34px rgba(0,0,0,0.85)`,
              }}
            >
              <span
                style={{
                  color: V2_PALETTE.antiMint,
                  textShadow: `0 0 36px ${V2_PALETTE.antiMintGlow}`,
                }}
              >
                «انکر»
              </span>{' '}
              رو کامنت کن!
            </div>
            <div
              style={{
                fontSize: 32,
                fontWeight: 700,
                color: V2_PALETTE.textMuted,
              }}
            >
              قیمت و لینک خرید مستقیم برات ارسال می‌شه
            </div>
          </div>

          {/* Crisp White Native Instagram Reels Comment Composer Bar */}
          <div
            style={{
              width: 820,
              padding: '18px 22px',
              borderRadius: 99,
              backgroundColor: '#FFFFFF',
              boxShadow: '0 24px 64px rgba(0,0,0,0.62), 0 0 46px rgba(29,242,168,0.26)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 18,
              opacity: barSlide,
              transform: `translateY(${(1 - barSlide) * 48}px)`,
            }}
          >
            <svg width={64} height={64} viewBox="0 0 64 64" style={{ flexShrink: 0 }}>
              <defs>
                <linearGradient id="v2IgRing" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#F59E0B" />
                  <stop offset="50%" stopColor="#EC4899" />
                  <stop offset="100%" stopColor="#8B5CF6" />
                </linearGradient>
              </defs>
              <circle cx={32} cy={32} r={30} fill="none" stroke="url(#v2IgRing)" strokeWidth={3.5} />
              <circle cx={32} cy={32} r={24} fill="#0F172A" />
              <circle cx={32} cy={26} r={8.5} fill="#E2E8F0" />
              <path d="M 18 48 C 20 38 44 38 46 48" fill="#E2E8F0" />
            </svg>

            <div
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                fontSize: 38,
                fontWeight: 900,
                color: typed.text ? '#0F172A' : '#94A3B8',
                fontFamily: ANC_THEME.fontFamily,
              }}
            >
              <span>{typed.text || 'کامنت بنویس...'}</span>
              {!isSent && Math.floor(ctaDt / 6) % 2 === 0 ? (
                <span
                  style={{
                    display: 'inline-block',
                    width: 4,
                    height: 38,
                    marginRight: 6,
                    borderRadius: 2,
                    backgroundColor: '#0EA5E9',
                  }}
                />
              ) : null}
            </div>

            {/* Send Button -> Pulses & Morphs into Shimmering Mint Check */}
            <div
              style={{
                position: 'relative',
                overflow: 'hidden',
                height: 64,
                minWidth: isSent ? 156 : 112,
                padding: '0 24px',
                borderRadius: 99,
                backgroundColor: isSent ? V2_PALETTE.antiMint : '#0095F6',
                color: isSent ? '#06120E' : '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                fontSize: 28,
                fontWeight: 900,
                transform: `scale(${sendScale})`,
                boxShadow: isSent ? `0 0 26px ${V2_PALETTE.antiMintGlow}` : 'none',
              }}
            >
              {isSent ? (
                <>
                  {/* Optical light shimmer sweep on send confirmation */}
                  <div
                    style={{
                      position: 'absolute',
                      top: 0,
                      bottom: 0,
                      left: `${interpolate(sendDt, [0, 22], [-45, 130], {
                        extrapolateLeft: 'clamp',
                        extrapolateRight: 'clamp',
                      })}%`,
                      width: '36%',
                      background:
                        'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.6) 50%, transparent 100%)',
                      pointerEvents: 'none',
                    }}
                  />
                  <svg width={26} height={26} viewBox="0 0 26 26">
                    <path
                      d="M 5 13 L 11 19 L 21 7"
                      fill="none"
                      stroke="#06120E"
                      strokeWidth={3.8}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>ارسال شد</span>
                </>
              ) : (
                <span>ارسال</span>
              )}
            </div>
          </div>

          <div
            style={{
              height: 36,
              opacity: sentConfirm,
              transform: `translateY(${(1 - sentConfirm) * 12}px)`,
              fontSize: 26,
              fontWeight: 800,
              color: V2_PALETTE.antiMint,
            }}
          >
            دایرکتت رو چک کن ✓
          </div>
        </SafeStageV2>
      )}

      <CutFlashV2 opacity={cut.flash} color={isAuthentic ? V2_PALETTE.antiMint : V2_PALETTE.noiseRed} />
    </AbsoluteFill>
  );
};
