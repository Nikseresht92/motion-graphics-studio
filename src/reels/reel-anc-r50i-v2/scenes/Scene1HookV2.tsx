import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { SineWave } from '../../reel-anc-r50i/components/SineWave';
import { KEY_FRAMES, TIMELINE } from '../../reel-anc-r50i/cues';
import {
  SafeStageV2,
  ShockwaveV2,
  getCutV2,
  getShakeV2,
} from '../components/PureMotionKit';
import { SculptedEarbudSvg } from '../components/VectorHardware';
import { V2_PALETTE, V2_SAFE_ZONE } from '../timings';

const RADIAL_BAR_COUNT = 32;

/**
 * V2 Scene 1 (Hook): Frames 0..150 — High-Retention Dramatic Opening Push & Chaos-to-Stillness Contrast
 * - Frames 0..24: Energetic camera dive-in (1.28x -> 1.0x) with pulsing red acoustic chaos rings & micro-tremor.
 * - Frame 55: "صدا" punches in with sharp red kinetic pop.
 * - Frame 90: Inverted emerald wave slices cleanly in from right BEHIND the sculpted hero earbud.
 * - Frame 132: Instant crystalline freeze! Noise turbulence halts completely, rings lock to pure emerald stillness.
 */
export const Scene1HookV2: React.FC = () => {
  const frame = useCurrentFrame(); // 0..150
  const { fps } = useVideoConfig();
  const cx = V2_SAFE_ZONE.centerX;

  // Dramatic 22-frame opening camera push-in so the first 0.7s hooks mobile viewers immediately
  const openingPush = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 135, mass: 0.9 },
  });
  const openingCameraScale = interpolate(openingPush, [0, 1], [1.26, 1]);
  const openingBudY = interpolate(openingPush, [0, 1], [95, 0]);
  const openingBudRot = interpolate(openingPush, [0, 1], [-14, 0]);

  const shake55 = getShakeV2(frame, KEY_FRAMES.s1HighlightWord, 7, 10);
  const shake132 = getShakeV2(frame, KEY_FRAMES.s1Collide, 13, 13);
  const cut = getCutV2(frame, TIMELINE.scene1.durationInFrames, { skipEntry: true });

  const titlePop = spring({
    frame: Math.max(0, frame - 2),
    fps,
    config: { damping: 15, stiffness: 200 },
  });
  const highlightPop = spring({
    frame: Math.max(0, frame - KEY_FRAMES.s1HighlightWord),
    fps,
    config: { damping: 11, stiffness: 270, mass: 0.68 },
  });

  const redEndRatio = interpolate(frame, [0, 68], [0.26, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const mintStartRatio = interpolate(frame, [TIMELINE.s1B.from, KEY_FRAMES.s1Collide], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const mintVisible = frame >= TIMELINE.s1B.from;

  const cancelProgress = interpolate(frame, [KEY_FRAMES.s1Collide, 143], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const redWaveOpacity = interpolate(frame, [KEY_FRAMES.s1Collide, 142], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const silentBeamGlow = interpolate(frame, [KEY_FRAMES.s1Collide, 144], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const eqSpring = spring({
    frame: Math.max(0, frame - KEY_FRAMES.s1Collide),
    fps,
    config: { damping: 13, stiffness: 235 },
  });

  // Stark chaos-to-stillness contrast: active noise micro-jitter before f=132 -> crystalline zero-vibration freeze after!
  const chaosFactor = 1 - cancelProgress;
  const noiseTremorX = Math.sin(frame * 1.9) * 3.2 * chaosFactor;
  const noiseTremorY = Math.cos(frame * 2.3) * 2.4 * chaosFactor;

  const budFloatY = Math.sin(frame * 0.085) * 9 * (0.25 + chaosFactor * 0.75) + openingBudY;
  const budScale = interpolate(frame, [0, 150], [0.96, 1.06]);
  const budYaw = Math.sin(frame * 0.05) * 11 * chaosFactor;
  const specularPhase = (frame * 0.012 + 0.18) % 1;
  const wavePhase = frame * 0.27;
  const isSilent = frame >= KEY_FRAMES.s1Collide;

  return (
    <AbsoluteFill
      style={{
        opacity: cut.opacity,
        transform: `translate(${shake55.x + shake132.x + cut.tx}px, ${
          shake55.y + shake132.y + cut.ty
        }px) scale(${cut.scale * openingCameraScale}) rotate(${shake55.rotate + shake132.rotate}deg)`,
      }}
    >
      {/* BACKGROUND DEPTH LAYER: Dynamic Acoustic Chaos Rings -> Crystalline Stillness Lock */}
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        <defs>
          <radialGradient id="v2S1Aura" cx="50%" cy="50%" r="50%">
            <stop
              offset="0%"
              stopColor={isSilent ? V2_PALETTE.antiMint : V2_PALETTE.noiseRed}
              stopOpacity={isSilent ? '0.26' : '0.22'}
            />
            <stop
              offset="55%"
              stopColor={isSilent ? V2_PALETTE.antiMint : V2_PALETTE.noiseRed}
              stopOpacity="0.06"
            />
            <stop offset="100%" stopColor="transparent" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx={cx} cy={865} r={400} fill="url(#v2S1Aura)" />

        {/* Pulsing crimson pressure waves radiating aggressively during noise chaos (vanish at silence!) */}
        {chaosFactor > 0.05
          ? [0, 1, 2].map((idx) => {
              const p = ((frame * 2.6 + idx * 34) % 102) / 102;
              return (
                <circle
                  key={idx}
                  cx={cx}
                  cy={865}
                  r={225 + p * 235}
                  fill="none"
                  stroke={V2_PALETTE.noiseRed}
                  strokeWidth={2.2 * (1 - p)}
                  opacity={(1 - p) * 0.36 * chaosFactor}
                />
              );
            })
          : null}

        {/* 32-Bar Radial Sound-Pressure EQ freezing dead-flat at f=132 */}
        <g transform={`rotate(${frame * 0.32 * (0.2 + chaosFactor * 0.8)} ${cx} 865)`}>
          {Array.from({ length: RADIAL_BAR_COUNT }).map((_, i) => {
            const angle = (i / RADIAL_BAR_COUNT) * Math.PI * 2;
            const energy =
              (0.36 +
                Math.abs(Math.sin(frame * 0.24 + i * 0.7)) * 0.68 +
                Math.abs(Math.cos(frame * 0.16 - i * 1.1)) * 0.34) *
              chaosFactor;
            const innerR = 234;
            const len = Math.max(2.5, energy * 84);
            const x1 = cx + Math.cos(angle) * innerR;
            const y1 = 865 + Math.sin(angle) * innerR;
            const x2 = cx + Math.cos(angle) * (innerR + len);
            const y2 = 865 + Math.sin(angle) * (innerR + len);
            const isMintSide = mintVisible && i % 2 === 1;
            const strokeColor =
              cancelProgress > 0.55
                ? V2_PALETTE.antiMint
                : isMintSide
                  ? V2_PALETTE.antiMint
                  : V2_PALETTE.noiseRed;

            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={strokeColor}
                strokeWidth={4.2}
                strokeLinecap="round"
                opacity={0.22 + chaosFactor * 0.66}
              />
            );
          })}
        </g>

        {/* Crisp inner acoustic ring locking into emerald stillness at f=132 */}
        <circle
          cx={cx}
          cy={865}
          r={228}
          fill="none"
          stroke={isSilent ? V2_PALETTE.antiMint : 'rgba(255,255,255,0.14)'}
          strokeWidth={isSilent ? 3.2 : 1.4}
          opacity={0.3 + silentBeamGlow * 0.7}
          style={
            isSilent
              ? { filter: `drop-shadow(0 0 20px ${V2_PALETTE.antiMint})` }
              : undefined
          }
        />
      </svg>

      {/* MIDGROUND LAYER: Opposing Acoustic Waves Passing Cleanly BEHIND the Hero Earbud */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 715,
          width: 1080,
          height: 300,
          pointerEvents: 'none',
          maskImage:
            'radial-gradient(212px 212px at 496px 150px, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.55) 62%, #000 100%)',
          WebkitMaskImage:
            'radial-gradient(212px 212px at 496px 150px, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.55) 62%, #000 100%)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 148,
            height: 3.5,
            background: `linear-gradient(90deg, transparent 0%, rgba(16,232,154,${0.12 + silentBeamGlow * 0.85}) 24%, rgba(255,255,255,${silentBeamGlow * 0.9}) 46%, rgba(16,232,154,${0.12 + silentBeamGlow * 0.85}) 76%, transparent 100%)`,
            boxShadow:
              silentBeamGlow > 0.05
                ? `0 0 ${34 * silentBeamGlow}px ${V2_PALETTE.antiMint}`
                : 'none',
          }}
        />

        <SineWave
          width={1080}
          height={300}
          amplitude={78}
          frequency={3.5}
          phase={wavePhase}
          color={V2_PALETTE.noiseRed}
          strokeWidth={6.5}
          jaggedness={0.48}
          startRatio={0}
          endRatio={redEndRatio}
          cancelProgress={cancelProgress}
          opacity={redWaveOpacity * 0.94}
          glowStrength={11}
          doubleRibbon
          style={{ position: 'absolute', top: 0, left: 0 }}
        />

        {mintVisible ? (
          <SineWave
            width={1080}
            height={300}
            amplitude={78}
            frequency={3.5}
            phase={wavePhase}
            color={V2_PALETTE.antiMint}
            strokeWidth={6.5}
            jaggedness={0.48}
            invertPhase
            startRatio={mintStartRatio}
            endRatio={1}
            cancelProgress={cancelProgress}
            glowStrength={12}
            doubleRibbon
            style={{ position: 'absolute', top: 0, left: 0 }}
          />
        ) : null}
      </div>

      {/* FOREGROUND HERO LAYER: Sculpted Industrial R50i NC Earbud */}
      <div
        style={{
          position: 'absolute',
          top: 634,
          left: cx - 170,
          width: 340,
          height: 460,
          perspective: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            position: 'absolute',
            width: 346,
            height: 426,
            borderRadius: '50%',
            background:
              'radial-gradient(circle, rgba(6,9,17,0.9) 0%, rgba(6,9,17,0.46) 56%, transparent 78%)',
          }}
        />
        <div
          style={{
            position: 'relative',
            transform: `translate(${noiseTremorX}px, ${budFloatY + noiseTremorY}px) scale(${budScale}) rotateY(${budYaw}deg) rotate(${openingBudRot + Math.sin(frame * 0.05) * 2.2 * chaosFactor}deg)`,
          }}
        >
          <SculptedEarbudSvg
            width={340}
            height={460}
            rimLeftColor={isSilent ? V2_PALETTE.antiMint : V2_PALETTE.noiseRed}
            rimRightColor={V2_PALETTE.antiMint}
            specularPhase={specularPhase}
          />
        </div>
      </div>

      <ShockwaveV2
        frame={frame}
        triggerFrame={KEY_FRAMES.s1Collide}
        color={V2_PALETTE.antiMint}
        centerX={cx}
        centerY={865}
        maxRadius={660}
      />

      {/* Safe-Zone Minimalist Kinetic Hook Typography */}
      <SafeStageV2 style={{ justifyContent: 'space-between', paddingTop: 32, paddingBottom: 30 }}>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 12,
            opacity: Math.min(1, titlePop * 1.4),
            transform: `translateY(${(1 - titlePop) * 32}px) scale(${0.92 + titlePop * 0.08})`,
            textAlign: 'center',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 16,
              lineHeight: 1.15,
            }}
          >
            <span
              style={{
                fontSize: 60,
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
                fontSize: 88,
                fontWeight: 900,
                padding: '2px 28px 8px',
                borderRadius: 16,
                backgroundColor:
                  frame >= KEY_FRAMES.s1HighlightWord
                    ? V2_PALETTE.noiseRed
                    : 'rgba(255,69,87,0.18)',
                color: '#FFFFFF',
                transform: `scale(${1 + highlightPop * 0.1}) rotate(${highlightPop * -2.2}deg)`,
                boxShadow:
                  frame >= KEY_FRAMES.s1HighlightWord
                    ? '0 12px 42px rgba(255,69,87,0.62), 0 0 0 1.5px rgba(255,255,255,0.24)'
                    : 'none',
              }}
            >
              صدا
            </span>
          </div>

          <div
            style={{
              fontSize: 68,
              fontWeight: 900,
              color: isSilent ? V2_PALETTE.antiMint : '#FFFFFF',
              lineHeight: 1.18,
              textShadow: isSilent
                ? '0 0 36px rgba(16,232,154,0.65), 0 4px 20px rgba(0,0,0,0.95)'
                : '0 6px 28px rgba(0,0,0,0.96)',
            }}
          >
            سکوت می‌سازه!
          </div>
        </div>

        <div
          style={{
            minHeight: 108,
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
                gap: 18,
                fontSize: 52,
                fontWeight: 900,
                opacity: eqSpring,
                transform: `scale(${0.84 + eqSpring * 0.16})`,
                textShadow: '0 8px 34px rgba(0,0,0,0.98)',
              }}
            >
              <span style={{ color: V2_PALETTE.noiseRed }}>صدا</span>
              <span style={{ color: '#64748B', fontSize: 40 }}>+</span>
              <span style={{ color: V2_PALETTE.antiMint }}>ضدصدا</span>
              <span style={{ color: '#64748B', fontSize: 40 }}>=</span>
              <span
                style={{
                  color: '#FFFFFF',
                  padding: '2px 20px 6px',
                  borderRadius: 12,
                  backgroundColor: 'rgba(16,232,154,0.2)',
                  borderBottom: `3.5px solid ${V2_PALETTE.antiMint}`,
                  boxShadow: '0 0 28px rgba(16,232,154,0.4)',
                }}
              >
                سکوت
              </span>
            </div>
          ) : null}
        </div>
      </SafeStageV2>
    </AbsoluteFill>
  );
};
