import React from 'react';
import { interpolate } from 'remotion';
import { DEFAULT_FONT_FAMILY, clamp } from '../../../engine';

export const PALETTE = {
  skyTop: '#7DD3FC',
  skyMid: '#BAE6FD',
  mint: '#A7F3D0',
  mintDeep: '#34D399',
  turquoise: '#06B6D4',
  blue: '#0284C7',
  deepBlue: '#075985',
  navy: '#0C4A6E',
  sunny: '#FACC15',
  coral: '#FB7185',
  coralDeep: '#F43F5E',
  cream: '#FFFBEB',
  ink: '#164E63',
} as const;

export const clampOpts = {
  extrapolateLeft: 'clamp',
  extrapolateRight: 'clamp',
} as const;

export const sceneOpacity = (frame: number, start: number, end: number): number => {
  const enter = interpolate(frame, [start, start + 10], [0, 1], clampOpts);
  const exit = interpolate(frame, [end - 10, end], [1, 0], clampOpts);
  return clamp(Math.min(enter, exit), 0, 1);
};

const face = (cx: number, cy: number, frame: number, happy = true) => {
  const blink = frame % 96 > 90 ? 0.12 : 1;
  return (
    <g>
      <ellipse cx={cx - 34} cy={cy} rx={11} ry={15 * blink} fill={PALETTE.ink} />
      <ellipse cx={cx + 34} cy={cy} rx={11} ry={15 * blink} fill={PALETTE.ink} />
      <circle cx={cx - 30} cy={cy - 5} r={4} fill="#FFFFFF" />
      <circle cx={cx + 38} cy={cy - 5} r={4} fill="#FFFFFF" />
      <path
        d={
          happy
            ? `M ${cx - 30} ${cy + 34} Q ${cx} ${cy + 62} ${cx + 30} ${cy + 34}`
            : `M ${cx - 26} ${cy + 52} Q ${cx} ${cy + 30} ${cx + 26} ${cy + 52}`
        }
        fill="none"
        stroke={PALETTE.ink}
        strokeWidth={9}
        strokeLinecap="round"
      />
      <circle cx={cx - 66} cy={cy + 34} r={16} fill={PALETTE.coral} opacity={0.55} />
      <circle cx={cx + 66} cy={cy + 34} r={16} fill={PALETTE.coral} opacity={0.55} />
    </g>
  );
};

export interface CharacterProps {
  x: number;
  y: number;
  scale?: number;
  frame: number;
  rotate?: number;
  opacity?: number;
  happy?: boolean;
}

export const PhoneCharacter: React.FC<CharacterProps & { screen?: React.ReactNode }> = ({
  x,
  y,
  scale = 1,
  frame,
  rotate = 0,
  opacity = 1,
  happy = true,
  screen,
}) => {
  const bob = Math.sin(frame * 0.09) * 8;
  return (
    <g
      transform={`translate(${x} ${y + bob}) rotate(${rotate}) scale(${scale})`}
      opacity={opacity}
    >
      <ellipse cx={0} cy={292} rx={150} ry={26} fill={PALETTE.deepBlue} opacity={0.22} />
      <rect x={-138} y={-272} width={276} height={552} rx={54} fill={PALETTE.navy} />
      <rect x={-138} y={-272} width={276} height={552} rx={54} fill="none" stroke="#FFFFFF" strokeWidth={7} opacity={0.55} />
      <rect x={-116} y={-238} width={232} height={468} rx={38} fill="#E0F2FE" />
      <path d="M -116 -238 L 30 -238 L -70 230 L -116 230 Z" fill="#FFFFFF" opacity={0.38} />
      <rect x={-42} y={-262} width={84} height={16} rx={8} fill={PALETTE.navy} />
      {screen ?? face(0, -40, frame, happy)}
      <circle cx={0} cy={258} r={13} fill="#7DD3FC" />
      {/* little arms */}
      <path d="M -138 90 Q -205 60 -218 -8" fill="none" stroke={PALETTE.navy} strokeWidth={30} strokeLinecap="round" />
      <path d="M 138 90 Q 205 60 218 -8" fill="none" stroke={PALETTE.navy} strokeWidth={30} strokeLinecap="round" />
      <circle cx={-220} cy={-14} r={24} fill={PALETTE.sunny} />
      <circle cx={220} cy={-14} r={24} fill={PALETTE.sunny} />
    </g>
  );
};

export const EarbudCharacter: React.FC<CharacterProps & { body?: string; flip?: boolean }> = ({
  x,
  y,
  scale = 1,
  frame,
  rotate = 0,
  opacity = 1,
  happy = true,
  body = '#FFFFFF',
  flip = false,
}) => {
  const bob = Math.cos(frame * 0.11) * 10;
  const dir = flip ? -1 : 1;
  return (
    <g
      transform={`translate(${x} ${y + bob}) rotate(${rotate}) scale(${scale * dir} ${scale})`}
      opacity={opacity}
    >
      <ellipse cx={18} cy={252} rx={118} ry={22} fill={PALETTE.deepBlue} opacity={0.2} />
      {/* stem */}
      <rect x={38} y={-20} width={74} height={258} rx={37} fill={body} />
      <rect x={38} y={-20} width={74} height={258} rx={37} fill="none" stroke={PALETTE.blue} strokeWidth={6} opacity={0.35} />
      <rect x={52} y={176} width={46} height={18} rx={9} fill={PALETTE.turquoise} opacity={0.75} />
      {/* head */}
      <circle cx={-18} cy={-78} r={128} fill={body} />
      <circle cx={-18} cy={-78} r={128} fill="none" stroke={PALETTE.blue} strokeWidth={6} opacity={0.35} />
      <path d="M -128 -150 A 128 128 0 0 1 52 -190 A 150 150 0 0 0 -62 -52 Z" fill={PALETTE.skyMid} opacity={0.8} />
      <circle cx={-112} cy={-92} r={34} fill={PALETTE.turquoise} />
      <circle cx={-112} cy={-92} r={18} fill={PALETTE.deepBlue} />
      {face(-8, -86, frame, happy)}
      {/* arm waving */}
      <path d="M 92 42 Q 158 10 166 -58" fill="none" stroke={PALETTE.blue} strokeWidth={26} strokeLinecap="round" />
      <circle cx={168} cy={-66} r={22} fill={PALETTE.sunny} />
    </g>
  );
};

