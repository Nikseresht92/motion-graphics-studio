import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_FONT_FAMILY, DepthLayer, clamp } from '../../../engine';
import { CAPTION_BEATS } from '../timings';
import { PALETTE, clampOpts } from './Characters';

const cloud = (x: number, y: number, s: number, opacity: number) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
    <ellipse cx={0} cy={0} rx={150} ry={58} fill="#FFFFFF" />
    <circle cx={-78} cy={-26} r={62} fill="#FFFFFF" />
    <circle cx={18} cy={-52} r={82} fill="#FFFFFF" />
    <circle cx={104} cy={-18} r={56} fill="#FFFFFF" />
  </g>
);

export const BrightWorld: React.FC<{ frame: number }> = ({ frame }) => {
  const drift = Math.sin(frame * 0.008) * 26;
  const drift2 = Math.cos(frame * 0.006) * 38;
  return (
    <svg
      viewBox="0 0 1080 1920"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
    >
      <defs>
        <linearGradient id="btSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={PALETTE.skyTop} />
          <stop offset="42%" stopColor={PALETTE.skyMid} />
          <stop offset="72%" stopColor="#CCFBF1" />
          <stop offset="100%" stopColor={PALETTE.mint} />
        </linearGradient>
        <linearGradient id="btCaptionBand" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={PALETTE.deepBlue} stopOpacity={0} />
          <stop offset="34%" stopColor={PALETTE.deepBlue} stopOpacity={0.82} />
          <stop offset="100%" stopColor={PALETTE.navy} stopOpacity={0.97} />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={1080} height={1920} fill="url(#btSky)" />
      {/* sun with stepped halo rings */}
      <circle cx={905} cy={300} r={190} fill={PALETTE.sunny} opacity={0.22} />
      <circle cx={905} cy={300} r={142} fill={PALETTE.sunny} opacity={0.34} />
      <circle cx={905} cy={300} r={98} fill="#FDE68A" />
      <circle cx={905} cy={300} r={76} fill={PALETTE.sunny} />
      {cloud(210 + drift, 360, 0.82, 0.92)}
      {cloud(820 + drift2, 560, 0.62, 0.78)}
      {cloud(150 - drift2, 760, 0.5, 0.62)}
      {cloud(930 + drift, 980, 0.55, 0.55)}
      {/* distant hills, multiplane feel */}
      <path d="M0 1260 Q 270 1120 540 1240 T 1080 1210 L1080 1920 L0 1920 Z" fill="#6EE7B7" opacity={0.72} />
      <path d="M0 1380 Q 330 1250 660 1370 T 1080 1340 L1080 1920 L0 1920 Z" fill={PALETTE.mintDeep} opacity={0.55} />
      {/* dotted confetti dots */}
      {Array.from({ length: 34 }, (_, i) => {
        const x = (i * 173 + 70) % 1040;
        const y = 280 + ((i * 211) % 980) + Math.sin(frame * 0.05 + i) * 9;
        const colors = ['#FFFFFF', PALETTE.sunny, PALETTE.coral, PALETTE.turquoise];
        return <circle key={i} cx={x} cy={y} r={5 + (i % 4) * 2.4} fill={colors[i % 4]} opacity={0.75} />;
      })}
      <rect x={0} y={1390} width={1080} height={530} fill="url(#btCaptionBand)" />
    </svg>
  );
};

export const ForegroundLeaves: React.FC<{ frame: number }> = ({ frame }) => (
  <DepthLayer depth={0.55} opacity={0.9}>
    <svg
      viewBox="0 0 1080 1920"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
    >
      {[-40, 90, 960, 1085].map((x, i) => (
        <g key={i} transform={`translate(${x + Math.sin(frame * 0.04 + i * 2) * 10} ${1335 + (i % 2) * 70}) rotate(${i % 2 ? 24 : -24})`}>
          <path d="M0 0 Q 70 -150 150 -170 Q 130 -40 20 34 Z" fill={PALETTE.mintDeep} opacity={0.5} />
          <path d="M0 20 Q 90 -70 170 -70 Q 110 30 10 54 Z" fill="#059669" opacity={0.38} />
        </g>
      ))}
    </svg>
  </DepthLayer>
);

const captionScrimStyle: React.CSSProperties = {
  position: 'absolute',
  bottom: 0,
  left: 0,
  right: 0,
  height: 500,
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'center',
  paddingTop: 92,
  paddingLeft: 84,
  paddingRight: 146,
  direction: 'rtl',
  fontFamily: DEFAULT_FONT_FAMILY,
  pointerEvents: 'none',
  zIndex: 30,
};

const captionTextStyle: React.CSSProperties = {
  margin: 0,
  maxWidth: 850,
  textAlign: 'center',
  fontSize: 45,
  lineHeight: 1.5,
  fontWeight: 900,
  color: '#FFFFFF',
  letterSpacing: -0.2,
  textShadow: '0 5px 0 rgba(8,47,73,0.95), 0 2px 0 rgba(8,47,73,0.9)',
  wordBreak: 'keep-all',
  textWrap: 'balance',
};

export const CaptionOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const active = CAPTION_BEATS.find((b) => frame >= b.start && frame < b.end);
  if (!active || active.hideCaption) {
    return null;
  }
  const local = Math.max(0, frame - active.start);
  const enter = spring({ frame: local, fps, config: { damping: 14, stiffness: 215 } });
  const exit = interpolate(frame, [active.end - 5, active.end], [1, 0], clampOpts);
  return (
    <div style={{ ...captionScrimStyle, opacity: exit }}>
      <p
        style={{
          ...captionTextStyle,
          opacity: clamp(enter * exit, 0, 1),
          transform: `translateY(${interpolate(enter, [0, 1], [16, 0])}px)`,
        }}
      >
        {active.caption}
      </p>
    </div>
  );
};
