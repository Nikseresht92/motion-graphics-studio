import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { LtrToken, PopBurst, SceneFrame } from '../components/SharedUI';
import { COLORS, FONT_FAMILY, HEIGHT, SAFE_ZONE, SCENES, SUB_BEATS, WIDTH } from '../timings';

// Crisp tap-bounce animation at 01:10.8 (global 2124 -> local 84)
const TAP_LOCAL = SUB_BEATS.s7FollowTap - SCENES.scene7.from; // 84

const CX = SAFE_ZONE.centerX; // 512
const CY = 868;

export const Scene7Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Snappy card entrance
  const cardSpring = spring({
    frame: frame - 4,
    fps,
    config: { damping: 14, stiffness: 155, mass: 0.9 },
  });

  // Pill button entrance
  const buttonSpring = spring({
    frame: frame - 18,
    fps,
    config: { damping: 13, stiffness: 185, mass: 0.8 },
  });

  // Tap-bounce sequence at local 84 (01:10.8)
  const tapElapsed = frame - TAP_LOCAL;
  let tapScale = 1;
  if (tapElapsed >= 0 && tapElapsed < 28) {
    if (tapElapsed < 6) {
      tapScale = interpolate(tapElapsed, [0, 6], [1, 0.88], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.inOut(Easing.cubic),
      });
    } else if (tapElapsed < 16) {
      tapScale = interpolate(tapElapsed, [6, 16], [0.88, 1.1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.cubic),
      });
    } else {
      tapScale = interpolate(tapElapsed, [16, 28], [1.1, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.inOut(Easing.cubic),
      });
    }
  }

  // Expanding ripple ring on tap-bounce
  const rippleT = interpolate(tapElapsed, [2, 26], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const rippleOpacity = tapElapsed >= 2 && tapElapsed <= 26 ? 1 - rippleT : 0;

  // Continuous subtle orbital ring rotations (stays gracefully alive during 01:12-01:13 hold)
  const orbitOuter = frame * 0.48;
  const orbitMid = -frame * 0.65;
  const orbitInner = frame * 0.92;
  const glowPulse = 0.72 + 0.28 * Math.sin(frame * 0.14);

  return (
    <SceneFrame scene={SCENES.scene7}>
      {/* Rotating Subtle Cyan/Gold Orbital Rings Behind Dark-Glass Card */}
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        width={WIDTH}
        height={HEIGHT}
        style={{ position: 'absolute', inset: 0 }}
      >
        <defs>
          <filter id="cc-s7-cyan-glow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="14" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <filter id="cc-s7-gold-glow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="10" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <g transform={`translate(${CX}, ${CY})`}>
          {/* Soft ambient cosmic halo */}
          <circle cx={0} cy={0} r={420} fill={COLORS.cyan} opacity={0.055 * glowPulse} />
          <circle cx={0} cy={0} r={300} fill={COLORS.gold} opacity={0.045} />

          {/* Outer Cyan Dashed Orbital Ring + Orbiting Satellite Node */}
          <g transform={`rotate(${orbitOuter})`}>
            <circle
              cx={0}
              cy={0}
              r={410}
              fill="none"
              stroke={COLORS.cyan}
              strokeWidth={3}
              strokeDasharray="24 20"
              opacity={0.42}
            />
            <circle
              cx={410}
              cy={0}
              r={12}
              fill={COLORS.cyanBright}
              stroke={COLORS.ink}
              strokeWidth={4}
              filter="url(#cc-s7-cyan-glow)"
            />
            <circle
              cx={-410}
              cy={0}
              r={8}
              fill={COLORS.gold}
              stroke={COLORS.ink}
              strokeWidth={3.5}
            />
          </g>

          {/* Middle Gold Orbital Ring + Node */}
          <g transform={`rotate(${orbitMid})`}>
            <circle
              cx={0}
              cy={0}
              r={338}
              fill="none"
              stroke={COLORS.gold}
              strokeWidth={2.6}
              strokeDasharray="12 26"
              opacity={0.48}
            />
            <circle
              cx={0}
              cy={-338}
              r={11}
              fill={COLORS.goldBright}
              stroke={COLORS.ink}
              strokeWidth={4}
              filter="url(#cc-s7-gold-glow)"
            />
          </g>

          {/* Inner Cyan Solid Thin Ring */}
          <g transform={`rotate(${orbitInner})`}>
            <circle
              cx={0}
              cy={0}
              r={268}
              fill="none"
              stroke={COLORS.cyanBright}
              strokeWidth={2}
              strokeDasharray="80 34"
              opacity={0.35}
            />
          </g>
        </g>

        {/* Tap PopBurst at 01:10.8 */}
        <PopBurst
          cx={CX}
          cy={1015}
          startFrame={TAP_LOCAL + 4}
          color={COLORS.cyanBright}
          radius={130}
          rays={12}
        />
      </svg>

      {/* Clean Dark-Glass Outro Card Centered Inside Instagram Safe Zone */}
      <div
        style={{
          position: 'absolute',
          top: 620,
          left: SAFE_ZONE.left + 44,
          width: SAFE_ZONE.width - 88,
          padding: '62px 48px 58px',
          borderRadius: 46,
          backgroundColor: 'rgba(11, 19, 43, 0.88)',
          border: `6px solid ${COLORS.ink}`,
          boxShadow: `0 18px 0 ${COLORS.ink}, inset 0 0 0 3px rgba(0, 229, 255, 0.55), 0 0 60px rgba(0, 229, 255, 0.18)`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          gap: 44,
          opacity: Math.min(1, cardSpring * 1.4),
          transform: `scale(${0.86 + cardSpring * 0.14}) translateY(${(1 - cardSpring) * 32}px)`,
          zIndex: 35,
        }}
      >
        {/* Minimal Geometric Emblem Above Title */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <span
            style={{
              width: 14,
              height: 14,
              borderRadius: '50%',
              backgroundColor: COLORS.gold,
              border: `3px solid ${COLORS.ink}`,
              boxShadow: `0 0 12px ${COLORS.gold}`,
            }}
          />
          <span
            style={{
              width: 68,
              height: 6,
              borderRadius: 999,
              backgroundColor: COLORS.cyan,
              boxShadow: `0 0 14px ${COLORS.cyan}`,
            }}
          />
          <span
            style={{
              width: 14,
              height: 14,
              borderRadius: '50%',
              backgroundColor: COLORS.gold,
              border: `3px solid ${COLORS.ink}`,
              boxShadow: `0 0 12px ${COLORS.gold}`,
            }}
          />
        </div>

        {/* Main Persian Card Headline */}
        <div
          style={{
            fontFamily: FONT_FAMILY,
            fontSize: 52,
            fontWeight: 900,
            lineHeight: 1.42,
            color: COLORS.white,
            direction: 'rtl',
            textShadow: `0 5px 0 ${COLORS.ink}`,
            maxWidth: 680,
          }}
        >
          پشت‌پرده‌ی ساده‌ی تکنولوژی‌های روزمره
        </div>

        {/* Glowing Cyan Follow + Pill Button with Crisp Tap-Bounce at 01:10.8 */}
        <div
          style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: Math.min(1, buttonSpring * 1.4),
            transform: `scale(${(0.75 + buttonSpring * 0.25) * tapScale})`,
          }}
        >
          {/* Expanding Cyan Tap Ripple Ring */}
          {rippleOpacity > 0.01 ? (
            <div
              style={{
                position: 'absolute',
                inset: -16 - rippleT * 36,
                borderRadius: 999,
                border: `5px solid ${COLORS.cyanBright}`,
                opacity: rippleOpacity,
                pointerEvents: 'none',
              }}
            />
          ) : null}

          <div
            style={{
              padding: '22px 68px',
              borderRadius: 999,
              background: `linear-gradient(180deg, ${COLORS.cyanBright} 0%, ${COLORS.cyan} 100%)`,
              border: `6px solid ${COLORS.ink}`,
              boxShadow: `0 10px 0 ${COLORS.ink}, 0 0 ${Math.round(30 + glowPulse * 22)}px ${COLORS.cyan}AA`,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: FONT_FAMILY,
              fontSize: 44,
              fontWeight: 900,
              color: COLORS.ink,
              letterSpacing: '0.02em',
            }}
          >
            <LtrToken>Follow +</LtrToken>
          </div>
        </div>
      </div>
    </SceneFrame>
  );
};