export const WaveRings: React.FC<{
  x: number;
  y: number;
  frame: number;
  color?: string;
  maxR?: number;
  opacity?: number;
}> = ({ x, y, frame, color = PALETTE.turquoise, maxR = 260, opacity = 1 }) => (
  <g opacity={opacity}>
    {[0, 1, 2].map((i) => {
      const p = ((frame * 1.6 + i * 34) % 102) / 102;
      return (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={36 + p * maxR}
          fill="none"
          stroke={color}
          strokeWidth={13 - p * 7}
          strokeLinecap="round"
          strokeDasharray="4 26"
          opacity={(1 - p) * 0.85}
        />
      );
    })}
  </g>
);

export const SpeechBubble: React.FC<{
  x: number;
  y: number;
  text: string;
  scale?: number;
  fill?: string;
  color?: string;
}> = ({ x, y, text, scale = 1, fill = '#FFFFFF', color = PALETTE.navy }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M -30 62 L -58 122 L 34 70 Z" fill={fill} />
    <rect x={-168} y={-72} width={336} height={142} rx={58} fill={fill} />
    <text
      x={0}
      y={20}
      textAnchor="middle"
      fontFamily={DEFAULT_FONT_FAMILY}
      fontSize={54}
      fontWeight={900}
      fill={color}
      direction="rtl"
    >
      {text}
    </text>
  </g>
);

export const LockBadge: React.FC<{ x: number; y: number; scale?: number; frame: number }> = ({
  x,
  y,
  scale = 1,
  frame,
}) => {
  const bob = Math.sin(frame * 0.1) * 7;
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${scale})`}>
      <circle cx={0} cy={0} r={118} fill={PALETTE.sunny} />
      <circle cx={0} cy={0} r={118} fill="none" stroke="#FFFFFF" strokeWidth={8} opacity={0.7} />
      <path d="M -42 6 L -42 -34 A 42 42 0 0 1 42 -34 L 42 6" fill="none" stroke={PALETTE.navy} strokeWidth={22} />
      <rect x={-62} y={-2} width={124} height={96} rx={24} fill={PALETTE.navy} />
      <circle cx={0} cy={36} r={16} fill={PALETTE.sunny} />
      <rect x={-8} y={42} width={16} height={30} rx={8} fill={PALETTE.sunny} />
    </g>
  );
};

export const MusicNote: React.FC<{
  x: number;
  y: number;
  scale?: number;
  color?: string;
  opacity?: number;
  rotate?: number;
}> = ({ x, y, scale = 1, color = PALETTE.coralDeep, opacity = 1, rotate = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`} opacity={opacity}>
    <ellipse cx={-26} cy={44} rx={30} ry={22} fill={color} transform="rotate(-18 -26 44)" />
    <rect x={0} y={-72} width={13} height={116} rx={6} fill={color} />
    <path d="M 0 -72 Q 58 -62 52 -6 Q 34 -38 0 -34 Z" fill={color} />
  </g>
);

export const Sparkles: React.FC<{ frame: number; points: Array<[number, number]> }> = ({
  frame,
  points,
}) => (
  <g>
    {points.map(([x, y], i) => {
      const s = 0.65 + 0.45 * Math.sin(frame * 0.16 + i * 1.7);
      const r = 26 * s;
      return (
        <path
          key={i}
          d={`M ${x} ${y - r} L ${x + r * 0.28} ${y - r * 0.28} L ${x + r} ${y} L ${x + r * 0.28} ${y + r * 0.28} L ${x} ${y + r} L ${x - r * 0.28} ${y + r * 0.28} L ${x - r} ${y} L ${x - r * 0.28} ${y - r * 0.28} Z`}
          fill={i % 2 ? PALETTE.sunny : '#FFFFFF'}
          opacity={0.9}
        />
      );
    })}
  </g>
);

export const BigLabel: React.FC<{
  x: number;
  y: number;
  text: string;
  size?: number;
  color?: string;
  scale?: number;
}> = ({ x, y, text, size = 92, color = PALETTE.navy, scale = 1 }) => (
  <text
    x={x}
    y={y}
    textAnchor="middle"
    fontFamily={DEFAULT_FONT_FAMILY}
    fontSize={size}
    fontWeight={900}
    fill={color}
    direction="rtl"
    transform={`translate(${x} ${y}) scale(${scale}) translate(${-x} ${-y})`}
    style={{ textShadow: '0 6px 0 rgba(255,255,255,0.75)' }}
  >
    {text}
  </text>
);
