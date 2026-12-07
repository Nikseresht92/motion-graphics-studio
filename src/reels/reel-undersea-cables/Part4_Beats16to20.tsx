import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  DEFAULT_FONT_FAMILY,
  DEFAULT_MONO_FAMILY,
  clamp,
  seededRandom,
} from '../../engine';
import { KurzgesagtKelp, KurzgesagtPatterns } from './kurzgesagtDefs';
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
  fontFamily: DEFAULT_FONT_FAMILY,
};

const svgFillStyle: React.CSSProperties = {
  width: '100%',
  height: '100%',
  display: 'block',
  overflow: 'visible',
};

/* ============================================================================
   BEAT 16 (local 0 - 120f | global 2070 - 2190f):
   Yellow-Orange Mechanical Grapnel Hook Lowers, Latches & Hoists Flexing Cable
============================================================================ */

const DEEP_DUST = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  x: 60 + seededRandom(3101 + i * 23) * (STAGE_W - 120),
  y: 80 + seededRandom(3209 + i * 19) * 820,
  r: 2.5 + seededRandom(3307 + i * 11) * 4,
  speed: 0.8 + seededRandom(3413 + i * 17) * 1.4,
}));

const Beat16GrapnelHoist: React.FC<{ localFrame: number; fps: number }> = ({
  localFrame,
  fps,
}) => {
  const LATCH_FRAME = 42;
  const HOIST_FRAME = 54;

  const enter = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 130, mass: 0.9 },
  });

  // Hook descends from top down to seabed cable
  const lowerProgress = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 95, mass: 0.95 },
  });

  // Hook hoists upward carrying the flexing fiber cable
  const hoistProgress =
    localFrame >= HOIST_FRAME
      ? spring({
          frame: localFrame - HOIST_FRAME,
          fps,
          config: { damping: 14, stiffness: 68, mass: 1.05 },
        })
      : 0;

  // Latch snap impulse at LATCH_FRAME
  const sinceLatch = localFrame - LATCH_FRAME;
  const isLatched = localFrame >= LATCH_FRAME;
  const latchFlash =
    isLatched && sinceLatch < 18
      ? interpolate(sinceLatch, [0, 4, 18], [0, 1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;

  const exit = interpolate(localFrame, [108, 120], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const seabedY = 898;
  const hookBaseY =
    interpolate(lowerProgress, [0, 1], [-120, seabedY - 24]) -
    hoistProgress * 560;
  const hookSwayX = Math.sin(localFrame * 0.1) * (isLatched ? 8 : 16);
  const hookX = CENTER_X + hookSwayX;

  // Dynamic flexing cubic Bezier curve for hoisted cyan cable
  const cableCenterY = isLatched
    ? Math.min(seabedY + 26, hookBaseY + 48)
    : seabedY + 26;
  const liftAmount = seabedY + 26 - cableCenterY;
  const tensionWave = Math.sin(localFrame * 0.22) * Math.min(18, liftAmount * 0.05);

  const leftCurve = `M -40 ${seabedY + 34} C 180 ${seabedY + 32} ${hookX - 185} ${cableCenterY + 120 - liftAmount * 0.14 + tensionWave} ${hookX} ${cableCenterY}`;
  const rightCurve = `M ${hookX} ${cableCenterY} C ${hookX + 185} ${cableCenterY + 120 - liftAmount * 0.14 - tensionWave} 900 ${seabedY + 32} 1120 ${seabedY + 34}`;
  const fullCablePath = `${leftCurve} ${rightCurve.replace(`M ${hookX} ${cableCenterY}`, '')}`;

  // Claw grip angle narrows when latched
  const clawAngle = isLatched
    ? interpolate(
        spring({
          frame: Math.max(0, sinceLatch),
          fps,
          config: { damping: 12, stiffness: 240, mass: 0.7 },
        }),
        [0, 1],
        [18, 0]
      )
    : 18;

  return (
    <g opacity={clamp(enter * exit, 0, 1)}>
      <defs>
        <linearGradient id="b16GrapnelMetal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="55%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>
        <linearGradient id="b16AbyssGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#082F49" stopOpacity="0.25" />
          <stop offset="45%" stopColor="#041528" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#020617" stopOpacity="0.98" />
        </linearGradient>
        <linearGradient id="b16Spotlight" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7DD3FC" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Full-Bleed Dark Ocean Abyss Depth Fill */}
      <rect
        x={-40}
        y={-460}
        width={STAGE_W + 80}
        height={STAGE_H + 920}
        fill="url(#b16AbyssGrad)"
      />

      {/* Overhead Ship Searchlight Beam illuminating the grapnel operation */}
      <polygon
        points={`${hookX - 95},-460 ${hookX + 95},-460 ${hookX + 360},960 ${hookX - 360},960`}
        fill="url(#b16Spotlight)"
      />

      {/* Subtle Abyss Dust Specks */}
      {DEEP_DUST.map((d) => {
        const dy = ((d.y - localFrame * d.speed) % 860 + 860) % 860 + 40;
        return (
          <circle
            key={d.id}
            cx={d.x}
            cy={dy}
            r={d.r}
            fill="#38BDF8"
            opacity={0.22}
          />
        );
      })}

      {/* Distant Deep-Indigo Abyssal Canyon Ridge */}
      <path
        d="M -40 805 C 150 730 310 835 520 770 C 730 705 910 815 1120 755 L 1120 1560 L -40 1560 Z"
        fill="#0A1332"
        opacity={0.72}
      />
      {/* Swaying Bioluminescent Deep-Sea Kelp Fronds on Left & Right Canyon Walls */}
      <KurzgesagtKelp
        x={76}
        baseY={895}
        height={145}
        color="#1E3A8A"
        accentColor="#38BDF8"
        localFrame={localFrame}
        phaseOffset={0.5}
        opacity={0.62}
      />
      <KurzgesagtKelp
        x={124}
        baseY={905}
        height={102}
        color="#312E81"
        accentColor="#818CF8"
        localFrame={localFrame}
        phaseOffset={2.1}
        opacity={0.54}
      />
      <KurzgesagtKelp
        x={965}
        baseY={898}
        height={138}
        color="#1E3A8A"
        accentColor="#22D3EE"
        localFrame={localFrame}
        phaseOffset={3.2}
        opacity={0.6}
      />
      <KurzgesagtKelp
        x={1012}
        baseY={912}
        height={96}
        color="#312E81"
        accentColor="#818CF8"
        localFrame={localFrame}
        phaseOffset={4.4}
        opacity={0.52}
      />

      {/* Dark Layered Seabed Terrain extending full-bleed behind subtitle */}
      <path
        d="M -40 885 C 190 845 360 915 560 880 C 760 845 925 905 1120 875 L 1120 1560 L -40 1560 Z"
        fill="#0F172A"
      />
      <path
        d="M -40 885 C 190 845 360 915 560 880 C 760 845 925 905 1120 875"
        fill="none"
        stroke="#38BDF8"
        strokeWidth={3}
        opacity={0.28}
      />
      <path
        d="M -40 885 C 190 845 360 915 560 880 C 760 845 925 905 1120 875 L 1120 1560 L -40 1560 Z"
        fill="url(#p4StippleDark)"
        opacity={0.7}
      />
      <path
        d="M -40 940 C 220 912 400 965 620 930 C 820 905 955 955 1120 935 L 1120 1560 L -40 1560 Z"
        fill="#050B16"
      />

      {/* Sediment Clouds kicked up when cable lifts off floor */}
      {hoistProgress > 0.05 ? (
        <g
          opacity={interpolate(hoistProgress, [0.05, 0.3, 1], [0, 0.55, 0.08], {
            extrapolateRight: 'clamp',
          })}
        >
          {[-120, -45, 35, 115].map((ox, idx) => (
            <circle
              key={`sed-${ox}`}
              cx={CENTER_X + ox}
              cy={seabedY + 20 - hoistProgress * (45 + idx * 14)}
              r={28 + hoistProgress * 34}
              fill="#334155"
            />
          ))}
        </g>
      ) : null}

      {/* DYNAMICALLY FLEXING GLOWING CYAN FIBER CABLE */}
      <g>
        {/* Outer cyan bloom */}
        <path
          d={fullCablePath}
          fill="none"
          stroke="#22D3EE"
          strokeWidth={26}
          strokeLinecap="round"
          opacity={0.28}
        />
        {/* Main bright cyan fiber cable */}
        <path
          d={fullCablePath}
          fill="none"
          stroke="#38BDF8"
          strokeWidth={13}
          strokeLinecap="round"
        />
        {/* Animated optical shimmer dashes */}
        <path
          d={fullCablePath}
          fill="none"
          stroke="#ECFEFF"
          strokeWidth={5}
          strokeDasharray="24 66"
          strokeDashoffset={-localFrame * 11}
          strokeLinecap="round"
        />
      </g>

      {/* HEAVY STEEL WINCH LINE + YELLOW-ORANGE MECHANICAL GRAPNEL HOOK */}
      <g>
        {/* Steel winch cable extending continuously up past top of frame to surface ship */}
        <line
          x1={hookX}
          y1={-460}
          x2={hookX}
          y2={hookBaseY - 82}
          stroke="#94A3B8"
          strokeWidth={9}
        />
        <line
          x1={hookX}
          y1={-460}
          x2={hookX}
          y2={hookBaseY - 82}
          stroke="#E2E8F0"
          strokeWidth={3}
          strokeDasharray="18 14"
        />

        {/* Mechanical Grapnel Head */}
        <g transform={`translate(${hookX}, ${hookBaseY})`}>
          {/* Top Shackle Ring */}
          <circle
            cx={0}
            cy={-82}
            r={18}
            fill="none"
            stroke="#CBD5E1"
            strokeWidth={9}
          />
          {/* Main Heavy Yellow-Orange Body */}
          <rect
            x={-24}
            y={-68}
            width={48}
            height={92}
            rx={14}
            fill="url(#b16GrapnelMetal)"
            stroke="#FEF08A"
            strokeWidth={4}
          />
          {/* Hazard Accent Stripes */}
          <rect x={-16} y={-44} width={32} height={11} rx={4} fill="#7C2D12" />
          <rect x={-16} y={-22} width={32} height={11} rx={4} fill="#7C2D12" />

          {/* Left Curved Barbed Claw */}
          <g transform={`translate(-14, 16) rotate(${clawAngle})`}>
            <path
              d="M 0 0 C -58 8 -74 52 -32 68 C -10 76 4 62 2 44 C -14 52 -34 42 -26 24 C -20 12 -6 10 0 0 Z"
              fill="#EA580C"
              stroke="#FDE047"
              strokeWidth={4}
            />
          </g>

          {/* Right Curved Barbed Claw */}
          <g transform={`translate(14, 16) rotate(${-clawAngle})`}>
            <path
              d="M 0 0 C 58 8 74 52 32 68 C 10 76 -4 62 -2 44 C 14 52 34 42 26 24 C 20 12 6 10 0 0 Z"
              fill="#F59E0B"
              stroke="#FEF08A"
              strokeWidth={4}
            />
          </g>

          {/* Center Pivot Bolt */}
          <circle cx={0} cy={14} r={14} fill="#0F172A" stroke="#FDE047" strokeWidth={5} />

          {/* Latch Impact Flash Ring */}
          {latchFlash > 0.01 ? (
            <circle
              cx={0}
              cy={48}
              r={interpolate(sinceLatch, [0, 18], [16, 130], {
                extrapolateRight: 'clamp',
              })}
              fill="none"
              stroke="#67E8F9"
              strokeWidth={8}
              opacity={latchFlash}
            />
          ) : null}
        </g>
      </g>
    </g>
  );
};

/* ============================================================================
   BEAT 17 (local 120 - 300f | global 2190 - 2370f):
   Microscope Lens Zoom -> Human Hair Scale Comparison -> Fiber Fusion at local 150f
============================================================================ */

const WELD_SPARKS = Array.from({ length: 16 }, (_, i) => ({
  id: i,
  angle: seededRandom(3511 + i * 19) * Math.PI * 2,
  dist: 70 + seededRandom(3607 + i * 29) * 145,
  size: 5 + seededRandom(3701 + i * 13) * 8,
}));

const Beat17MicroscopeWeld: React.FC<{ localFrame: number; fps: number }> = ({
  localFrame,
  fps,
}) => {
  // Beat 17 starts at Part4 local 120f -> fusion occurs at Part4 local 150f = beatFrame 30f!
  const WELD_BEAT_FRAME = 30;
  const isWelded = localFrame >= WELD_BEAT_FRAME;
  const sinceWeld = Math.max(0, localFrame - WELD_BEAT_FRAME);

  const lensZoom = spring({
    frame: localFrame,
    fps,
    config: { damping: 13, stiffness: 145, mass: 0.88 },
  });

  // Two ultra-thin glass cores slide horizontally into exact alignment at beatFrame 30
  const alignProgress = spring({
    frame: Math.max(0, localFrame - 4),
    fps,
    config: { damping: 14, stiffness: 125, mass: 0.82 },
  });

  // Human hair comparison appears briefly at top of lens (beatFrame 10 -> 105)
  const hairEnter = spring({
    frame: Math.max(0, localFrame - 10),
    fps,
    config: { damping: 14, stiffness: 160, mass: 0.8 },
  });
  const hairFade = interpolate(localFrame, [95, 118], [1, 0.25], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const exit = interpolate(localFrame, [166, 180], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Electric fusion flash at beatFrame 30 (Part4 local 150f, synced to `weld` SFX!)
  const weldFlash = isWelded
    ? interpolate(sinceWeld, [0, 3, 24], [0, 1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  const fiberGap = isWelded
    ? 0
    : interpolate(clamp(alignProgress, 0, 1), [0, 1], [110, 4]);

  const lensCx = CENTER_X;
  const lensCy = CENTER_Y;
  const lensR = 344;
  const lensScale = interpolate(lensZoom, [0, 1], [0.25, 1]);

  return (
    <g opacity={clamp(exit, 0, 1)}>
      <defs>
        <radialGradient id="b17LensBg" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#0C2A46" />
          <stop offset="72%" stopColor="#07182B" />
          <stop offset="100%" stopColor="#030A14" />
        </radialGradient>
        <radialGradient id="b17WeldFlash" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
          <stop offset="40%" stopColor="#67E8F9" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#22D3EE" stopOpacity="0" />
        </radialGradient>
        <clipPath id="b17LensClip">
          <circle cx={lensCx} cy={lensCy} r={lensR - 14} />
        </clipPath>
      </defs>

      {/* MICROSCOPE LENS CONTAINER */}
      <g
        transform={`translate(${lensCx}, ${lensCy}) scale(${lensScale}) translate(${-lensCx}, ${-lensCy})`}
      >
        {/* Outer soft optical glow */}
        <circle cx={lensCx} cy={lensCy} r={lensR + 32} fill="#22D3EE" opacity={0.14} />

        {/* Metallic Microscope Barrel Rim */}
        <circle
          cx={lensCx}
          cy={lensCy}
          r={lensR + 14}
          fill="#1E293B"
          stroke="#475569"
          strokeWidth={8}
        />
        <circle
          cx={lensCx}
          cy={lensCy}
          r={lensR - 10}
          fill="url(#b17LensBg)"
          stroke="#38BDF8"
          strokeWidth={5}
        />

        {/* CLIPPED INTERIOR OF MICROSCOPE LENS */}
        <g clipPath="url(#b17LensClip)">
          {/* Precision Optical Reticle & Crosshair Grid */}
          <line
            x1={lensCx - lensR}
            y1={lensCy + 36}
            x2={lensCx + lensR}
            y2={lensCy + 36}
            stroke="#38BDF8"
            strokeWidth={1.5}
            opacity={0.22}
          />
          <line
            x1={lensCx}
            y1={lensCy - lensR}
            x2={lensCx}
            y2={lensCy + lensR}
            stroke="#38BDF8"
            strokeWidth={1.5}
            opacity={0.22}
          />
          {[-200, -100, 100, 200].map((tx) => (
            <line
              key={`tick-${tx}`}
              x1={lensCx + tx}
              y1={lensCy + 24}
              x2={lensCx + tx}
              y2={lensCy + 48}
              stroke="#7DD3FC"
              strokeWidth={2}
              opacity={0.32}
            />
          ))}

          {/* HUMAN HAIR SCALE COMPARISON LINE AT UPPER LENS */}
          <g
            transform={`translate(${lensCx}, ${lensCy - 145})`}
            opacity={clamp(hairEnter * hairFade, 0, 1)}
          >
            {/* Thick warm-amber human hair strand (~75 microns) */}
            <rect
              x={-250}
              y={-12}
              width={500}
              height={24}
              rx={12}
              fill="#B45309"
            />
            <rect
              x={-246}
              y={-7}
              width={492}
              height={6}
              rx={3}
              fill="#FDE68A"
              opacity={0.45}
            />
            {/* Label pill */}
            <rect
              x={-122}
              y={-64}
              width={244}
              height={42}
              rx={21}
              fill="rgba(15, 23, 42, 0.88)"
              stroke="#F59E0B"
              strokeWidth={3}
            />
            <text
              x={0}
              y={-36}
              textAnchor="middle"
              fill="#FDE68A"
              fontSize={25}
              fontWeight={800}
            >
              موی سر انسان
            </text>
          </g>

          {/* PRECISION FUSION ELECTRODES (TOP & BOTTOM) */}
          <g transform={`translate(${lensCx}, ${lensCy + 36})`}>
            {/* Top electrode needle */}
            <polygon
              points="-18,-135 18,-135 5,-24 -5,-24"
              fill="#94A3B8"
              stroke="#E2E8F0"
              strokeWidth={2}
            />
            {/* Bottom electrode needle */}
            <polygon
              points="-18,135 18,135 5,24 -5,24"
              fill="#94A3B8"
              stroke="#E2E8F0"
              strokeWidth={2}
            />
          </g>

          {/* LEFT ULTRA-THIN GLASS FIBER + PRECISION CLAMP */}
          <g transform={`translate(${lensCx - fiberGap}, ${lensCy + 36})`}>
            {/* Outer armored buffer clamp */}
            <rect x={-350} y={-24} width={165} height={48} rx={10} fill="#334155" />
            <rect x={-205} y={-28} width={28} height={56} rx={6} fill="#F59E0B" />
            {/* Ultra-thin glowing cyan glass fiber core (far thinner than hair!) */}
            <rect x={-182} y={-6} width={184} height={12} rx={6} fill="#22D3EE" />
            <line
              x1={-180}
              y1={0}
              x2={0}
              y2={0}
              stroke="#FFFFFF"
              strokeWidth={4}
              strokeLinecap="round"
            />
          </g>

          {/* RIGHT ULTRA-THIN GLASS FIBER + PRECISION CLAMP */}
          <g transform={`translate(${lensCx + fiberGap}, ${lensCy + 36})`}>
            <rect x={185} y={-24} width={165} height={48} rx={10} fill="#334155" />
            <rect x={177} y={-28} width={28} height={56} rx={6} fill="#F59E0B" />
            <rect x={-2} y={-6} width={184} height={12} rx={6} fill="#22D3EE" />
            <line
              x1={0}
              y1={0}
              x2={180}
              y2={0}
              stroke="#FFFFFF"
              strokeWidth={4}
              strokeLinecap="round"
            />
          </g>

          {/* CONTINUOUS FLOWING OPTICAL SIGNAL ONCE FUSED */}
          {isWelded ? (
            <g transform={`translate(${lensCx}, ${lensCy + 36})`}>
              <line
                x1={-180}
                y1={0}
                x2={180}
                y2={0}
                stroke="#67E8F9"
                strokeWidth={18}
                opacity={0.3}
              />
              <line
                x1={-180}
                y1={0}
                x2={180}
                y2={0}
                stroke="#FFFFFF"
                strokeWidth={5}
                strokeDasharray="24 52"
                strokeDashoffset={-sinceWeld * 14}
                strokeLinecap="round"
              />
            </g>
          ) : null}

          {/* ELECTRIC FUSION FLASH & SPARKS AT LOCAL 150f (beatFrame 30f) */}
          {isWelded && sinceWeld < 28 ? (
            <g transform={`translate(${lensCx}, ${lensCy + 36})`}>
              {/* Bright core plasma bloom */}
              <circle
                cx={0}
                cy={0}
                r={interpolate(sinceWeld, [0, 4, 24], [24, 175, 40], {
                  extrapolateRight: 'clamp',
                })}
                fill="url(#b17WeldFlash)"
                opacity={weldFlash}
              />
              {/* Crisp shock ring */}
              <circle
                cx={0}
                cy={0}
                r={interpolate(sinceWeld, [0, 22], [18, 220], {
                  extrapolateRight: 'clamp',
                })}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth={8}
                opacity={weldFlash}
              />
              {/* Radial fusion sparks */}
              {WELD_SPARKS.map((sp) => {
                const p = clamp(sinceWeld / 24, 0, 1);
                const sx = Math.cos(sp.angle) * sp.dist * p;
                const sy = Math.sin(sp.angle) * sp.dist * p;
                return (
                  <circle
                    key={sp.id}
                    cx={sx}
                    cy={sy}
                    r={sp.size * (1 - p * 0.6)}
                    fill={sp.id % 2 === 0 ? '#FFFFFF' : '#67E8F9'}
                    opacity={1 - p}
                  />
                );
              })}
            </g>
          ) : null}

          {/* Subtle Diagonal Glass Reflection */}
          <path
            d={`M ${lensCx - 235} ${lensCy - 170} A 295 295 0 0 1 ${lensCx - 30} ${lensCy - 280}`}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={16}
            strokeLinecap="round"
            opacity={0.16}
          />
        </g>

        {/* Bottom Lens Status Tag */}
        <g transform={`translate(${lensCx}, ${lensCy + lensR + 58})`}>
          <rect
            x={-215}
            y={-30}
            width={430}
            height={60}
            rx={30}
            fill={isWelded ? '#065F46' : '#0F172A'}
            stroke={isWelded ? '#34D399' : '#38BDF8'}
            strokeWidth={4}
          />
          <text
            x={0}
            y={11}
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize={29}
            fontWeight={900}
          >
            {isWelded ? 'جوش نوری انجام شد ✓' : 'تراز میکروسکوپی فیبر شیشه‌ای'}
          </text>
        </g>
      </g>
    </g>
  );
};

/* ============================================================================
   BEAT 18 (local 300 - 480f | global 2370 - 2550f):
   Rapidly Flipping Calendar Pages -> 1980s Green-Phosphor Retro CRT Aesthetic
============================================================================ */

const CALENDAR_MONTHS = [
  'فروردین',
  'اردیبهشت',
  'خرداد',
  'تیر',
  'مرداد',
  'شهریور',
  'مهر',
  'آبان',
];

const Beat18CalendarToRetro80s: React.FC<{ localFrame: number; fps: number }> = ({
  localFrame,
  fps,
}) => {
  const RETRO_SWITCH_FRAME = 68;
  const isRetro = localFrame >= RETRO_SWITCH_FRAME;
  const retroFrame = Math.max(0, localFrame - RETRO_SWITCH_FRAME);

  const calEnter = spring({
    frame: localFrame,
    fps,
    config: { damping: 13, stiffness: 165, mass: 0.85 },
  });

  const retroSnap = isRetro
    ? spring({
        frame: retroFrame,
        fps,
        config: { damping: 13, stiffness: 170, mass: 0.82 },
      })
    : 0;

  const icon1Pop = isRetro
    ? spring({
        frame: Math.max(0, retroFrame - 8),
        fps,
        config: { damping: 12, stiffness: 195, mass: 0.78 },
      })
    : 0;
  const icon2Pop = isRetro
    ? spring({
        frame: Math.max(0, retroFrame - 18),
        fps,
        config: { damping: 12, stiffness: 195, mass: 0.78 },
      })
    : 0;
  const icon3Pop = isRetro
    ? spring({
        frame: Math.max(0, retroFrame - 28),
        fps,
        config: { damping: 12, stiffness: 195, mass: 0.78 },
      })
    : 0;

  // Hard cut out cleanly right at beat end (local 480f = global 2550f!)
  const exit = interpolate(localFrame, [174, 180], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Flipping calendar math (new page every 9 frames)
  const pageIdx = Math.min(
    CALENDAR_MONTHS.length - 1,
    Math.floor(localFrame / 9)
  );
  const pagePhase = (localFrame % 9) / 9;
  const flyY = pagePhase * pagePhase * 340;
  const flyRot = pagePhase * 28;
  const flyOp = interpolate(pagePhase, [0, 0.7, 1], [1, 0.8, 0]);

  const cursorOn = Math.floor(retroFrame / 10) % 2 === 0;
  const reelAngle = retroFrame * 6;

  return (
    <g opacity={clamp(exit, 0, 1)}>
      {/* ================================================================
          PHASE A (0 - 68f): RAPIDLY FLIPPING CALENDAR PAGES
      ================================================================ */}
      {!isRetro ? (
        <g
          transform={`translate(${CENTER_X}, ${CENTER_Y - 24}) scale(${interpolate(calEnter, [0, 1], [0.4, 1])})`}
          opacity={clamp(calEnter, 0, 1)}
        >
          {/* Base Calendar Stack Shadow */}
          <rect
            x={-222}
            y={-216}
            width={444}
            height={444}
            rx={42}
            fill="#020617"
            opacity={0.48}
          />
          {/* Next Underlying Page */}
          <rect
            x={-232}
            y={-228}
            width={464}
            height={444}
            rx={42}
            fill="#F8FAFC"
            stroke="#CBD5E1"
            strokeWidth={6}
          />
          {/* Crimson Calendar Header */}
          <path
            d="M -232 -186 C -232 -210 -212 -228 -188 -228 L 188 -228 C 212 -228 232 -210 232 -186 L 232 -106 L -232 -106 Z"
            fill="#EF4444"
          />
          {/* Twin Metallic Binder Rings */}
          <rect x={-124} y={-258} width={28} height={66} rx={14} fill="#CBD5E1" stroke="#475569" strokeWidth={4} />
          <rect x={96} y={-258} width={28} height={66} rx={14} fill="#CBD5E1" stroke="#475569" strokeWidth={4} />

          {/* Current Month Label on Underlying Page */}
          <text
            x={0}
            y={-152}
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize={44}
            fontWeight={900}
          >
            {CALENDAR_MONTHS[Math.min(CALENDAR_MONTHS.length - 1, pageIdx + 1)]}
          </text>
          {/* Stylized Grid Squares */}
          {[0, 1, 2].map((row) =>
            [0, 1, 2, 3].map((col) => (
              <rect
                key={`g-${row}-${col}`}
                x={-166 + col * 92}
                y={-58 + row * 78}
                width={58}
                height={52}
                rx={12}
                fill={row === 1 && col === 2 ? '#EF4444' : '#CBD5E1'}
              />
            ))
          )}

          {/* Actively Flipping & Flying Sheet */}
          <g
            transform={`translate(${pagePhase * 95}, ${flyY}) rotate(${flyRot})`}
            opacity={flyOp}
          >
            <rect
              x={-232}
              y={-106}
              width={464}
              height={322}
              rx={32}
              fill="#FFFFFF"
              stroke="#94A3B8"
              strokeWidth={4}
            />
            <text
              x={0}
              y={64}
              textAnchor="middle"
              fill="#0F172A"
              fontSize={72}
              fontWeight={900}
            >
              {CALENDAR_MONTHS[pageIdx]}
            </text>
          </g>

          {/* Pill Badge: چندین ماه بعد... */}
          <g transform="translate(0, 305)">
            <rect
              x={-220}
              y={-36}
              width={440}
              height={72}
              rx={36}
              fill="#F59E0B"
              stroke="#FEF08A"
              strokeWidth={4}
            />
            <text
              x={0}
              y={12}
              textAnchor="middle"
              fill="#1F1300"
              fontSize={36}
              fontWeight={900}
            >
              چندین ماه بعد...
            </text>
          </g>
        </g>
      ) : (
        /* ================================================================
           PHASE B (68 - 180f): FULL-BLEED 1980s PHOSPHOR RETRO WORLD
        ================================================================ */
        <g
          transform={`translate(${CENTER_X}, ${CENTER_Y}) scale(${interpolate(retroSnap, [0, 1], [0.88, 1])}) translate(${-CENTER_X}, ${-CENTER_Y})`}
          opacity={clamp(retroSnap, 0, 1)}
        >
          <defs>
            <radialGradient id="b18PhosphorHalo" cx="50%" cy="46%" r="58%">
              <stop offset="0%" stopColor="#14532D" stopOpacity="0.88" />
              <stop offset="60%" stopColor="#052E16" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#04190E" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Full-Bleed Green-Phosphor Atmosphere (no boxy card border!) */}
          <rect
            x={-40}
            y={-460}
            width={STAGE_W + 80}
            height={STAGE_H + 920}
            fill="#04180D"
            opacity={0.86}
          />
          <circle cx={CENTER_X} cy={510} r={620} fill="url(#b18PhosphorHalo)" />

          {/* Subtle Retro 80s Perspective Horizon Grid at Bottom */}
          <g opacity={0.26} stroke="#4ADE80" strokeWidth={2}>
            <line x1={-40} y1={910} x2={1120} y2={910} />
            <line x1={-40} y1={965} x2={1120} y2={965} />
            <line x1={-40} y1={1035} x2={1120} y2={1035} />
            <line x1={-40} y1={1120} x2={1120} y2={1120} />
            {[-420, -260, -110, 0, 110, 260, 420].map((gx) => (
              <line
                key={`rg-${gx}`}
                x1={CENTER_X + gx * 0.45}
                y1={910}
                x2={CENTER_X + gx * 1.9}
                y2={1320}
              />
            ))}
          </g>

          {/* Subtle Full-Bleed CRT Scanlines */}
          {Array.from({ length: 42 }, (_, i) => (
            <line
              key={`scan-${i}`}
              x1={-20}
              y1={-40 + i * 28}
              x2={STAGE_W + 20}
              y2={-40 + i * 28}
              stroke="#22C55E"
              strokeWidth={1.5}
              opacity={0.1}
            />
          ))}

          {/* Top Retro Header Pill: ۴۰ سال پیش */}
          <g transform={`translate(${CENTER_X}, 148)`}>
            <rect
              x={-230}
              y={-40}
              width={460}
              height={80}
              rx={40}
              fill="#052E16"
              stroke="#4ADE80"
              strokeWidth={5}
            />
            <text
              x={0}
              y={14}
              textAnchor="middle"
              fill="#4ADE80"
              fontSize={44}
              fontWeight={900}
            >
              ۴۰ سال پیش · دهه ۶۰
            </text>
          </g>

          {/* ICON 1 (TOP-CENTER): BULKY 1980s CRT MONITOR WITH BLINKING CURSOR */}
          <g
            transform={`translate(${CENTER_X}, 405) scale(${interpolate(icon1Pop, [0, 1], [0.3, 1])})`}
            opacity={clamp(icon1Pop, 0, 1)}
          >
            {/* Monitor Stand Base */}
            <path d="M -95 148 L 95 148 L 122 184 L -122 184 Z" fill="#64748B" />
            <rect x={-165} y={182} width={330} height={24} rx={8} fill="#94A3B8" />
            {/* Bulky Beige-Slate CRT Chassis */}
            <rect
              x={-215}
              y={-158}
              width={430}
              height={310}
              rx={34}
              fill="#CBD5E1"
              stroke="#64748B"
              strokeWidth={6}
            />
            {/* Inner Dark Green Phosphor Glass Screen */}
            <rect
              x={-176}
              y={-122}
              width={352}
              height={216}
              rx={22}
              fill="#052E16"
              stroke="#14532D"
              strokeWidth={6}
            />
            {/* Terminal Text + Blinking Block Cursor */}
            <text
              x={-144}
              y={-56}
              direction="ltr"
              unicodeBidi="isolate"
              textAnchor="start"
              fill="#4ADE80"
              fontSize={32}
              fontWeight={800}
              fontFamily={DEFAULT_MONO_FAMILY}
            >
              NO CARRIER
            </text>
            <text
              x={-144}
              y={2}
              direction="ltr"
              unicodeBidi="isolate"
              textAnchor="start"
              fill="#4ADE80"
              fontSize={32}
              fontWeight={800}
              fontFamily={DEFAULT_MONO_FAMILY}
            >
              C:\OFFLINE&gt;
            </text>
            {cursorOn ? (
              <rect x={78} y={-24} width={20} height={32} rx={3} fill="#4ADE80" />
            ) : null}
            {/* Power LED & Dial Knobs */}
            <circle cx={142} cy={122} r={9} fill="#22C55E" />
            <rect x={-165} y={114} width={88} height={14} rx={7} fill="#475569" />
          </g>

          {/* ICON 2 (BOTTOM-LEFT): ROTARY DIAL TELEPHONE */}
          <g
            transform={`translate(300, 795) scale(${interpolate(icon2Pop, [0, 1], [0.3, 1])})`}
            opacity={clamp(icon2Pop, 0, 1)}
          >
            {/* Phone Base */}
            <path
              d="M -148 92 L -116 -46 L 116 -46 L 148 92 Z"
              fill="#0D9488"
              stroke="#5EEAD4"
              strokeWidth={5}
            />
            <rect x={-154} y={82} width={308} height={28} rx={12} fill="#115E59" />
            {/* Handset Cradle + Classic Curved Handset */}
            <rect x={-72} y={-68} width={28} height={28} rx={6} fill="#115E59" />
            <rect x={44} y={-68} width={28} height={28} rx={6} fill="#115E59" />
            <path
              d="M -165 -68 C -165 -134 165 -134 165 -68 C 165 -44 132 -40 112 -46 C 95 -52 92 -72 68 -76 L -68 -76 C -92 -72 -95 -52 -112 -46 C -132 -40 -165 -44 -165 -68 Z"
              fill="#14B8A6"
              stroke="#99F6E4"
              strokeWidth={5}
            />
            {/* Circular Rotary Dial Wheel */}
            <circle cx={0} cy={22} r={54} fill="#F8FAFC" stroke="#0F172A" strokeWidth={5} />
            <circle cx={0} cy={22} r={20} fill="#0F172A" />
            {Array.from({ length: 8 }, (_, d) => {
              const ang = -0.3 + d * 0.56;
              return (
                <circle
                  key={`dial-${d}`}
                  cx={Math.cos(ang) * 36}
                  cy={22 + Math.sin(ang) * 36}
                  r={7.5}
                  fill="#0F172A"
                />
              );
            })}
          </g>

          {/* ICON 3 (BOTTOM-RIGHT): RETRO CASSETTE TAPE */}
          <g
            transform={`translate(780, 795) scale(${interpolate(icon3Pop, [0, 1], [0.3, 1])})`}
            opacity={clamp(icon3Pop, 0, 1)}
          >
            {/* Cassette Body */}
            <rect
              x={-172}
              y={-106}
              width={344}
              height={212}
              rx={24}
              fill="#1E293B"
              stroke="#4ADE80"
              strokeWidth={5}
            />
            {/* Warm 80s Label Strip */}
            <rect x={-148} y={-84} width={296} height={116} rx={12} fill="#FEF3C7" />
            <rect x={-148} y={-84} width={296} height={34} rx={10} fill="#F97316" />
            {/* Central Magnetic Tape Window */}
            <rect x={-114} y={-34} width={228} height={54} rx={27} fill="#0F172A" />

            {/* Left Spinning Spool */}
            <g transform={`translate(-66, -7) rotate(${reelAngle})`}>
              <circle cx={0} cy={0} r={22} fill="#F8FAFC" />
              <circle cx={0} cy={0} r={9} fill="#0F172A" />
              <rect x={-3} y={-20} width={6} height={10} fill="#0F172A" />
              <rect x={-3} y={10} width={6} height={10} fill="#0F172A" />
            </g>

            {/* Right Spinning Spool */}
            <g transform={`translate(66, -7) rotate(${reelAngle})`}>
              <circle cx={0} cy={0} r={22} fill="#F8FAFC" />
              <circle cx={0} cy={0} r={9} fill="#0F172A" />
              <rect x={-3} y={-20} width={6} height={10} fill="#0F172A" />
              <rect x={-3} y={10} width={6} height={10} fill="#0F172A" />
            </g>

            {/* Bottom Tape Trapezoid */}
            <polygon points="-98,106 -76,54 76,54 98,106" fill="#0F172A" />
            <circle cx={-44} cy={82} r={8} fill="#475569" />
            <circle cx={44} cy={82} r={8} fill="#475569" />
          </g>
        </g>
      )}
    </g>
  );
};

/* ============================================================================
   BEATS 19 & 20 (local 480 - 765f | global 2550 - 2835f):
   Warm Teal BG -> Cozy Top-Down Gathering Table, 4 Phones Slide & Flip Face-Down,
   Then Cheerful Speech Bubbles Blossom + Subtle @pixlod.ir Pill Badge
============================================================================ */

interface SeatedPersonSpec {
  id: string;
  x: number;
  y: number;
  rot: number;
  sweater: string;
  hair: string;
  skin: string;
  phoneStartX: number;
  phoneStartY: number;
  phoneEndX: number;
  phoneEndY: number;
  phoneRot: number;
}

const SEATED_PEOPLE: SeatedPersonSpec[] = [
  {
    id: 'top',
    x: CENTER_X,
    y: 235,
    rot: 180,
    sweater: '#F59E0B',
    hair: '#1E293B',
    skin: '#FDBA74',
    phoneStartX: CENTER_X,
    phoneStartY: 368,
    phoneEndX: CENTER_X - 165,
    phoneEndY: 346,
    phoneRot: -16,
  },
  {
    id: 'bottom',
    x: CENTER_X,
    y: 805,
    rot: 0,
    sweater: '#38BDF8',
    hair: '#3F2718',
    skin: '#FED7AA',
    phoneStartX: CENTER_X,
    phoneStartY: 672,
    phoneEndX: CENTER_X + 165,
    phoneEndY: 694,
    phoneRot: 18,
  },
  {
    id: 'left',
    x: 215,
    y: 520,
    rot: 90,
    sweater: '#F43F5E',
    hair: '#0F172A',
    skin: '#FDBA74',
    phoneStartX: 358,
    phoneStartY: 520,
    phoneEndX: 336,
    phoneEndY: 635,
    phoneRot: 74,
  },
  {
    id: 'right',
    x: 865,
    y: 520,
    rot: -90,
    sweater: '#A78BFA',
    hair: '#451A03',
    skin: '#FED7AA',
    phoneStartX: 722,
    phoneStartY: 520,
    phoneEndX: 744,
    phoneEndY: 405,
    phoneRot: -72,
  },
];

interface SpeechBubbleSpec {
  id: string;
  x: number;
  y: number;
  tailDir: 'tl' | 'tr' | 'bl' | 'br';
  bg: string;
  fg: string;
  delay: number;
  kind: 'lines' | 'heart' | 'laugh' | 'dots';
}

const SPEECH_BUBBLES: SpeechBubbleSpec[] = [
  {
    id: 'sb-1',
    x: 378,
    y: 356,
    tailDir: 'tl',
    bg: '#FDE047',
    fg: '#1F1300',
    delay: 0,
    kind: 'lines',
  },
  {
    id: 'sb-2',
    x: 706,
    y: 374,
    tailDir: 'tr',
    bg: '#38BDF8',
    fg: '#041E30',
    delay: 12,
    kind: 'laugh',
  },
  {
    id: 'sb-3',
    x: 376,
    y: 668,
    tailDir: 'bl',
    bg: '#FB7185',
    fg: '#FFFFFF',
    delay: 24,
    kind: 'heart',
  },
  {
    id: 'sb-4',
    x: 704,
    y: 676,
    tailDir: 'br',
    bg: '#34D399',
    fg: '#04261C',
    delay: 36,
    kind: 'dots',
  },
];

const Beats19to20CozyTable: React.FC<{ localFrame: number; fps: number }> = ({
  localFrame,
  fps,
}) => {
  // localFrame here is relative to global 2550f (0 .. 285f)
  // Beat 19: 0 - 150f | Beat 20: 150 - 285f
  const BEAT20_START = 150;
  const isBeat20 = localFrame >= BEAT20_START;
  const beat20Frame = Math.max(0, localFrame - BEAT20_START);

  const tableEnter = spring({
    frame: localFrame,
    fps,
    config: { damping: 13, stiffness: 140, mass: 0.88 },
  });

  const handlePop = isBeat20
    ? spring({
        frame: Math.max(0, beat20Frame - 28),
        fps,
        config: { damping: 14, stiffness: 165, mass: 0.82 },
      })
    : 0;

  const tableScale = interpolate(tableEnter, [0, 1], [0.55, 1]);

  return (
    <g opacity={clamp(tableEnter, 0, 1)}>
      <defs>
        <radialGradient id="b19WarmLamp" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FEF3C7" stopOpacity="0.34" />
          <stop offset="65%" stopColor="#F59E0B" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#0F766E" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="b19WoodTable" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#D97706" />
          <stop offset="55%" stopColor="#B45309" />
          <stop offset="100%" stopColor="#92400E" />
        </linearGradient>
      </defs>

      {/* Cozy Warm Overhead Dining Lamp Glow */}
      <circle cx={CENTER_X} cy={520} r={540} fill="url(#b19WarmLamp)" />

      {/* Celebratory Warm Kurzgesagt Sparkles in Beat 20 */}
      {isBeat20
        ? [
            { x: 165, y: 230, s: 13, ph: 0 },
            { x: 915, y: 245, s: 15, ph: 1.3 },
            { x: 135, y: 790, s: 12, ph: 2.5 },
            { x: 935, y: 780, s: 14, ph: 3.7 },
          ].map((sp, idx) => {
            const twinkle = 0.45 + 0.5 * Math.sin(beat20Frame * 0.18 + sp.ph);
            return (
              <path
                key={`warm-sp-${idx}`}
                d={`M ${sp.x} ${sp.y - sp.s} L ${sp.x + sp.s * 0.32} ${sp.y - sp.s * 0.32} L ${sp.x + sp.s} ${sp.y} L ${sp.x + sp.s * 0.32} ${sp.y + sp.s * 0.32} L ${sp.x} ${sp.y + sp.s} L ${sp.x - sp.s * 0.32} ${sp.y + sp.s * 0.32} L ${sp.x - sp.s} ${sp.y} L ${sp.x - sp.s * 0.32} ${sp.y - sp.s * 0.32} Z`}
                fill="#FDE68A"
                opacity={twinkle * clamp(beat20Frame / 18, 0, 1)}
              />
            );
          })
        : null}

      {/* ================================================================
          COZY TOP-DOWN GATHERING TABLE + 4 SEATED PEOPLE + 4 PHONES
      ================================================================ */}
      <g
        transform={`translate(${CENTER_X}, 520) scale(${tableScale}) translate(${-CENTER_X}, -520)`}
      >
        {/* Woven Kurzgesagt Circular Living-Room Rug with Warm Stipple */}
        <circle
          cx={CENTER_X}
          cy={520}
          r={430}
          fill="#115E59"
          stroke="#2DD4BF"
          strokeWidth={4}
          strokeDasharray="16 14"
          opacity={0.62}
        />
        <circle
          cx={CENTER_X}
          cy={520}
          r={418}
          fill="url(#p4StippleWarm)"
          opacity={0.6}
        />
        <circle
          cx={CENTER_X}
          cy={520}
          r={350}
          fill="none"
          stroke="#5EEAD4"
          strokeWidth={2.5}
          opacity={0.28}
        />

        {/* Table Drop Shadow */}
        <circle cx={CENTER_X + 12} cy={536} r={266} fill="#042F2E" opacity={0.46} />

        {/* 4 SEATED KURZGESAGT PEOPLE AROUND TABLE (rendered cleanly around table rim) */}
        {SEATED_PEOPLE.map((person, idx) => {
          const leanIn = isBeat20
            ? Math.sin(beat20Frame * 0.14 + idx * 1.6) * 8
            : Math.sin(localFrame * 0.08 + idx) * 4;
          const rad = ((person.rot - 90) * Math.PI) / 180;
          const dx = Math.cos(rad) * leanIn;
          const dy = Math.sin(rad) * leanIn;

          return (
            <g
              key={person.id}
              transform={`translate(${person.x + dx}, ${person.y + dy}) rotate(${person.rot})`}
            >
              {/* Cozy Chair Back */}
              <rect x={-72} y={32} width={144} height={38} rx={18} fill="#78350F" />
              {/* Shoulders / Cozy Sweater */}
              <rect
                x={-88}
                y={-28}
                width={176}
                height={78}
                rx={38}
                fill={person.sweater}
              />
              {/* Expressive Hands Resting Near Table */}
              <circle cx={-56} cy={-38} r={18} fill={person.skin} />
              <circle cx={56} cy={-38} r={18} fill={person.skin} />
              {/* Head (Top-Down) */}
              <circle cx={0} cy={-6} r={46} fill={person.skin} />
              {/* Stylized Rounded Hair Crown */}
              <path
                d="M -46 -4 C -46 -42 46 -42 46 -4 C 46 28 24 44 0 44 C -24 44 -46 28 -46 -4 Z"
                fill={person.hair}
                transform="translate(0, 8)"
              />
              {/* Soft hair highlight */}
              <path
                d="M -22 10 Q 0 24 22 10"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth={5}
                strokeLinecap="round"
                opacity={0.22}
              />
            </g>
          );
        })}

        {/* Main Warm Wooden Gathering Table + Tactile Stipple & Diagonal Cel-Shadow */}
        <circle
          cx={CENTER_X}
          cy={520}
          r={262}
          fill="url(#b19WoodTable)"
          stroke="#FDE68A"
          strokeWidth={7}
        />
        {/* 45-degree Kurzgesagt diagonal cel-shadow half on table */}
        <path
          d={`M ${CENTER_X + 185} ${520 - 185} A 262 262 0 0 1 ${CENTER_X - 185} ${520 + 185} Z`}
          fill="#7C2D12"
          opacity={0.28}
        />
        <circle
          cx={CENTER_X}
          cy={520}
          r={258}
          fill="url(#p4StippleWarm)"
          opacity={0.72}
        />
        {/* Decorative Inner Table Rim + Soft Warm Lamp Pool */}
        <circle
          cx={CENTER_X}
          cy={520}
          r={236}
          fill="none"
          stroke="#FEF3C7"
          strokeWidth={3}
          opacity={0.34}
        />
        <circle
          cx={CENTER_X}
          cy={520}
          r={138}
          fill="#FEF3C7"
          opacity={0.12}
        />

        {/* COZY PERSIAN TEA CENTERPIECE (Teapot + 4 Steaming Tea Cups) */}
        <g transform={`translate(${CENTER_X}, 520)`}>
          {/* Decorative Serving Tray */}
          <circle cx={0} cy={0} r={96} fill="#FEF3C7" opacity={0.92} />
          <circle cx={0} cy={0} r={86} fill="none" stroke="#F59E0B" strokeWidth={4} />
          {/* Ceramic Teapot */}
          <circle cx={0} cy={0} r={34} fill="#0F766E" stroke="#5EEAD4" strokeWidth={4} />
          <circle cx={0} cy={0} r={12} fill="#FDE047" />
          <rect x={30} y={-6} width={22} height={12} rx={6} fill="#0F766E" />
          <rect x={-48} y={-5} width={18} height={10} rx={5} fill="#14B8A6" />

          {/* 4 Warm Tea Cups around the tray */}
          {[
            { cx: 0, cy: -62 },
            { cx: 0, cy: 62 },
            { cx: -62, cy: 0 },
            { cx: 62, cy: 0 },
          ].map((cup, cIdx) => {
            const steamDrift = Math.sin(localFrame * 0.16 + cIdx * 1.5) * 4;
            return (
              <g key={`cup-${cIdx}`} transform={`translate(${cup.cx}, ${cup.cy})`}>
                <circle cx={0} cy={0} r={19} fill="#FFFFFF" />
                <circle cx={0} cy={0} r={13} fill="#B45309" />
                {/* Gentle warm steam curl */}
                <path
                  d={`M ${-3 + steamDrift} -6 Q ${3 - steamDrift} -14 ${-2 + steamDrift} -20`}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  opacity={0.55}
                />
              </g>
            );
          })}
        </g>

        {/* 4 SMARTPHONES SLIDING AWAY & FLIPPING FACE-DOWN (Beat 19, synced to pop) */}
        {SEATED_PEOPLE.map((p, idx) => {
          const slideStart = 18 + idx * 10;
          const slideProg = spring({
            frame: Math.max(0, localFrame - slideStart),
            fps,
            config: { damping: 13, stiffness: 150, mass: 0.85 },
          });
          const flipProg = interpolate(
            localFrame,
            [slideStart + 10, slideStart + 26],
            [0, 1],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
          );

          const px = interpolate(slideProg, [0, 1], [p.phoneStartX, p.phoneEndX]);
          const py = interpolate(slideProg, [0, 1], [p.phoneStartY, p.phoneEndY]);
          const rot = interpolate(slideProg, [0, 1], [0, p.phoneRot]);

          // 3D-like flip around X/Y axis via scaleX crossing 0 at flipProg = 0.5
          const isFaceDown = flipProg >= 0.5;
          const flipScaleX = Math.max(0.08, Math.abs(Math.cos(flipProg * Math.PI)));

          return (
            <g
              key={`ph-${p.id}`}
              transform={`translate(${px}, ${py}) rotate(${rot}) scale(${flipScaleX}, 1)`}
            >
              {/* Soft shadow */}
              <rect x={-22} y={-38} width={50} height={84} rx={12} fill="#451A03" opacity={0.35} />
              {/* Phone body */}
              <rect
                x={-25}
                y={-42}
                width={50}
                height={84}
                rx={12}
                fill={isFaceDown ? '#1E293B' : '#0F172A'}
                stroke={isFaceDown ? '#475569' : '#38BDF8'}
                strokeWidth={3}
              />
              {isFaceDown ? (
                /* Face-down matte back with camera module */
                <g>
                  <rect x={-16} y={-32} width={20} height={24} rx={6} fill="#0F172A" />
                  <circle cx={-10} cy={-25} r={4} fill="#334155" />
                  <circle cx={-10} cy={-15} r={4} fill="#334155" />
                  <circle cx={0} cy={8} r={6} fill="#334155" opacity={0.6} />
                </g>
              ) : (
                /* Glowing face-up screen before flip */
                <rect x={-20} y={-35} width={40} height={70} rx={8} fill="#38BDF8" opacity={0.88} />
              )}
            </g>
          );
        })}

        {/* ================================================================
            BEAT 20 (150 - 285f): CHEERFUL COLORFUL VECTOR SPEECH BUBBLES
        ================================================================ */}
        {isBeat20
          ? SPEECH_BUBBLES.map((sb, idx) => {
              const pop = spring({
                frame: Math.max(0, beat20Frame - sb.delay),
                fps,
                config: { damping: 12, stiffness: 210, mass: 0.72 },
              });
              if (pop <= 0.01) {
                return null;
              }
              const s = interpolate(pop, [0, 1], [0.1, 1]);
              const floatY = Math.sin(beat20Frame * 0.14 + idx * 1.4) * 7;

              const tailPoints =
                sb.tailDir === 'tl'
                  ? '-55,-34 -88,-54 -34,-44'
                  : sb.tailDir === 'tr'
                    ? '55,-34 88,-54 34,-44'
                    : sb.tailDir === 'bl'
                      ? '-55,34 -88,54 -34,44'
                      : '55,34 88,54 34,44';

              return (
                <g
                  key={sb.id}
                  transform={`translate(${sb.x}, ${sb.y + floatY}) scale(${s})`}
                >
                  {/* Bubble Tail */}
                  <polygon points={tailPoints} fill={sb.bg} />
                  {/* Main Rounded Speech Bubble */}
                  <rect
                    x={-84}
                    y={-46}
                    width={168}
                    height={92}
                    rx={36}
                    fill={sb.bg}
                    stroke="#FFFFFF"
                    strokeWidth={5}
                  />

                  {/* Expressive Minimalist Content inside each bubble */}
                  {sb.kind === 'lines' ? (
                    <g>
                      <rect x={-46} y={-16} width={92} height={11} rx={5.5} fill={sb.fg} />
                      <rect x={-26} y={6} width={72} height={11} rx={5.5} fill={sb.fg} opacity={0.75} />
                    </g>
                  ) : null}

                  {sb.kind === 'heart' ? (
                    <path
                      d="M 0 22 C -32 0 -36 -24 -16 -26 C -6 -27 0 -16 0 -12 C 0 -16 6 -27 16 -26 C 36 -24 32 0 0 22 Z"
                      fill={sb.fg}
                    />
                  ) : null}

                  {sb.kind === 'laugh' ? (
                    <g>
                      <path
                        d="M -30 -10 Q -20 -22 -10 -10"
                        fill="none"
                        stroke={sb.fg}
                        strokeWidth={6}
                        strokeLinecap="round"
                      />
                      <path
                        d="M 10 -10 Q 20 -22 30 -10"
                        fill="none"
                        stroke={sb.fg}
                        strokeWidth={6}
                        strokeLinecap="round"
                      />
                      <path
                        d="M -28 6 Q 0 32 28 6 Z"
                        fill={sb.fg}
                      />
                    </g>
                  ) : null}

                  {sb.kind === 'dots' ? (
                    <g>
                      {[-32, 0, 32].map((dx, dIdx) => (
                        <circle
                          key={`dot-${dx}`}
                          cx={dx}
                          cy={Math.sin(beat20Frame * 0.25 + dIdx) * 6}
                          r={10}
                          fill={sb.fg}
                        />
                      ))}
                    </g>
                  ) : null}
                </g>
              );
            })
          : null}
      </g>

      {/* CLEAN SUBTLE @pixlod.ir PILL BADGE AT BOTTOM OF STAGE (Beat 20) */}
      {isBeat20 ? (
        <g
          transform={`translate(${CENTER_X}, ${1010 + interpolate(handlePop, [0, 1], [34, 0])}) scale(${interpolate(handlePop, [0, 1], [0.75, 1])})`}
          opacity={clamp(handlePop, 0, 1)}
        >
          <rect
            x={-136}
            y={-28}
            width={272}
            height={56}
            rx={28}
            fill="rgba(4, 47, 46, 0.78)"
            stroke="rgba(94, 234, 212, 0.65)"
            strokeWidth={3}
          />
          <text
            x={0}
            y={10}
            direction="ltr"
            unicodeBidi="isolate"
            textAnchor="middle"
            fill="#CCFBF1"
            fontSize={28}
            fontWeight={800}
            fontFamily={DEFAULT_MONO_FAMILY}
            letterSpacing={0.8}
          >
            @pixlod.ir
          </text>
        </g>
      ) : null}
    </g>
  );
};

/* ============================================================================
   MAIN PART 4 SCENE DIRECTOR (local 0 - 765f | global 2070 - 2835f)
============================================================================ */

export const Part4_Beats16to20: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={stageWrapperStyle}>
      <svg
        viewBox={`0 0 ${STAGE_W} ${STAGE_H}`}
        style={svgFillStyle}
        preserveAspectRatio="xMidYMid meet"
      >
        <KurzgesagtPatterns prefix="p4" />

        {/* Beat 16: local 0 - 120f (global 2070 - 2190f) */}
        {frame >= 0 && frame < 120 ? (
          <Beat16GrapnelHoist localFrame={frame} fps={fps} />
        ) : null}

        {/* Beat 17: local 120 - 300f (global 2190 - 2370f) */}
        {frame >= 120 && frame < 300 ? (
          <Beat17MicroscopeWeld localFrame={frame - 120} fps={fps} />
        ) : null}

        {/* Beat 18: local 300 - 480f (global 2370 - 2550f) */}
        {frame >= 300 && frame < 480 ? (
          <Beat18CalendarToRetro80s localFrame={frame - 300} fps={fps} />
        ) : null}

        {/* Beats 19 & 20: local 480 - 765f (global 2550 - 2835f) */}
        {frame >= 480 && frame <= 765 ? (
          <Beats19to20CozyTable localFrame={frame - 480} fps={fps} />
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};
