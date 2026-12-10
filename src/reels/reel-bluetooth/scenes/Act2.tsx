import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_FONT_FAMILY, toPersianDigits } from '../../../engine';
import {
  BigLabel,
  EarbudCharacter,
  LockBadge,
  PALETTE,
  PhoneCharacter,
  Sparkles,
  WaveRings,
  clampOpts,
  sceneOpacity,
} from '../props/Characters';
import { CUES } from '../timings';

const svgStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
};

const PADS = [
  { x: 215, y: 1120, c: PALETTE.coral },
  { x: 430, y: 880, c: PALETTE.sunny },
  { x: 650, y: 1120, c: PALETTE.mintDeep },
  { x: 855, y: 880, c: PALETTE.turquoise },
];

export const Act2: React.FC = () => {
  const local = useCurrentFrame();
  const { fps } = useVideoConfig();
  const frame = local + CUES.s5Start;

  const s5 = sceneOpacity(frame, CUES.s5Start, CUES.s6Start);
  const lockPop = spring({ frame: Math.max(0, frame - CUES.s5Start - 42), fps, config: { damping: 10, stiffness: 180 } });
  const s6 = sceneOpacity(frame, CUES.s6Start, CUES.s7Start);
  const heartPop = spring({ frame: Math.max(0, frame - CUES.s6Start - 30), fps, config: { damping: 9, stiffness: 190 } });
  const s7 = sceneOpacity(frame, CUES.s7Start, CUES.s8Start);
  const s8 = sceneOpacity(frame, CUES.s8Start, CUES.s9Start);
  const countP = interpolate(frame, [CUES.s8Start + 62, CUES.s8Start + 128], [0, 1], clampOpts);
  const count = Math.round(1600 * (1 - Math.pow(1 - countP, 3)));

  // hopping positions for scene 7/8
  const hop = (offset: number) => {
    const t = (((frame - CUES.s7Start + offset) % 96) + 96) % 96 / 96;
    const seg = Math.floor(t * 4);
    const localT = t * 4 - seg;
    const a = PADS[seg % 4];
    const b = PADS[(seg + 1) % 4];
    const eased = localT < 0.5 ? 2 * localT * localT : 1 - Math.pow(-2 * localT + 2, 2) / 2;
    return {
      x: a.x + (b.x - a.x) * eased,
      y: a.y + (b.y - a.y) * eased - Math.sin(localT * Math.PI) * 150,
    };
  };
  const phoneHop = hop(0);
  const budHop = hop(48);

  return (
    <svg viewBox="0 0 1080 1920" style={svgStyle}>
      {s5 > 0.01 ? (
        <g opacity={s5}>
          <PhoneCharacter x={300} y={920} scale={0.9} frame={frame} rotate={4} />
          <EarbudCharacter x={790} y={900} scale={0.9} frame={frame} rotate={-4} />
          <path d="M 470 880 Q 540 800 610 880" fill="none" stroke={PALETTE.sunny} strokeWidth={18} strokeDasharray="4 30" strokeLinecap="round" />
          <LockBadge x={540} y={700} scale={lockPop} frame={frame} />
          <BigLabel x={540} y={420} text="رمز مشترک" size={96} scale={lockPop} />
          <Sparkles frame={frame} points={[[390, 560], [700, 540], [540, 980]]} />
        </g>
      ) : null}

      {s6 > 0.01 ? (
        <g opacity={s6}>
          <PhoneCharacter x={330} y={930} scale={0.92} frame={frame} />
          <EarbudCharacter x={760} y={900} scale={0.92} frame={frame} />
          <WaveRings x={760} y={820} frame={frame} maxR={220} opacity={0.8} />
          <path d="M 455 800 Q 545 690 635 800" fill="none" stroke={PALETTE.mintDeep} strokeWidth={16} strokeDasharray="4 28" strokeLinecap="round" />
          <g transform={`translate(545 650) scale(${heartPop})`}>
            <path d="M0 78 C -110 -10 -70 -105 0 -52 C 70 -105 110 -10 0 78 Z" fill={PALETTE.coralDeep} />
            <path d="M -34 -2 L -10 24 L 40 -34" fill="none" stroke="#FFFFFF" strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <BigLabel x={540} y={410} text="همدیگه رو می‌شناسن" size={84} />
        </g>
      ) : null}

      {s7 > 0.01 || s8 > 0.01 ? (
        <g opacity={Math.max(s7, s8)}>
          {PADS.map((pad, i) => (
            <g key={i}>
              <ellipse cx={pad.x} cy={pad.y + 118} rx={128} ry={34} fill={pad.c} opacity={0.85} />
              <ellipse cx={pad.x} cy={pad.y + 104} rx={128} ry={34} fill="#FFFFFF" opacity={0.55} />
            </g>
          ))}
          <path d="M215 1030 Q 322 820 430 790 Q 540 820 650 1030 Q 752 820 855 790" fill="none" stroke={PALETTE.blue} strokeWidth={10} strokeDasharray="4 26" strokeLinecap="round" opacity={0.65} />
          <PhoneCharacter x={phoneHop.x} y={phoneHop.y - 90} scale={0.52} frame={frame} rotate={Math.sin(frame * 0.2) * 6} />
          <EarbudCharacter x={budHop.x} y={budHop.y - 70} scale={0.58} frame={frame} rotate={Math.cos(frame * 0.2) * 7} />
          {s7 > 0.01 ? <BigLabel x={540} y={430} text="هی جاشون رو عوض می‌کنن" size={80} /> : null}
          {s8 > 0.01 ? (
            <g opacity={s8}>
              <text
                x={540}
                y={520}
                textAnchor="middle"
                fontFamily={DEFAULT_FONT_FAMILY}
                fontSize={190}
                fontWeight={900}
                fill={PALETTE.navy}
                style={{ textShadow: '0 8px 0 rgba(255,255,255,0.8)' }}
              >
                {toPersianDigits(String(count))}
              </text>
              <BigLabel x={540} y={625} text="بار در یک ثانیه!" size={76} color={PALETTE.coralDeep} />
              <Sparkles frame={frame} points={[[250, 480], [830, 460], [540, 340]]} />
            </g>
          ) : null}
        </g>
      ) : null}
    </svg>
  );
};
