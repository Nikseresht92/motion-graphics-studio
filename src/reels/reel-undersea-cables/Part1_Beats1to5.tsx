import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { clamp, seededRandom } from '../../engine';
import {
  KurzgesagtKelp,
  KurzgesagtNebula,
  KurzgesagtPatterns,
  KurzgesagtStarfield,
} from './kurzgesagtDefs';
import { LAYOUT_ZONES } from './timings';

const STAGE_W = 1080;
const STAGE_H = LAYOUT_ZONES.middleHeight; // 1075px
const CENTER_X = STAGE_W / 2; // 540
const CENTER_Y = STAGE_H / 2; // 537.5

const stageWrapperStyle: React.CSSProperties = {
  position: 'absolute',
  top: 0,
  left: 0,
  width: STAGE_W,
  height: STAGE_H,
  overflow: 'visible',
};

const svgFillStyle: React.CSSProperties = {
  width: '100%',
  height: '100%',
  display: 'block',
  overflow: 'visible',
};

/* ============================================================================
   BEAT 1 (0 - 150f): Glowing Blue Fiber Cable + Giant Red Scissors + Sparks
============================================================================ */

interface SparkSpec {
  id: number;
  angle: number;
  speed: number;
  size: number;
  color: string;
  isShard: boolean;
}

const CUT_SPARKS: SparkSpec[] = Array.from({ length: 22 }, (_, i) => {
  const r1 = seededRandom(101 + i * 17);
  const r2 = seededRandom(211 + i * 29);
  const r3 = seededRandom(307 + i * 43);
  const palette = ['#38BDF8', '#7DD3FC', '#FDE047', '#FFFFFF', '#FB7185'];
  return {
    id: i,
    angle: r1 * Math.PI * 2,
    speed: 140 + r2 * 300,
    size: 7 + r3 * 13,
    color: palette[i % palette.length],
    isShard: i % 3 === 0,
  };
});

