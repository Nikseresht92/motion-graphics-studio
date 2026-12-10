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
import { KurzgesagtHuman, PersonalRangeRuler } from '../props/Environments';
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

const S3_DUR = CUES.s4Start - CUES.s3Start; // 145f
const S4_DUR = CUES.s5Start - CUES.s4Start; // 138f

/**
 * Scene 2 (187..373f): Myth Bust Close-Up -> Wide Scale-Jump Personal 10m Dome!
 * - Phase A (0..68f): Dramatic crimson macro close-up slicing the "invisible wire" cleanly in half.
 * - Phase B (68..186f): Camera zooms OUT onto a full-body Kurzgesagt person standing inside a glowing
 *   10-meter electromagnetic bubble on a dusk horizon with distant city towers strictly OUTSIDE reach!
 */
const Scene2MythAndWave: React.FC<{ localFrame: number; fps: number }> = ({ localFrame, fps }) => {
  const slashStart = 36;
  const shiftStart = 68;

  const slashPop = spring({ frame: Math.max(0, localFrame - slashStart), fps, config: { damping: 9, stiffness: 210 } });
  const waveShift = interpolate(localFrame, [shiftStart, shiftStart + 26], [0, 1], {
    ...clampOpts,
    easing: Easing.inOut(Easing.cubic),
  });
  const cableOp = interpolate(localFrame, [slashStart + 18, slashStart + 36], [1, 0], clampOpts);
  const slashShake = localFrame >= slashStart && localFrame <= slashStart + 14 ? (slashStart + 14 - localFrame) * 0.85 : 0;

  const camScale =
    waveShift < 0.5
      ? 1.02 + interpolate(localFrame, [0, shiftStart], [0, 0.05], clampOpts)
      : interpolate(waveShift, [0.5, 1], [1.08, 1.0], clampOpts);

  return (
    <KurzgesagtWorldStage
      motif={waveShift < 0.5 ? 'mythCrimson' : 'petrolRadio'}
      frame={localFrame + CUES.s2Start}
      cameraScale={camScale}
      shake={slashShake}
      haloY={920}
      showSunbeams={waveShift < 0.5}
    >
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        <KurzgesagtBtDefs prefix="btS2" />

        {/* PHASE A: Dramatic Crimson Macro Myth-Busting ("Invisible Wire" snapping cleanly) */}
        {waveShift < 0.55 ? (
          <g opacity={1 - interpolate(waveShift, [0.15, 0.55], [0, 1], clampOpts)}>
            {/* Macro Phone & Earbud angled tightly inward */}
            <KurzgesagtPhone
              x={235}
              y={955}
              scale={0.86}
              frame={localFrame + CUES.s2Start}
              rotate={-6}
              mood="focused"
              stipplePrefix="btS2"
            />
            <KurzgesagtEarbud
              x={815}
              y={915}
              scale={0.86}
              frame={localFrame + CUES.s2Start}
              rotate={6}
              mood="curious"
              stipplePrefix="btS2"
            />

            {/* Snapping "invisible" glowing cable with copper connectors */}
            {cableOp > 0.01 ? (
              <g opacity={cableOp}>
                <path
                  d={`M 362 948 Q 450 ${850 - slashPop * 42} ${515 - slashPop * 48} 910`}
                  fill="none"
                  stroke="#FDA4AF"
                  strokeWidth={16}
                  strokeDasharray="24 16"
                  strokeLinecap="round"
                />
                <path
                  d={`M ${540 + slashPop * 48} 910 Q 615 ${850 - slashPop * 42} 690 935`}
                  fill="none"
                  stroke="#FDA4AF"
                  strokeWidth={16}
                  strokeDasharray="24 16"
                  strokeLinecap="round"
                />
                {/* Crisp geometric X slash badge */}
                <g transform={`translate(528, 910) scale(${clamp(slashPop, 0, 1.15)})`}>
                  <circle cx={0} cy={0} r={74} fill="#4A0827" stroke="#FACC15" strokeWidth={8} />
                  <path d="M -30 -30 L 30 30 M 30 -30 L -30 30" stroke="#FB7185" strokeWidth={15} strokeLinecap="round" />
                </g>
              </g>
            ) : null}
          </g>
        ) : null}

        {/* PHASE B: Wide Scale-Jump — Full-Body Person inside a Stepped ~10m Personal Radio Dome! */}
        {waveShift > 0.35 ? (
          <g opacity={interpolate(waveShift, [0.35, 0.85], [0, 1], clampOpts)}>
            {/* Distant dusk horizon hills & out-of-range city skyline silhouette */}
            <path d="M -40 1215 Q 240 1125 540 1190 T 1120 1165 L 1120 1940 L -40 1940 Z" fill="#0A3A4A" />
            {/* Out-of-range dim buildings on far left & far right edges */}
            <g opacity={0.55}>
              <rect x={28} y={1025} width={68} height={185} rx={8} fill="#06263A" />
              <rect x={106} y={1085} width={52} height={125} rx={6} fill="#06263A" />
              <rect x={928} y={1050} width={62} height={160} rx={8} fill="#06263A" />
              <rect x={998} y={1010} width={58} height={200} rx={8} fill="#06263A" />
            </g>
            {/* Grounded street plane */}
            <rect x={-40} y={1195} width={1160} height={745} fill="#072B3B" />
            <rect x={-40} y={1195} width={1160} height={8} fill="#22D3EE" opacity={0.4} />

            {/* 3D-Feel Stepped Concentric Personal Electromagnetic Dome centered on the human */}
            <g transform="translate(525, 965)">
              {/* Ground footprint ellipse */}
              <ellipse cx={0} cy={230} rx={365} ry={46} fill="#22D3EE" opacity={0.14} />
              <ellipse cx={0} cy={230} rx={255} ry={32} fill="#5EEAD4" opacity={0.16} />
              {/* Stepped translucent hemispherical dome bands */}
              <circle cx={0} cy={0} r={360} fill="#22D3EE" opacity={0.09} />
              <circle cx={0} cy={0} r={268} fill="#22D3EE" opacity={0.12} />
              <circle cx={0} cy={0} r={175} fill="#5EEAD4" opacity={0.14} />
              {/* Outer animated dashed dome boundary */}
              <g transform={`rotate(${localFrame * 0.45})`}>
                <circle
                  cx={0}
                  cy={0}
                  r={360}
                  fill="none"
                  stroke="#5EEAD4"
                  strokeWidth={7}
                  strokeDasharray="28 22"
                  opacity={0.85}
                />
              </g>
              {/* Live expanding EM ripples radiating from person's phone & earbud */}
              <KurzgesagtRadioArcs x={0} y={-25} frame={localFrame} direction="all" color="#38BDF8" secondary="#FEF08A" maxR={290} />
            </g>

            {/* Full-Body Stylized Kurzgesagt Human standing inside personal bubble */}
            <g transform="translate(525, 1020)">
              {/* Legs / trousers grounded cleanly on floor */}
              <rect x={-36} y={110} width={28} height={74} rx={14} fill="#1E293B" />
              <rect x={8} y={110} width={28} height={74} rx={14} fill="#0F172A" />
              <ellipse cx={0} cy={186} rx={68} ry={12} fill="#041926" opacity={0.55} />
            </g>
            <KurzgesagtHuman
              x={525}
              y={960}
              scale={1.06}
              frame={localFrame + CUES.s2Start}
              variant="walker"
              facing="right"
              holdingPhone
              showEarbudPulse
              mood="happy"
              stipplePrefix="btS2"
            />

            {/* Clean Ground Range Ruler (~10 m · 2.4 GHz) */}
            <PersonalRangeRuler cx={525} y={1315} radius={350} />
          </g>
        ) : null}

        <PopBurst x={528} y={910} localFrame={localFrame - slashStart} color="#FACC15" secondary="#FB7185" radius={170} />
        <PopBurst x={525} y={965} localFrame={localFrame - shiftStart - 8} color="#22D3EE" secondary="#FEF08A" radius={210} />

        {/* Smooth headline swap matching voiceover */}
        {waveShift < 0.5 ? (
          <KurzgesagtHeadline text="سیم نامرئی نیست!" size={78} color="#FFE4E6" opacity={1 - waveShift * 2} />
        ) : (
          <KurzgesagtHeadline
            text="حبابِ رادیوییِ کوتاه‌برد"
            size={72}
            color="#FFFFFF"
            opacity={(waveShift - 0.5) * 2}
          />
        )}
      </svg>
    </KurzgesagtWorldStage>
  );
};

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
