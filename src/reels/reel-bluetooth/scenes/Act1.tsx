import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_FONT_FAMILY } from '../../../engine';
import {
  BigLabel,
  EarbudCharacter,
  PALETTE,
  PhoneCharacter,
  Sparkles,
  SpeechBubble,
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

export const Act1: React.FC = () => {
  const local = useCurrentFrame();
  const { fps } = useVideoConfig();
  const frame = local + CUES.s1Start;

  // Scene 1: choose the right earbud
  const s1 = sceneOpacity(frame, CUES.s1Start, CUES.s2Start);
  const pop1 = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 11, stiffness: 160 } });
  // Scene 2: invisible wave, crossed cable
  const s2 = sceneOpacity(frame, CUES.s2Start, CUES.s3Start);
  const cableFade = interpolate(frame, [CUES.s2Start + 18, CUES.s2Start + 70], [1, 0.12], clampOpts);
  // Scene 3: «من اینجام»
  const s3 = sceneOpacity(frame, CUES.s3Start, CUES.s4Start);
  const bubblePop = spring({ frame: Math.max(0, frame - CUES.s3Start - 34), fps, config: { damping: 9, stiffness: 190 } });
  const bubble2Pop = spring({ frame: Math.max(0, frame - CUES.s3Start - 78), fps, config: { damping: 9, stiffness: 190 } });
  // Scene 4: phone list selection
  const s4 = sceneOpacity(frame, CUES.s4Start, CUES.s5Start);
  const checkPop = spring({ frame: Math.max(0, frame - CUES.s4Start - 72), fps, config: { damping: 9, stiffness: 210 } });

  const listScreen = (
    <g>
      <text x={0} y={-178} textAnchor="middle" fontFamily={DEFAULT_FONT_FAMILY} fontSize={40} fontWeight={900} fill={PALETTE.navy} direction="rtl">
        دستگاه‌ها
      </text>
      {[
        { y: -96, label: 'همسایه', active: false },
        { y: 6, label: 'هدفون من', active: true },
        { y: 108, label: 'اسپیکر', active: false },
      ].map((row, i) => (
        <g key={i} opacity={row.active ? 1 : 0.55}>
          <rect x={-98} y={row.y - 42} width={196} height={84} rx={42} fill={row.active ? '#FEF3C7' : '#FFFFFF'} stroke={row.active ? PALETTE.sunny : '#BAE6FD'} strokeWidth={5} />
          <circle cx={72} cy={row.y} r={17} fill={row.active ? PALETTE.mintDeep : '#CBD5E1'} />
          <text x={0} y={row.y + 13} textAnchor="middle" fontFamily={DEFAULT_FONT_FAMILY} fontSize={32} fontWeight={800} fill={PALETTE.navy} direction="rtl">
            {row.label}
          </text>
        </g>
      ))}
      <g transform={`translate(-72 6) scale(${checkPop})`}>
        <circle cx={0} cy={0} r={30} fill={PALETTE.mintDeep} />
        <path d="M -15 0 L -4 12 L 17 -13" fill="none" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </g>
  );

  return (
    <svg viewBox="0 0 1080 1920" style={svgStyle}>
      {s1 > 0.01 ? (
        <g opacity={s1}>
          <PhoneCharacter x={330} y={880} scale={0.92 * pop1} frame={frame} rotate={-3} />
          <EarbudCharacter x={760} y={640} scale={0.72} frame={frame} body="#FFFFFF" />
          <circle cx={760} cy={610} r={168 + Math.sin(frame * 0.14) * 10} fill="none" stroke={PALETTE.sunny} strokeWidth={14} strokeDasharray="6 30" strokeLinecap="round" />
          <EarbudCharacter x={700} y={1010} scale={0.52} frame={frame + 20} body="#FCE7F3" opacity={0.75} />
          <EarbudCharacter x={905} y={940} scale={0.46} frame={frame + 40} body="#E0E7FF" opacity={0.65} flip />
          <BigLabel x={540} y={390} text="کدوم هدفون؟" size={96} scale={pop1} />
          <Sparkles frame={frame} points={[[590, 470], [905, 430], [640, 840]]} />
        </g>
      ) : null}

      {s2 > 0.01 ? (
        <g opacity={s2}>
          <PhoneCharacter x={300} y={900} scale={0.88} frame={frame} />
          <EarbudCharacter x={790} y={840} scale={0.86} frame={frame} />
          <g opacity={cableFade}>
            <path d="M 430 900 Q 545 760 665 860" fill="none" stroke={PALETTE.coralDeep} strokeWidth={17} strokeDasharray="26 22" strokeLinecap="round" />
            <path d="M 500 790 L 600 940 M 600 790 L 500 940" stroke={PALETTE.coralDeep} strokeWidth={20} strokeLinecap="round" />
          </g>
          <WaveRings x={790} y={780} frame={frame} maxR={300} />
          <WaveRings x={300} y={820} frame={frame + 30} color={PALETTE.blue} maxR={210} opacity={0.8} />
          <BigLabel x={540} y={405} text="سیم نامرئی نیست!" size={88} />
        </g>
      ) : null}

      {s3 > 0.01 ? (
        <g opacity={s3}>
          <EarbudCharacter x={400} y={950} scale={1.12} frame={frame} rotate={-4} />
          <WaveRings x={400} y={850} frame={frame} maxR={330} />
          <SpeechBubble x={735} y={600} text="من اینجام!" scale={bubblePop} />
          <SpeechBubble x={790} y={835} text="من اینجام!" scale={0.78 * bubble2Pop} fill="#FEF3C7" />
          <g transform="translate(400 1265)">
            <rect x={-150} y={-46} width={300} height={92} rx={46} fill={PALETTE.navy} />
            <text x={0} y={16} textAnchor="middle" fontFamily={DEFAULT_FONT_FAMILY} fontSize={42} fontWeight={900} fill="#FFFFFF" direction="rtl">
              هدفون من
            </text>
          </g>
        </g>
      ) : null}

      {s4 > 0.01 ? (
        <g opacity={s4}>
          <PhoneCharacter x={470} y={880} scale={1.08} frame={frame} screen={listScreen} />
          <EarbudCharacter x={845} y={760} scale={0.62} frame={frame} />
          <WaveRings x={845} y={700} frame={frame} maxR={170} opacity={0.85} />
          <BigLabel x={540} y={360} text="انتخابش کن" size={88} />
        </g>
      ) : null}
    </svg>
  );
};