const Beat1CableCut: React.FC<{ frame: number; fps: number }> = ({
  frame,
  fps,
}) => {
  const CUT_FRAME = 45;
  const cableY = CENTER_Y + 24;

  // Entrance & exit fade
  const enter = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 120, mass: 0.9 },
  });
  const exit = interpolate(frame, [136, 150], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Scissors approach, open wide, then SNAP violently at frame 45
  const scissorEnter = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: { damping: 13, stiffness: 115, mass: 0.9 },
  });
  const scissorLeave = spring({
    frame: Math.max(0, frame - 102),
    fps,
    config: { damping: 14, stiffness: 100, mass: 1 },
  });

  const openAnticipation = spring({
    frame: Math.max(0, frame - 22),
    fps,
    config: { damping: 14, stiffness: 140, mass: 0.8 },
  });
  const snapClose = spring({
    frame: Math.max(0, frame - CUT_FRAME),
    fps,
    config: { damping: 12, stiffness: 320, mass: 0.65 },
  });

  // Blade angle: starts slightly open (18deg), opens wide (44deg), snaps closed (-4deg)
  const bladeAngle =
    18 + 26 * openAnticipation - 48 * snapClose;

  // Camera shake on impact (45 - 70f)
  const sinceCut = frame - CUT_FRAME;
  const shakeDecay =
    sinceCut >= 0 && sinceCut < 26
      ? Math.exp(-sinceCut * 0.17) * (1 - sinceCut / 26)
      : 0;
  const shakeX = Math.sin(sinceCut * 2.7) * 24 * shakeDecay;
  const shakeY = Math.cos(sinceCut * 3.4) * 18 * shakeDecay;
  const shakeRot = Math.sin(sinceCut * 2.1) * 1.6 * shakeDecay;

  // Severed cable recoil physics
  const cutProgress =
    sinceCut >= 0
      ? spring({
          frame: sinceCut,
          fps,
          config: { damping: 12, stiffness: 160, mass: 0.85 },
        })
      : 0;

  const splitGap = cutProgress * 128;
  const droopY = cutProgress * 72;
  const recoilRot = cutProgress * 11;

  // Cut flash ring
  const flashOpacity =
    sinceCut >= 0
      ? interpolate(sinceCut, [0, 3, 18], [0, 0.95, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;
  const flashRadius =
    sinceCut >= 0 ? interpolate(sinceCut, [0, 18], [18, 220]) : 0;

  // Scissors position
  const scissorX =
    CENTER_X +
    interpolate(scissorEnter, [0, 1], [460, 0]) +
    interpolate(scissorLeave, [0, 1], [0, 480]);
  const scissorY =
    cableY -
    interpolate(scissorEnter, [0, 1], [290, 0]) -
    interpolate(scissorLeave, [0, 1], [0, 260]);

  const isCut = frame >= CUT_FRAME;

  // Data pulse offset before cut
  const dataShift = (frame * 14) % 180;

  return (
    <g
      opacity={clamp(enter * exit, 0, 1)}
      transform={`translate(${shakeX}, ${shakeY}) rotate(${shakeRot}, ${CENTER_X}, ${CENTER_Y})`}
    >
      <defs>
        <linearGradient id="b1CableArmor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="45%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
        <linearGradient id="b1FiberCore" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#BAE6FD" />
          <stop offset="50%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>
        <radialGradient id="b1Glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="b1Blade" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F8FAFC" />
          <stop offset="55%" stopColor="#CBD5E1" />
          <stop offset="100%" stopColor="#64748B" />
        </linearGradient>
        <linearGradient id="b1Handle" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FF5A73" />
          <stop offset="60%" stopColor="#EF4444" />
          <stop offset="100%" stopColor="#B91C1C" />
        </linearGradient>
      </defs>

      {/* Cosmic Kurzgesagt pill nebula & subtle twinkling stars behind opening hook */}
      <KurzgesagtNebula localFrame={frame} opacity={0.65} tintShift="violet" />
      <KurzgesagtStarfield localFrame={frame} showComet={false} opacity={0.5} />

      {/* Ambient cyan glow behind cable */}
      <ellipse
        cx={CENTER_X}
        cy={cableY}
        rx={520}
        ry={150}
        fill="url(#b1Glow)"
        opacity={isCut ? 0.35 : 0.92}
      />

      {/* LEFT HALF OF CABLE */}
      <g
        transform={`translate(${-splitGap}, ${droopY * 0.45}) rotate(${-recoilRot}, 0, ${cableY})`}
      >
        {/* Outer armored sleeve (left section) */}
        <rect
          x={-60}
          y={cableY - 38}
          width={390}
          height={76}
          rx={18}
          fill="url(#b1CableArmor)"
        />
        {/* Golden Kevlar armor bands */}
        <rect x={85} y={cableY - 40} width={22} height={80} rx={6} fill="#F59E0B" />
        <rect x={245} y={cableY - 40} width={22} height={80} rx={6} fill="#F59E0B" />
        {/* Cutaway collar */}
        <rect x={316} y={cableY - 32} width={30} height={64} rx={8} fill="#475569" />

        {/* Glowing glass fiber core */}
        <rect
          x={338}
          y={cableY - 22}
          width={CENTER_X - 336}
          height={44}
          rx={10}
          fill="url(#b1FiberCore)"
        />
        {/* Inner bright optical strands */}
        <line
          x1={342}
          y1={cableY - 9}
          x2={CENTER_X}
          y2={cableY - 9}
          stroke="#E0F2FE"
          strokeWidth={4}
          strokeLinecap="round"
        />
        <line
          x1={342}
          y1={cableY + 2}
          x2={CENTER_X}
          y2={cableY + 2}
          stroke="#FFFFFF"
          strokeWidth={5}
          strokeLinecap="round"
        />
        <line
          x1={342}
          y1={cableY + 12}
          x2={CENTER_X}
          y2={cableY + 12}
          stroke="#7DD3FC"
          strokeWidth={3.5}
          strokeLinecap="round"
        />

        {/* Streaming data packets before cut */}
        {!isCut
          ? [0, 1, 2].map((idx) => {
              const px = 345 + ((dataShift + idx * 66) % 190);
              return (
                <rect
                  key={`lp-${idx}`}
                  x={px}
                  y={cableY - 14 + (idx % 2) * 16}
                  width={34}
                  height={8}
                  rx={4}
                  fill="#FFFFFF"
                  opacity={0.95}
                />
              );
            })
          : null}

        {/* Frayed sputtering fiber tips after cut */}
        {isCut ? (
          <g>
            <path
              d={`M ${CENTER_X} ${cableY - 12} Q ${CENTER_X + 24} ${cableY - 30} ${CENTER_X + 38} ${cableY - 18}`}
              stroke="#7DD3FC"
              strokeWidth={4}
              fill="none"
              strokeLinecap="round"
            />
            <path
              d={`M ${CENTER_X} ${cableY} Q ${CENTER_X + 26} ${cableY + 8} ${CENTER_X + 42} ${cableY + 2}`}
              stroke="#FFFFFF"
              strokeWidth={4.5}
              fill="none"
              strokeLinecap="round"
            />
            <path
              d={`M ${CENTER_X} ${cableY + 12} Q ${CENTER_X + 20} ${cableY + 28} ${CENTER_X + 34} ${cableY + 24}`}
              stroke="#38BDF8"
              strokeWidth={3.5}
              fill="none"
              strokeLinecap="round"
            />
            {/* Sputtering micro-arc */}
            <circle
              cx={CENTER_X + 28}
              cy={cableY}
              r={10 + 6 * Math.sin(frame * 0.9)}
              fill="#FDE047"
              opacity={0.55 + 0.35 * Math.sin(frame * 1.3)}
            />
          </g>
        ) : null}
      </g>

      {/* RIGHT HALF OF CABLE */}
      <g
        transform={`translate(${splitGap}, ${droopY * 0.45}) rotate(${recoilRot}, ${STAGE_W}, ${cableY})`}
      >
        {/* Glowing glass fiber core */}
        <rect
          x={CENTER_X - 2}
          y={cableY - 22}
          width={STAGE_W - 336 - CENTER_X}
          height={44}
          rx={10}
          fill="url(#b1FiberCore)"
        />
        <line
          x1={CENTER_X}
          y1={cableY - 9}
          x2={STAGE_W - 342}
          y2={cableY - 9}
          stroke="#E0F2FE"
          strokeWidth={4}
          strokeLinecap="round"
        />
        <line
          x1={CENTER_X}
          y1={cableY + 2}
          x2={STAGE_W - 342}
          y2={cableY + 2}
          stroke="#FFFFFF"
          strokeWidth={5}
          strokeLinecap="round"
        />
        <line
          x1={CENTER_X}
          y1={cableY + 12}
          x2={STAGE_W - 342}
          y2={cableY + 12}
          stroke="#7DD3FC"
          strokeWidth={3.5}
          strokeLinecap="round"
        />

        {/* Cutaway collar + outer armored sleeve (right section) */}
        <rect
          x={STAGE_W - 346}
          y={cableY - 32}
          width={30}
          height={64}
          rx={8}
          fill="#475569"
        />
        <rect
          x={STAGE_W - 330}
          y={cableY - 38}
          width={390}
          height={76}
          rx={18}
          fill="url(#b1CableArmor)"
        />
        <rect
          x={STAGE_W - 267}
          y={cableY - 40}
          width={22}
          height={80}
          rx={6}
          fill="#F59E0B"
        />
        <rect
          x={STAGE_W - 107}
          y={cableY - 40}
          width={22}
          height={80}
          rx={6}
          fill="#F59E0B"
        />

        {/* Streaming data packets before cut */}
        {!isCut
          ? [0, 1, 2].map((idx) => {
              const px = CENTER_X + ((dataShift + idx * 66 + 30) % 185);
              return (
                <rect
                  key={`rp-${idx}`}
                  x={px}
                  y={cableY - 12 + (idx % 2) * 14}
                  width={34}
                  height={8}
                  rx={4}
                  fill="#FFFFFF"
                  opacity={0.95}
                />
              );
            })
          : null}

        {/* Frayed sputtering tips after cut */}
        {isCut ? (
          <g>
            <path
              d={`M ${CENTER_X} ${cableY - 12} Q ${CENTER_X - 24} ${cableY - 26} ${CENTER_X - 38} ${cableY - 16}`}
              stroke="#7DD3FC"
              strokeWidth={4}
              fill="none"
              strokeLinecap="round"
            />
            <path
              d={`M ${CENTER_X} ${cableY} Q ${CENTER_X - 26} ${cableY - 4} ${CENTER_X - 42} ${cableY + 4}`}
              stroke="#FFFFFF"
              strokeWidth={4.5}
              fill="none"
              strokeLinecap="round"
            />
            <path
              d={`M ${CENTER_X} ${cableY + 12} Q ${CENTER_X - 20} ${cableY + 30} ${CENTER_X - 36} ${cableY + 22}`}
              stroke="#38BDF8"
              strokeWidth={3.5}
              fill="none"
              strokeLinecap="round"
            />
            <circle
              cx={CENTER_X - 26}
              cy={cableY}
              r={9 + 6 * Math.cos(frame * 1.1)}
              fill="#38BDF8"
              opacity={0.6 + 0.35 * Math.cos(frame * 1.4)}
            />
          </g>
        ) : null}
      </g>

      {/* GIANT KURZGESAGT RED SCISSORS */}
      <g transform={`translate(${scissorX}, ${scissorY}) rotate(-28)`}>
        {/* Upper blade + handle */}
        <g transform={`rotate(${-bladeAngle})`}>
          {/* Metallic upper blade */}
          <path
            d="M -250 -10 L 34 -26 L 44 10 L -210 18 Q -242 16 -250 -10 Z"
            fill="url(#b1Blade)"
          />
          <path
            d="M -236 -6 L 26 -20 L 28 -8 L -222 4 Z"
            fill="#FFFFFF"
            opacity={0.55}
          />
          {/* Crimson upper finger ring */}
          <path
            d="M 28 -18 L 118 -46 C 174 -64 228 -36 234 6 C 240 48 196 80 144 68 C 102 58 84 26 70 8 L 24 8 Z"
            fill="url(#b1Handle)"
          />
          <ellipse
            cx={162}
            cy={12}
            rx={44}
            ry={30}
            transform="rotate(-12, 162, 12)"
            fill="#0F172A"
          />
        </g>

        {/* Lower blade + handle */}
        <g transform={`rotate(${bladeAngle})`}>
          {/* Metallic lower blade */}
          <path
            d="M -250 10 L 34 26 L 44 -10 L -210 -18 Q -242 -16 -250 10 Z"
            fill="#94A3B8"
          />
          <path
            d="M -236 6 L 26 20 L 28 8 L -222 -4 Z"
            fill="#E2E8F0"
            opacity={0.45}
          />
          {/* Crimson lower finger ring */}
          <path
            d="M 28 18 L 118 46 C 174 64 228 36 234 -6 C 240 -48 196 -80 144 -68 C 102 -58 84 -26 70 -8 L 24 -8 Z"
            fill="#DC2626"
          />
          <ellipse
            cx={162}
            cy={-12}
            rx={44}
            ry={30}
            transform="rotate(12, 162, -12)"
            fill="#0F172A"
          />
        </g>

        {/* Golden Brass Pivot Bolt */}
        <circle cx={0} cy={0} r={20} fill="#F59E0B" />
        <circle cx={0} cy={0} r={11} fill="#FDE68A" />
        <circle cx={-3} cy={-3} r={4} fill="#FFFFFF" />
      </g>

      {/* IMPACT FLASH RING & RADIAL SPARKS AT FRAME 45 */}
      {isCut ? (
        <g>
          <circle
            cx={CENTER_X}
            cy={cableY}
            r={flashRadius}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={10}
            opacity={flashOpacity}
          />
          <circle
            cx={CENTER_X}
            cy={cableY}
            r={flashRadius * 0.55}
            fill="#FDE047"
            opacity={flashOpacity * 0.65}
          />

          {CUT_SPARKS.map((sp) => {
            const t = clamp(sinceCut / 42, 0, 1);
            const eased = 1 - Math.pow(1 - t, 3);
            const sx = CENTER_X + Math.cos(sp.angle) * sp.speed * eased;
            const sy =
              cableY +
              Math.sin(sp.angle) * sp.speed * eased +
              t * t * 140;
            const sparkOpacity = interpolate(sinceCut, [0, 8, 42], [1, 1, 0], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            const sparkScale = interpolate(t, [0, 1], [1.15, 0.2]);

            if (sparkOpacity <= 0.01) {
              return null;
            }

            if (sp.isShard) {
              const deg = (sp.angle * 180) / Math.PI + sinceCut * 8;
              return (
                <rect
                  key={sp.id}
                  x={sx - sp.size}
                  y={sy - sp.size * 0.35}
                  width={sp.size * 2}
                  height={sp.size * 0.7}
                  rx={3}
                  fill={sp.color}
                  opacity={sparkOpacity}
                  transform={`rotate(${deg}, ${sx}, ${sy}) scale(${sparkScale})`}
                  style={{ transformOrigin: `${sx}px ${sy}px` }}
                />
              );
            }

            return (
              <circle
                key={sp.id}
                cx={sx}
                cy={sy}
                r={sp.size * 0.6 * sparkScale}
                fill={sp.color}
                opacity={sparkOpacity}
              />
            );
          })}
        </g>
      ) : null}
    </g>
  );
};

/* ============================================================================
   BEAT 2 (150 - 210f): Shockwave Rings + Minimalist Globe + Bold Red '?'
============================================================================ */

const Beat2GlobeQuestion: React.FC<{ localFrame: number; fps: number }> = ({
  localFrame,
  fps,
}) => {
  const globePop = spring({
    frame: localFrame,
    fps,
    config: { damping: 13, stiffness: 160, mass: 0.85 },
  });

  const qMarkPop = spring({
    frame: Math.max(0, localFrame - 10),
    fps,
    config: { damping: 12, stiffness: 210, mass: 0.75 },
  });

  const exit = interpolate(localFrame, [48, 60], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const pulse = 1 + 0.055 * Math.sin(localFrame * 0.34);
  const globeScale = interpolate(globePop, [0, 1], [0.45, 1]);
  const qScale = interpolate(qMarkPop, [0, 1], [0.2, 1]) * pulse;

  return (
    <g opacity={clamp(globePop * exit, 0, 1)}>
      <defs>
        <radialGradient id="b2OceanGrad" cx="38%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="55%" stopColor="#0284C7" />
          <stop offset="100%" stopColor="#0C4A6E" />
        </radialGradient>
        <radialGradient id="b2RedHalo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#EF4444" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
        </radialGradient>
        <clipPath id="b2GlobeClip">
          <circle cx={CENTER_X} cy={CENTER_Y} r={240} />
        </clipPath>
      </defs>

      {/* Vibrant Kurzgesagt cosmic nebula & starfield behind the Earth shockwave */}
      <KurzgesagtNebula localFrame={localFrame} opacity={0.78} tintShift="violet" />
      <KurzgesagtStarfield localFrame={localFrame} showComet opacity={0.72} />

      {/* Expanding concentric shockwave rings */}
      {[0, 1, 2, 3].map((idx) => {
        const ringPhase = ((localFrame + idx * 15) % 60) / 60;
        const r = 225 + ringPhase * 290;
        const op = (1 - ringPhase) * 0.65;
        return (
          <circle
            key={`ring-${idx}`}
            cx={CENTER_X}
            cy={CENTER_Y}
            r={r}
            fill="none"
            stroke={idx % 2 === 0 ? '#38BDF8' : '#FB7185'}
            strokeWidth={7 * (1 - ringPhase * 0.5)}
            opacity={op}
          />
        );
      })}

      {/* Minimalist Kurzgesagt Flat Vector Globe */}
      <g
        transform={`translate(${CENTER_X}, ${CENTER_Y}) scale(${globeScale}) translate(${-CENTER_X}, ${-CENTER_Y})`}
      >
        {/* Atmospheric rim */}
        <circle
          cx={CENTER_X}
          cy={CENTER_Y}
          r={260}
          fill="#38BDF8"
          opacity={0.18}
        />
        {/* Ocean sphere */}
        <circle cx={CENTER_X} cy={CENTER_Y} r={240} fill="url(#b2OceanGrad)" />

        {/* Stylized flat continents inside clip */}
        <g clipPath="url(#b2GlobeClip)">
          {/* Americas silhouette */}
          <path
            d="M 325 360 C 370 330 435 350 445 405 C 455 455 410 490 430 545 C 455 600 440 695 395 725 C 350 755 315 680 315 615 C 315 545 290 420 325 360 Z"
            fill="#10B981"
          />
          {/* Eurasia + Africa silhouette */}
          <path
            d="M 520 345 C 585 320 700 340 745 405 C 790 470 765 530 705 550 C 660 565 695 650 640 705 C 585 750 535 685 535 615 C 535 545 495 520 495 455 C 495 405 495 355 520 345 Z"
            fill="#34D399"
          />
          {/* Australia / Island blob */}
          <ellipse cx={730} cy={655} rx={48} ry={34} fill="#10B981" />

          {/* Undersea cable arcs flickering from cyan to crimson red */}
          <path
            d="M 395 470 Q 475 425 535 460"
            fill="none"
            stroke={localFrame % 12 < 6 ? '#EF4444' : '#38BDF8'}
            strokeWidth={6}
            strokeDasharray="14 10"
            strokeLinecap="round"
          />
          <path
            d="M 425 605 Q 495 645 565 595"
            fill="none"
            stroke={localFrame % 10 < 5 ? '#EF4444' : '#38BDF8'}
            strokeWidth={6}
            strokeDasharray="12 10"
            strokeLinecap="round"
          />
          <path
            d="M 650 560 Q 705 610 730 645"
            fill="none"
            stroke={localFrame % 14 < 7 ? '#EF4444' : '#38BDF8'}
            strokeWidth={5}
            strokeDasharray="10 8"
            strokeLinecap="round"
          />

          {/* Drifting Kurzgesagt Cloud Pills over Globe */}
          <g opacity={0.34} transform={`translate(${localFrame * 0.7}, 0)`}>
            <rect x={360} y={405} width={115} height={24} rx={12} fill="#FFFFFF" />
            <rect x={570} y={495} width={135} height={26} rx={13} fill="#FFFFFF" />
            <rect x={410} y={640} width={105} height={22} rx={11} fill="#FFFFFF" />
          </g>

          {/* Subtle crescent shadow + Kurzgesagt stipple shading on bottom-right */}
          <path
            d="M 730 350 A 240 240 0 0 1 360 715 A 265 265 0 0 0 730 350 Z"
            fill="#082F49"
            opacity={0.44}
          />
          <path
            d="M 730 350 A 240 240 0 0 1 360 715 A 265 265 0 0 0 730 350 Z"
            fill="url(#p1StippleDark)"
          />
          <circle
            cx={CENTER_X}
            cy={CENTER_Y}
            r={240}
            fill="url(#p1StippleLight)"
            opacity={0.45}
          />
        </g>

        {/* Glossy specular arc */}
        <path
          d="M 380 410 A 195 195 0 0 1 520 330"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={12}
          strokeLinecap="round"
          opacity={0.3}
        />
      </g>

      {/* Pulsing Red Warning Halo + Bold Question Mark */}
      <g
        transform={`translate(${CENTER_X}, ${CENTER_Y}) scale(${qScale})`}
      >
        <circle cx={0} cy={0} r={195} fill="url(#b2RedHalo)" />
        {/* Backing dark disc for crisp AAA pop */}
        <circle
          cx={0}
          cy={0}
          r={126}
          fill="#0F172A"
          opacity={0.86}
          stroke="#EF4444"
          strokeWidth={10}
        />
        {/* Bold custom vector Question Mark (؟ / ?) */}
        <path
          d="M -38 -36 C -38 -74 -6 -94 34 -88 C 72 -82 94 -52 88 -18 C 82 14 48 26 24 40 C 12 47 8 56 8 72 L -20 72 C -20 44 -10 26 14 14 C 34 4 54 -6 56 -24 C 58 -44 44 -58 24 -60 C 2 -62 -10 -50 -10 -36 Z"
          fill="#FF3B5C"
          transform="translate(-14, -18)"
        />
        <circle cx={-6} cy={80} r={20} fill="#FF3B5C" />
        {/* Specular highlight inside question mark */}
        <path
          d="M -22 -48 C -10 -66 18 -72 42 -62"
          fill="none"
          stroke="#FFE4E6"
          strokeWidth={7}
          strokeLinecap="round"
          opacity={0.8}
        />
      </g>
    </g>
  );
};

/* ============================================================================
   BEAT 3 (210 - 330f): Smartphone + Spinning Loader -> Abrupt Red Padlock
============================================================================ */

const Beat3PhoneLock: React.FC<{ localFrame: number; fps: number }> = ({
  localFrame,
  fps,
}) => {
  const LOCK_FRAME = 45;

  const phoneSpring = spring({
    frame: localFrame,
    fps,
    config: { damping: 13, stiffness: 150, mass: 0.9 },
  });

  const lockSlam = spring({
    frame: Math.max(0, localFrame - LOCK_FRAME),
    fps,
    config: { damping: 12, stiffness: 260, mass: 0.72 },
  });

  const shackleSnap = spring({
    frame: Math.max(0, localFrame - (LOCK_FRAME + 6)),
    fps,
    config: { damping: 13, stiffness: 280, mass: 0.7 },
  });

  const exit = interpolate(localFrame, [108, 120], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const isLocked = localFrame >= LOCK_FRAME;
  const sinceLock = localFrame - LOCK_FRAME;

  // Impact micro-shake when padlock slams shut
  const lockShakeDecay =
    sinceLock >= 0 && sinceLock < 18
      ? Math.exp(-sinceLock * 0.22) * (1 - sinceLock / 18)
      : 0;
  const phoneShakeX = Math.sin(sinceLock * 3.1) * 16 * lockShakeDecay;
  const phoneShakeY = Math.cos(sinceLock * 2.6) * 12 * lockShakeDecay;

  const phoneTranslateY = interpolate(phoneSpring, [0, 1], [340, 0]);
  const phoneScale = interpolate(phoneSpring, [0, 1], [0.82, 1]);

  // Spinning loader rotation before lock
  const loaderAngle = localFrame * 11;
  const loaderOpacity = isLocked
    ? interpolate(sinceLock, [0, 6], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 1;

  const padlockScale = interpolate(lockSlam, [0, 1], [2.1, 1]);
  const shackleDrop = interpolate(shackleSnap, [0, 1], [-22, 0]);

  const phoneW = 390;
  const phoneH = 720;
  const phoneX = CENTER_X - phoneW / 2;
  const phoneY = CENTER_Y - phoneH / 2;

  return (
    <g
      opacity={clamp(phoneSpring * exit, 0, 1)}
      transform={`translate(${phoneShakeX}, ${phoneTranslateY + phoneShakeY}) translate(${CENTER_X}, ${CENTER_Y}) scale(${phoneScale}) translate(${-CENTER_X}, ${-CENTER_Y})`}
    >
      <defs>
        <linearGradient id="b3PhoneBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
        <linearGradient id="b3Screen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isLocked ? '#3B0A1A' : '#0B2447'} />
          <stop offset="100%" stopColor={isLocked ? '#1A040C' : '#09152B'} />
        </linearGradient>
        <linearGradient id="b3LockRed" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FF5A73" />
          <stop offset="55%" stopColor="#EF4444" />
          <stop offset="100%" stopColor="#B91C1C" />
        </linearGradient>
        <clipPath id="b3ScreenClip">
          <rect
            x={phoneX + 20}
            y={phoneY + 22}
            width={phoneW - 40}
            height={phoneH - 44}
            rx={38}
          />
        </clipPath>
      </defs>

      {/* Kurzgesagt Concentric Signal Aura + Floating App Bubbles */}
      <circle
        cx={CENTER_X}
        cy={CENTER_Y}
        r={330}
        fill={isLocked ? '#EF4444' : '#38BDF8'}
        opacity={isLocked ? 0.22 : 0.18}
      />
      <circle
        cx={CENTER_X}
        cy={CENTER_Y}
        r={330}
        fill="url(#p1StippleLight)"
        opacity={0.35}
      />
      <circle
        cx={CENTER_X}
        cy={CENTER_Y}
        r={395}
        fill="none"
        stroke={isLocked ? '#FCA5A5' : '#BAE6FD'}
        strokeWidth={3}
        strokeDasharray="16 20"
        opacity={0.35}
      />
      {[
        { x: 185, y: 310, color: '#F43F5E', delay: 4 },
        { x: 900, y: 295, color: '#34D399', delay: 8 },
        { x: 175, y: 745, color: '#FBBF24', delay: 12 },
        { x: 905, y: 760, color: '#60A5FA', delay: 16 },
      ].map((b, idx) => {
        const bPop = spring({
          frame: Math.max(0, localFrame - b.delay),
          fps,
          config: { damping: 13, stiffness: 160, mass: 0.8 },
        });
        const floatY = Math.sin(localFrame * 0.12 + idx * 1.7) * 12;
        const burst = isLocked
          ? interpolate(sinceLock, [0, 14], [1, 0], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            })
          : 1;
        return (
          <g
            key={`app-b-${idx}`}
            transform={`translate(${b.x}, ${b.y + floatY}) scale(${bPop * (isLocked ? 1 + (1 - burst) * 0.45 : 1)})`}
            opacity={clamp(bPop * burst, 0, 1)}
          >
            <circle cx={0} cy={0} r={44} fill={b.color} opacity={0.92} />
            <circle cx={0} cy={0} r={44} fill="url(#p1StippleLight)" opacity={0.5} />
            <circle cx={0} cy={0} r={16} fill="#FFFFFF" opacity={0.85} />
          </g>
        );
      })}

      {/* Phone outer shadow */}
      <rect
        x={phoneX + 12}
        y={phoneY + 20}
        width={phoneW}
        height={phoneH}
        rx={54}
        fill="#020617"
        opacity={0.42}
      />

      {/* Side hardware buttons */}
      <rect
        x={phoneX - 8}
        y={phoneY + 150}
        width={10}
        height={64}
        rx={4}
        fill="#334155"
      />
      <rect
        x={phoneX + phoneW - 2}
        y={phoneY + 185}
        width={10}
        height={94}
        rx={4}
        fill="#334155"
      />

      {/* Phone body */}
      <rect
        x={phoneX}
        y={phoneY}
        width={phoneW}
        height={phoneH}
        rx={52}
        fill="url(#b3PhoneBody)"
        stroke="#475569"
        strokeWidth={6}
      />

      {/* Inner screen */}
      <rect
        x={phoneX + 20}
        y={phoneY + 22}
        width={phoneW - 40}
        height={phoneH - 44}
        rx={38}
        fill="url(#b3Screen)"
      />

      {/* Clipped screen contents */}
      <g clipPath="url(#b3ScreenClip)">
        {/* Diagonal glossy screen reflection */}
        <polygon
          points={`${phoneX + 20},${phoneY + 22} ${phoneX + 250},${phoneY + 22} ${phoneX + 95},${phoneY + 460} ${phoneX + 20},${phoneY + 460}`}
          fill="#FFFFFF"
          opacity={0.05}
        />

        {/* Status bar signal bars */}
        <g transform={`translate(${phoneX + 54}, ${phoneY + 56})`}>
          {[0, 1, 2, 3].map((bar) => (
            <rect
              key={`sig-${bar}`}
              x={bar * 12}
              y={18 - bar * 5}
              width={7}
              height={8 + bar * 5}
              rx={2}
              fill={isLocked ? '#64748B' : '#38BDF8'}
              opacity={isLocked ? 0.35 : 0.95}
            />
          ))}
          {isLocked ? (
            <path
              d="M 4 2 L 42 26 M 42 2 L 4 26"
              stroke="#EF4444"
              strokeWidth={5}
              strokeLinecap="round"
            />
          ) : null}
        </g>

        {/* Skeleton feed cards behind loader */}
        <g opacity={isLocked ? 0.22 : 0.45}>
          <rect
            x={phoneX + 48}
            y={phoneY + 126}
            width={phoneW - 96}
            height={118}
            rx={22}
            fill="#1E3A5F"
          />
          <rect
            x={phoneX + 48}
            y={phoneY + 266}
            width={phoneW - 96}
            height={176}
            rx={22}
            fill="#1E3A5F"
          />
          <rect
            x={phoneX + 48}
            y={phoneY + 464}
            width={phoneW - 96}
            height={138}
            rx={22}
            fill="#1E3A5F"
          />
        </g>

        {/* Spinning Loader Ring (0 - 45f) */}
        {loaderOpacity > 0.01 ? (
          <g
            opacity={loaderOpacity}
            transform={`translate(${CENTER_X}, ${CENTER_Y - 12})`}
          >
            <circle
              cx={0}
              cy={0}
              r={72}
              fill="none"
              stroke="#1E293B"
              strokeWidth={16}
            />
            <g transform={`rotate(${loaderAngle})`}>
              <circle
                cx={0}
                cy={0}
                r={72}
                fill="none"
                stroke="#38BDF8"
                strokeWidth={16}
                strokeDasharray="165 290"
                strokeLinecap="round"
              />
              <circle
                cx={0}
                cy={-72}
                r={10}
                fill="#E0F2FE"
              />
            </g>
          </g>
        ) : null}

        {/* Abrupt Red Padlock Slam (45 - 120f) */}
        {isLocked ? (
          <g transform={`translate(${CENTER_X}, ${CENTER_Y - 12})`}>
            {/* Expanding red error shock ring */}
            <circle
              cx={0}
              cy={0}
              r={interpolate(sinceLock, [0, 20], [50, 230], {
                extrapolateRight: 'clamp',
              })}
              fill="none"
              stroke="#EF4444"
              strokeWidth={8}
              opacity={interpolate(sinceLock, [0, 20], [0.9, 0], {
                extrapolateRight: 'clamp',
              })}
            />

            <g transform={`scale(${padlockScale})`}>
              {/* Metallic Shackle */}
              <path
                d={`M -48 -18 L -48 ${-64 + shackleDrop} A 48 48 0 0 1 48 ${-64 + shackleDrop} L 48 -18`}
                fill="none"
                stroke="#E2E8F0"
                strokeWidth={22}
                strokeLinecap="round"
              />
              {/* Lock Body */}
              <rect
                x={-78}
                y={-22}
                width={156}
                height={130}
                rx={28}
                fill="url(#b3LockRed)"
              />
              {/* Highlight strip */}
              <rect
                x={-62}
                y={-8}
                width={18}
                height={96}
                rx={9}
                fill="#FFFFFF"
                opacity={0.22}
              />
              {/* Keyhole */}
              <circle cx={0} cy={32} r={17} fill="#450A0A" />
              <path
                d="M -9 38 L -14 78 L 14 78 L 9 38 Z"
                fill="#450A0A"
              />
            </g>

            {/* Offline red pill inside phone screen */}
            <g transform="translate(0, 178)">
              <rect
                x={-110}
                y={-24}
                width={220}
                height={48}
                rx={24}
                fill="#EF4444"
              />
              <circle cx={-74} cy={0} r={8} fill="#FFFFFF" />
              <rect x={-52} y={-6} width={126} height={12} rx={6} fill="#FFE4E6" />
            </g>
          </g>
        ) : null}
      </g>

      {/* Dynamic Island / Speaker Notch */}
      <rect
        x={CENTER_X - 58}
        y={phoneY + 38}
        width={116}
        height={24}
        rx={12}
        fill="#020617"
      />
      {/* Bottom Home Indicator */}
      <rect
        x={CENTER_X - 64}
        y={phoneY + phoneH - 40}
        width={128}
        height={8}
        rx={4}
        fill="#64748B"
        opacity={0.65}
      />
    </g>
  );
};

/* ============================================================================
   BEAT 4 (330 - 390f): Vertical Pan UP to Space + Satellite Wi-Fi + Red X
============================================================================ */

const SPACE_STARS = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  x: 40 + seededRandom(501 + i * 23) * (STAGE_W - 80),
  y: 40 + seededRandom(607 + i * 31) * (STAGE_H - 220),
  r: 2.5 + seededRandom(709 + i * 13) * 4.5,
  phase: seededRandom(811 + i * 19) * Math.PI * 2,
}));

const Beat4SatelliteX: React.FC<{ localFrame: number; fps: number }> = ({
  localFrame,
  fps,
}) => {
  const X_STAMP_FRAME = 26;

  // Energetic upward vertical camera pan into orbit
  const panUp = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 120, mass: 0.9 },
  });

  const xStamp = spring({
    frame: Math.max(0, localFrame - X_STAMP_FRAME),
    fps,
    config: { damping: 12, stiffness: 270, mass: 0.7 },
  });

  const exitPlunge = interpolate(localFrame, [50, 60], [0, -1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const sinceStamp = localFrame - X_STAMP_FRAME;
  const stampShakeDecay =
    sinceStamp >= 0 && sinceStamp < 14
      ? Math.exp(-sinceStamp * 0.25) * (1 - sinceStamp / 14)
      : 0;
  const shakeX = Math.sin(sinceStamp * 3.5) * 18 * stampShakeDecay;
  const shakeY = Math.cos(sinceStamp * 2.8) * 14 * stampShakeDecay;

  const isStamped = localFrame >= X_STAMP_FRAME;

  // Vertical motion: clouds rush downward, space & satellite drop smoothly into frame
  const cloudsY = interpolate(panUp, [0, 1], [160, 1180]);
  const spaceY =
    interpolate(panUp, [0, 1], [-520, 0]) + exitPlunge * 380;
  const satHoverY = Math.sin(localFrame * 0.14) * 12;
  const satTilt = -12 + Math.sin(localFrame * 0.09) * 3;

  const xScale = interpolate(xStamp, [0, 1], [2.4, 1]);
  const xOpacity = clamp(xStamp * 1.4, 0, 1);

  return (
    <g
      opacity={interpolate(localFrame, [0, 6, 52, 60], [0, 1, 1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })}
    >
      <defs>
        <linearGradient id="b4SpaceSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#070B1E" />
          <stop offset="56%" stopColor="#132043" />
          <stop offset="86%" stopColor="#0369A1" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#0284C7" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="b4SolarWing" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1D4ED8" />
          <stop offset="100%" stopColor="#1E3A8A" />
        </linearGradient>
        <linearGradient id="b4GoldBus" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="55%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
      </defs>

      {/* Full-Bleed Deep Space Backdrop panning down into view */}
      <g transform={`translate(0, ${spaceY})`}>
        <rect
          x={-40}
          y={-520}
          width={STAGE_W + 80}
          height={STAGE_H + 980}
          fill="url(#b4SpaceSky)"
        />

        {/* Signature Kurzgesagt pill-shaped cosmic nebulae & shooting comet */}
        <KurzgesagtNebula localFrame={localFrame} opacity={0.9} tintShift="violet" />
        <KurzgesagtStarfield localFrame={localFrame} showComet opacity={0.95} />

        {/* Twinkling Stars + Kurzgesagt 4-Point Diamond Sparkles */}
        {SPACE_STARS.map((st) => (
          <g
            key={st.id}
            transform={`translate(${st.x}, ${st.y - 120})`}
            opacity={0.45 + 0.5 * Math.sin(localFrame * 0.25 + st.phase)}
          >
            {st.id % 5 === 0 ? (
              <path
                d={`M 0 ${-st.r * 2.2} L ${st.r * 0.65} ${-st.r * 0.65} L ${st.r * 2.2} 0 L ${st.r * 0.65} ${st.r * 0.65} L 0 ${st.r * 2.2} L ${-st.r * 0.65} ${st.r * 0.65} L ${-st.r * 2.2} 0 L ${-st.r * 0.65} ${-st.r * 0.65} Z`}
                fill="#FEF08A"
              />
            ) : (
              <circle cx={0} cy={0} r={st.r} fill="#F8FAFC" />
            )}
          </g>
        ))}

        {/* Full-Bleed Curved Earth Atmosphere Horizon extending smoothly past bottom */}
        <ellipse
          cx={CENTER_X}
          cy={STAGE_H + 460}
          rx={960}
          ry={595}
          fill="#38BDF8"
          opacity={0.32}
        />
        <ellipse
          cx={CENTER_X}
          cy={STAGE_H + 485}
          rx={930}
          ry={575}
          fill="#0284C7"
        />
        <ellipse
          cx={CENTER_X}
          cy={STAGE_H + 510}
          rx={900}
          ry={555}
          fill="#0369A1"
        />
        <ellipse
          cx={CENTER_X}
          cy={STAGE_H + 510}
          rx={900}
          ry={555}
          fill="url(#p1StippleDark)"
          opacity={0.65}
        />

        {/* KURZGESAGT VECTOR SATELLITE */}
        <g
          transform={`translate(${CENTER_X + shakeX}, ${CENTER_Y - 40 + satHoverY + shakeY})`}
        >
          <g transform={`rotate(${satTilt})`}>
            {/* Left Solar Panel Wing */}
            <rect
              x={-355}
              y={-58}
              width={235}
              height={116}
              rx={14}
              fill="url(#b4SolarWing)"
              stroke="#60A5FA"
              strokeWidth={5}
            />
            {[-295, -235, -175].map((gx) => (
              <line
                key={`lgx-${gx}`}
                x1={gx}
                y1={-56}
                x2={gx}
                y2={56}
                stroke="#93C5FD"
                strokeWidth={3}
                opacity={0.65}
              />
            ))}
            <line
              x1={-352}
              y1={0}
              x2={-122}
              y2={0}
              stroke="#93C5FD"
              strokeWidth={3}
              opacity={0.65}
            />
            {/* Left Strut */}
            <rect x={-122} y={-10} width={44} height={20} rx={4} fill="#CBD5E1" />

            {/* Right Solar Panel Wing */}
            <rect
              x={120}
              y={-58}
              width={235}
              height={116}
              rx={14}
              fill="url(#b4SolarWing)"
              stroke="#60A5FA"
              strokeWidth={5}
            />
            {[178, 238, 298].map((gx) => (
              <line
                key={`rgx-${gx}`}
                x1={gx}
                y1={-56}
                x2={gx}
                y2={56}
                stroke="#93C5FD"
                strokeWidth={3}
                opacity={0.65}
              />
            ))}
            <line
              x1={122}
              y1={0}
              x2={352}
              y2={0}
              stroke="#93C5FD"
              strokeWidth={3}
              opacity={0.65}
            />
            {/* Right Strut */}
            <rect x={78} y={-10} width={44} height={20} rx={4} fill="#CBD5E1" />

            {/* Central Gold-Foil Bus */}
            <rect
              x={-84}
              y={-88}
              width={168}
              height={176}
              rx={26}
              fill="url(#b4GoldBus)"
            />
            <rect
              x={-62}
              y={-64}
              width={50}
              height={128}
              rx={14}
              fill="#FEF08A"
              opacity={0.35}
            />
            {/* Status Sensor Eye */}
            <circle cx={24} cy={-26} r={20} fill="#0F172A" />
            <circle
              cx={24}
              cy={-26}
              r={10}
              fill={isStamped ? '#EF4444' : '#38BDF8'}
            />

            {/* Parabolic Dish Below */}
            <rect x={-10} y={86} width={20} height={36} fill="#94A3B8" />
            <path
              d="M -68 122 C -46 168 46 168 68 122 Z"
              fill="#E2E8F0"
            />
            <circle cx={0} cy={156} r={10} fill="#38BDF8" />
          </g>

          {/* Emitted Wi-Fi / Radio Signal Waves */}
          {[0, 1, 2].map((w) => {
            const wavePhase = ((localFrame * 1.4 + w * 10) % 30) / 30;
            const radius = 140 + wavePhase * 190;
            const waveOpacity = isStamped
              ? interpolate(sinceStamp, [0, 8], [0.7, 0], {
                  extrapolateRight: 'clamp',
                })
              : (1 - wavePhase) * 0.85;

            return (
              <path
                key={`wifi-${w}`}
                d={`M ${-radius * 0.7} ${165 + radius * 0.45} Q 0 ${165 + radius * 0.95} ${radius * 0.7} ${165 + radius * 0.45}`}
                fill="none"
                stroke={isStamped ? '#EF4444' : '#38BDF8'}
                strokeWidth={12}
                strokeLinecap="round"
                opacity={clamp(waveOpacity, 0, 1)}
              />
            );
          })}

          {/* GIANT BOLD RED X STAMPED OVER SATELLITE */}
          {isStamped ? (
            <g opacity={xOpacity} transform={`scale(${xScale})`}>
              {/* Soft dark halo for instant readability */}
              <circle cx={0} cy={0} r={210} fill="#0F172A" opacity={0.45} />
              <line
                x1={-155}
                y1={-155}
                x2={155}
                y2={155}
                stroke="#EF4444"
                strokeWidth={46}
                strokeLinecap="round"
              />
              <line
                x1={155}
                y1={-155}
                x2={-155}
                y2={155}
                stroke="#EF4444"
                strokeWidth={46}
                strokeLinecap="round"
              />
              {/* Bright inner highlight strokes */}
              <line
                x1={-142}
                y1={-142}
                x2={142}
                y2={142}
                stroke="#FCA5A5"
                strokeWidth={10}
                strokeLinecap="round"
                opacity={0.75}
              />
              <line
                x1={142}
                y1={-142}
                x2={-142}
                y2={142}
                stroke="#FCA5A5"
                strokeWidth={10}
                strokeLinecap="round"
                opacity={0.75}
              />
            </g>
          ) : null}
        </g>
      </g>

      {/* Passing Stratosphere Clouds rushing downward during vertical pan up */}
      <g
        transform={`translate(0, ${cloudsY})`}
        opacity={interpolate(panUp, [0, 0.72, 1], [0.92, 0.55, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })}
      >
        <ellipse cx={210} cy={0} rx={170} ry={66} fill="#E0F2FE" />
        <ellipse cx={330} cy={22} rx={125} ry={52} fill="#FFFFFF" />
        <ellipse cx={860} cy={-40} rx={190} ry={72} fill="#E0F2FE" />
        <ellipse cx={740} cy={-10} rx={130} ry={56} fill="#FFFFFF" />
      </g>
    </g>
  );
};

/* ============================================================================
   BEAT 5 (390 - 570f): Plunge Deep Underwater + Glowing Cyan Fiber Network
============================================================================ */

const OCEAN_BUBBLES = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  x: 60 + seededRandom(901 + i * 19) * (STAGE_W - 120),
  startY: 120 + seededRandom(977 + i * 27) * (STAGE_H - 180),
  r: 5 + seededRandom(1031 + i * 11) * 11,
  speed: 2.2 + seededRandom(1103 + i * 17) * 3.4,
}));

