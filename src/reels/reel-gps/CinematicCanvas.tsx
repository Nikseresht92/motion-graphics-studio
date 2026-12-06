import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { PALETTE } from './constants';

export interface CinematicCanvasProps {
  accentColor?: string;
  starOpacity?: number;
  mistOpacity?: number;
}

interface StarParticle {
  id: number;
  x: number;
  y: number;
  r: number;
  baseOpacity: number;
  speed: number;
  phase: number;
  warm: boolean;
}

interface DustMote {
  id: number;
  x: number;
  y: number;
  r: number;
  driftX: number;
  driftY: number;
  phase: number;
  opacity: number;
}

const STARS: StarParticle[] = Array.from({ length: 65 }, (_, i) => {
  const s1 = Math.sin(i * 12.9898 + 4.1414) * 43758.5453;
  const s2 = Math.sin(i * 78.233 + 1.618) * 24634.6345;
  const s3 = Math.sin(i * 39.425 + 9.213) * 19531.1234;
  const r1 = s1 - Math.floor(s1);
  const r2 = s2 - Math.floor(s2);
  const r3 = s3 - Math.floor(s3);

  return {
    id: i,
    x: 2 + r1 * 96,
    y: 2 + r2 * 64,
    r: 0.9 + r3 * 2.1,
    baseOpacity: 0.18 + r3 * 0.6,
    speed: 0.025 + r1 * 0.045,
    phase: r2 * Math.PI * 2,
    warm: i % 4 === 0,
  };
});

// ذرات ریز معلق در هوا (Atmospheric Dust) برای عمق سینمایی
const DUST_MOTES: DustMote[] = Array.from({ length: 24 }, (_, i) => {
  const s1 = Math.sin(i * 51.17 + 2.3) * 18421.7;
  const s2 = Math.sin(i * 19.73 + 7.1) * 31942.3;
  const s3 = Math.sin(i * 83.41 + 0.9) * 12731.9;
  const r1 = s1 - Math.floor(s1);
  const r2 = s2 - Math.floor(s2);
  const r3 = s3 - Math.floor(s3);

  return {
    id: i,
    x: r1 * 1080,
    y: 250 + r2 * 1450,
    r: 1.8 + r3 * 3.8,
    driftX: (r1 - 0.5) * 0.45,
    driftY: -0.15 - r3 * 0.35,
    phase: r2 * Math.PI * 2,
    opacity: 0.1 + r3 * 0.22,
  };
});

export const CinematicCanvas: React.FC<CinematicCanvasProps> = ({
  accentColor = PALETTE.amberGlow,
  starOpacity = 0.65,
  mistOpacity = 1,
}) => {
  const frame = useCurrentFrame();

  const fog1X = Math.sin(frame * 0.006) * 80;
  const fog1Y = Math.cos(frame * 0.005) * 35;

  const fog2X = Math.cos(frame * 0.005 + 1.8) * 95;
  const fog2Y = Math.sin(frame * 0.004 + 0.7) * 45;

  const fog3X = Math.sin(frame * 0.007 + 3.1) * 65;
  const fog3Y = Math.cos(frame * 0.005 + 2.2) * 30;

  const breath = 0.88 + Math.sin(frame * 0.028) * 0.12;

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, #030D11 0%, #071B22 28%, #0E2F39 62%, #071920 88%, #030A0D 100%)`,
        overflow: 'hidden',
      }}
    >
      {/* هاله عمیق محیطی با حالت Screen برای درخشش واقعی نه تخت */}
      <div
        style={{
          position: 'absolute',
          inset: -160,
          background: `radial-gradient(ellipse 72% 52% at 50% 42%, ${accentColor}30 0%, ${accentColor}0D 42%, transparent 72%)`,
          mixBlendMode: 'screen',
          opacity: breath,
          transform: `translate(${fog3X * 0.4}px, ${fog3Y * 0.4}px)`,
        }}
      />

      {/* ابرهای مِه نقاشی‌گونه (سبز نفتی و آبی تیره شبیه پس‌زمینه تصویر مرجع) */}
      <div
        style={{
          position: 'absolute',
          top: '6%',
          left: '-24%',
          width: 1120,
          height: 920,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(34, 96, 110, 0.44) 0%, rgba(18, 60, 71, 0.18) 48%, transparent 74%)',
          opacity: 0.72 * mistOpacity,
          transform: `translate(${fog1X}px, ${fog1Y}px) rotate(-8deg)`,
          mixBlendMode: 'screen',
        }}
      />

      <div
        style={{
          position: 'absolute',
          top: '36%',
          right: '-28%',
          width: 1180,
          height: 980,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(28, 86, 98, 0.42) 0%, rgba(13, 48, 58, 0.16) 50%, transparent 76%)',
          opacity: 0.78 * mistOpacity,
          transform: `translate(${fog2X}px, ${fog2Y}px) rotate(12deg)`,
          mixBlendMode: 'screen',
        }}
      />

      {/* هاله گرم بسیار لطیف در میانه کادر (کنتراست گرم در برابر سرد) */}
      <div
        style={{
          position: 'absolute',
          top: '44%',
          left: '8%',
          width: 900,
          height: 620,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(255, 146, 74, 0.16) 0%, rgba(244, 193, 82, 0.05) 45%, transparent 72%)',
          opacity: 0.75 * mistOpacity * breath,
          transform: `translate(${fog3X}px, ${fog3Y}px)`,
          mixBlendMode: 'screen',
        }}
      />

      {/* آسمان پرستاره ظریف و ذرات معلق در نور */}
      <svg
        width="1080"
        height="1920"
        viewBox="0 0 1080 1920"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
        }}
      >
        <g opacity={starOpacity}>
          {STARS.map((star) => {
            const twinkle =
              0.42 + 0.58 * Math.sin(frame * star.speed + star.phase);
            return (
              <circle
                key={`st-${star.id}`}
                cx={(star.x / 100) * 1080}
                cy={(star.y / 100) * 1920}
                r={star.r}
                fill={star.warm ? '#FFE2B8' : '#D9F1F6'}
                opacity={star.baseOpacity * twinkle}
              />
            );
          })}
        </g>

        <g opacity={0.75}>
          {DUST_MOTES.map((mote) => {
            const x = ((mote.x + frame * mote.driftX) % 1080 + 1080) % 1080;
            const y = ((mote.y + frame * mote.driftY) % 1720 + 1720) % 1720 + 100;
            const pulse = 0.5 + 0.5 * Math.sin(frame * 0.04 + mote.phase);
            return (
              <circle
                key={`dm-${mote.id}`}
                cx={x}
                cy={y}
                r={mote.r}
                fill={PALETTE.amberSoft}
                opacity={mote.opacity * pulse}
              />
            );
          })}
        </g>
      </svg>

      {/* وینیِت لنز سینمایی برای تمرکز عمیق روی مرکز و سوژه */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse 84% 72% at 50% 48%, transparent 38%, rgba(2, 8, 11, 0.52) 78%, rgba(2, 7, 10, 0.92) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* بافت ظریف فیلم‌گرین (تکرار نرم برای حس تصویرسازی هنری) */}
      <svg
        width="100%"
        height="100%"
        style={{
          position: 'absolute',
          inset: 0,
          opacity: 0.085,
          mixBlendMode: 'overlay',
          pointerEvents: 'none',
        }}
      >
        <filter id="canvas-cinema-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.78"
            numOctaves={3}
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#canvas-cinema-grain)" />
      </svg>
    </AbsoluteFill>
  );
};