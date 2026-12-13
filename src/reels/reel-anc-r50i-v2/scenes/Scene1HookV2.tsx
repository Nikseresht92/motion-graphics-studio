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
import { V2_PALETTE } from '../timings';

const RADIAL_BAR_COUNT = 40;

/**
 * V2 Scene 1 (Hook): Frames 0..150 — Volumetric 3D Cinema Motion Graphics (Zero Photos)
 * - Tilted 3D perspective acoustic pressure orbital rings + 40-bar circular sound-pressure EQ
 *   around a gently 3D-swaying sculpted vector earbud with sweeping studio specular highlight.
 * - Red erratic wave tears in from left; "صدا" slams at frame 55.
 * - Inverted mint wave slices in from right at frame 90; collision at frame 132 freezes the
 *   3D pressure field and collapses both waves into an anamorphic emerald silent horizon.
 */
export const Scene1HookV2: React.FC = () => {
  const frame = useCurrentFrame(); // 0..150
  const { fps } = useVideoConfig();

  const shake55 = getShakeV2(frame, KEY_FRAMES.s1HighlightWord, 7, 10);
  const shake132 = getShakeV2(frame, KEY_FRAMES.s1Collide, 14, 14);
  const cut = getCutV2(frame, TIMELINE.scene1.durationInFrames, { skipEntry: true });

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

  const budFloatY = Math.sin(frame * 0.085) * 10;
  const budScale = interpolate(frame, [0, 150], [0.96, 1.07]);
  const budYaw = Math.sin(frame * 0.045) * 11 * (1 - cancelProgress * 0.55);
  const specularPhase = (frame * 0.011 + 0.2) % 1;
  const wavePhase = frame * 0.25;
  const isSilent = frame >= KEY_FRAMES.s1Collide;

  return (
    <AbsoluteFill
      style={{
        opacity: cut.opacity,
        transform: `translate(${shake55.x + shake132.x + cut.tx}px, ${
          shake55.y + shake132.y + cut.ty
        }px) scale(${cut.scale}) rotate(${shake55.rotate + shake132.rotate}deg)`,
      }}
    >
      {/* 3D Tilted Perspective Acoustic Pressure Orbital Rings */}
      <div
        style={{
          position: 'absolute',
          top: 520,
          left: 140,
          width: 800,
          height: 700,
          perspective: 1100,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
        }}
      >
        {/* Outer 3D Pressure Plane */}
        <div
          style={{
            position: 'absolute',
            width: 680,
            height: 680,
            borderRadius: '50%',
            border: `2px solid ${isSilent ? 'rgba(29,242,168,0.42)' : 'rgba(255,59,92,0.34)'}`,
            boxShadow: isSilent
              ? '0 0 36px rgba(29,242,168,0.25), inset 0 0 28px rgba(29,242,168,0.12)'
              : '0 0 32px rgba(255,59,92,0.22)',
            transform: `rotateX(70deg) rotateZ(${frame * (1.2 - cancelProgress * 0.9)}deg) scale(${1 + Math.sin(frame * 0.16) * 0.05 * (1 - cancelProgress)})`,
          }}
        />
        {/* Inner Counter-Tilted 3D Acoustic Ring */}
        <div
          style={{
            position: 'absolute',
            width: 520,
            height: 520,
            borderRadius: '50%',
            border: `1.5px dashed ${isSilent ? 'rgba(29,242,168,0.55)' : 'rgba(255,255,255,0.22)'}`,
            transform: `rotateX(74deg) rotateY(14deg) rotateZ(${-frame * (1.5 - cancelProgress * 1.1)}deg)`,
          }}
        />
      </div>

      {/* Pure Procedural 40-Bar Radial Acoustic Visualizer + Floating 3D Sculpted Vector Earbud */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
        }}
      >
        <svg
          width={920}
          height={920}
          viewBox="0 0 920 920"
          style={{ position: 'absolute', top: 410, left: 80, overflow: 'visible' }}
        >
          <defs>
            <radialGradient id="v2S1Aura" cx="50%" cy="50%" r="50%">
              <stop
                offset="0%"
                stopColor={isSilent ? V2_PALETTE.antiMint : V2_PALETTE.noiseRed}
                stopOpacity="0.28"
              />
              <stop
                offset="55%"
                stopColor={isSilent ? V2_PALETTE.antiMint : V2_PALETTE.noiseRed}
                stopOpacity="0.08"
              />
              <stop offset="100%" stopColor="transparent" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx={460} cy={460} r={410} fill="url(#v2S1Aura)" />

          {/* 40 dynamic sound-pressure equalizer bars collapsing to crystalline stillness at f=132 */}
          <g transform={`rotate(${frame * 0.35 * (1 - cancelProgress * 0.6)} 460 460)`}>
            {Array.from({ length: RADIAL_BAR_COUNT }).map((_, i) => {
              const angle = (i / RADIAL_BAR_COUNT) * Math.PI * 2;
              const energy =
                (0.35 +
                  Math.abs(Math.sin(frame * 0.22 + i * 0.65)) * 0.65 +
                  Math.abs(Math.cos(frame * 0.14 - i * 1.1)) * 0.35) *
                (1 - cancelProgress);
              const innerR = 232;
              const len = Math.max(4, energy * 96);
              const x1 = 460 + Math.cos(angle) * innerR;
              const y1 = 460 + Math.sin(angle) * innerR;
              const x2 = 460 + Math.cos(angle) * (innerR + len);
              const y2 = 460 + Math.sin(angle) * (innerR + len);
              const isMintSide = mintVisible && i % 2 === 1;
              const strokeColor =
                cancelProgress > 0.6
                  ? V2_PALETTE.antiMint
                  : isMintSide
                    ? V2_PALETTE.antiMint
                    : V2_PALETTE.noiseRed;

              return (
                <g key={i}>
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={strokeColor}
                    strokeWidth={5}
                    strokeLinecap="round"
                    opacity={0.35 + (1 - cancelProgress) * 0.62}
                  />
                  {/* Floating energy peak dot riding tip of every 4th bar */}
                  {i % 4 === 0 && cancelProgress < 0.85 ? (
                    <circle
                      cx={460 + Math.cos(angle) * (innerR + len + 16)}
                      cy={460 + Math.sin(angle) * (innerR + len + 16)}
                      r={3.2}
                      fill="#FFFFFF"
                      opacity={(1 - cancelProgress) * 0.78}
                    />
                  ) : null}
                </g>
              );
            })}
          </g>

          {/* Crisp inner silence ring locking in at f=132 */}
          <circle
            cx={460}
            cy={460}
            r={228}
            fill="none"
            stroke={isSilent ? V2_PALETTE.antiMint : 'rgba(255,255,255,0.14)'}
            strokeWidth={isSilent ? 3.5 : 1.5}
            opacity={0.35 + silentBeamGlow * 0.65}
            style={
              isSilent
                ? { filter: `drop-shadow(0 0 22px ${V2_PALETTE.antiMint})` }
                : undefined
            }
          />
        </svg>

        {/* Center Floating 3D-Perspective Sculpted Vector Earbud */}
        <div
          style={{
            position: 'absolute',
            top: 642,
            left: 370,
            perspective: 1000,
          }}
        >
          <div
            style={{
              transform: `translateY(${budFloatY}px) scale(${budScale}) rotateY(${budYaw}deg) rotate(${Math.sin(frame * 0.05) * 2.5}deg)`,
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
      </div>

      {/* Full-bleed edge-to-edge glowing acoustic waves + anamorphic silence flare */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 720,
          width: 1080,
          height: 300,
          pointerEvents: 'none',
        }}
      >
        {/* Anamorphic horizontal emerald+white optical silence flare at f=132 */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 147,
            height: 5,
            background: `linear-gradient(90deg, transparent 0%, rgba(29,242,168,${0.18 + silentBeamGlow * 0.82}) 22%, rgba(255,255,255,${silentBeamGlow}) 50%, rgba(29,242,168,${0.18 + silentBeamGlow * 0.82}) 78%, transparent 100%)`,
            boxShadow:
              silentBeamGlow > 0.05
                ? `0 0 ${44 * silentBeamGlow}px ${V2_PALETTE.antiMint}, 0 0 ${16 * silentBeamGlow}px #FFFFFF`
                : 'none',
          }}
        />
        {silentBeamGlow > 0.05 ? (
          <div
            style={{
              position: 'absolute',
              left: 140,
              right: 140,
              top: 136,
              height: 28,
              borderRadius: 99,
              background:
                'radial-gradient(50% 50% at 50% 50%, rgba(255,255,255,0.45) 0%, rgba(29,242,168,0.22) 45%, transparent 100%)',
              opacity: silentBeamGlow,
            }}
          />
        ) : null}

        <SineWave
          width={1080}
          height={300}
          amplitude={78}
          frequency={3.4}
          phase={wavePhase}
          color={V2_PALETTE.noiseRed}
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
            amplitude={78}
            frequency={3.4}
            phase={wavePhase}
            color={V2_PALETTE.antiMint}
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

      {/* Signature Shockwave #1 */}
      <ShockwaveV2
        frame={frame}
        triggerFrame={KEY_FRAMES.s1Collide}
        color={V2_PALETTE.antiMint}
        centerX={540}
        centerY={870}
        maxRadius={700}
      />

      {/* Safe-Zone Minimalist Kinetic Hook Typography */}
      <SafeStageV2 style={{ justifyContent: 'space-between', paddingTop: 34, paddingBottom: 30 }}>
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
                    ? V2_PALETTE.noiseRed
                    : 'rgba(255,59,92,0.2)',
                color: '#FFFFFF',
                transform: `scale(${1 + highlightPop * 0.1}) rotate(${highlightPop * -2.2}deg)`,
                boxShadow:
                  frame >= KEY_FRAMES.s1HighlightWord
                    ? `0 12px 44px rgba(255,59,92,0.65), 0 0 0 2px rgba(255,255,255,0.25)`
                    : 'none',
              }}
            >
              صدا
            </span>
          </div>

          <div
            style={{
              fontSize: 72,
              fontWeight: 900,
              color: isSilent ? V2_PALETTE.antiMint : '#FFFFFF',
              lineHeight: 1.18,
              textShadow: isSilent
                ? `0 0 36px rgba(29,242,168,0.65), 0 4px 20px rgba(0,0,0,0.95)`
                : '0 6px 28px rgba(0,0,0,0.96)',
            }}
          >
            سکوت می‌سازه!
          </div>
        </div>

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
              <span style={{ color: V2_PALETTE.noiseRed }}>صدا</span>
              <span style={{ color: '#64748B', fontSize: 44 }}>+</span>
              <span style={{ color: V2_PALETTE.antiMint }}>ضدصدا</span>
              <span style={{ color: '#64748B', fontSize: 44 }}>=</span>
              <span
                style={{
                  color: '#FFFFFF',
                  padding: '2px 22px 6px',
                  borderRadius: 12,
                  backgroundColor: 'rgba(29,242,168,0.22)',
                  borderBottom: `4px solid ${V2_PALETTE.antiMint}`,
                  boxShadow: `0 0 32px rgba(29,242,168,0.45)`,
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