const SEABED_CABLES = [
  {
    id: 'trunk-main',
    d: 'M -40 760 C 170 725 320 835 540 790 C 760 745 890 835 1120 770',
    length: 1260,
    delay: 18,
    width: 11,
  },
  {
    id: 'trunk-upper',
    d: 'M -40 670 C 210 645 360 730 565 710 C 770 690 910 735 1120 680',
    length: 1230,
    delay: 24,
    width: 8,
  },
  {
    id: 'trunk-lower',
    d: 'M -40 885 C 220 845 385 925 585 885 C 785 845 920 915 1120 870',
    length: 1250,
    delay: 28,
    width: 9,
  },
  {
    id: 'branch-left',
    d: 'M 205 688 C 265 745 315 805 380 878',
    length: 280,
    delay: 36,
    width: 7,
  },
  {
    id: 'branch-mid',
    d: 'M 540 790 C 590 745 645 715 725 706',
    length: 230,
    delay: 40,
    width: 7,
  },
  {
    id: 'branch-right',
    d: 'M 775 782 C 825 825 870 865 925 884',
    length: 210,
    delay: 44,
    width: 7,
  },
];

const REPEATER_NODES = [
  { id: 'n1', x: 205, y: 744, delay: 30 },
  { id: 'n2', x: 380, y: 800, delay: 36 },
  { id: 'n3', x: 540, y: 790, delay: 42 },
  { id: 'n4', x: 725, y: 706, delay: 46 },
  { id: 'n5', x: 775, y: 782, delay: 50 },
  { id: 'n6', x: 925, y: 884, delay: 54 },
];

