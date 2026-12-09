import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { createDustParticles, evaluateParticleAtFrame } from '../math';
import { COLORS, HEIGHT, WIDTH } from '../timings';

const DUST_PARTICLES = createDustParticles(38);

const GRID_STEP = 90;
const VERTICAL_LINES = Array.from(
  { length: Math.floor(WIDTH / GRID_STEP) + 1 },
  (_, i) => i * GRID_STEP
);
const HORIZONTAL_LINES = Array.from(
  { length: Math.floor(HEIGHT / GRID_STEP) + 1 },
  (_, i) => i * GRID_STEP
);

const rootStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: WIDTH,
  height: HEIGHT,
  pointerEvents: 'none',
  overflow: 'hidden',
};

const grainStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  pointerEvents: 'none',
  mixBlendMode: 'overlay',
  opacity: 0.06,
};

export const CosmicBackdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const slowSpin = frame * 0.055;
  const counterSpin = -frame * 0.035;
  const driftX = Math.sin(frame * 0.01) * 14;
  const driftY = Math.cos(frame * 0.012) * 10;

  return (
    <AbsoluteFill style={rootStyle}>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        width={WIDTH}
        height={HEIGHT}
        style={{ position: 'absolute', inset: 0 }}
      >
        <defs>
          <radialGradient
            id="cc-bg-space"
            cx="48%"
            cy="44%"
            r="68%"
            fx="48%"
            fy="44%"
          >
            <stop offset="0%" stopColor={COLORS.bgRadial} />
            <stop offset="52%" stopColor={COLORS.bgMid} />
            <stop offset="100%" stopColor={COLORS.bgDeep} />
          </radialGradient>

          <radialGradient id="cc-bg-vignette" cx="50%" cy="50%" r="72%">
            <stop offset="52%" stopColor="#040714" stopOpacity="0" />
            <stop offset="86%" stopColor="#040714" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#02040C" stopOpacity="0.78" />
          </radialGradient>

          <filter id="cc-bg-dust-glow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="2.4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Deep Cosmic Radial Gradient */}
        <rect x={0} y={0} width={WIDTH} height={HEIGHT} fill="url(#cc-bg-space)" />

        {/* Stepped Cosmic Halo Rings (Kurzgesagt atmospheric depth) */}
        <g transform={`translate(${512 + driftX * 0.4}, ${880 + driftY * 0.4})`}>
          <circle cx={0} cy={0} r={740} fill={COLORS.cyan} opacity={0.022} />
          <circle cx={0} cy={0} r={520} fill={COLORS.cyan} opacity={0.028} />
          <circle cx={0} cy={0} r={320} fill={COLORS.gold} opacity={0.02} />
        </g>

        {/* Subtle Geometric Tech Grid */}
        <g opacity={0.065} stroke={COLORS.cyan} strokeWidth={1}>
          {VERTICAL_LINES.map((x) => (
            <line key={`v-${x}`} x1={x} y1={0} x2={x} y2={HEIGHT} />
          ))}
          {HORIZONTAL_LINES.map((y) => (
            <line key={`h-${y}`} x1={0} y1={y} x2={WIDTH} y2={y} />
          ))}
        </g>

        {/* Subtle Crosshair Accents on Grid Intersections */}
        <g opacity={0.14} stroke={COLORS.cyanBright} strokeWidth={1.5}>
          {[
            [180, 360],
            [810, 360],
            [180, 1260],
            [810, 1260],
            [540, 810],
          ].map(([cx, cy], idx) => (
            <g key={`x-${idx}`} transform={`translate(${cx}, ${cy})`}>
              <line x1={-7} y1={0} x2={7} y2={0} />
              <line x1={0} y1={-7} x2={0} y2={7} />
            </g>
          ))}
        </g>

        {/* Subtle Slow-Rotating Cosmic Orbital Guides */}
        <g
          transform={`translate(${512 + driftX * 0.25}, ${900 + driftY * 0.25})`}
          opacity={0.09}
        >
          <g transform={`rotate(${slowSpin})`}>
            <circle
              cx={0}
              cy={0}
              r={430}
              fill="none"
              stroke={COLORS.cyan}
              strokeWidth={1.6}
              strokeDasharray="16 28"
            />
          </g>
          <g transform={`rotate(${counterSpin})`}>
            <circle
              cx={0}
              cy={0}
              r={640}
              fill="none"
              stroke={COLORS.gold}
              strokeWidth={1.3}
              strokeDasharray="8 34"
            />
          </g>
        </g>

        {/* Deterministic Floating Cosmic Dust Particles */}
        <g filter="url(#cc-bg-dust-glow)">
          {DUST_PARTICLES.map((p) => {
            const { x, y, opacity } = evaluateParticleAtFrame(p, frame);
            const fill =
              p.colorKind === 'cyan'
                ? COLORS.cyan
                : p.colorKind === 'gold'
                  ? COLORS.gold
                  : '#E2E8F0';
            return (
              <circle
                key={p.id}
                cx={x}
                cy={y}
                r={p.radius}
                fill={fill}
                opacity={opacity}
              />
            );
          })}
        </g>

        {/* Soft Edge Vignette */}
        <rect
          x={0}
          y={0}
          width={WIDTH}
          height={HEIGHT}
          fill="url(#cc-bg-vignette)"
        />
      </svg>

      {/* Subtle Static Tactile Print Grain (Fixed seed = zero flicker) */}
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        style={grainStyle}
        preserveAspectRatio="none"
      >
        <defs>
          <filter id="cc-bg-grain">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.72"
              numOctaves="2"
              seed="11"
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>
        <rect
          x={0}
          y={0}
          width={WIDTH}
          height={HEIGHT}
          filter="url(#cc-bg-grain)"
        />
      </svg>
    </AbsoluteFill>
  );
};
