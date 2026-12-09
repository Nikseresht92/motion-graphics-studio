import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { DEFAULT_MONO_FAMILY, clamp, seededRandom } from '../../../engine';
import { HybridPlateLayer, clampOpts, overlaySvgStyle } from '../shared';
import { CUES, PLATES } from '../timings';

const S5_DUR = CUES.s6Start - CUES.s5Start; // 90f
const S6_DUR = CUES.s7Start - CUES.s6Start; // 90f
const ACT2_DUR = CUES.s8Start - CUES.s5Start; // 300f

const ELECTRON_ORBS = Array.from({ length: 16 }, (_, i) => ({
  id: i,
  offset: i * 44,
  laneY: (seededRandom(901 + i * 19) - 0.5) * 44,
  r: 8.5 + seededRandom(937 + i * 13) * 4.5,
  phase: seededRandom(977 + i * 17) * Math.PI * 2,
}));

const HEAT_PLUMES = Array.from({ length: 14 }, (_, i) => ({
  x: 265 + i * 31,
  speed: 2.3 + seededRandom(1103 + i * 13) * 1.9,
  phase: seededRandom(1151 + i * 19) * 130,
  amp: 12 + seededRandom(1187 + i * 11) * 14,
}));

const EMBER_SPARKS = Array.from({ length: 18 }, (_, i) => ({
  x: 270 + seededRandom(1231 + i * 17) * 400,
  speed: 2.8 + seededRandom(1277 + i * 13) * 2.6,
  phase: seededRandom(1301 + i * 19) * 140,
  r: 3 + seededRandom(1327 + i * 11) * 4.5,
}));

/**
 * Act 2 (Frames 570..870, local 0..300f): Continuous Physical Story on cc_hero_wire_battery!
 * Exact calibrated image landmarks:
 * - Wire channel centerline: y = 958, exposed copper x = 235..720
 * - Pinched orange bottleneck: x = 395..560, y = 958
 * - Glass smartphone battery: x = 724..976, charge bar x = 762..938, y = 1142..1202
 */
