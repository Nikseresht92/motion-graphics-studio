import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_FONT_FAMILY, MinimalCtaBar } from '../../../engine';
import {
  BigLabel,
  EarbudCharacter,
  LockBadge,
  MusicNote,
  PALETTE,
  PhoneCharacter,
  Sparkles,
  WaveRings,
  sceneOpacity,
} from '../props/Characters';
import { CUES } from '../timings';

const svgStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
};

export const Act3: React.FC = () => {
  const local = useCurrentFrame();
  const { fps } = useVideoConfig();
  const frame = local + CUES.s9Start;

  const s9 = sceneOpacity(frame, CUES.s9Start, CUES.s10Start);
  const s10 = sceneOpacity(frame, CUES.s10Start, CUES.s11Start);
  const wallIn = spring({ frame: Math.max(0, frame - CUES.s10Start - 58), fps, config: { damping: 13, stiffness: 150 } });
  const s11 = sceneOpacity(frame, CUES.s11Start, CUES.s12Start);
  const s12 = sceneOpacity(frame, CUES.s12Start, CUES.end + 10);
  const recapStep =
    frame < 1845 ? 0 : frame < 1892 ? 1 : 2;

  const notes = Array.from({ length: 7 }, (_, i) => {
    const p = ((frame - CUES.s9Start) * 1.15 + i * 26) % 182 / 182;
    return {
      x: 360 + p * 390,
      y: 800 - Math.sin(p * Math.PI) * 190 + (i % 3) * 56 - 56,
      scale: 0.55 + p * 0.5,
      opacity: Math.sin(p * Math.PI),
      color: [PALETTE.coralDeep, PALETTE.blue, PALETTE.mintDeep, '#D97706'][i % 4],
      rotate: Math.sin(frame * 0.08 + i) * 14,
    };
  });

  return (
    <>
      <svg viewBox="0 0 1080 1920" style={svgStyle}>
        {s9 > 0.01 ? (
          <g opacity={s9}>
            <PhoneCharacter x={285} y={930} scale={0.9} frame={frame} />
            <EarbudCharacter x={815} y={900} scale={0.94} frame={frame} />
            <path d="M 420 820 Q 560 620 700 800" fill="none" stroke={PALETTE.turquoise} strokeWidth={10} strokeDasharray="4 26" strokeLinecap="round" opacity={0.7} />
            {notes.map((n, i) => (
              <MusicNote key={i} {...n} />
            ))}
            <BigLabel x={540} y={420} text="آهنگ، تیکه‌تیکه" size={90} />
            <Sparkles frame={frame} points={[[540, 560], [820, 600], [300, 580]]} />
          </g>
        ) : null}

        {s10 > 0.01 ? (
          <g opacity={s10}>
            <PhoneCharacter x={235} y={960} scale={0.72} frame={frame} happy={false} />
            <EarbudCharacter x={865} y={930} scale={0.78} frame={frame} happy={false} />
            <WaveRings x={360} y={900} frame={frame} maxR={150} opacity={0.55} />
            <g transform={`translate(540 ${1180 - wallIn * 330})`} opacity={wallIn}>
              {[0, 1, 2, 3, 4].map((row) => (
                <g key={row}>
                  {[0, 1].map((col) => (
                    <rect
                      key={col}
                      x={-150 + col * 156 + (row % 2) * 58 - 29}
                      y={-260 + row * 104}
                      width={148}
                      height={96}
                      rx={18}
                      fill={row % 2 ? '#FCA5A5' : '#F87171'}
                      stroke="#FFFFFF"
                      strokeWidth={7}
                    />
                  ))}
                </g>
              ))}
            </g>
            <MusicNote x={690} y={720} scale={0.8} opacity={0.55} rotate={-18} />
            <path d="M 650 660 L 730 780 M 730 660 L 650 780" stroke={PALETTE.coralDeep} strokeWidth={15} strokeLinecap="round" opacity={0.8} />
            <BigLabel x={540} y={410} text="دیوار، موج رو ضعیف می‌کنه" size={76} />
          </g>
        ) : null}

        {s11 > 0.01 ? (
          <g opacity={s11}>
            <BigLabel x={540} y={400} text="بلوتوث یعنی…" size={96} />
            {[
              { x: 255, label: 'پیدا کردن', n: '۱' },
              { x: 540, label: 'رمز مشترک', n: '۲' },
              { x: 825, label: 'جابه‌جایی', n: '۳' },
            ].map((item, i) => {
              const active = recapStep === i;
              const pop = spring({
                frame: Math.max(0, frame - [1790, 1845, 1892][i]),
                fps,
                config: { damping: 10, stiffness: 190 },
              });
              const scale = active ? 0.72 + pop * 0.38 : 0.72;
              return (
                <g key={i} opacity={active || frame > 1892 ? 1 : 0.45}>
                  <circle cx={item.x} cy={760} r={150 * scale} fill="#FFFFFF" opacity={0.92} />
                  <circle cx={item.x} cy={760} r={150 * scale} fill="none" stroke={active ? PALETTE.sunny : '#BAE6FD'} strokeWidth={12} />
                  {i === 0 ? (
                    <g transform={`translate(${item.x} 790) scale(${0.62 * scale})`}>
                      <EarbudCharacter x={0} y={0} scale={1} frame={frame} />
                    </g>
                  ) : i === 1 ? (
                    <LockBadge x={item.x} y={760} scale={0.92 * scale} frame={frame} />
                  ) : (
                    <g>
                      <path d={`M ${item.x - 92} 820 Q ${item.x} 660 ${item.x + 92} 820`} fill="none" stroke={PALETTE.turquoise} strokeWidth={15} strokeDasharray="4 26" strokeLinecap="round" />
                      <circle cx={item.x - 92} cy={825} r={30} fill={PALETTE.coral} />
                      <circle cx={item.x + 92} cy={825} r={30} fill={PALETTE.mintDeep} />
                      <circle cx={item.x} cy={690} r={34} fill={PALETTE.sunny} />
                    </g>
                  )}
                  <circle cx={item.x} cy={565} r={42} fill={active ? PALETTE.coralDeep : PALETTE.blue} />
                  <text x={item.x} y={582} textAnchor="middle" fontFamily={DEFAULT_FONT_FAMILY} fontSize={46} fontWeight={900} fill="#FFFFFF">
                    {item.n}
                  </text>
                  <text x={item.x} y={1010} textAnchor="middle" fontFamily={DEFAULT_FONT_FAMILY} fontSize={42} fontWeight={900} fill={PALETTE.navy} direction="rtl">
                    {item.label}
                  </text>
                </g>
              );
            })}
            <PhoneCharacter x={360} y={1245} scale={0.42} frame={frame} />
            <EarbudCharacter x={720} y={1225} scale={0.46} frame={frame} />
          </g>
        ) : null}

        {s12 > 0.01 ? (
          <g opacity={s12}>
            <PhoneCharacter x={340} y={880} scale={0.82} frame={frame} rotate={-3} />
            <EarbudCharacter x={750} y={850} scale={0.86} frame={frame} rotate={3} />
            <WaveRings x={750} y={770} frame={frame} maxR={230} opacity={0.8} />
            <Sparkles frame={frame} points={[[540, 430], [250, 500], [850, 470], [545, 980]]} />
            <BigLabel x={540} y={390} text="قسمت بعد چی باشه؟" size={88} />
          </g>
        ) : null}
      </svg>
      {frame >= CUES.s12Start ? (
        <MinimalCtaBar
          startFrame={CUES.s12Start - CUES.s9Start + 42}
          prompt="توی کامنت بگو"
          choices={[
            { badge: '1', label: 'وای‌فای چطور کار می‌کنه؟', accentColor: PALETTE.turquoise },
            { badge: '2', label: 'حذف صدای مزاحم هدفون', accentColor: PALETTE.sunny },
          ]}
        />
      ) : null}
    </>
  );
};
