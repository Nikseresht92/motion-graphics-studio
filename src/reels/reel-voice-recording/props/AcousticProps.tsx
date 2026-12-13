import React from 'react';
import { DEFAULT_FONT_FAMILY, DEFAULT_MONO_FAMILY, toPersianDigits } from '../../../engine';
import { computeAcousticSpectrum, computeVoiceNotePlayback } from '../math';
import { VOICE_PALETTE } from './VoiceStage';

/**
 * Sleek translucent floating Voice-Note Waveform Player HUD (editorial overlay style).
 * Replaces crude clipart phone silhouettes with a clean modern glass audio bar.
 */
export const FloatingVoiceNoteHud: React.FC<{
  x: number;
  y: number;
  width?: number;
  localFrame: number;
  durationFrames?: number;
  isPlaying?: boolean;
  accent?: string;
  label?: string;
  opacity?: number;
}> = ({
  x,
  y,
  width = 660,
  localFrame,
  durationFrames = 240,
  isPlaying = true,
  accent = VOICE_PALETTE.airCyan,
  label = 'پیام صوتی ارسالی تو',
  opacity = 1,
}) => {
  const playback = computeVoiceNotePlayback(
    isPlaying ? localFrame : 0,
    durationFrames,
    14
  );
  const mmss = `0:${String(playback.elapsedSec).padStart(2, '0')} / 0:${playback.totalSec}`;
  const height = 112;
  const waveStartX = 104;
  const waveSpan = width - 252;
  const barStep = waveSpan / playback.bars.length;

  return (
    <g transform={`translate(${x}, ${y})`} opacity={opacity}>
      <rect
        x={0}
        y={0}
        width={width}
        height={height}
        rx={18}
        fill="rgba(7, 11, 20, 0.86)"
        stroke="rgba(226, 232, 240, 0.24)"
        strokeWidth={1.6}
      />

      {/* Play / Pause tactile circle */}
      <circle cx={54} cy={height / 2} r={26} fill={accent} />
      {isPlaying ? (
        <g fill="#06101F">
          <rect x={45} y={height / 2 - 11} width={6} height={22} rx={2} />
          <rect x={57} y={height / 2 - 11} width={6} height={22} rx={2} />
        </g>
      ) : (
        <polygon
          points={`${48},${height / 2 - 11} ${48},${height / 2 + 11} ${66},${height / 2}`}
          fill="#06101F"
        />
      )}

      {/* Label above waveform */}
      <text
        x={width - 28}
        y={34}
        textAnchor="middle"
        fill="#CBD5E1"
        fontSize={16}
        fontWeight={700}
        fontFamily={DEFAULT_FONT_FAMILY}
        transform="translate(-62, 0)"
      >
        {label}
      </text>

      {/* Live 24-bar reactive voice waveform */}
      {playback.bars.map((h, i) => {
        const bx = waveStartX + i * barStep;
        const barH = Math.round(h * 46);
        const isPlayed = i / playback.bars.length <= playback.progress;
        return (
          <rect
            key={`fvn-${i}`}
            x={bx}
            y={64 - barH / 2}
            width={Math.max(4, barStep * 0.56)}
            height={barH}
            rx={2.5}
            fill={isPlayed ? accent : 'rgba(148, 163, 184, 0.36)'}
          />
        );
      })}

      {/* Tabular timestamp on right */}
      <text
        x={width - 78}
        y={74}
        textAnchor="middle"
        fill={VOICE_PALETTE.airCyanLight}
        fontSize={18}
        fontWeight={800}
        fontFamily={DEFAULT_MONO_FAMILY}
        direction="ltr"
      >
        {mmss}
      </text>
    </g>
  );
};

/**
 * Luminous directional acoustic ripple arcs blended cleanly onto painted scenes (`screen`).
 */
