import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_FONT_FAMILY, toPersianDigits } from '../../../engine';
import { computeHookJetPitch } from '../math';
import { PosterJet, PosterPhone } from '../props/Characters';
import {
  ComicBurst,
  PRINT,
  PosterStage,
  PrintDefs,
  clampOpts,
  overlaySvgStyle,
} from '../props/Stage';
import { CUES } from '../timings';

const TICKET_CARDS = [
  { num: '1', label: 'کابین خلبان', x: 758, y: 1005, rot: 4, color: PRINT.vermilion, icon: 'headset' as const, delay: 46 },
  { num: '2', label: 'دکل‌های زمین', x: 520, y: 1048, rot: -2, color: PRINT.amber, icon: 'tower' as const, delay: 62 },
  { num: '3', label: 'باتری گوشی', x: 282, y: 1005, rot: -5, color: PRINT.cobalt, icon: 'battery' as const, delay: 78 },
] as const;

/**
 * Scene 1 (00:00 - 00:12): Bright Mid-Century Aviation Poster Hook!
 * Diagonal comic nose-dive -> vintage rubber-stamp "نه!" -> 3 Boarding-Pass Trouble Tickets.
 */
export const Act1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const flipStart = CUES.s1Flip; // 180f
  const isFlipped = frame >= flipStart;
  const flipLocal = Math.max(0, frame - flipStart);

  const jetPitch = computeHookJetPitch(frame);
  const jetX = interpolate(frame, [0, 174, 210, 360], [500, 548, 535, 558], clampOpts);
  const jetY = interpolate(frame, [0, 174, 212], [855, 920, 565], {
    ...clampOpts,
    easing: Easing.inOut(Easing.cubic),
  });

  const phonePop = frame < 4 ? 1 : spring({ frame, fps, config: { damping: 14, stiffness: 180 } });
  const mythFade = interpolate(frame, [flipStart - 10, flipStart + 6], [1, 0], clampOpts);

  const stampSpring = isFlipped
    ? spring({ frame: flipLocal, fps, config: { damping: 12, stiffness: 220 } })
    : 0;

  const cameraScale = isFlipped
    ? interpolate(flipLocal, [0, 24, 180], [1.06, 1.0, 1.03], clampOpts)
    : interpolate(frame, [0, 175], [1.0, 1.05], clampOpts);

  return (
    <PosterStage
      motif="daySky"
      frame={frame}
      cameraScale={cameraScale}
      shake={!isFlipped ? 2.1 : 0}
      cloudDriftSpeed={isFlipped ? 1.4 : 2.3}
    >
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        <PrintDefs prefix="airV2S1" />

        {/* Layered Mid-Century Sunlit Paper Cloud Bank at Bottom */}
        <g>
          <path
            d="M -40 1335 Q 240 1255 520 1320 T 1120 1295 L 1120 2020 L -40 2020 Z"
            fill={PRINT.paper}
            stroke={PRINT.ink}
            strokeWidth={4}
          />
          <path
            d="M -40 1390 Q 320 1325 680 1385 T 1120 1365 L 1120 2020 L -40 2020 Z"
            fill={PRINT.cream}
          />
        </g>

        {/* Crisp Diagonal Inked Speedlines during Dive */}
        {!isFlipped ? (
          <g opacity={0.48 * mythFade}>
            {[
              { x: 110, y: 690, len: 210 },
              { x: 740, y: 545, len: 185 },
              { x: 185, y: 1105, len: 225 },
              { x: 720, y: 1030, len: 165 },
            ].map((s, idx) => {
              const drift = ((frame * 15 + idx * 130) % 280) - 140;
              return (
                <line
                  key={`v2sl-${idx}`}
                  x1={s.x - drift}
                  y1={s.y - drift * 0.52}
                  x2={s.x + s.len - drift}
                  y2={s.y + s.len * 0.52 - drift * 0.52}
                  stroke={PRINT.ink}
                  strokeWidth={4}
                  strokeLinecap="round"
                  strokeDasharray="36 18"
                />
              );
            })}
          </g>
        ) : null}

        {/* Myth Dive Dashed Plunge Arrow & Giant Inked Question Mark */}
        {mythFade > 0.02 ? (
          <g opacity={mythFade}>
            <path
              d="M 738 1005 Q 798 1105 832 1218"
              fill="none"
              stroke={PRINT.vermilion}
              strokeWidth={10}
              strokeLinecap="round"
              strokeDasharray="22 18"
              strokeDashoffset={-frame * 5}
            />
            <polygon points="838,1252 802,1205 858,1194" fill={PRINT.vermilion} stroke={PRINT.ink} strokeWidth={4} strokeLinejoin="round" />

            {/* Giant Inked Editorial "?" with Offset Hard Print Shadow */}
            <g transform={`translate(812, ${478 + Math.sin(frame * 0.12) * 10}) rotate(9)`}>
              <text
                x={8}
                y={8}
                textAnchor="middle"
                fill={PRINT.ink}
                fontSize={164}
                fontWeight={900}
                fontFamily={DEFAULT_FONT_FAMILY}
              >
                ؟
              </text>
              <text
                x={0}
                y={0}
                textAnchor="middle"
                fill={PRINT.amber}
                stroke={PRINT.ink}
                strokeWidth={7}
                paintOrder="stroke"
                fontSize={164}
                fontWeight={900}
                fontFamily={DEFAULT_FONT_FAMILY}
              >
                ؟
              </text>
            </g>
          </g>
        ) : null}

        {/* Tilted Graphic-Novel Postage-Stamp Cutaway of Unswitched Phone */}
        {mythFade > 0.02 ? (
          <g opacity={mythFade}>
            <line
              x1={jetX - 28}
              y1={jetY - 34}
              x2={335}
              y2={560}
              stroke={PRINT.ink}
              strokeWidth={4.5}
              strokeDasharray="12 10"
            />
            <g transform={`translate(274, 424) rotate(-5) scale(${phonePop})`}>
              {/* Offset hard ink shadow */}
              <rect x={-122} y={-136} width={264} height={292} rx={22} fill={PRINT.ink} />
              {/* Cream comic inset card */}
              <rect
                x={-132}
                y={-146}
                width={264}
                height={292}
                rx={22}
                fill={PRINT.cream}
                stroke={PRINT.ink}
                strokeWidth={6}
              />
              {/* Red corner tape accent */}
              <rect x={-132} y={-146} width={264} height={30} rx={16} fill={PRINT.vermilion} stroke={PRINT.ink} strokeWidth={5} />
              <rect x={-132} y={-126} width={264} height={14} fill={PRINT.vermilion} />
              <line x1={-132} y1={-114} x2={132} y2={-114} stroke={PRINT.ink} strokeWidth={5} />

              <PosterPhone
                x={0}
                y={16}
                scale={0.42}
                rotate={Math.sin(frame * 1.6) * 4}
                frame={frame}
                mood="panicked"
                airplaneModeOn={false}
                antennaGlow
                antennaColor={PRINT.vermilion}
                showOffsetShadow={false}
                prefix="airV2S1"
              />

              {/* Red X Stamp */}
              <g transform="translate(116, 128)">
                <circle cx={4} cy={4} r={28} fill={PRINT.ink} />
                <circle cx={0} cy={0} r={28} fill={PRINT.vermilion} stroke={PRINT.ink} strokeWidth={4.5} />
                <path d="M -10 -10 L 10 10 M 10 -10 L -10 10" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" />
              </g>
            </g>
          </g>
        ) : null}

        {/* Hero Mid-Century Inked Cartoon Jetliner */}
        <PosterJet
          x={jetX}
          y={jetY}
          scale={1.14}
          rotate={jetPitch}
          frame={frame}
          prefix="airV2S1"
          showFace
          mood={isFlipped ? 'proud' : 'panicked'}
        />

        {/* Beat 2 (00:06 - 00:12): Vintage Emerald Rubber-Stamp "نه!" + 3 Boarding-Pass Trouble Tickets! */}
        {isFlipped ? (
          <g>
            <ComicBurst
              x={540}
              y={325}
              localFrame={flipLocal}
              color={PRINT.mint}
              secondary={PRINT.ink}
              radius={175}
            />

            {/* Slanted Mid-Century Rubber Stamp "نه!" */}
            <g transform={`translate(540, 316) rotate(-7) scale(${stampSpring})`}>
              <rect x={-140} y={-68} width={280} height={136} rx={16} fill={PRINT.ink} transform="translate(8, 8)" />
              <rect x={-140} y={-68} width={280} height={136} rx={16} fill={PRINT.mint} stroke={PRINT.ink} strokeWidth={6} />
              <rect x={-124} y={-52} width={248} height={104} rx={10} fill="none" stroke={PRINT.cream} strokeWidth={3.5} strokeDasharray="10 6" />
              <text
                x={0}
                y={28}
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize={92}
                fontWeight={900}
                fontFamily={DEFAULT_FONT_FAMILY}
              >
                نه!
              </text>
            </g>

            {/* 3 Staggered Illustrated Boarding-Pass Index Cards (RTL: 1 -> 2 -> 3) */}
            {TICKET_CARDS.map((card, idx) => {
              const pop = spring({
                frame: Math.max(0, flipLocal - card.delay),
                fps,
                config: { damping: 13, stiffness: 205 },
              });
              if (pop <= 0.02) return null;
              const bob = Math.sin(frame * 0.1 + idx * 1.4) * 5;
              return (
                <g
                  key={`tk-${card.num}`}
                  transform={`translate(${card.x}, ${card.y + bob}) rotate(${card.rot}) scale(${pop})`}
                >
                  {/* Hard print drop shadow */}
                  <rect x={-96} y={-128} width={206} height={268} rx={20} fill={PRINT.ink} />
                  {/* Archival cream boarding-pass card */}
                  <rect
                    x={-104}
                    y={-136}
                    width={208}
                    height={268}
                    rx={20}
                    fill={PRINT.cream}
                    stroke={PRINT.ink}
                    strokeWidth={5.5}
                  />
                  {/* Top color stub header */}
                  <path
                    d="M -104 -116 A 20 20 0 0 1 -84 -136 L 84 -136 A 20 20 0 0 1 104 -116 L 104 -78 L -104 -78 Z"
                    fill={card.color}
                    stroke={PRINT.ink}
                    strokeWidth={5.5}
                    strokeLinejoin="round"
                  />
                  {/* Boarding ticket perforation line */}
                  <line x1={-88} y1={52} x2={88} y2={52} stroke={PRINT.ink} strokeWidth={2.5} strokeDasharray="7 6" opacity={0.45} />
                  <text
                    x={0}
                    y={-94}
                    textAnchor="middle"
                    fill={card.num === '2' ? PRINT.ink : '#FFFFFF'}
                    fontSize={36}
                    fontWeight={900}
                    fontFamily={DEFAULT_FONT_FAMILY}
                  >
                    {toPersianDigits(card.num)}
                  </text>

                  {/* Crisp Inked Illustrated Icon per Ticket */}
                  {card.icon === 'headset' ? (
                    <g transform="translate(0, -14)">
                      <path d="M -38 14 A 38 38 0 0 1 38 14" fill="none" stroke={PRINT.ink} strokeWidth={8} strokeLinecap="round" />
                      <rect x={-48} y={6} width={18} height={36} rx={8} fill={PRINT.vermilion} stroke={PRINT.ink} strokeWidth={4} />
                      <rect x={30} y={6} width={18} height={36} rx={8} fill={PRINT.vermilion} stroke={PRINT.ink} strokeWidth={4} />
                      <path d="M -20 14 L -8 0 L 2 20 L 14 2 L 22 14" fill="none" stroke={PRINT.amber} strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" />
                    </g>
                  ) : card.icon === 'tower' ? (
                    <g transform="translate(0, 2)">
                      <line x1={-22} y1={34} x2={-5} y2={-28} stroke={PRINT.ink} strokeWidth={5} strokeLinecap="round" />
                      <line x1={22} y1={34} x2={5} y2={-28} stroke={PRINT.ink} strokeWidth={5} strokeLinecap="round" />
                      <line x1={-14} y1={10} x2={14} y2={10} stroke={PRINT.ink} strokeWidth={3.5} />
                      <line x1={-9} y1={-8} x2={9} y2={-8} stroke={PRINT.ink} strokeWidth={3.5} />
                      <circle cx={0} cy={-34} r={9} fill={PRINT.amber} stroke={PRINT.ink} strokeWidth={3.5} />
                      <circle cx={0} cy={-34} r={22} fill="none" stroke={PRINT.vermilion} strokeWidth={3.5} strokeDasharray="6 6" />
                    </g>
                  ) : (
                    <g transform="translate(0, -10)">
                      <rect x={-14} y={-40} width={28} height={10} rx={3} fill={PRINT.ink} />
                      <rect x={-28} y={-30} width={56} height={74} rx={10} fill={PRINT.cream} stroke={PRINT.ink} strokeWidth={5} />
                      <rect x={-20} y={14} width={40} height={22} rx={4} fill={PRINT.vermilion} />
                      <line x1={-16} y1={-10} x2={16} y2={-10} stroke={PRINT.ink} strokeWidth={3} opacity={0.3} />
                    </g>
                  )}

                  <text
                    x={0}
                    y={98}
                    textAnchor="middle"
                    fill={PRINT.ink}
                    fontSize={28}
                    fontWeight={900}
                    fontFamily={DEFAULT_FONT_FAMILY}
                  >
                    {card.label}
                  </text>
                </g>
              );
            })}
          </g>
        ) : null}
      </svg>
    </PosterStage>
  );
};
