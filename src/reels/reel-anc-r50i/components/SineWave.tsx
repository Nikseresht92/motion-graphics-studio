import React, { useId } from 'react';
import { buildSineWavePath } from '../math';

export interface SineWaveProps {
  width?: number;
  height?: number;
  amplitude: number;
  frequency: number;
  phase: number;
  color: string;
  strokeWidth?: number;
  opacity?: number;
  jaggedness?: number;
  /** Exact 180-degree phase inversion (`phase + Math.PI`) for anti-noise */
  invertPhase?: boolean;
  /** 0 = full amplitude, 1 = completely flattened glowing silent line */
  cancelProgress?: number;
  startRatio?: number;
  endRatio?: number;
  spikeCenterRatio?: number;
  spikeWidthRatio?: number;
  spikeAmplitude?: number;
  envelopeTaper?: number;
  samples?: number;
  glowStrength?: number;
  scaleY?: number;
  /** Render a secondary offset harmonic ribbon for cinema energy depth */
  doubleRibbon?: boolean;
  style?: React.CSSProperties;
}

/**
 * Cinema-grade math-driven SVG acoustic laser wave with exact `phase + Math.PI`
 * inversion, smooth destructive cancellation flattening, white-hot inner core,
 * and optional secondary harmonic ribbon.
 */
export const SineWave: React.FC<SineWaveProps> = ({
  width = 1080,
  height = 280,
  amplitude,
  frequency,
  phase,
  color,
  strokeWidth = 6,
  opacity = 1,
  jaggedness = 0,
  invertPhase = false,
  cancelProgress = 0,
  startRatio = 0,
  endRatio = 1,
  spikeCenterRatio,
  spikeWidthRatio,
  spikeAmplitude,
  envelopeTaper = 0.06,
  samples = 160,
  glowStrength = 10,
  scaleY = 1,
  doubleRibbon = false,
  style,
}) => {
  const filterId = useId().replace(/:/g, '');
  const centerY = height / 2;

  const pathD = buildSineWavePath({
    width,
    centerY,
    amplitude,
    frequency,
    phase,
    samples,
    jaggedness,
    invertPhase,
    cancelProgress,
    startRatio,
    endRatio,
    spikeCenterRatio,
    spikeWidthRatio,
    spikeAmplitude,
    envelopeTaper,
  });

  const secondaryPathD = doubleRibbon
    ? buildSineWavePath({
        width,
        centerY,
        amplitude: amplitude * 0.56,
        frequency: frequency * 1.08,
        phase: phase + 0.55,
        samples: Math.max(90, Math.round(samples * 0.75)),
        jaggedness: jaggedness * 0.65,
        invertPhase,
        cancelProgress,
        startRatio,
        endRatio,
        spikeCenterRatio,
        spikeWidthRatio,
        spikeAmplitude: spikeAmplitude ? spikeAmplitude * 0.62 : undefined,
        envelopeTaper,
      })
    : '';

  if (!pathD) {
    return null;
  }

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{
        overflow: 'visible',
        opacity,
        ...style,
      }}
    >
      <defs>
        <filter id={`wave-glow-${filterId}`} x="-25%" y="-55%" width="150%" height="210%">
          <feGaussianBlur stdDeviation={glowStrength} result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <g transform={`translate(0 ${centerY}) scale(1 ${scaleY}) translate(0 ${-centerY})`}>
        {/* Optional subtle ghost harmonic ribbon */}
        {secondaryPathD ? (
          <path
            d={secondaryPathD}
            fill="none"
            stroke={color}
            strokeWidth={Math.max(2, strokeWidth * 0.45)}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.32}
          />
        ) : null}

        {/* Wide volumetric bloom aura */}
        <path
          d={pathD}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth * 3.1}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.24}
          filter={`url(#wave-glow-${filterId})`}
        />

        {/* Crisp vivid outer signal */}
        <path
          d={pathD}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* White-hot laser core */}
        <path
          d={pathD}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={Math.max(1.5, strokeWidth * 0.34)}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.78}
        />
      </g>
    </svg>
  );
};