export const LuminousWaveArcs: React.FC<{
  x: number;
  y: number;
  frame: number;
  angleDeg?: number;
  color?: string;
  count?: number;
  maxRadius?: number;
  speed?: number;
  opacity?: number;
}> = ({
  x,
  y,
  frame,
  angleDeg = 0,
  color = VOICE_PALETTE.airCyan,
  count = 4,
  maxRadius = 175,
  speed = 0.036,
  opacity = 1,
}) => {
  if (opacity <= 0.01) {
    return null;
  }

  return (
    <g
      transform={`translate(${x}, ${y}) rotate(${angleDeg})`}
      opacity={opacity}
      style={{ mixBlendMode: 'screen' }}
    >
      {Array.from({ length: count }).map((_, i) => {
        const p = (frame * speed + i / count) % 1;
        const r = 20 + p * maxRadius;
        const ringOp = Math.sin(p * Math.PI) * 0.92;
        const arcX = (r * 0.52).toFixed(1);
        const arcY = (r * 0.56).toFixed(1);
        return (
          <g key={`lwa-${i}`} opacity={ringOp}>
            {/* Soft outer bloom stroke */}
            <path
              d={`M ${arcX} -${arcY} A ${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${arcX} ${arcY}`}
              fill="none"
              stroke={color}
              strokeWidth={9}
              strokeLinecap="round"
              opacity={0.22}
            />
            {/* Crisp luminous core arc */}
            <path
              d={`M ${arcX} -${arcY} A ${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${arcX} ${arcY}`}
              fill="none"
              stroke={color}
              strokeWidth={3.4}
              strokeLinecap="round"
            />
          </g>
        );
      })}
    </g>
  );
};

/**
 * Expanding concentric luminous energy pulse rings for skull/cochlea resonance VFX (`screen`).
 */
export const LuminousResonanceRings: React.FC<{
  x: number;
  y: number;
  frame: number;
  color?: string;
  maxRadius?: number;
  count?: number;
  speed?: number;
  opacity?: number;
}> = ({
  x,
  y,
  frame,
  color = VOICE_PALETTE.boneAmberLight,
  maxRadius = 110,
  count = 3,
  speed = 0.032,
  opacity = 1,
}) => {
  if (opacity <= 0.01) {
    return null;
  }

  return (
    <g transform={`translate(${x}, ${y})`} opacity={opacity} style={{ mixBlendMode: 'screen' }}>
      <circle cx={0} cy={0} r={maxRadius * 0.55} fill={color} opacity={0.14} />
      {Array.from({ length: count }).map((_, idx) => {
        const p = (frame * speed + idx / count) % 1;
        const r = 14 + p * maxRadius;
        const op = (1 - p) * 0.85;
        return (
          <circle
            key={`lrr-${idx}`}
            cx={0}
            cy={0}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={3.2}
            opacity={op}
          />
        );
      })}
    </g>
  );
};

/**
 * Calibrated Scientific Dual-Curve Acoustic Frequency Spectrum (80 Hz – 4 kHz).
 * Visualizes the +6 dB low-frequency bass boost added by skull bone conduction.
 */
