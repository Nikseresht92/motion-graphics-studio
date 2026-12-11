import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_FONT_FAMILY, clamp } from '../../../engine';
import {
  KurzgesagtEarbud,
  KurzgesagtHeadline,
  KurzgesagtPhone,
  KurzgesagtRadioArcs,
} from '../props/Characters';
import {
  KurzgesagtBtDefs,
  KurzgesagtWorldStage,
  PopBurst,
  clampOpts,
  overlaySvgStyle,
} from '../props/World';
import { CUES } from '../timings';
import { Scene1Metro } from './Scene1Metro';
import { Scene2MythAndWave } from './Scene2MythAndWave';

const S3_DUR = CUES.s4Start - CUES.s3Start;
const S4_DUR = CUES.s5Start - CUES.s4Start;

/**
 * Scene 3: Grounded Acoustic Broadcast Stage — Macro Cartoon Earbud with Internal RF Antenna Cutaway.
 * Zero sunbeams, zero 4-point sparkles, zero fake `ID:` pill tags.
 * Features an isometric radial beacon floor propagating outward + crisp unboxed editorial callouts.
 */
const Scene3Beacon: React.FC<{ localFrame: number; fps: number }> = ({ localFrame, fps }) => {
  const budEnter = spring({ frame: localFrame, fps, config: { damping: 11, stiffness: 155 } });
  const call1 = spring({ frame: Math.max(0, localFrame - 28), fps, config: { damping: 10, stiffness: 195 } });
  const call2 = spring({ frame: Math.max(0, localFrame - 58), fps, config: { damping: 11, stiffness: 185 } });

  const camScale = 1.02 + interpolate(localFrame, [0, S3_DUR], [0, 0.04], clampOpts);
  const pulse = 0.72 + 0.28 * Math.sin(localFrame * 0.28);

  return (
    <KurzgesagtWorldStage
      motif="beaconCobalt"
      frame={localFrame + CUES.s3Start}
      cameraScale={camScale}
      showHalo={false}
      showSunbeams={false}
    >
      <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, overflow: 'visible' }}>
        <KurzgesagtBtDefs prefix="btS3" />

        {/* Architectural Blueprint Horizon & Isometric Acoustic Floor Stage (replaces repetitive void) */}
        <g>
          {/* Deep architectural floor plane */}
          <path d="M -80 1110 L 1160 1110 L 1160 2020 L -80 2020 Z" fill="#07193B" />
          <line x1={-80} y1={1110} x2={1160} y2={1110} stroke="#1D4ED8" strokeWidth={4} opacity={0.55} />
          {/* Subtle architectural perspective grid lines converging gently behind the earbud */}
          {[-420, -240, -60, 120, 300, 480, 660, 840, 1020, 1200].map((gx, i) => (
            <line
              key={`s3g-${i}`}
              x1={350 + (gx - 350) * 0.45}
              y1={1110}
              x2={gx}
              y2={1560}
              stroke="#38BDF8"
              strokeWidth={1.8}
              opacity={0.14}
            />
          ))}
          {/* Expanding isometric ground sonar ripples directly beneath the broadcasting earbud */}
          {[0, 1, 2, 3].map((rIdx) => {
            const p = ((localFrame * 0.018 + rIdx * 0.25) % 1 + 1) % 1;
            const rx = 110 + p * 520;
            const ry = rx * 0.34;
            const alpha = Math.sin(p * Math.PI) * 0.65;
            return (
              <ellipse
                key={`s3f-${rIdx}`}
                cx={345}
                cy={1248}
                rx={rx}
                ry={ry}
                fill="none"
                stroke={rIdx % 2 === 0 ? '#38BDF8' : '#FACC15'}
                strokeWidth={Math.max(2, 5.5 - p * 3)}
                opacity={alpha}
              />
            );
          })}
          {/* Sculpted circular metallic broadcast plinth directly underneath the Earbud */}
          <ellipse cx={345} cy={1252} rx={152} ry={48} fill="#050F2B" opacity={0.78} />
          <ellipse cx={345} cy={1242} rx={138} ry={42} fill="#102C64" stroke="#38BDF8" strokeWidth={3.5} opacity={0.92} />
          <ellipse cx={345} cy={1242} rx={94} ry={28} fill="#0A1E4A" />
        </g>

        {/* Directional broadcast arcs strictly behind & rightward of the Earbud */}
        <KurzgesagtRadioArcs
          x={420}
          y={855}
          frame={localFrame}
          direction="right"
          color="#38BDF8"
          secondary="#FACC15"
          maxR={460}
        />

        {/* Hero Macro Cartoon Earbud on left-center */}
        <KurzgesagtEarbud
          x={345}
          y={975}
          scale={1.08 * clamp(budEnter, 0, 1.05)}
          frame={localFrame + CUES.s3Start}
          rotate={-6}
          mood="shouting"
          stipplePrefix="btS3"
          showFloorShadow={false}
        />

        {/* Mechanical Cutaway Porthole on Earbud Stem revealing internal RF Antenna Coil & Chip */}
        <g
          transform={`translate(${414}, ${1062 + Math.cos((localFrame + CUES.s3Start) * 0.1) * 7}) rotate(-6) scale(${clamp(budEnter, 0, 1.04)})`}
        >
          <rect x={-26} y={-64} width={52} height={128} rx={24} fill="#091538" stroke="#38BDF8" strokeWidth={4} />
          <rect x={-14} y={-44} width={28} height={28} rx={6} fill="#1E40AF" />
          <circle cx={0} cy={-30} r={6} fill="#FEF08A" opacity={pulse} />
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

        {/* Broadcast Callout 1: Expressive comic speech bubble «من اینجام!» */}
        <g transform={`translate(736, ${688 + Math.sin(localFrame * 0.11) * 6}) scale(${clamp(call1, 0, 1.08)})`}>
          <path d="M -132 22 L -176 58 L -98 48 Z" fill="#FACC15" />
          <rect x={-162} y={-58} width={324} height={116} rx={36} fill="#FACC15" />
          <rect x={-162} y={24} width={324} height={34} rx={18} fill="#EAB308" opacity={0.55} />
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

        {/* Broadcast Callout 2: Clean unboxed editorial identity readout (zero bordered pills, zero fake ID!) */}
        <g
          transform={`translate(740, ${875 + Math.cos(localFrame * 0.11) * 5}) scale(${clamp(call2, 0, 1.06)})`}
          opacity={clamp(call2, 0, 1)}
        >
          <line x1={-125} y1={-46} x2={125} y2={-46} stroke="#38BDF8" strokeWidth={3} opacity={0.65} />
          <text
            x={0}
            y={14}
            textAnchor="middle"
            fontFamily={DEFAULT_FONT_FAMILY}
            fontSize={52}
            fontWeight={900}
            fill="#FFFFFF"
            direction="rtl"
            style={{ filter: 'drop-shadow(0 5px 0 rgba(9, 18, 56, 0.95))' }}
          >
            هدفون من
          </text>
          <text
            x={0}
            y={58}
            textAnchor="middle"
            fontFamily={DEFAULT_FONT_FAMILY}
            fontSize={28}
            fontWeight={700}
            fill="#7DD3FC"
            direction="rtl"
          >
            در حال ارسال نام و سیگنال
          </text>
        </g>

        <PopBurst x={530} y={720} localFrame={localFrame - 34} color="#FACC15" secondary="#38BDF8" radius={140} />
        <KurzgesagtHeadline text="اعلام حضور هدفون" size={76} />
      </svg>
    </KurzgesagtWorldStage>
  );
};