const Beat5OceanNetwork: React.FC<{ localFrame: number; fps: number }> = ({
  localFrame,
  fps,
}) => {
  // Fast vertical plunge downward into the deep ocean
  const plunge = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 110, mass: 0.95 },
  });

  const exit = interpolate(localFrame, [168, 180], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Surface waves shoot UPWARD completely off-screen as camera plunges deep
  const surfaceY = interpolate(plunge, [0, 1], [340, -560]);
  const surfaceOpacity = interpolate(plunge, [0, 0.72, 1], [1, 0.65, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  // Seabed rises swiftly from below into settled resting position
  const seabedY = interpolate(plunge, [0, 1], [620, 0]);

  // Fish gliding horizontally across mid-water
  const fish1X = interpolate(localFrame, [10, 180], [-140, 1180]);
  const fish2X = interpolate(localFrame, [25, 180], [1220, -180]);

  return (
    <g opacity={clamp(exit, 0, 1)}>
      <defs>
        <linearGradient id="b5DeepWater" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.28" />
          <stop offset="45%" stopColor="#0369A1" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#061E31" stopOpacity="0.98" />
        </linearGradient>
        <linearGradient id="b5LightShaft" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#BAE6FD" stopOpacity="0.34" />
          <stop offset="70%" stopColor="#38BDF8" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="b5NodeGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#67E8F9" stopOpacity="0.9" />
          <stop offset="55%" stopColor="#22D3EE" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#22D3EE" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Full-Bleed Deep Ocean Water Gradient (bleeds behind header & subtitle) */}
      <rect
        x={-40}
        y={-460}
        width={STAGE_W + 80}
        height={STAGE_H + 920}
        fill="url(#b5DeepWater)"
      />

      {/* Full-Bleed Volumetric Sun God-Rays descending from top surface */}
      <g opacity={interpolate(plunge, [0, 1], [0.95, 0.46])}>
        <polygon points="90,-450 290,-450 490,940 190,940" fill="url(#b5LightShaft)" />
        <polygon points="440,-450 630,-450 770,980 530,980" fill="url(#b5LightShaft)" />
        <polygon points="770,-450 950,-450 1070,900 860,900" fill="url(#b5LightShaft)" />
      </g>

      {/* Ocean Surface Wave Crest shooting upward during plunge */}
      <g transform={`translate(0, ${surfaceY})`} opacity={surfaceOpacity}>
        <path
          d="M -40 0 Q 120 -42 280 0 T 600 0 T 920 0 T 1160 0 L 1160 120 L -40 120 Z"
          fill="#38BDF8"
          opacity={0.75}
        />
        <path
          d="M -40 14 Q 120 -26 280 14 T 600 14 T 920 14 T 1160 14"
          fill="none"
          stroke="#E0F2FE"
          strokeWidth={14}
          strokeLinecap="round"
        />
      </g>

      {/* Rising Bubbles */}
      {OCEAN_BUBBLES.map((b) => {
        const by =
          ((b.startY - localFrame * b.speed * 2.2) % (STAGE_H + 120) +
            (STAGE_H + 120)) %
            (STAGE_H + 120) -
          60;
        const bx = b.x + Math.sin(localFrame * 0.08 + b.id) * 10;
        return (
          <g key={b.id} opacity={0.45}>
            <circle
              cx={bx}
              cy={by}
              r={b.r}
              fill="#E0F2FE"
              fillOpacity={0.22}
              stroke="#BAE6FD"
              strokeWidth={2}
            />
            <circle cx={bx - b.r * 0.3} cy={by - b.r * 0.3} r={b.r * 0.25} fill="#FFFFFF" />
          </g>
        );
      })}

      {/* Minimalist Kurzgesagt Flat Fish Silhouettes */}
      <g
        transform={`translate(${fish1X}, ${280 + Math.sin(localFrame * 0.1) * 14})`}
        opacity={0.55}
      >
        <ellipse cx={0} cy={0} rx={36} ry={16} fill="#38BDF8" />
        <polygon points="-32,0 -54,-16 -54,16" fill="#38BDF8" />
        <circle cx={18} cy={-3} r={3.5} fill="#082F49" />
      </g>
      <g
        transform={`translate(${fish1X - 95}, ${330 + Math.cos(localFrame * 0.12) * 10}) scale(0.75)`}
        opacity={0.42}
      >
        <ellipse cx={0} cy={0} rx={36} ry={16} fill="#7DD3FC" />
        <polygon points="-32,0 -54,-16 -54,16" fill="#7DD3FC" />
        <circle cx={18} cy={-3} r={3.5} fill="#082F49" />
      </g>
      <g
        transform={`translate(${fish2X}, ${420 + Math.sin(localFrame * 0.11 + 2) * 16}) scale(-0.9, 0.9)`}
        opacity={0.48}
      >
        <ellipse cx={0} cy={0} rx={40} ry={18} fill="#0EA5E9" />
        <polygon points="-34,0 -58,-18 -58,18" fill="#0EA5E9" />
        <circle cx={19} cy={-3} r={3.5} fill="#082F49" />
      </g>

      {/* LAYERED OCEAN FLOOR + MULTI-PLANE RIDGES + KELP + GLOWING FIBER NETWORK */}
      <g transform={`translate(0, ${seabedY})`}>
        {/* Distant sunlit turquoise underwater mountain range */}
        <path
          d="M -40 545 C 140 470 290 565 490 500 C 690 435 880 545 1120 485 L 1120 1560 L -40 1560 Z"
          fill="#0369A1"
          opacity={0.55}
        />
        {/* Far seabed ridge with cyan rim highlight */}
        <path
          d="M -40 610 C 190 545 340 650 560 585 C 760 530 920 625 1120 570 L 1120 1560 L -40 1560 Z"
          fill="#075985"
        />
        <path
          d="M -40 610 C 190 545 340 650 560 585 C 760 530 920 625 1120 570"
          fill="none"
          stroke="#38BDF8"
          strokeWidth={4}
          opacity={0.35}
        />
        {/* Mid seabed ridge */}
        <path
          d="M -40 685 C 230 635 390 740 610 675 C 800 620 940 715 1120 675 L 1120 1560 L -40 1560 Z"
          fill="#0C4A6E"
        />
        <path
          d="M -40 685 C 230 635 390 740 610 675 C 800 620 940 715 1120 675 L 1120 1560 L -40 1560 Z"
          fill="url(#p1StippleCyan)"
          opacity={0.4}
        />
        {/* Near deep indigo-blue ocean floor + Kurzgesagt stipple depth */}
        <path
          d="M -40 795 C 210 740 370 845 580 795 C 790 745 930 840 1120 800 L 1120 1560 L -40 1560 Z"
          fill="#082849"
        />
        <path
          d="M -40 795 C 210 740 370 845 580 795 C 790 745 930 840 1120 800 L 1120 1560 L -40 1560 Z"
          fill="url(#p1StippleDark)"
          opacity={0.78}
        />

        {/* Stylized Kurzgesagt swaying underwater kelp fronds */}
        <KurzgesagtKelp
          x={82}
          baseY={805}
          height={155}
          color="#0D9488"
          accentColor="#2DD4BF"
          localFrame={localFrame}
          phaseOffset={0}
          opacity={0.78}
        />
        <KurzgesagtKelp
          x={132}
          baseY={825}
          height={118}
          color="#0F766E"
          accentColor="#14B8A6"
          localFrame={localFrame}
          phaseOffset={1.6}
          opacity={0.7}
        />
        <KurzgesagtKelp
          x={950}
          baseY={825}
          height={145}
          color="#0D9488"
          accentColor="#2DD4BF"
          localFrame={localFrame}
          phaseOffset={2.7}
          opacity={0.76}
        />
        <KurzgesagtKelp
          x={1002}
          baseY={845}
          height={110}
          color="#0F766E"
          accentColor="#14B8A6"
          localFrame={localFrame}
          phaseOffset={4.1}
          opacity={0.68}
        />

        {/* Bioluminescent cyan-gold motes rising softly above the seabed */}
        {[165, 310, 460, 625, 790, 885].map((mx, idx) => {
          const rise = ((localFrame * 1.1 + idx * 38) % 190);
          const op = Math.sin((rise / 190) * Math.PI) * 0.72;
          return (
            <circle
              key={`bio-${mx}`}
              cx={mx + Math.sin(localFrame * 0.08 + idx) * 14}
              cy={770 - rise}
              r={idx % 2 === 0 ? 4.5 : 3.2}
              fill={idx % 3 === 0 ? '#FDE047' : '#67E8F9'}
              opacity={op}
            />
          );
        })}

        {/* GLOWING CYAN UNDERSEA FIBER NETWORK */}
        {SEABED_CABLES.map((cable) => {
          const reveal = spring({
            frame: Math.max(0, localFrame - cable.delay),
            fps,
            config: { damping: 15, stiffness: 65, mass: 1 },
          });
          const dashOffset = cable.length * (1 - clamp(reveal, 0, 1));
          const pulseDashOffset = -localFrame * 11;

          return (
            <g key={cable.id}>
              {/* Outer soft cyan bloom */}
              <path
                d={cable.d}
                fill="none"
                stroke="#22D3EE"
                strokeWidth={cable.width + 14}
                strokeLinecap="round"
                strokeDasharray={cable.length}
                strokeDashoffset={dashOffset}
                opacity={0.26}
              />
              {/* Main vibrant cyan cable */}
              <path
                d={cable.d}
                fill="none"
                stroke="#38BDF8"
                strokeWidth={cable.width}
                strokeLinecap="round"
                strokeDasharray={cable.length}
                strokeDashoffset={dashOffset}
              />
              {/* Fast bright optical data pulses streaming along the illuminated fiber */}
              {reveal > 0.35 ? (
                <path
                  d={cable.d}
                  fill="none"
                  stroke="#ECFEFF"
                  strokeWidth={Math.max(3.5, cable.width * 0.45)}
                  strokeLinecap="round"
                  strokeDasharray="24 96"
                  strokeDashoffset={pulseDashOffset}
                  opacity={clamp((reveal - 0.35) * 1.6, 0, 0.95)}
                />
              ) : null}
            </g>
          );
        })}

        {/* OPTICAL REPEATER JUNCTION NODES */}
        {REPEATER_NODES.map((node) => {
          const nodePop = spring({
            frame: Math.max(0, localFrame - node.delay),
            fps,
            config: { damping: 12, stiffness: 200, mass: 0.7 },
          });
          const pulse = 1 + 0.18 * Math.sin(localFrame * 0.2 + node.x);
          const s = interpolate(nodePop, [0, 1], [0, 1]);

          if (s <= 0.01) {
            return null;
          }

          return (
            <g
              key={node.id}
              transform={`translate(${node.x}, ${node.y}) scale(${s})`}
            >
              <circle
                cx={0}
                cy={0}
                r={36 * pulse}
                fill="url(#b5NodeGlow)"
              />
              <circle
                cx={0}
                cy={0}
                r={14}
                fill="#083344"
                stroke="#67E8F9"
                strokeWidth={5}
              />
              <circle cx={0} cy={0} r={6} fill="#FFFFFF" />
            </g>
          );
        })}

        {/* Foreground dark trench frame extending seamlessly to bottom of 1920px frame */}
        <path
          d="M -40 965 C 240 930 420 995 660 955 C 860 925 990 970 1120 950 L 1120 1560 L -40 1560 Z"
          fill="#061E31"
          opacity={0.94}
        />
      </g>
    </g>
  );
};

/* ============================================================================
   MAIN PART 1 SCENE DIRECTOR (0 - 570f: Beats 1 to 5)
============================================================================ */

export const Part1_Beats1to5: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={stageWrapperStyle}>
      <svg
        viewBox={`0 0 ${STAGE_W} ${STAGE_H}`}
        style={svgFillStyle}
        preserveAspectRatio="xMidYMid meet"
      >
        <KurzgesagtPatterns prefix="p1" />

        {/* Beat 1: 0 - 150f */}
        {frame >= 0 && frame < 150 ? (
          <Beat1CableCut frame={frame} fps={fps} />
        ) : null}

        {/* Beat 2: 150 - 210f */}
        {frame >= 150 && frame < 210 ? (
          <Beat2GlobeQuestion localFrame={frame - 150} fps={fps} />
        ) : null}

        {/* Beat 3: 210 - 330f */}
        {frame >= 210 && frame < 330 ? (
          <Beat3PhoneLock localFrame={frame - 210} fps={fps} />
        ) : null}

        {/* Beat 4: 330 - 390f */}
        {frame >= 330 && frame < 390 ? (
          <Beat4SatelliteX localFrame={frame - 330} fps={fps} />
        ) : null}

        {/* Beat 5: 390 - 570f */}
        {frame >= 390 && frame < 570 ? (
          <Beat5OceanNetwork localFrame={frame - 390} fps={fps} />
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};
