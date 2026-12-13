import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { SineWave } from '../components/SineWave';
import {
  ANC_STUDIO_MEDIA,
  CinematicBackdrop,
  CutFlashOverlay,
  ImpactShockwave,
  SafeStage,
  getCameraShake,
  getViralCutStyle,
} from '../components/ViralStage';
import { ANC_THEME, KEY_FRAMES, TIMELINE } from '../cues';

/**
 * Scene 4 (Sudden Noise & Transparency): Global frames 690..930 (local 0..240)
 * - 4A [690..810]: Tranquil silence shattered at f=725 by our Signature Shockwave #2 +
 *   violent camera jolt + golden jagged spike leaking past the 8-frame delayed mint wave.
 * - 4B [810..930]: Uncluttered full-bleed fingertip tap on clean matte-black stem; golden
 *   touch ripples at f=860 flip the floating iOS glass toggle ("حالت صدای محیط") with zero
 *   redundant headline repetition.
 */
export const Scene4SuddenAndTransparency: React.FC = () => {
  const localFrame = useCurrentFrame(); // 0..240
  const globalFrame = TIMELINE.scene4.from + localFrame;
  const { fps } = useVideoConfig();

  const is4A = globalFrame < TIMELINE.s4B.from;
  const f4B = Math.max(0, globalFrame - TIMELINE.s4B.from);

  const cut = getViralCutStyle(localFrame, TIMELINE.scene4.durationInFrames, {
    entryDirection: 'slideLeft',
  });

  // 4A sudden shout spike at frame 725 + camera jolt
  const shakeSpike = getCameraShake(globalFrame, KEY_FRAMES.s4SpikeJump, 15, 14);
  const spikeAge = globalFrame - KEY_FRAMES.s4SpikeJump;

  const yellowSpikeAmp = interpolate(spikeAge, [-2, 4, 24, 65], [0, 185, 138, 42], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const yellowBaseAmp = interpolate(spikeAge, [0, 12, 65], [0, 32, 14], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Mint wave lags behind by exact 8 frames so initial transient peak leaks cleanly
  const mintAge = spikeAge - KEY_FRAMES.s4MintDelayFrames;
  const mintChaseAmp = interpolate(mintAge, [0, 14, 52], [0, 96, 36], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const mintBaseAmp = interpolate(mintAge, [0, 12, 52], [0, 22, 12], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const leakBadgePop = spring({
    frame: Math.max(0, globalFrame - (KEY_FRAMES.s4SpikeJump + 6)),
    fps,
    config: { damping: 14, stiffness: 220 },
  });

  // 4B fingertip touch ripple at frame 860 & iOS glass switch toggle
  const tapAge = globalFrame - KEY_FRAMES.s4TouchRipple;
  const isTransparencyOn = globalFrame >= KEY_FRAMES.s4TouchRipple;
  const toggleSpring = spring({
    frame: Math.max(0, tapAge),
    fps,
    config: { damping: 14, stiffness: 230 },
  });
  const ambientWaveReturn = interpolate(tapAge, [0, 36], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        opacity: cut.opacity,
        transform: `translate(${shakeSpike.x + cut.tx}px, ${shakeSpike.y + cut.ty}px) scale(${
          cut.scale
        }) rotate(${shakeSpike.rotate}deg)`,
      }}
    >
      <CutFlashOverlay opacity={cut.flashOpacity} color={ANC_THEME.spikeYellow} />

      {/* ===================== 4A: SUDDEN SPIKE LEAK ===================== */}
      {is4A ? (
        <>
          <AbsoluteFill
            style={{
              background: `radial-gradient(66% 42% at 50% 54%, rgba(255,200,87,${
                spikeAge >= 0
                  ? interpolate(spikeAge, [0, 8, 60], [0.34, 0.22, 0.08], {
                      extrapolateLeft: 'clamp',
                      extrapolateRight: 'clamp',
                    })
                  : 0
              }) 0%, #05070C 74%)`,
            }}
          />

          {/* Signature Shockwave #2: Sudden shout shattering silence at frame 725 */}
          <ImpactShockwave
            frame={globalFrame}
            triggerFrame={KEY_FRAMES.s4SpikeJump}
            color={ANC_THEME.spikeYellow}
            centerX={540}
            centerY={920}
            maxRadius={700}
            flashOpacity={0.34}
          />

          {/* Full-bleed edge-to-edge oscilloscope horizon */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 720,
              width: 1080,
              height: 400,
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: 199,
                height: 2,
                background: `linear-gradient(90deg, transparent 0%, rgba(46,230,166,0.6) 25%, rgba(255,255,255,0.8) 50%, rgba(46,230,166,0.6) 75%, transparent 100%)`,
                boxShadow: `0 0 24px ${ANC_THEME.antiMint}`,
                opacity: spikeAge < 0 ? 1 : 0.4,
              }}
            />

            <SineWave
              width={1080}
              height={400}
              amplitude={yellowBaseAmp}
              frequency={3.2}
              phase={globalFrame * 0.24}
              color={ANC_THEME.spikeYellow}
              strokeWidth={7.5}
              jaggedness={0.58}
              spikeCenterRatio={0.5}
              spikeWidthRatio={0.055}
              spikeAmplitude={yellowSpikeAmp}
              glowStrength={14}
              doubleRibbon
              style={{ position: 'absolute', top: 0, left: 0 }}
            />

            {mintAge >= 0 ? (
              <SineWave
                width={1080}
                height={400}
                amplitude={mintBaseAmp}
                frequency={3.2}
                phase={globalFrame * 0.24}
                color={ANC_THEME.antiMint}
                strokeWidth={5.5}
                jaggedness={0.42}
                invertPhase
                spikeCenterRatio={0.5}
                spikeWidthRatio={0.075}
                spikeAmplitude={mintChaseAmp}
                opacity={0.9}
                glowStrength={10}
                style={{ position: 'absolute', top: 0, left: 0 }}
              />
            ) : null}

            {spikeAge >= 6 ? (
              <div
                style={{
                  position: 'absolute',
                  top: -28,
                  left: 0,
                  right: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 8,
                  opacity: leakBadgePop,
                  pointerEvents: 'none',
                }}
              >
                <span
                  style={{
                    fontSize: 32,
                    fontWeight: 900,
                    color: ANC_THEME.spikeYellow,
                    fontFamily: ANC_THEME.fontFamily,
                    textShadow: `0 0 24px rgba(255,200,87,0.6), 0 4px 16px rgba(0,0,0,0.98)`,
                  }}
                >
                  عبور قله اول
                </span>
                <div
                  style={{
                    width: 3,
                    height: 36,
                    background: `linear-gradient(180deg, ${ANC_THEME.spikeYellow} 0%, rgba(255,200,87,0.2) 100%)`,
                  }}
                />
                <div
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: '50%',
                    backgroundColor: ANC_THEME.spikeYellow,
                    boxShadow: `0 0 18px ${ANC_THEME.spikeYellow}`,
                    marginTop: -10,
                  }}
                />
              </div>
            ) : null}
          </div>

          <SafeStage style={{ justifyContent: 'flex-start', paddingTop: 36 }}>
            <div
              style={{
                fontSize: 74,
                fontWeight: 900,
                color: '#FFFFFF',
                lineHeight: 1.2,
                textAlign: 'center',
                textShadow: '0 8px 34px rgba(0,0,0,0.98)',
              }}
            >
              صدای <span style={{ color: ANC_THEME.spikeYellow }}>ناگهانی</span>
            </div>
          </SafeStage>
        </>
      ) : null}

      {/* ===================== 4B: UNCLUTTERED FINGERTIP TOUCH TRANSPARENCY ===================== */}
      {!is4A ? (
        <>
          <CinematicBackdrop
            src={ANC_STUDIO_MEDIA.fingerTouchStem}
            frame={f4B}
            durationInFrames={120}
            scaleFrom={1.03}
            scaleTo={1.11}
            translateYFrom={-10}
            translateYTo={14}
            topScrimStrength={0.78}
            bottomScrimStrength={0.92}
            filterExtra={
              isTransparencyOn ? 'brightness(1.08) saturate(1.12)' : 'brightness(0.92) saturate(0.88)'
            }
          />

          {/* Tactile concentric golden touch ripples radiating directly from the fingertip */}
          {isTransparencyOn ? (
            <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
              {[0, 10, 20].map((delay, idx) => {
                const age = tapAge - delay;
                if (age < 0 || age > 48) {
                  return null;
                }
                const r = interpolate(age, [0, 48], [24, 240 + idx * 42], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                });
                const op = interpolate(age, [0, 8, 48], [0.92, 0.62, 0], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                });
                return (
                  <div
                    key={idx}
                    style={{
                      position: 'absolute',
                      left: 615 - r,
                      top: 945 - r,
                      width: r * 2,
                      height: r * 2,
                      borderRadius: '50%',
                      border: `3px solid ${ANC_THEME.spikeYellow}`,
                      boxShadow: `0 0 24px ${ANC_THEME.spikeYellow}`,
                      opacity: op,
                    }}
                  />
                );
              })}

              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 1120,
                  width: 1080,
                  height: 170,
                }}
              >
                <SineWave
                  width={1080}
                  height={170}
                  amplitude={34 * ambientWaveReturn}
                  frequency={2.4}
                  phase={globalFrame * 0.14}
                  color={ANC_THEME.spikeYellow}
                  strokeWidth={5.5}
                  opacity={0.9 * ambientWaveReturn}
                  glowStrength={12}
                  doubleRibbon
                />
              </div>
            </div>
          ) : null}

          {/* ONLY the sleek iOS frosted-glass transparency switch — zero redundant headline! */}
          <SafeStage style={{ justifyContent: 'flex-start', paddingTop: 52 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 36,
                padding: '24px 36px',
                borderRadius: 30,
                backgroundColor: isTransparencyOn
                  ? 'rgba(255,200,87,0.16)'
                  : 'rgba(15,23,42,0.58)',
                border: `1.5px solid ${
                  isTransparencyOn ? 'rgba(255,200,87,0.65)' : 'rgba(255,255,255,0.18)'
                }`,
                backdropFilter: 'blur(16px)',
                boxShadow: isTransparencyOn
                  ? '0 20px 56px rgba(255,200,87,0.28)'
                  : '0 16px 40px rgba(0,0,0,0.5)',
                transform: `scale(${isTransparencyOn ? 1 + (1 - toggleSpring) * 0.04 : 1})`,
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <span
                  style={{
                    fontSize: 38,
                    fontWeight: 900,
                    color: isTransparencyOn ? ANC_THEME.spikeYellow : '#F8FAFC',
                  }}
                >
                  حالت صدای محیط
                </span>
                <span style={{ fontSize: 22, fontWeight: 700, color: '#CBD5E1' }}>
                  {isTransparencyOn ? 'فعال شد' : 'لمس ساقه هندزفری'}
                </span>
              </div>

              <div
                style={{
                  width: 112,
                  height: 62,
                  borderRadius: 99,
                  backgroundColor: isTransparencyOn
                    ? ANC_THEME.spikeYellow
                    : 'rgba(255,255,255,0.2)',
                  position: 'relative',
                  flexShrink: 0,
                  boxShadow: isTransparencyOn
                    ? '0 0 28px rgba(255,200,87,0.65)'
                    : 'inset 0 2px 6px rgba(0,0,0,0.5)',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    top: 6,
                    left: interpolate(toggleSpring, [0, 1], [6, 56]),
                    width: 50,
                    height: 50,
                    borderRadius: '50%',
                    backgroundColor: '#FFFFFF',
                    boxShadow: '0 4px 14px rgba(0,0,0,0.45)',
                  }}
                />
              </div>
            </div>
          </SafeStage>
        </>
      ) : null}
    </AbsoluteFill>
  );
};
