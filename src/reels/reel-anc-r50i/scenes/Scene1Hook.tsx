import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { SineWave } from '../components/SineWave';
import {
  ANC_STUDIO_MEDIA,
  CinematicBackdrop,
  ImpactShockwave,
  SafeStage,
  getCameraShake,
  getViralCutStyle,
} from '../components/ViralStage';
import { ANC_THEME, KEY_FRAMES, TIMELINE } from '../cues';

/**
 * Scene 1 (Hook): Frames 0..150
 * - 1A [0..90]: Full-bleed crimson-vs-mint macro 3D earbud, chaotic edge-to-edge red acoustic
 *   wave tearing in from left, ultra-clean kinetic hook slamming on "صدا" at frame 55.
 * - 1B [90..150]: Blazing mint inverted wave slices in from right, collides at frame 132 with
 *   our signature collision shockwave, flattening into a glowing silent laser line ("صدا + ضدصدا = سکوت").
 */
export const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame(); // global 0..150
  const { fps } = useVideoConfig();

  const shake55 = getCameraShake(frame, KEY_FRAMES.s1HighlightWord, 7, 10);
  const shake132 = getCameraShake(frame, KEY_FRAMES.s1Collide, 14, 14);
  const shakeX = shake55.x + shake132.x;
  const shakeY = shake55.y + shake132.y;
  const shakeRot = shake55.rotate + shake132.rotate;

  const titlePop = spring({
    frame: frame + 4,
    fps,
    config: { damping: 16, stiffness: 185 },
  });

  const highlightPop = spring({
    frame: Math.max(0, frame - KEY_FRAMES.s1HighlightWord),
    fps,
    config: { damping: 11, stiffness: 260, mass: 0.7 },
  });

  const redEndRatio = interpolate(frame, [0, 72], [0.24, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const mintStartRatio = interpolate(frame, [TIMELINE.s1B.from, KEY_FRAMES.s1Collide], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const mintVisible = frame >= TIMELINE.s1B.from;

  const cancelProgress = interpolate(frame, [KEY_FRAMES.s1Collide, 144], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const redWaveOpacity = interpolate(frame, [KEY_FRAMES.s1Collide, 143], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const silentBeamGlow = interpolate(frame, [KEY_FRAMES.s1Collide, 145], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const eqSpring = spring({
    frame: Math.max(0, frame - KEY_FRAMES.s1Collide),
    fps,
    config: { damping: 13, stiffness: 230 },
  });

  const cut = getViralCutStyle(frame, TIMELINE.scene1.durationInFrames, {
    skipEntry: true,
  });

  const wavePhase = frame * 0.24;
  const waveAmplitude = 78;

  return (
    <AbsoluteFill
      style={{
        opacity: cut.opacity,
        transform: `translate(${shakeX + cut.tx}px, ${shakeY + cut.ty}px) scale(${cut.scale}) rotate(${shakeRot}deg)`,
      }}
    >
      <CinematicBackdrop
        src={ANC_STUDIO_MEDIA.heroEarbudMacro}
        frame={frame}
        durationInFrames={TIMELINE.scene1.durationInFrames}
        scaleFrom={1.04}
        scaleTo={1.16}
        translateYFrom={24}
        translateYTo={-10}
        topScrimStrength={0.82}
        bottomScrimStrength={0.92}
      />

      {/* Full-bleed edge-to-edge acoustic laser waves */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 760,
          width: 1080,
          height: 300,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 149,
            height: 2,
            background: `linear-gradient(90deg, transparent 0%, rgba(46,230,166,${0.18 + silentBeamGlow * 0.82}) 25%, rgba(255,255,255,${silentBeamGlow * 0.95}) 50%, rgba(46,230,166,${0.18 + silentBeamGlow * 0.82}) 75%, transparent 100%)`,
            boxShadow:
              silentBeamGlow > 0.05
                ? `0 0 ${34 * silentBeamGlow}px ${ANC_THEME.antiMint}, 0 0 ${14 * silentBeamGlow}px #FFFFFF`
                : 'none',
          }}
        />

        <SineWave
          width={1080}
          height={300}
          amplitude={waveAmplitude}
          frequency={3.4}
          phase={wavePhase}
          color={ANC_THEME.noiseRed}
          strokeWidth={7}
          jaggedness={0.46}
          startRatio={0}
          endRatio={redEndRatio}
          cancelProgress={cancelProgress}
          opacity={redWaveOpacity}
          glowStrength={12}
          doubleRibbon
          style={{ position: 'absolute', top: 0, left: 0 }}
        />

        {mintVisible ? (
          <SineWave
            width={1080}
            height={300}
            amplitude={waveAmplitude}
            frequency={3.4}
            phase={wavePhase}
            color={ANC_THEME.antiMint}
            strokeWidth={7}
            jaggedness={0.46}
            invertPhase
            startRatio={mintStartRatio}
            endRatio={1}
            cancelProgress={cancelProgress}
            glowStrength={13}
            doubleRibbon
            style={{ position: 'absolute', top: 0, left: 0 }}
          />
        ) : null}
      </div>

      {/* Signature Shockwave #1: Destructive interference collision at frame 132 */}
      <ImpactShockwave
        frame={frame}
        triggerFrame={KEY_FRAMES.s1Collide}
        color={ANC_THEME.antiMint}
        centerX={540}
        centerY={910}
        maxRadius={700}
        flashOpacity={0.32}
      />

      {/* Safe-Zone Minimalist Kinetic Hook — ZERO kicker clutter, ZERO duplicated narration */}
      <SafeStage style={{ justifyContent: 'space-between', paddingTop: 34, paddingBottom: 34 }}>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 14,
            opacity: Math.min(1, titlePop * 1.4),
            transform: `translateY(${(1 - titlePop) * 28}px)`,
            textAlign: 'center',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 18,
              lineHeight: 1.15,
            }}
          >
            <span
              style={{
                fontSize: 64,
                fontWeight: 900,
                color: '#E2E8F0',
                textShadow: '0 6px 28px rgba(0,0,0,0.96)',
              }}
            >
              با خودِ
            </span>
            <span
              style={{
                display: 'inline-block',
                fontSize: 98,
                fontWeight: 900,
                padding: '2px 30px 8px',
                borderRadius: 16,
                backgroundColor:
                  frame >= KEY_FRAMES.s1HighlightWord
                    ? ANC_THEME.noiseRed
                    : 'rgba(255,77,90,0.2)',
                color: '#FFFFFF',
                transform: `scale(${1 + highlightPop * 0.1}) rotate(${highlightPop * -2.2}deg)`,
                boxShadow:
                  frame >= KEY_FRAMES.s1HighlightWord
                    ? `0 12px 44px rgba(255,77,90,0.65), 0 0 0 2px rgba(255,255,255,0.25)`
                    : 'none',
                textShadow: '0 4px 16px rgba(0,0,0,0.4)',
              }}
            >
              صدا
            </span>
          </div>

          <div
            style={{
              fontSize: 72,
              fontWeight: 900,
              color: frame >= KEY_FRAMES.s1Collide ? ANC_THEME.antiMint : '#FFFFFF',
              lineHeight: 1.18,
              textShadow:
                frame >= KEY_FRAMES.s1Collide
                  ? `0 0 36px rgba(46,230,166,0.65), 0 4px 20px rgba(0,0,0,0.95)`
                  : '0 6px 28px rgba(0,0,0,0.96)',
            }}
          >
            سکوت می‌سازه!
          </div>
        </div>

        {/* Clean visual physics equation after collision */}
        <div
          style={{
            minHeight: 112,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {frame >= KEY_FRAMES.s1Collide - 2 ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 20,
                fontSize: 56,
                fontWeight: 900,
                opacity: eqSpring,
                transform: `scale(${0.8 + eqSpring * 0.2})`,
                textShadow: '0 8px 34px rgba(0,0,0,0.98)',
              }}
            >
              <span style={{ color: ANC_THEME.noiseRed }}>صدا</span>
              <span style={{ color: '#64748B', fontSize: 44 }}>+</span>
              <span style={{ color: ANC_THEME.antiMint }}>ضدصدا</span>
              <span style={{ color: '#64748B', fontSize: 44 }}>=</span>
              <span
                style={{
                  color: '#FFFFFF',
                  padding: '2px 22px 6px',
                  borderRadius: 12,
                  backgroundColor: 'rgba(46,230,166,0.22)',
                  borderBottom: `4px solid ${ANC_THEME.antiMint}`,
                  boxShadow: `0 0 32px rgba(46,230,166,0.45)`,
                }}
              >
                سکوت
              </span>
            </div>
          ) : null}
        </div>
      </SafeStage>
    </AbsoluteFill>
  );
};
