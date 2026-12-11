import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_FONT_FAMILY, clamp } from '../../../engine';
import {
  KurzgesagtEarbud,
  KurzgesagtHeadline,
  KurzgesagtPhone,
  KurzgesagtRadioArcs,
  LtrTechTag,
} from '../props/Characters';
import {
  DiamondSparkles,
  KurzgesagtBtDefs,
  KurzgesagtWorldStage,
  PopBurst,
  clampOpts,
  overlaySvgStyle,
} from '../props/World';
import { CUES } from '../timings';
import { Scene1Metro } from './Scene1Metro';
import { Scene2MythAndWave } from './Scene2MythAndWave';

const S3_DUR = CUES.s4Start - CUES.s3Start; // 145f
const S4_DUR = CUES.s5Start - CUES.s4Start; // 138f

/**
 * Scene 3 (373..518f): Beacon Cobalt World — Hero Macro Earbud with Internal RF Antenna Cutaway!
 * Shows a sleek translucent cutaway window on the earbud stem revealing the pulsing copper antenna coil
 * & Bluetooth micro-chip broadcasting «من اینجام!» + «هدفون من» + ID: 4A:9F.
 */
const Scene3Beacon: React.FC<{ localFrame: number; fps: number }> = ({ localFrame, fps }) => {
  const budEnter = spring({ frame: localFrame, fps, config: { damping: 11, stiffness: 155 } });
  const call1 = spring({ frame: Math.max(0, localFrame - 28), fps, config: { damping: 9, stiffness: 195 } });
  const call2 = spring({ frame: Math.max(0, localFrame - 58), fps, config: { damping: 9, stiffness: 195 } });
  const idPop = spring({ frame: Math.max(0, localFrame - 74), fps, config: { damping: 11, stiffness: 175 } });

  const camScale = 1.01 + interpolate(localFrame, [0, S3_DUR], [0, 0.05], clampOpts);
  const pulse = 0.72 + 0.28 * Math.sin(localFrame * 0.28);

  return (
    <KurzgesagtWorldStage motif="beaconCobalt" frame={localFrame + CUES.s3Start} cameraScale={camScale} haloY={880}>
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        <KurzgesagtBtDefs prefix="btS3" />

        {/* Stepped directional radio arcs strictly BEHIND & rightward of the earbud */}
        <KurzgesagtRadioArcs
          x={420}
          y={855}
          frame={localFrame}
          direction="right"
          color="#38BDF8"
          secondary="#FACC15"
          maxR={430}
        />

        {/* Hero Macro Earbud on left-center */}
        <KurzgesagtEarbud
          x={345}
          y={975}
          scale={1.08 * clamp(budEnter, 0, 1.05)}
          frame={localFrame + CUES.s3Start}
          rotate={-6}
          mood="shouting"
          stipplePrefix="btS3"
        />

        {/* Mechanical Cutaway Porthole on Earbud Stem revealing internal RF Antenna Coil & BLE Chip */}
        <g
          transform={`translate(${414}, ${1062 + Math.cos((localFrame + CUES.s3Start) * 0.1) * 7}) rotate(-6) scale(${clamp(budEnter, 0, 1.04)})`}
        >
          <rect x={-26} y={-64} width={52} height={128} rx={24} fill="#091538" stroke="#38BDF8" strokeWidth={4} />
          {/* Internal PCB microchip */}
          <rect x={-14} y={-44} width={28} height={28} rx={6} fill="#1E40AF" />
          <circle cx={0} cy={-30} r={6} fill="#FEF08A" opacity={pulse} />
          {/* Zigzag glowing copper Bluetooth antenna trace */}
          <path
            d="M -10 -4 L 10 6 L -10 18 L 10 30 L -10 42 L 8 50"
            fill="none"
            stroke="#F59E0B"
            strokeWidth={5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx={0} cy={18} r={22 * pulse} fill="#FACC15" opacity={0.18} />
        </g>

        {/* Broadcast Callout 1: «من اینجام!» cleanly on upper-right */}
        <g transform={`translate(730, ${660 + Math.sin(localFrame * 0.11) * 6}) scale(${clamp(call1, 0, 1.08)})`}>
          <path d="M -132 22 L -176 58 L -98 48 Z" fill="#FACC15" />
          <rect x={-160} y={-58} width={320} height={116} rx={36} fill="#FACC15" />
          <rect x={-160} y={24} width={320} height={34} rx={18} fill="#EAB308" opacity={0.55} />
          <text
            x={0}
            y={18}
            textAnchor="middle"
            fontFamily={DEFAULT_FONT_FAMILY}
            fontSize={52}
            fontWeight={900}
            fill="#13103D"
            direction="rtl"
          >
            «من اینجام!»
          </text>
        </g>

        {/* Broadcast Callout 2: Name Beacon «هدفون من» cleanly below Callout 1 */}
        <g transform={`translate(735, ${850 + Math.cos(localFrame * 0.11) * 6}) scale(${clamp(call2, 0, 1.08)})`}>
          <path d="M -126 10 L -172 32 L -102 36 Z" fill="#0C1742" />
          <rect x={-155} y={-54} width={310} height={108} rx={34} fill="#0C1742" stroke="#38BDF8" strokeWidth={6} />
          <text
            x={0}
            y={16}
            textAnchor="middle"
            fontFamily={DEFAULT_FONT_FAMILY}
            fontSize={46}
            fontWeight={900}
            fill="#FFFFFF"
            direction="rtl"
          >
            هدفون من
          </text>
        </g>

        {/* Clean isolated LTR Advertising ID tag */}
        <g transform={`translate(735, 1005) scale(${clamp(idPop, 0, 1.06)})`}>
          <LtrTechTag x={0} y={0} text="ID: 4A:9F" color="#5EEAD4" bg="#0C1742" size={26} />
        </g>

        <PopBurst x={530} y={710} localFrame={localFrame - 34} color="#FACC15" secondary="#38BDF8" radius={140} />
        <DiamondSparkles frame={localFrame} points={[[165, 620], [875, 535], [645, 1140]]} />
        <KurzgesagtHeadline text="اعلام حضور هدفون" size={76} />
      </svg>
    </KurzgesagtWorldStage>
  );
};

/**
 * Scene 4 (518..656f): Persistent Beacon Cobalt World — Macro Phone List & Clean Tap Confirmation!
 * Cursor lands cleanly on the lower-left action corner of the "هدفون من" row (NEVER covering any Persian letters!)
 * with a crisp emerald tap ripple and device category icons.
 */
const Scene4SelectDevice: React.FC<{ localFrame: number; fps: number }> = ({ localFrame, fps }) => {
  const phoneIn = spring({ frame: localFrame, fps, config: { damping: 12, stiffness: 155 } });
  const tapAt = 72;
  const cursorP = interpolate(localFrame, [26, tapAt], [0, 1], {
    ...clampOpts,
    easing: Easing.out(Easing.cubic),
  });
  // Cursor lands at x=362, y=992 — cleanly on the left status button edge, zero overlap with "هدفون من" text!
  const cursorX = interpolate(cursorP, [0, 1], [670, 362]);
  const cursorY = interpolate(cursorP, [0, 1], [1260, 992]);
  const cursorOp = interpolate(localFrame, [22, 30, 104, 120], [0, 1, 1, 0], clampOpts);

  const selected = localFrame >= tapAt;
  const checkPop = spring({ frame: Math.max(0, localFrame - tapAt), fps, config: { damping: 9, stiffness: 215 } });
  const tapRipple = interpolate(localFrame, [tapAt, tapAt + 24], [0, 1], clampOpts);
  const rowPress =
    localFrame >= tapAt - 3 && localFrame <= tapAt + 9
      ? interpolate(localFrame, [tapAt - 3, tapAt + 1, tapAt + 9], [1, 0.94, 1], clampOpts)
      : 1;

  const listScreen = (
    <g>
      <text
        x={0}
        y={-176}
        textAnchor="middle"
        fontFamily={DEFAULT_FONT_FAMILY}
        fontSize={31}
        fontWeight={900}
        fill="#7DD3FC"
        direction="rtl"
      >
        دستگاه‌های اطراف
      </text>

      {[
        { y: -90, label: 'همسایه', isTarget: false, icon: 'other' as const },
        { y: 12, label: 'هدفون من', isTarget: true, icon: 'bud' as const },
        { y: 114, label: 'اسپیکر', isTarget: false, icon: 'speaker' as const },
      ].map((row, idx) => {
        const isLit = row.isTarget && selected;
        return (
          <g
            key={`btrow-${idx}`}
            transform={`translate(0, ${row.y}) scale(${row.isTarget ? rowPress : 1})`}
            opacity={row.isTarget ? 1 : 0.62}
          >
            <rect
              x={-106}
              y={-38}
              width={212}
              height={76}
              rx={24}
              fill={isLit ? '#0F766E' : row.isTarget ? '#1E3A8A' : '#162457'}
              stroke={isLit ? '#34D399' : row.isTarget ? '#38BDF8' : 'none'}
              strokeWidth={isLit ? 5 : 4}
            />
            {/* Centered Persian label cleanly inside [-45..+80] */}
            <text
              x={16}
              y={10}
              textAnchor="middle"
              fontFamily={DEFAULT_FONT_FAMILY}
              fontSize={27}
              fontWeight={900}
              fill="#FFFFFF"
              direction="rtl"
            >
              {row.label}
            </text>

            {/* Left-edge status icon / check badge */}
            {isLit ? (
              <g transform={`translate(-74, 0) scale(${clamp(checkPop, 0, 1.15)})`}>
                <circle cx={0} cy={0} r={20} fill="#34D399" />
                <path
                  d="M -9 0 L -2 7 L 10 -8"
                  fill="none"
                  stroke="#052E2B"
                  strokeWidth={6}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            ) : (
              <circle cx={-74} cy={0} r={10} fill={row.isTarget ? '#FACC15' : '#64748B'} />
            )}
          </g>
        );
      })}
    </g>
  );

  return (
    <KurzgesagtWorldStage
      motif="beaconCobalt"
      frame={localFrame + CUES.s4Start}
      cameraScale={1.01 + interpolate(localFrame, [0, S4_DUR], [0, 0.04], clampOpts)}
      haloY={920}
    >
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        <KurzgesagtBtDefs prefix="btS4" />

        {/* Listening Earbud on upper-right with radio arcs strictly BEHIND it */}
        <KurzgesagtRadioArcs
          x={820}
          y={745}
          frame={localFrame}
          direction="left"
          color={selected ? '#34D399' : '#38BDF8'}
          secondary="#FEF08A"
          maxR={210}
        />

        {/* Connection lock arc firing once user selects "هدفون من" */}
        {selected ? (
          <path
            d="M 565 880 Q 690 710 780 760"
            fill="none"
            stroke="#34D399"
            strokeWidth={11}
            strokeDasharray="18 16"
            strokeLinecap="round"
            opacity={clamp(checkPop, 0, 1)}
          />
        ) : null}

        <KurzgesagtEarbud
          x={825}
          y={775}
          scale={0.56}
          frame={localFrame + CUES.s4Start}
          mood={selected ? 'proud' : 'happy'}
          stipplePrefix="btS4"
          showFloorShadow={false}
        />

        {/* Hero Macro Phone with clean RTL device list */}
        <KurzgesagtPhone
          x={435}
          y={955}
          scale={1.12 * clamp(phoneIn, 0, 1.04)}
          frame={localFrame + CUES.s4Start}
          screen={listScreen}
          stipplePrefix="btS4"
          antennaGlow={selected}
        />

        {/* Expanding emerald tap ripple right at the cursor contact point */}
        {selected && tapRipple < 1 ? (
          <circle
            cx={356}
            cy={968}
            r={16 + tapRipple * 58}
            fill="none"
            stroke="#34D399"
            strokeWidth={7 * (1 - tapRipple)}
            opacity={1 - tapRipple}
          />
        ) : null}

        {/* Crisp animated selection cursor cleanly tucked on the left edge, zero overlap with text */}
        {cursorOp > 0.02 ? (
          <g transform={`translate(${cursorX}, ${cursorY}) scale(${rowPress})`} opacity={cursorOp}>
            <polygon
              points="0,0 0,58 17,44 31,68 45,60 30,36 49,32"
              fill="#FFFFFF"
              stroke="#0C1742"
              strokeWidth={5}
              strokeLinejoin="round"
            />
          </g>
        ) : null}

        <PopBurst x={356} y={968} localFrame={localFrame - tapAt} color="#34D399" secondary="#FEF08A" radius={155} />
        <KurzgesagtHeadline text="انتخاب و اتصال" size={78} />
      </svg>
    </KurzgesagtWorldStage>
  );
};

export const Act1: React.FC = () => {
  const local = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (local < CUES.s2Start) {
    return <Scene1Metro localFrame={local} fps={fps} />;
  }
  if (local < CUES.s3Start) {
    return <Scene2MythAndWave localFrame={local - CUES.s2Start} fps={fps} />;
  }
  if (local < CUES.s4Start) {
    return <Scene3Beacon localFrame={local - CUES.s3Start} fps={fps} />;
  }
  return <Scene4SelectDevice localFrame={local - CUES.s4Start} fps={fps} />;
};