export const Act2_ResistanceAndHeat: React.FC = () => {
  const frame = useCurrentFrame();

  // Seamless continuous camera movement across S5 -> S6 -> S7 (zero jarring cuts!)
  const camScale = interpolate(
    frame,
    [0, S5_DUR, S5_DUR + 36, ACT2_DUR],
    [1.16, 1.24, 1.04, 1.09],
    { ...clampOpts, easing: Easing.inOut(Easing.quad) }
  );
  const camX = interpolate(frame, [0, S5_DUR, S5_DUR + 36, ACT2_DUR], [85, 110, 0, -14], clampOpts);

  // Layer opacities transitioning smoothly between S5 (Resistance), S6 (Voltage Drop), and S7 (Heat Escape)
  const s5ResistanceOp = interpolate(frame, [0, 12, S5_DUR + 10, S5_DUR + 28], [0, 1, 1, 0.25], clampOpts);
  const s6WaveOp = interpolate(frame, [S5_DUR - 4, S5_DUR + 14, S5_DUR + S6_DUR - 8, S5_DUR + S6_DUR + 12], [0, 1, 1, 0], clampOpts);
  const s7HeatOp = interpolate(frame, [S5_DUR + S6_DUR - 10, S5_DUR + S6_DUR + 18], [0, 1], clampOpts);

  // Live voltage counter dropping smoothly from 5.0V -> 4.1V during S6
  const s6Local = clamp(frame - S5_DUR, 0, S6_DUR);
  const dropProg = interpolate(s6Local, [8, 66], [0, 1], {
    ...clampOpts,
    easing: Easing.inOut(Easing.cubic),
  });
  const rightVolt = (5.0 - dropProg * 0.9).toFixed(1);

  // Build crisp glowing voltage sine wave floating directly above the illustrated wire (x=85..695)
  const wavePoints: string[] = [];
  for (let i = 0; i <= 56; i++) {
    const t = i / 56;
    const wx = 85 + t * 610;
    const amp = interpolate(t, [0, 0.42, 0.68, 1], [68, 64, 24, 16], clampOpts);
    const sag = interpolate(t, [0, 0.45, 0.72, 1], [665, 670, 725, 738], clampOpts);
    const wy = sag + Math.sin(t * 22 - frame * 0.34) * amp;
    wavePoints.push(`${i === 0 ? 'M' : 'L'} ${wx.toFixed(1)} ${wy.toFixed(1)}`);
  }
  const wavePath = wavePoints.join(' ');

  const heatPulse = 0.72 + 0.28 * Math.sin(frame * 0.24);
  const squeezePulse = Math.sin(frame * 0.25) * 6;
  const batteryFlicker = 0.22 + 0.16 * Math.sin(frame * 0.18);

  return (
    <HybridPlateLayer
      src={PLATES.wireBattery}
      scale={camScale}
      translateX={camX}
      origin="475px 958px"
      vignetteOpacity={0.2}
      tintColor="#7F1D1D"
      tintOpacity={s7HeatOp * 0.16}
    >
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        <defs>
          <radialGradient id="cc2a2HotAura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FB923C" stopOpacity="0.82" />
            <stop offset="50%" stopColor="#EF4444" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="cc2a2WaveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="48%" stopColor="#FACC15" />
            <stop offset="100%" stopColor="#FF4D6D" />
          </linearGradient>
          <linearGradient id="cc2a2HeatPlume" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#FB923C" stopOpacity="0.88" />
            <stop offset="55%" stopColor="#FF4D6D" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#FF4D6D" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* CONTINUOUS LAYER: Glowing Luminous Electrons Squeezing Through the Exact Illustrated Bottleneck (y=958) */}
        <g style={{ mixBlendMode: 'screen' }}>
          {ELECTRON_ORBS.map((el) => {
            const raw = ((el.offset + frame * 5.2) % 695) + 18;
            // Visibly compress & slow down inside the real illustrated orange pinch (x=390..565)
            const inPinch = raw > 365 && raw < 565;
            const ex = inPinch
              ? 365 + (raw - 365) * 0.84 + Math.sin(frame * 0.58 + el.phase) * 5
              : raw;
            const pinchFactor =
              raw > 340 && raw < 590
                ? interpolate(Math.abs(raw - 475), [0, 125], [0.22, 1], clampOpts)
                : 1;
            const ey = 958 + el.laneY * pinchFactor + Math.cos(frame * 0.44 + el.phase) * (inPinch ? 4 : 1.5);
            const orbColor = raw > 430 ? (s7HeatOp > 0.3 ? '#FF4D6D' : '#FB923C') : '#38BDF8';
            const orbOp = interpolate(ex, [18, 60, 680, 715], [0, 0.95, 0.95, 0], clampOpts);

            return (
              <g key={`el-${el.id}`} transform={`translate(${ex}, ${ey})`} opacity={orbOp}>
                <circle cx={0} cy={0} r={el.r * 2.1} fill={orbColor} opacity={0.34} />
                <circle cx={0} cy={0} r={el.r} fill={orbColor} />
                <circle cx={0} cy={0} r={el.r * 0.45} fill="#FFFFFF" />
              </g>
            );
          })}
        </g>

        {/* SCENE 5 ACCENT: Crisp Squeeze Chevrons & Subtle Ω Framing the Exact Illustrated Bottleneck */}
        {s5ResistanceOp > 0.02 ? (
          <g opacity={s5ResistanceOp}>
            {/* Top Squeeze Arrow pushing down toward pinch at (475, 905) */}
            <path
              d={`M 442 ${828 + squeezePulse} L 475 ${862 + squeezePulse} L 508 ${828 + squeezePulse}`}
              fill="none"
              stroke="#FF4D6D"
              strokeWidth={8}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Bottom Squeeze Arrow pushing up toward pinch at (475, 1012) */}
            <path
              d={`M 442 ${1088 - squeezePulse} L 475 ${1054 - squeezePulse} L 508 ${1088 - squeezePulse}`}
              fill="none"
              stroke="#FF4D6D"
              strokeWidth={8}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <text
              x={475}
              y={786}
              textAnchor="middle"
              fontFamily={DEFAULT_MONO_FAMILY}
              fontSize={62}
              fontWeight={900}
              fill="#FEF08A"
              style={{ filter: 'drop-shadow(0 4px 0 rgba(12, 8, 36, 0.9))' }}
            >
              Ω
            </text>
          </g>
        ) : null}

        {/* SCENE 6 OVERLAY: Sleek Live Voltage Waveform & Clean 5.0V -> 4.1V Readout Above the Wire */}
        {s6WaveOp > 0.02 ? (
          <g opacity={s6WaveOp}>
            {/* Dashed 5.0V reference horizon */}
            <line
              x1={85}
              y1={665}
              x2={695}
              y2={665}
              stroke="#38BDF8"
              strokeWidth={2.5}
              strokeDasharray="10 12"
              opacity={0.35}
            />
            {/* Glowing Voltage Wave */}
            <path
              d={wavePath}
              fill="none"
              stroke="url(#cc2a2WaveGrad)"
              strokeWidth={22}
              strokeLinecap="round"
              opacity={0.28}
              style={{ mixBlendMode: 'screen' }}
            />
            <path
              d={wavePath}
              fill="none"
              stroke="url(#cc2a2WaveGrad)"
              strokeWidth={8.5}
              strokeLinecap="round"
            />

            {/* Crisp Floating Left 5.0V vs Right Dropping 4.1V ↓ (no clunky dark card boxes!) */}
            <text
              x={185}
              y={548}
              textAnchor="middle"
              fontFamily={DEFAULT_MONO_FAMILY}
              fontSize={58}
              fontWeight={900}
              fill="#38BDF8"
              direction="ltr"
              unicodeBidi="isolate"
              style={{ filter: 'drop-shadow(0 4px 0 rgba(10, 8, 32, 0.92))' }}
            >
              5.0V
            </text>
            <path
              d="M 295 530 L 455 530 M 434 512 L 458 530 L 434 548"
              fill="none"
              stroke="#FACC15"
              strokeWidth={7}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.85}
            />
            <text
              x={590}
              y={548}
              textAnchor="middle"
              fontFamily={DEFAULT_MONO_FAMILY}
              fontSize={58}
              fontWeight={900}
              fill="#FF4D6D"
              direction="ltr"
              unicodeBidi="isolate"
              style={{ filter: 'drop-shadow(0 4px 0 rgba(10, 8, 32, 0.92))' }}
            >
              {`${rightVolt}V ↓`}
            </text>
          </g>
        ) : null}

        {/* SCENE 7 OVERLAY: Radiant Thermal Aura & Wavy Heat Plumes Escaping Directly Off the Hot Wire */}
        {s7HeatOp > 0.02 ? (
          <g opacity={s7HeatOp}>
            {/* Screen-blended intensifying thermal glow hugging the real illustrated bottleneck */}
            <ellipse
              cx={475}
              cy={958}
              rx={275}
              ry={148}
              fill="url(#cc2a2HotAura)"
              opacity={heatPulse}
              style={{ mixBlendMode: 'screen' }}
            />

            {/* Translucent Rising Wavy Heat Shimmer Ribbons escaping BEFORE reaching the battery */}
            {HEAT_PLUMES.map((pl, idx) => {
              const cycle = ((frame * pl.speed + pl.phase) % 130) / 130;
              const baseY = 918 - cycle * 435;
              const op = interpolate(cycle, [0, 0.16, 0.72, 1], [0, 0.85, 0.55, 0], clampOpts);
              return (
                <path
                  key={`plume-${idx}`}
                  d={`M ${pl.x} ${baseY + 88} Q ${pl.x - pl.amp} ${baseY + 44} ${pl.x} ${baseY} T ${pl.x} ${baseY - 78}`}
                  fill="none"
                  stroke="url(#cc2a2HeatPlume)"
                  strokeWidth={7.5}
                  strokeLinecap="round"
                  opacity={op}
                  style={{ mixBlendMode: 'screen' }}
                />
              );
            })}

            {/* Rising Glowing Micro-Embers */}
            {EMBER_SPARKS.map((em, idx) => {
              const cycle = ((frame * em.speed + em.phase) % 140) / 140;
              const ey = 925 - cycle * 490;
              const ex = em.x + Math.sin(cycle * 10 + idx) * 24;
              const op = interpolate(cycle, [0, 0.15, 0.8, 1], [0, 0.95, 0.6, 0], clampOpts);
              return (
                <circle
                  key={`emb-${idx}`}
                  cx={ex}
                  cy={ey}
                  r={em.r * (1 - cycle * 0.45)}
                  fill={idx % 2 === 0 ? '#FEF08A' : '#FB923C'}
                  opacity={op}
                  style={{ mixBlendMode: 'screen' }}
                />
              );
            })}

            {/* Subtle Stalled Flicker Glow Directly on the Real Illustrated Battery Charge Bar */}
            <rect
              x={764}
              y={1144}
              width={172}
              height={56}
              rx={16}
              fill="#F59E0B"
              opacity={batteryFlicker}
              style={{ mixBlendMode: 'screen' }}
            />
          </g>
        ) : null}
      </svg>
    </HybridPlateLayer>
  );
};
