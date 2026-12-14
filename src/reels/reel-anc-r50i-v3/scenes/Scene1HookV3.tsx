import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DaylightR50iEarbudSvg } from '../components/SwissHardware';
import {
  InkStamp,
  SwissSafeStage,
  buildSwissWaveAreaPath,
  buildSwissWavePath,
} from '../components/SwissMotionKit';
import { ANC_THEME, KEY_FRAMES, V3_PALETTE } from '../timings';

/**
 * Scene 1 (0..150): Scroll-Stopping Macro Earbud Hook + Real Audio-Vacuum Silence Drop
 * - Frame 0 instant clarity: Giant matte-black R50i NC Earbud trembling inside a full-bleed storm of chaotic vermilion shockwaves
 * - Zero boxy PowerPoint frame & zero text repetition with subtitles!
 * - At f=132 (s1Collide): Camera impact recoil + full-bleed eucalyptus silence vacuum + razor-flat emerald horizon (synced to BGM level=0!)
 */
export const Scene1HookV3: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Dynamic opening punch-in (0..18) + subtle steady zoom push toward collision
  const openPunch = interpolate(frame, [0, 16], [1.22, 1.0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const steadyPush = interpolate(frame, [16, KEY_FRAMES.s1Collide], [1.0, 1.05], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Brush mark highlight at f=55
  const markSweep = spring({
    frame: Math.max(0, frame - KEY_FRAMES.s1HighlightWord),
    fps,
    config: { damping: 14, stiffness: 260, mass: 0.65 },
  });

  // Phase 1B (90..132): Opposing emerald anti-wave rushes in
  const antiWaveIn = interpolate(frame, [88, 108], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Vacuum silence snap at f=132 (s1Collide)
  const cancelProgress = spring({
    frame: Math.max(0, frame - KEY_FRAMES.s1Collide),
    fps,
    config: { damping: 14, stiffness: 260, mass: 0.68 },
  });

  const isSilenced = frame >= KEY_FRAMES.s1Collide;

  // Impact recoil punch right at f=132
  const impactRecoil = isSilenced
    ? interpolate(cancelProgress, [0, 0.35, 1], [0.95, 1.04, 1.0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 1;

  // Earbud vibration tremor before silence lock (freezes dead-still at f=132!)
  const tremorX = isSilenced
    ? 0
    : Math.sin(frame * 2.1) *
      interpolate(frame, [0, 90, 131], [7, 8.5, 2], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
  const tremorRot = isSilenced ? 0 : Math.cos(frame * 1.7) * 2.2;

  const noiseAmp = interpolate(cancelProgress, [0, 1], [110, 0]);
  const antiAmp = antiWaveIn * interpolate(cancelProgress, [0, 1], [110, 0]);
  const waveShift = interpolate(frame, [90, KEY_FRAMES.s1Collide], [88, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const liveDb = Math.round(
    isSilenced
      ? interpolate(cancelProgress, [0, 1], [82, 0])
      : 82 + Math.sin(frame * 0.72) * 8 + Math.cos(frame * 1.4) * 4
  );

  const fullW = 1080;
  const waveY = 830;

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      {/* FULL-BLEED ATMOSPHERIC BACKGROUND WASH (Edge-to-Edge Pattern Presence!) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: isSilenced
            ? `radial-gradient(circle at 46% 45%, rgba(10, 135, 92, ${(cancelProgress * 0.2).toFixed(3)}) 0%, rgba(244, 240, 232, 0) 68%)`
            : `radial-gradient(circle at 46% 45%, rgba(226, 59, 45, 0.16) 0%, rgba(244, 240, 232, 0) 64%)`,
          pointerEvents: 'none',
        }}
      />

      {/* FULL-BLEED EDGE-TO-EDGE SILK ACOUSTIC WAVE STORM BEHIND THE HERO EARBUD */}
      <svg
        width={fullW}
        height={1920}
        viewBox={`0 0 ${fullW} 1920`}
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
        }}
      >
        <defs>
          <linearGradient id="v3-hook-red-fill" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={V3_PALETTE.vermilion} stopOpacity="0.34" />
            <stop offset="100%" stopColor={V3_PALETTE.vermilion} stopOpacity="0.01" />
          </linearGradient>
          <linearGradient id="v3-hook-teal-fill" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor={V3_PALETTE.teal} stopOpacity="0.34" />
            <stop offset="100%" stopColor={V3_PALETTE.teal} stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {/* Violent pulsing chaos rings around earbud before silence */}
        {!isSilenced &&
          [0, 1, 2, 3].map((idx) => {
            const t = (frame * 0.032 + idx * 0.25) % 1;
            const r = 135 + t * 340;
            return (
              <circle
                key={idx}
                cx={496}
                cy={waveY}
                r={r}
                fill="none"
                stroke={V3_PALETTE.vermilion}
                strokeWidth={interpolate(t, [0, 1], [4.5, 1])}
                opacity={(1 - t) * 0.45}
              />
            );
          })}

        {/* Chaotic Vermilion Noise Ribbons */}
        {(!isSilenced || cancelProgress < 0.95) && (
          <g opacity={1 - cancelProgress * 0.92}>
            <path
              d={buildSwissWaveAreaPath({
                width: fullW,
                centerY: waveY - waveShift * (1 - cancelProgress),
                amplitude: noiseAmp,
                cycles: 3.4,
                phase: frame * 0.28,
                harmonics: 0.42,
                points: 120,
                envelope: false,
              })}
              fill="url(#v3-hook-red-fill)"
            />
            <path
              d={buildSwissWavePath({
                width: fullW,
                centerY: waveY - waveShift * (1 - cancelProgress),
                amplitude: noiseAmp * 0.62,
                cycles: 4.6,
                phase: frame * 0.36 + 1.2,
                harmonics: 0.28,
                points: 120,
                envelope: false,
              })}
              fill="none"
              stroke={V3_PALETTE.vermilion}
              strokeWidth="2.8"
              opacity="0.48"
            />
            <path
              d={buildSwissWavePath({
                width: fullW,
                centerY: waveY - waveShift * (1 - cancelProgress),
                amplitude: noiseAmp,
                cycles: 3.4,
                phase: frame * 0.28,
                harmonics: 0.42,
                points: 120,
                envelope: false,
              })}
              fill="none"
              stroke={V3_PALETTE.vermilion}
              strokeWidth="6"
            />
          </g>
        )}

        {/* Opposing Forest-Teal Inverted Anti-Wave */}
        {antiWaveIn > 0.02 && (!isSilenced || cancelProgress < 0.95) && (
          <g opacity={antiWaveIn * (1 - cancelProgress * 0.92)}>
            <path
              d={buildSwissWaveAreaPath({
                width: fullW,
                centerY: waveY + waveShift * (1 - cancelProgress),
                amplitude: antiAmp,
                cycles: 3.4,
                phase: frame * 0.28,
                inverted: true,
                harmonics: 0.42 * (1 - cancelProgress),
                points: 120,
                envelope: false,
              })}
              fill="url(#v3-hook-teal-fill)"
            />
            <path
              d={buildSwissWavePath({
                width: fullW,
                centerY: waveY + waveShift * (1 - cancelProgress),
                amplitude: antiAmp,
                cycles: 3.4,
                phase: frame * 0.28,
                inverted: true,
                harmonics: 0.42 * (1 - cancelProgress),
                points: 120,
                envelope: false,
              })}
              fill="none"
              stroke={V3_PALETTE.teal}
              strokeWidth="6"
            />
          </g>
        )}

        {/* Razor-Flat Emerald Silence Datum Beam + Expanding Calm Vacuum Ring at f=132 */}
        {isSilenced && (
          <g>
            <line
              x1={0}
              y1={waveY}
              x2={fullW}
              y2={waveY}
              stroke={V3_PALETTE.teal}
              strokeWidth="16"
              opacity="0.16"
            />
            <line
              x1={0}
              y1={waveY}
              x2={fullW}
              y2={waveY}
              stroke={V3_PALETTE.teal}
              strokeWidth="5"
            />
            {[0, 1, 2].map((ringIdx) => (
              <circle
                key={ringIdx}
                cx={496}
                cy={waveY}
                r={120 + cancelProgress * (160 + ringIdx * 120)}
                fill="none"
                stroke={V3_PALETTE.teal}
                strokeWidth={ringIdx === 0 ? 4 : 2}
                opacity={(1 - ringIdx * 0.25) * (1 - cancelProgress * 0.72)}
              />
            ))}
          </g>
        )}
      </svg>

      {/* FOREGROUND SAFE STAGE: Giant Macro Earbud + Ultra-Punchy Decluttered Hook Typography */}
      <SwissSafeStage
        whip="none"
        cameraZoom={openPunch * steadyPush * impactRecoil}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingTop: 20,
            paddingBottom: 24,
          }}
        >
          {/* Ultra-Short Visual Hook Lockup (ZERO duplication of subtitle sentence!) */}
          <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div
              style={{
                fontSize: 64,
                fontWeight: 900,
                color: V3_PALETTE.ink,
                letterSpacing: '-0.03em',
                lineHeight: 1.15,
              }}
            >
              <span style={{ position: 'relative', display: 'inline-block', padding: '0 8px' }}>
                <span
                  style={{
                    position: 'absolute',
                    right: 0,
                    left: 0,
                    bottom: 6,
                    height: 20,
                    borderRadius: 6,
                    backgroundColor: isSilenced ? V3_PALETTE.tealTint : V3_PALETTE.vermilionTint,
                    borderBottom: `4px solid ${isSilenced ? V3_PALETTE.teal : V3_PALETTE.vermilion}`,
                    transformOrigin: 'right center',
                    transform: `scaleX(${markSweep.toFixed(3)})`,
                    zIndex: -1,
                  }}
                />
                <span style={{ color: isSilenced ? V3_PALETTE.teal : V3_PALETTE.vermilion }}>
                  صدا
                </span>
              </span>{' '}
              ← سکوت؟
            </div>

            {/* Live Compact Acoustic Pressure Counter (No Heavy Box) */}
            <div
              style={{
                textAlign: 'left',
                direction: 'ltr',
              }}
            >
              <div
                style={{
                  fontFamily: ANC_THEME.monoFamily,
                  fontSize: 54,
                  fontWeight: 900,
                  lineHeight: 1,
                  color: isSilenced ? V3_PALETTE.teal : V3_PALETTE.vermilion,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {liveDb}
                <span style={{ fontSize: 24, marginLeft: 4 }}>dB</span>
              </div>
            </div>
          </div>

          {/* CENTER MACRO HERO: Giant Matte-Black Anker R50i NC Earbud Right From Frame 0! */}
          <div
            style={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `translateX(${tremorX.toFixed(2)}px) rotate(${(tremorRot - 8).toFixed(2)}deg)`,
            }}
          >
            <DaylightR50iEarbudSvg
              size={380}
              accentColor={isSilenced ? V3_PALETTE.teal : V3_PALETTE.vermilion}
              showMicGlow={isSilenced ? 0 : 0.75 + 0.25 * Math.sin(frame * 0.45)}
              idSuffix="hook-hero"
            />
          </div>

          {/* Bottom Clean Focal Anchor: Silence Seal on Collision */}
          <div style={{ height: 84, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {isSilenced ? (
              <InkStamp
                label="۰ دسی‌بل · سکوت مطلق"
                color={V3_PALETTE.teal}
                rotation={-3}
                enterFrame={KEY_FRAMES.s1Collide}
                localFrame={frame}
                style={{ fontSize: 34, padding: '12px 34px' }}
              />
            ) : (
              <div
                style={{
                  fontSize: 26,
                  fontWeight: 900,
                  color: antiWaveIn > 0.1 ? V3_PALETTE.teal : V3_PALETTE.vermilion,
                  letterSpacing: '-0.01em',
                }}
              >
                {antiWaveIn > 0.1 ? 'تولید موج معکوس در لحظه...' : 'موج‌های مزاحم محیط'}
              </div>
            )}
          </div>
        </div>
      </SwissSafeStage>
    </AbsoluteFill>
  );
};
