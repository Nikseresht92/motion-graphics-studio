import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_FONT_FAMILY, DEFAULT_MONO_FAMILY, toPersianDigits } from '../../../engine';
import { computeHookJetPitch } from '../math';
import {
  DOC,
  DocumentaryStage,
  TelemetryReadout,
  clampOpts,
  overlaySvgStyle,
} from '../props/DocStage';
import { RealisticAirliner, RealisticSmartphone } from '../props/RealisticProps';
import { CUES } from '../timings';

const TROUBLE_DOSSIERS = [
  { num: 1, title: 'کابین خلبان', sub: 'VHF INTERFERENCE', x: 752, color: DOC.crimson, delay: 48 },
  { num: 2, title: 'دکل‌های زمین', sub: 'CELL OVERLOAD', x: 514, color: DOC.amber, delay: 62 },
  { num: 3, title: 'باتری گوشی', sub: 'MAX TX DRAIN', x: 276, color: DOC.sky, delay: 76 },
] as const;

/**
 * Scene 1 (00:00 - 00:12): Cinematic Realistic 2D Sky Hook + Level-Out Myth Bust!
 */
export const Act1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const flipFrame = CUES.s1Flip - CUES.s1Start; // 180f
  const isPostFlip = frame >= flipFrame;
  const postLocal = Math.max(0, frame - flipFrame);

  const pitch = computeHookJetPitch(frame);
  const jetX = isPostFlip
    ? interpolate(postLocal, [0, 34], [520, 560], { ...clampOpts, easing: Easing.out(Easing.cubic) })
    : interpolate(frame, [0, flipFrame], [450, 520], clampOpts);
  const jetY = isPostFlip
    ? interpolate(postLocal, [0, 34], [910, 625], { ...clampOpts, easing: Easing.out(Easing.cubic) }) +
      Math.sin(postLocal * 0.08) * 6
    : interpolate(frame, [0, flipFrame], [815, 935], clampOpts);

  const diveProgress = interpolate(frame, [0, flipFrame], [0, 1], clampOpts);
  const cameraScale = isPostFlip
    ? interpolate(postLocal, [0, 28], [1.06, 1.0], { ...clampOpts, easing: Easing.out(Easing.cubic) })
    : interpolate(diveProgress, [0, 1], [1.0, 1.06], clampOpts);
  const shake = !isPostFlip ? interpolate(frame, [60, flipFrame], [0, 3.2], clampOpts) : 0;

  const phoneCardOpacity = isPostFlip
    ? interpolate(postLocal, [0, 14], [1, 0], clampOpts)
    : 1;
  const noBannerSpring = isPostFlip
    ? spring({ frame: postLocal, fps, config: { damping: 14, stiffness: 210 } })
    : 0;

  return (
    <DocumentaryStage
      backdrop="skyClouds"
      frame={frame}
      cameraScale={cameraScale}
      shake={shake}
      bgDim={0.1}
      showWisps
      wispSpeed={isPostFlip ? 1.2 : 2.8}
    >
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        {/* Documentary Cabin Cutaway Inset: Realistic Smartphone with Airplane Mode OFF */}
        {phoneCardOpacity > 0.01 ? (
          <g opacity={phoneCardOpacity}>
            {/* Clean dashed optical leader line from jet fuselage to cabin inset */}
            <line
              x1={jetX - 55}
              y1={jetY - 36}
              x2={316}
              y2={492}
              stroke="#F8FAFC"
              strokeWidth={2}
              strokeDasharray="7 7"
              opacity={0.75}
            />
            <circle cx={jetX - 55} cy={jetY - 36} r={6} fill={DOC.amber} stroke="#FFFFFF" strokeWidth={2} />

            {/* Frosted Obsidian Glass Cutaway Frame cleanly above diving jet tail */}
            <g transform="translate(136, 166)">
              <rect
                x={0}
                y={0}
                width={248}
                height={326}
                rx={18}
                fill="rgba(8, 13, 23, 0.8)"
                stroke="rgba(226, 232, 240, 0.28)"
                strokeWidth={1.8}
              />
              <text
                x={124}
                y={32}
                textAnchor="middle"
                fill="#94A3B8"
                fontSize={15}
                fontWeight={700}
                fontFamily={DEFAULT_MONO_FAMILY}
                direction="ltr"
              >
                CABIN DEVICE · LIVE
              </text>
              <RealisticSmartphone
                x={124}
                y={184}
                scale={0.58}
                frame={frame}
                prefix="v3S1Ph"
                airplaneModeOn={false}
                rfEmitColor={DOC.crimson}
                rfEmitIntensity={0.85}
              />
            </g>

            {/* Right-Upper Telemetry Readout questioning dive myth */}
            <TelemetryReadout
              x={646}
              y={204}
              title="FLIGHT PATH"
              value={frame > 95 ? 'CRASH MYTH?' : 'FL 320 · NORM'}
              accent={frame > 95 ? DOC.crimson : DOC.amber}
              width={256}
            />
          </g>
        ) : null}

        {/* Dramatic Crimson Documentary Dive Trajectory Vector (Pre-Flip) */}
        {!isPostFlip ? (
          <g opacity={interpolate(frame, [0, 12], [0.82, 0.96], clampOpts)}>
            <path
              d={`M ${jetX + 220} ${jetY + 115} Q ${jetX + 295} ${jetY + 210} ${jetX + 315} ${jetY + 320}`}
              fill="none"
              stroke={DOC.crimson}
              strokeWidth={5.5}
              strokeDasharray="13 10"
              strokeLinecap="round"
            />
            <polygon
              points={`${jetX + 315},${jetY + 344} ${jetX + 296},${jetY + 308} ${jetX + 334},${jetY + 310}`}
              fill={DOC.crimson}
            />
          </g>
        ) : null}

        {/* Hero Ultra-Detailed Realistic 2D Commercial Widebody Airliner */}
        <RealisticAirliner
          x={jetX}
          y={jetY}
          scale={1.24}
          rotate={pitch}
          frame={frame}
          prefix="v3S1Jet"
          showContrail
        />

        {/* Beat 2 (00:06 - 00:12): Calm Emerald Documentary Stamp "نه!" + 3 Sleek Glass Dossier Cards */}
        {isPostFlip ? (
          <g>
            {/* Clean Emerald Verification Banner above Level Jet */}
            <g
              transform={`translate(540, 342) scale(${interpolate(noBannerSpring, [0, 1], [0.78, 1], clampOpts)})`}
              opacity={interpolate(postLocal, [0, 8], [0, 1], clampOpts)}
            >
              <rect
                x={-160}
                y={-56}
                width={320}
                height={112}
                rx={18}
                fill="rgba(6, 78, 59, 0.88)"
                stroke={DOC.emeraldLight}
                strokeWidth={2.2}
              />
              <circle cx={96} cy={0} r={26} fill={DOC.emerald} />
              <path
                d="M 85 1 L 93 9 L 109 -9"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth={5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <text
                x={-24}
                y={18}
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize={58}
                fontWeight={900}
                fontFamily={DEFAULT_FONT_FAMILY}
              >
                نه!
              </text>
            </g>

            {/* 3 Staggered Frosted-Glass Documentary Trouble Cards (RTL 1 -> 2 -> 3 inside safe zone) */}
            {TROUBLE_DOSSIERS.map((card) => {
              const cardLocal = postLocal - card.delay;
              if (cardLocal < 0) return null;
              const s = spring({ frame: cardLocal, fps, config: { damping: 15, stiffness: 190 } });
              const cy = interpolate(s, [0, 1], [1180, 1020], clampOpts);
              const op = interpolate(cardLocal, [0, 10], [0, 1], clampOpts);

              return (
                <g key={`v3td-${card.num}`} transform={`translate(${card.x}, ${cy})`} opacity={op}>
                  <rect
                    x={-108}
                    y={-124}
                    width={216}
                    height={252}
                    rx={16}
                    fill="rgba(8, 13, 23, 0.84)"
                    stroke="rgba(226, 232, 240, 0.24)"
                    strokeWidth={1.6}
                  />
                  {/* Thin top color accent hairline */}
                  <rect x={-108} y={-124} width={216} height={6} rx={3} fill={card.color} />

                  {/* Number index */}
                  <text
                    x={78}
                    y={-82}
                    textAnchor="middle"
                    fill={card.color}
                    fontSize={28}
                    fontWeight={900}
                    fontFamily={DEFAULT_FONT_FAMILY}
                  >
                    {`۰${toPersianDigits(String(card.num))}`}
                  </text>

                  {/* Minimal Realistic Technical Icon */}
                  {card.num === 1 ? (
                    <g transform="translate(0, -14)">
                      <path
                        d="M -36 12 A 36 36 0 0 1 36 12"
                        fill="none"
                        stroke="#E2E8F0"
                        strokeWidth={5}
                        strokeLinecap="round"
                      />
                      <rect x={-46} y={4} width={16} height={32} rx={6} fill={card.color} />
                      <rect x={30} y={4} width={16} height={32} rx={6} fill={card.color} />
                      <path
                        d="M -20 18 L -10 2 L 0 26 L 10 4 L 20 18"
                        fill="none"
                        stroke={DOC.amberLight}
                        strokeWidth={3.5}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </g>
                  ) : card.num === 2 ? (
                    <g transform="translate(0, -14)">
                      <line x1={-22} y1={36} x2={-6} y2={-20} stroke="#CBD5E1" strokeWidth={3.5} />
                      <line x1={22} y1={36} x2={6} y2={-20} stroke="#CBD5E1" strokeWidth={3.5} />
                      <line x1={-16} y1={14} x2={16} y2={14} stroke="#94A3B8" strokeWidth={2.5} />
                      <line x1={-10} y1={-4} x2={10} y2={-4} stroke="#94A3B8" strokeWidth={2.5} />
                      <circle cx={0} cy={-26} r={7} fill={card.color} />
                      <circle cx={0} cy={-26} r={19} fill="none" stroke={card.color} strokeWidth={2.5} strokeDasharray="5 4" />
                    </g>
                  ) : (
                    <g transform="translate(0, -14)">
                      <rect x={-12} y={-34} width={24} height={7} rx={2} fill="#94A3B8" />
                      <rect x={-26} y={-27} width={52} height={66} rx={8} fill="#0F172A" stroke="#CBD5E1" strokeWidth={3} />
                      <rect x={-19} y={14} width={38} height={18} rx={3} fill={DOC.crimson} />
                      <text
                        x={0}
                        y={2}
                        textAnchor="middle"
                        fill={card.color}
                        fontSize={16}
                        fontWeight={800}
                        fontFamily={DEFAULT_MONO_FAMILY}
                        direction="ltr"
                      >
                        LOW
                      </text>
                    </g>
                  )}

                  <text
                    x={0}
                    y={76}
                    textAnchor="middle"
                    fill="#F8FAFC"
                    fontSize={28}
                    fontWeight={900}
                    fontFamily={DEFAULT_FONT_FAMILY}
                  >
                    {card.title}
                  </text>
                  <text
                    x={0}
                    y={104}
                    textAnchor="middle"
                    fill="#94A3B8"
                    fontSize={13}
                    fontWeight={700}
                    fontFamily={DEFAULT_MONO_FAMILY}
                    direction="ltr"
                  >
                    {card.sub}
                  </text>
                </g>
              );
            })}
          </g>
        ) : null}
      </svg>
    </DocumentaryStage>
  );
};
