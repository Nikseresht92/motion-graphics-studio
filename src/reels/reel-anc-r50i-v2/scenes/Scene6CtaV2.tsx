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
 * Scene 6 V2 (1260..1500) — Smooth Verification Morph & Uncluttered Viral CTA:
 *  - 6A (1260..1410): Replaces abrupt 1-frame Fake -> Original cut at f=1320 with a smooth
 *    18-frame verification scanline morph (red warning dissolves smoothly into emerald Soundcore
 *    official authentication + balanced titanium iPhone scale with generous vertical breathing room).
 *  - 6B (1410..1500): AncV2SubtitleBar automatically hides during 6B so this final CTA screen stays
 *    razor-clean, high-contrast, and strictly centered inside Instagram's true right safe zone.
 */
export const Scene6CtaV2: React.FC = () => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const globalFrame = TIMELINE.scene6.from + localFrame;

  const isCta = globalFrame >= TIMELINE.s6B.from;

  const cut = getCutV2(localFrame, TIMELINE.scene6.durationInFrames, {
    entry: 'vaultFocus',
    skipExit: true,
  });

  // ---- 6A: Smooth Animated Fake -> Original Verification Transition ----
  const phoneEnter = spring({
    frame: localFrame,
    fps,
    config: { damping: 15, stiffness: 150, mass: 0.85 },
  });
  const fakeRejectShake = getShakeV2(globalFrame, TIMELINE.s6A.from + 22, 9, 11);

  // Smooth 18-frame verification transition centered around KEY_FRAMES.s6PhoneSlide (1320)
  const verifyProgress = interpolate(
    globalFrame,
    [KEY_FRAMES.s6PhoneSlide - 4, KEY_FRAMES.s6PhoneSlide + 14],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const fakeOpacity = interpolate(verifyProgress, [0, 0.55], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const origOpacity = interpolate(verifyProgress, [0.35, 1], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  // Glowing verification scan beam sweeping vertically down the OLED screen during transition
  const scanBeamOpacity = interpolate(verifyProgress, [0, 0.15, 0.85, 1], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const scanBeamY = interpolate(verifyProgress, [0, 1], [40, 760]);

  const authDt = Math.max(0, globalFrame - KEY_FRAMES.s6PhoneSlide);
  const authSpring =
    verifyProgress > 0.25
      ? spring({
          frame: authDt,
          fps,
          config: { damping: 14, stiffness: 180, mass: 0.75 },
        })
      : 0;
  const checkDraw = interpolate(authDt, [12, 32], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const isMostlyAuthentic = verifyProgress >= 0.5;
  const phoneYaw =
    (1 - phoneEnter) * -12 +
    Math.sin(localFrame * 0.045) * 4 +
    Math.sin(verifyProgress * Math.PI) * 9;
  const glassSheenX = -160 + ((localFrame * 6.5) % 660);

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
        /* 6A: Single Persistent 3D Titanium Vector iPhone with Smooth Scanline Verification */
        <SafeStageV2
          style={{
            justifyContent: 'space-between',
            paddingTop: 22,
            paddingBottom: 34,
            perspective: 1200,
          }}
        >
          {/* Smoothly crossfading top warning -> authentic headline */}
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: 78,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `translateY(${(1 - phoneEnter) * -16}px)`,
              opacity: phoneEnter,
            }}
          >
            <div
              style={{
                position: 'absolute',
                fontSize: 54,
                fontWeight: 900,
                color: V2_PALETTE.noiseRed,
                textShadow: `0 6px 26px ${V2_PALETTE.noiseRedGlow}`,
                opacity: fakeOpacity,
                transform: `translateY(${(1 - fakeOpacity) * -14}px)`,
              }}
            >
              هشدار نسخه فیک
            </div>
            <div
              style={{
                position: 'absolute',
                fontSize: 48,
                fontWeight: 900,
                color: V2_PALETTE.textPrimary,
                textShadow: `0 6px 26px ${V2_PALETTE.antiMintGlow}`,
                opacity: origOpacity,
                transform: `translateY(${(1 - origOpacity) * 14}px)`,
              }}
            >
              اصلی = اتصال به اپ{' '}
              <LtrSpan style={{ color: V2_PALETTE.antiMint }}>Soundcore</LtrSpan>
            </div>
          </div>

          {/* Sculpted 3D-Perspective Pure-Vector Titanium iPhone (Balanced scale with breathing room) */}
          <div
            style={{
              position: 'relative',
              width: 448,
              height: 836,
              borderRadius: 60,
              padding: 13,
              background:
                'linear-gradient(145deg, #94A3B8 0%, #334155 24%, #1E293B 58%, #0F172A 100%)',
              boxShadow: `0 28px 80px rgba(0,0,0,0.78), 0 0 ${48 + verifyProgress * 14}px rgba(${Math.round(interpolate(verifyProgress, [0, 1], [255, 16]))},${Math.round(interpolate(verifyProgress, [0, 1], [69, 232]))},${Math.round(interpolate(verifyProgress, [0, 1], [87, 154]))},0.3)`,
              transform: `translate(${fakeOpacity * fakeRejectShake.x}px, ${(1 - phoneEnter) * 64 + fakeOpacity * fakeRejectShake.y}px) rotateY(${phoneYaw}deg) scale(${0.92 + phoneEnter * 0.08})`,
              opacity: phoneEnter,
            }}
          >
            {/* OLED Inner Screen */}
            <div
              style={{
                position: 'relative',
                width: '100%',
                height: '100%',
                borderRadius: 48,
                backgroundColor: '#070B13',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '22px 26px 30px',
              }}
            >
              {/* Smoothly Crossfading Red -> Emerald Tonal Screen Wash */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background:
                    'radial-gradient(85% 55% at 50% 24%, rgba(255,69,87,0.26) 0%, transparent 72%)',
                  opacity: 1 - verifyProgress,
                  pointerEvents: 'none',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background:
                    'radial-gradient(85% 55% at 50% 24%, rgba(16,232,154,0.24) 0%, transparent 72%)',
                  opacity: verifyProgress,
                  pointerEvents: 'none',
                }}
              />

              {/* Emerald Optical Verification Scan Beam sweeping during Fake -> Original morph */}
              {scanBeamOpacity > 0.01 ? (
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    top: scanBeamY,
                    height: 6,
                    background: `linear-gradient(90deg, transparent 0%, ${V2_PALETTE.antiMint} 30%, #FFFFFF 50%, ${V2_PALETTE.antiMint} 70%, transparent 100%)`,
                    boxShadow: `0 0 28px ${V2_PALETTE.antiMint}, 0 0 12px #FFFFFF`,
                    opacity: scanBeamOpacity,
                    pointerEvents: 'none',
                    zIndex: 12,
                  }}
                />
              ) : null}

              {/* Sweeping Diagonal OLED Glass Specular Sheen */}
              <div
                style={{
                  position: 'absolute',
                  top: -80,
                  bottom: -80,
                  left: glassSheenX,
                  width: 92,
                  transform: 'rotate(20deg)',
                  background:
                    'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.07) 50%, transparent 100%)',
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
                  gap: 18,
                }}
              >
                <div
                  style={{
                    width: 118,
                    height: 28,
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
                      fontSize: 26,
                      fontWeight: 900,
                      color: V2_PALETTE.textPrimary,
                      letterSpacing: '-0.02em',
                    }}
                  >
                    soundcore
                  </span>
                  <span
                    style={{
                      fontSize: 17,
                      fontWeight: 800,
                      color: isMostlyAuthentic ? V2_PALETTE.antiMint : V2_PALETTE.noiseRed,
                      letterSpacing: '0.06em',
                    }}
                  >
                    {isMostlyAuthentic ? 'CONNECTED' : 'FAILED'}
                  </span>
                </div>
              </div>

              {/* Center Volumetric Bluetooth Radar + Smoothly Morphing Hardware Status */}
              <div
                style={{
                  position: 'relative',
                  zIndex: 2,
                  width: 344,
                  height: 360,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <svg
                  width={344}
                  height={344}
                  viewBox="0 0 360 360"
                  style={{ position: 'absolute', inset: '8px 0 0 0' }}
                >
                  <defs>
                    <linearGradient id="v2RadarBeam" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop
                        offset="0%"
                        stopColor={isMostlyAuthentic ? V2_PALETTE.antiMint : V2_PALETTE.noiseRed}
                        stopOpacity="0.3"
                      />
                      <stop
                        offset="100%"
                        stopColor={isMostlyAuthentic ? V2_PALETTE.antiMint : V2_PALETTE.noiseRed}
                        stopOpacity="0"
                      />
                    </linearGradient>
                  </defs>

                  <g transform={`rotate(${localFrame * 4.2} 180 180)`}>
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
                        r={62 + p * 106}
                        fill="none"
                        stroke={isMostlyAuthentic ? V2_PALETTE.antiMint : V2_PALETTE.noiseRed}
                        strokeWidth={1.8}
                        opacity={(1 - p) * 0.52}
                      />
                    );
                  })}
                </svg>

                {/* FAKE LAYER (smoothly fades out) */}
                {fakeOpacity > 0.01 ? (
                  <div
                    style={{
                      position: 'absolute',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      opacity: fakeOpacity,
                      transform: `scale(${0.92 + fakeOpacity * 0.08})`,
                    }}
                  >
                    <div style={{ opacity: 0.28, filter: 'grayscale(100%)' }}>
                      <SculptedEarbudSvg
                        width={198}
                        height={268}
                        rimLeftColor="#64748B"
                        rimRightColor="#64748B"
                      />
                    </div>
                    <svg
                      width={150}
                      height={150}
                      viewBox="0 0 160 160"
                      style={{ position: 'absolute' }}
                    >
                      <circle
                        cx={80}
                        cy={80}
                        r={64}
                        fill="rgba(255,69,87,0.18)"
                        stroke={V2_PALETTE.noiseRed}
                        strokeWidth={5.5}
                      />
                      <path
                        d="M 54 54 L 106 106 M 106 54 L 54 106"
                        stroke={V2_PALETTE.noiseRed}
                        strokeWidth={10.5}
                        strokeLinecap="round"
                        style={{ filter: `drop-shadow(0 0 15px ${V2_PALETTE.noiseRed})` }}
                      />
                    </svg>
                  </div>
                ) : null}

                {/* ORIGINAL LAYER (smoothly scales & fades in) */}
                {origOpacity > 0.01 ? (
                  <div
                    style={{
                      position: 'absolute',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 8,
                      transform: `scale(${0.86 + authSpring * 0.14})`,
                      opacity: origOpacity,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 6,
                        transform: `translateY(${Math.sin(authDt * 0.1) * 5}px)`,
                      }}
                    >
                      <SculptedEarbudSvg
                        width={144}
                        height={194}
                        rimLeftColor={V2_PALETTE.antiMint}
                        rimRightColor="#94A3B8"
                        specularPhase={(authDt * 0.015) % 1}
                        mirror
                      />
                      <SculptedEarbudSvg
                        width={144}
                        height={194}
                        rimLeftColor="#94A3B8"
                        rimRightColor={V2_PALETTE.antiMint}
                        specularPhase={(authDt * 0.015 + 0.35) % 1}
                      />
                    </div>

                    <svg
                      width={82}
                      height={82}
                      viewBox="0 0 86 86"
                      style={{
                        marginTop: -22,
                        filter: `drop-shadow(0 0 18px ${V2_PALETTE.antiMint})`,
                      }}
                    >
                      <circle cx={43} cy={43} r={37} fill={V2_PALETTE.antiMint} />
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
                ) : null}
              </div>

              {/* Bottom In-App Verification Card (smoothly transitions border/tint & text) */}
              <div
                style={{
                  position: 'relative',
                  zIndex: 2,
                  width: '100%',
                  minHeight: 112,
                  padding: '20px 18px',
                  borderRadius: 22,
                  backgroundColor: isMostlyAuthentic
                    ? 'rgba(16,232,154,0.12)'
                    : 'rgba(255,69,87,0.12)',
                  border: `1.5px solid ${isMostlyAuthentic ? 'rgba(16,232,154,0.48)' : 'rgba(255,69,87,0.48)'}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                }}
              >
                {fakeOpacity > 0.01 ? (
                  <div
                    style={{
                      position: 'absolute',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 8,
                      opacity: fakeOpacity,
                    }}
                  >
                    <div
                      style={{
                        fontSize: 28,
                        fontWeight: 900,
                        color: V2_PALETTE.noiseRed,
                      }}
                    >
                      دستگاه شناسایی نشد!
                    </div>
                    <LtrSpan
                      style={{
                        fontSize: 19,
                        fontWeight: 700,
                        color: V2_PALETTE.textMuted,
                        fontFamily: ANC_THEME.monoFamily,
                        letterSpacing: '0.06em',
                      }}
                    >
                      DEVICE NOT FOUND
                    </LtrSpan>
                  </div>
                ) : null}

                {origOpacity > 0.01 ? (
                  <div
                    style={{
                      position: 'absolute',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 8,
                      opacity: origOpacity,
                    }}
                  >
                    <div
                      style={{
                        fontSize: 27,
                        fontWeight: 900,
                        color: V2_PALETTE.antiMint,
                      }}
                    >
                      اتصال رسمی تأیید شد
                    </div>
                    <LtrSpan
                      style={{
                        fontSize: 20,
                        fontWeight: 800,
                        color: V2_PALETTE.textPrimary,
                        fontFamily: ANC_THEME.monoFamily,
                        letterSpacing: '0.02em',
                      }}
                    >
                      L 100% · R 100% · CASE 95%
                    </LtrSpan>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </SafeStageV2>
      ) : (
        /* 6B (1410..1500): Uncluttered High-Conversion CTA (Subtitles automatically hidden in 6B) */
        <SafeStageV2
          style={{
            justifyContent: 'center',
            gap: 50,
            paddingTop: 32,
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
              gap: 22,
            }}
          >
            <svg width={186} height={186} viewBox="0 0 196 196" style={{ overflow: 'visible' }}>
              <g transform={`rotate(${ctaDt * 0.9} 98 98)`}>
                <circle
                  cx={98}
                  cy={98}
                  r={88}
                  fill="none"
                  stroke={V2_PALETTE.antiMint}
                  strokeWidth={2.4}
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
                fill="rgba(16,232,154,0.12)"
                stroke="rgba(16,232,154,0.48)"
                strokeWidth={2}
              />
              <line
                x1={52}
                y1={98}
                x2={144}
                y2={98}
                stroke={V2_PALETTE.antiMint}
                strokeWidth={5.5}
                strokeLinecap="round"
                style={{ filter: `drop-shadow(0 0 14px ${V2_PALETTE.antiMint})` }}
              />
              <circle cx={98} cy={98} r={7} fill="#FFFFFF" />
            </svg>

            <div
              style={{
                fontSize: 38,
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
                fontSize: 70,
                fontWeight: 900,
                lineHeight: 1.2,
                color: V2_PALETTE.textPrimary,
                textShadow: '0 8px 34px rgba(0,0,0,0.85)',
              }}
            >
              <span
                style={{
                  color: V2_PALETTE.antiMint,
                  textShadow: `0 0 34px ${V2_PALETTE.antiMintGlow}`,
                }}
              >
                «انکر»
              </span>{' '}
              رو کامنت کن!
            </div>
            <div
              style={{
                fontSize: 30,
                fontWeight: 700,
                color: V2_PALETTE.textMuted,
              }}
            >
              قیمت و لینک خرید مستقیم برات ارسال می‌شه
            </div>
          </div>

          {/* Crisp White Native Instagram Reels Comment Composer Bar strictly inside V2_SAFE_ZONE */}
          <div
            style={{
              width: 780,
              padding: '16px 20px',
              borderRadius: 99,
              backgroundColor: '#FFFFFF',
              boxShadow: '0 24px 62px rgba(0,0,0,0.62), 0 0 42px rgba(16,232,154,0.24)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
              opacity: barSlide,
              transform: `translateY(${(1 - barSlide) * 44}px)`,
            }}
          >
            <svg width={60} height={60} viewBox="0 0 64 64" style={{ flexShrink: 0 }}>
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
                fontSize: 36,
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
                    height: 36,
                    marginRight: 6,
                    borderRadius: 2,
                    backgroundColor: '#0EA5E9',
                  }}
                />
              ) : null}
            </div>

            <div
              style={{
                position: 'relative',
                overflow: 'hidden',
                height: 60,
                minWidth: isSent ? 150 : 108,
                padding: '0 22px',
                borderRadius: 99,
                backgroundColor: isSent ? V2_PALETTE.antiMint : '#0095F6',
                color: isSent ? '#06120E' : '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                fontSize: 27,
                fontWeight: 900,
                transform: `scale(${sendScale})`,
                boxShadow: isSent ? `0 0 24px ${V2_PALETTE.antiMintGlow}` : 'none',
              }}
            >
              {isSent ? (
                <>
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
                  <svg width={24} height={24} viewBox="0 0 26 26">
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

      <CutFlashV2 opacity={cut.flash} color={isMostlyAuthentic ? V2_PALETTE.antiMint : V2_PALETTE.noiseRed} />
    </AbsoluteFill>
  );
};