export const DualSpectrumAnalyzer: React.FC<{
  x: number;
  y: number;
  width?: number;
  height?: number;
  boneMix: number; // 0 = air-only, 1 = full bone + air
  frame: number;
  showDropAlert?: boolean;
}> = ({
  x,
  y,
  width = 860,
  height = 296,
  boneMix,
  frame,
  showDropAlert = false,
}) => {
  const points = computeAcousticSpectrum(boneMix, frame, 28);
  const padL = 62;
  const padR = 36;
  const padT = 62;
  const padB = 54;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const toX = (ratio: number) => padL + ratio * plotW;
  const toY = (dbNorm: number) => padT + (1 - dbNorm) * plotH;

  const airPath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.xRatio).toFixed(1)} ${toY(p.airDb).toFixed(1)}`)
    .join(' ');

  const combinedPath = points
    .map(
      (p, i) =>
        `${i === 0 ? 'M' : 'L'} ${toX(p.xRatio).toFixed(1)} ${toY(p.combinedDb).toFixed(1)}`
    )
    .join(' ');

  const boostFillPath =
    combinedPath +
    ' ' +
    [...points]
      .reverse()
      .map((p) => `L ${toX(p.xRatio).toFixed(1)} ${toY(p.airDb).toFixed(1)}`)
      .join(' ') +
    ' Z';

  const gridTicks = [
    { label: '100 Hz', ratio: 0.06 },
    { label: '300 Hz', ratio: 0.34 },
    { label: '1 kHz', ratio: 0.65 },
    { label: '4 kHz', ratio: 0.98 },
  ];

  return (
    <g transform={`translate(${x}, ${y})`}>
      <defs>
        <linearGradient id="vrecBoostFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={VOICE_PALETTE.boneAmber} stopOpacity="0.52" />
          <stop offset="100%" stopColor={VOICE_PALETTE.boneAmber} stopOpacity="0.06" />
        </linearGradient>
      </defs>

      <rect
        x={0}
        y={0}
        width={width}
        height={height}
        rx={16}
        fill="rgba(7, 11, 20, 0.9)"
        stroke={showDropAlert ? 'rgba(239, 68, 68, 0.65)' : 'rgba(226, 232, 240, 0.24)'}
        strokeWidth={1.6}
      />

      {/* RTL-safe centered title inside right edge */}
      <text
        x={width - 118}
        y={36}
        textAnchor="middle"
        fill="#E2E8F0"
        fontSize={20}
        fontWeight={800}
        fontFamily={DEFAULT_FONT_FAMILY}
      >
        طیف فرکانسی صدا
      </text>

      {/* Legend 1: Inside Head */}
      <line x1={32} y1={30} x2={58} y2={30} stroke={VOICE_PALETTE.boneAmber} strokeWidth={3.5} />
      <text
        x={152}
        y={36}
        textAnchor="middle"
        fill={VOICE_PALETTE.boneAmberLight}
        fontSize={16}
        fontWeight={700}
        fontFamily={DEFAULT_FONT_FAMILY}
      >
        داخل سر (هوا + استخوان)
      </text>

      {/* Legend 2: Voice Note */}
      <line
        x1={270}
        y1={30}
        x2={296}
        y2={30}
        stroke={VOICE_PALETTE.airCyan}
        strokeWidth={3}
        strokeDasharray="6 4"
      />
      <text
        x={386}
        y={36}
        textAnchor="middle"
        fill={VOICE_PALETTE.airCyanLight}
        fontSize={16}
        fontWeight={700}
        fontFamily={DEFAULT_FONT_FAMILY}
      >
        صدای ویس (فقط هوا)
      </text>

      {[0.25, 0.5, 0.75, 1].map((lv, idx) => (
        <line
          key={`hg-${idx}`}
          x1={padL}
          y1={toY(lv)}
          x2={width - padR}
          y2={toY(lv)}
          stroke="rgba(148, 163, 184, 0.14)"
          strokeWidth={1}
        />
      ))}

      {gridTicks.map((tick) => {
        const tx = toX(tick.ratio);
        return (
          <g key={tick.label}>
            <line
              x1={tx}
              y1={padT}
              x2={tx}
              y2={padT + plotH}
              stroke="rgba(148, 163, 184, 0.16)"
              strokeWidth={1}
            />
            <text
              x={tx}
              y={height - 18}
              textAnchor="middle"
              fill="#94A3B8"
              fontSize={16}
              fontWeight={700}
              fontFamily={DEFAULT_MONO_FAMILY}
              direction="ltr"
            >
              {tick.label}
            </text>
          </g>
        );
      })}

      <rect
        x={toX(0.05)}
        y={padT}
        width={toX(0.36) - toX(0.05)}
        height={plotH}
        fill={showDropAlert ? 'rgba(239, 68, 68, 0.12)' : 'rgba(245, 158, 11, 0.08)'}
      />

      {boneMix > 0.04 ? <path d={boostFillPath} fill="url(#vrecBoostFill)" /> : null}

      <path
        d={airPath}
        fill="none"
        stroke={VOICE_PALETTE.airCyan}
        strokeWidth={3.5}
        strokeDasharray="10 6"
        strokeLinecap="round"
      />

      <path
        d={combinedPath}
        fill="none"
        stroke={boneMix > 0.15 ? VOICE_PALETTE.boneAmberLight : VOICE_PALETTE.airCyanLight}
        strokeWidth={4.2}
        strokeLinecap="round"
      />

      <g transform={`translate(${toX(0.205)}, ${padT + 36})`}>
        <rect
          x={-118}
          y={-22}
          width={236}
          height={44}
          rx={8}
          fill="rgba(7, 11, 20, 0.88)"
          stroke={showDropAlert ? VOICE_PALETTE.crimson : VOICE_PALETTE.boneAmber}
          strokeWidth={1.4}
        />
        <text
          x={0}
          y={7}
          textAnchor="middle"
          fill={showDropAlert ? VOICE_PALETTE.crimsonLight : VOICE_PALETTE.boneAmberLight}
          fontSize={18}
          fontWeight={800}
          fontFamily={DEFAULT_FONT_FAMILY}
        >
          {showDropAlert
            ? `افت بم: ${toPersianDigits('۶.۴-')} dB`
            : `تقویت بم جمجمه: ${toPersianDigits('۶+')} dB`}
        </text>
      </g>
    </g>
  );
};