/**
 * Scene 4: Grounded Sonar Discovery Stage — Phone listens and shows nearby devices while
 * the user selects "هدفون من". Zero sunbeams, zero 4-point sparkles, grounded architectural surface.
 */
const Scene4SelectDevice: React.FC<{ localFrame: number; fps: number }> = ({ localFrame, fps }) => {
  const phoneIn = spring({ frame: localFrame, fps, config: { damping: 12, stiffness: 155 } });
  const tapAt = 72;
  const cursorP = interpolate(localFrame, [26, tapAt], [0, 1], {
    ...clampOpts,
    easing: Easing.out(Easing.cubic),
  });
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

  const sweepAngle = -55 + Math.sin(localFrame * 0.08) * 35;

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
        { y: -90, label: 'همسایه', isTarget: false },
        { y: 12, label: 'هدفون من', isTarget: true },
        { y: 114, label: 'اسپیکر', isTarget: false },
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
              rx={22}
              fill={isLit ? '#0F766E' : row.isTarget ? '#1E3A8A' : '#162457'}
              stroke={isLit ? '#34D399' : row.isTarget ? '#38BDF8' : 'none'}
              strokeWidth={isLit ? 5 : 3.5}
            />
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
              <circle cx={-74} cy={0} r={8.5} fill={row.isTarget ? '#FACC15' : '#64748B'} />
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
      cameraScale={1.02 + interpolate(localFrame, [0, S4_DUR], [0, 0.04], clampOpts)}
      showHalo={false}
      showSunbeams={false}
    >
      <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, overflow: 'visible' }}>
        <KurzgesagtBtDefs prefix="btS4" />

        {/* Grounded architectural studio surface & sweeping Bluetooth radar sector */}
        <g>
          <path d="M -80 1205 L 1160 1205 L 1160 2020 L -80 2020 Z" fill="#07193B" />
          <line x1={-80} y1={1205} x2={1160} y2={1205} stroke="#1E40AF" strokeWidth={4} opacity={0.55} />
          {/* Subtle sweeping discovery radar arcs anchored behind the phone */}
          <g transform="translate(435, 920)" opacity={0.28}>
            <circle cx={0} cy={0} r={260} fill="none" stroke="#38BDF8" strokeWidth={2.5} strokeDasharray="10 12" />
            <circle cx={0} cy={0} r={410} fill="none" stroke="#38BDF8" strokeWidth={2} strokeDasharray="14 16" />
            <path
              d="M 0 0 L 410 -120 A 428 428 0 0 1 410 120 Z"
              fill={selected ? '#34D399' : '#38BDF8'}
              opacity={0.18}
              transform={`rotate(${selected ? -18 : sweepAngle})`}
            />
          </g>
          {/* Elevated circular acoustic pad under the listening Earbud on upper-right */}
          <ellipse cx={825} cy={935} rx={118} ry={32} fill="#081C44" stroke="#38BDF8" strokeWidth={3} opacity={0.75} />
        </g>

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

        {/* Crisp animated selection cursor cleanly tucked on the left edge */}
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
