import React from 'react';
import { Easing, interpolate, interpolateColors, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_FONT_FAMILY, DEFAULT_MONO_FAMILY, clamp, seededRandom } from '../../../engine';
import {
  PopBurst,
  PuppetActor,
  VibrantKurzgesagtWorld,
  clampOpts,
  overlaySvgStyle,
  squashFromSpring,
} from '../shared';
import { CUES, SPRITES } from '../timings';

const S5_DUR = CUES.s6Start - CUES.s5Start; // 90f
const S6_DUR = CUES.s7Start - CUES.s6Start; // 90f
const ACT2_DUR = CUES.s8Start - CUES.s5Start; // 300f

const ELECTRON_CROWD = Array.from({ length: 10 }, (_, i) => ({
  id: i,
  offset: i * 96,
  laneY: (seededRandom(901 + i * 19) - 0.5) * 140,
  size: 96 + seededRandom(937 + i * 13) * 20,
  phase: seededRandom(977 + i * 17) * Math.PI * 2,
}));

// Flames erupt strictly above the overheated bottleneck BEFORE reaching the battery!
const FLAME_PUFFS = Array.from({ length: 7 }, (_, i) => ({
  x: 195 + i * 64,
  speed: 3.1 + seededRandom(1103 + i * 13) * 1.9,
  phase: seededRandom(1151 + i * 19) * 115,
  size: 130 + seededRandom(1187 + i * 11) * 52,
  rotDir: i % 2 === 0 ? 1 : -1,
}));

/**
 * Act 2 (Frames 570..870, local 0..300f):
 * LIVE COLOR-SHIFTING KURZGESAGT ELECTRON HIGHWAY -> RESISTANCE CUE -> VOLTAGE DROP -> DOCKED SHIVERING BATTERY!
 * Fixes:
 * - Crisp "مقاومت بالا!" + Ohm warning cue in S5
 * - Traffic barriers nestled cleanly inside the bottleneck ledges while electrons squeeze between them
 * - Highway pipe terminates cleanly into a glowing socket docked to the left side of batteryCute (zero pipe poking out behind!)
 */
export const Act2_ResistanceAndHeat: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const topColor = interpolateColors(frame, [0, S5_DUR, S5_DUR + S6_DUR, ACT2_DUR], ['#0369A1', '#0F766E', '#B45309', '#9F1239']);
  const midColor = interpolateColors(frame, [0, S5_DUR, S5_DUR + S6_DUR, ACT2_DUR], ['#0EA5E9', '#0284C7', '#EA580C', '#E11D48']);
  const botColor = interpolateColors(frame, [0, S5_DUR, S5_DUR + S6_DUR, ACT2_DUR], ['#0C4A6E', '#134E4A', '#7C2D12', '#4C0519']);
  const haloColor = interpolateColors(frame, [0, S5_DUR + S6_DUR, ACT2_DUR], ['#7DD3FC', '#FACC15', '#FDA4AF']);

  const barrierPop = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 9, stiffness: 180 } });
  const barrierSq = squashFromSpring(barrierPop, 0.25);

  // Scene 5 Resistance Cue (fades out cleanly before S6 voltage wave enters)
  const s5LabelPop = spring({ frame: Math.max(0, frame - 10), fps, config: { damping: 10, stiffness: 190 } });
  const s5LabelOp = interpolate(frame, [S5_DUR - 10, S5_DUR + 4], [1, 0], clampOpts);

  // Scene 6: Live Voltage Wave & 5.0V -> 4.1V Drop
  const s6Local = clamp(frame - S5_DUR, 0, S6_DUR);
  const s6Op = interpolate(frame, [S5_DUR - 4, S5_DUR + 12, S5_DUR + S6_DUR - 6, S5_DUR + S6_DUR + 12], [0, 1, 1, 0], clampOpts);
  const dropProg = interpolate(s6Local, [6, 62], [0, 1], {
    ...clampOpts,
    easing: Easing.inOut(Easing.cubic),
  });
  const rightVolt = (5.0 - dropProg * 0.9).toFixed(1);

  const wavePoints: string[] = [];
  for (let i = 0; i <= 54; i++) {
    const t = i / 54;
    const wx = 85 + t * 845;
    const amp = interpolate(t, [0, 0.38, 0.68, 1], [74, 70, 22, 15], clampOpts);
    const sag = interpolate(t, [0, 0.4, 0.72, 1], [620, 625, 700, 718], clampOpts);
    const wy = sag + Math.sin(t * 22 - frame * 0.36) * amp;
    wavePoints.push(`${i === 0 ? 'M' : 'L'} ${wx.toFixed(1)} ${wy.toFixed(1)}`);
  }
  const wavePath = wavePoints.join(' ');

  // Scene 7: Cute Worried Battery Bounces In & Docks Directly to the Terminated Pipe End!
  const s7Start = S5_DUR + S6_DUR; // 180f
  const s7Local = Math.max(0, frame - s7Start);
  const s7Op = interpolate(frame, [s7Start - 6, s7Start + 14], [0, 1], clampOpts);
  const batEnter = spring({ frame: s7Local, fps, config: { damping: 9, stiffness: 165 } });
  const batSq = squashFromSpring(batEnter, 0.26);
  const batShiver = Math.sin(s7Local * 1.1) * 4.5;
  const batTilt = Math.cos(s7Local * 0.85) * 3.5;

  // Smoothly retract the pipe's right end from off-screen (1140) to docked socket x=712 as battery enters!
  const pipeShiftX = interpolate(batEnter, [0, 1], [0, -115]);
  const pipeRightEnd = interpolate(batEnter, [0, 1], [1140, 828]); // in translated space -> world x = 828 - 115 = 713!
  const camScale = interpolate(frame, [0, S5_DUR, s7Start, ACT2_DUR], [1.01, 1.07, 1.02, 1.06], clampOpts);
  const heatShake = s7Local > 8 ? Math.sin(s7Local * 1.3) * 2.2 : 0;

  return (
    <VibrantKurzgesagtWorld
      palette={{
        top: topColor,
        mid: midColor,
        bottom: botColor,
        halo: haloColor,
        sunbeam: '#FEF08A',
        moteColor: '#FEF08A',
      }}
      frame={frame + CUES.s5Start}
      cameraScale={camScale}
      shake={heatShake}
      showSunbeams
    >
      {/* LAYER A: Multi-Lane Kurzgesagt Electron Highway Terminating Cleanly into Battery Socket in S7 */}
      <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, zIndex: 6 }}>
        <defs>
          <linearGradient id="cc2a2RoadFill" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0F172A" />
            <stop offset="48%" stopColor={s7Op > 0.2 ? '#7F1D1D' : '#1E293B'} />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
          <linearGradient id="cc2a2WaveStroke" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="48%" stopColor="#FEF08A" />
            <stop offset="100%" stopColor="#FF4D6D" />
          </linearGradient>
        </defs>

        <g transform={`translate(${pipeShiftX}, 0)`}>
          {/* Highway Tunnel Path — right boundary smoothly meets battery socket (zero poking past battery!) */}
          <path
            d={`M -60 805 L 330 805 C 405 805, 435 908, 495 908 L 625 908 C 685 908, 715 805, 790 805 L ${pipeRightEnd} 805 L ${pipeRightEnd} 1135 L 790 1135 C 715 1135, 685 1032, 625 1032 L 495 1032 C 435 1032, 405 1135, 330 1135 L -60 1135 Z`}
            fill="url(#cc2a2RoadFill)"
            stroke={s7Op > 0.3 ? '#FB923C' : '#38BDF8'}
            strokeWidth={12}
          />
          {/* Animated Flowing Highway Center Dashes (trimmed cleanly to pipeRightEnd!) */}
          <line
            x1={-40}
            y1={970}
            x2={pipeRightEnd - 12}
            y2={970}
            stroke="#FEF08A"
            strokeWidth={7}
            strokeDasharray="26 24"
            strokeDashoffset={-frame * 6}
            opacity={0.55}
          />
          {/* Clean Metallic Docking Collar where Pipe Connects to the Left Side of the Battery */}
          {s7Op > 0.05 ? (
            <g opacity={s7Op}>
              <rect
                x={pipeRightEnd - 22}
                y={845}
                width={42}
                height={250}
                rx={14}
                fill="#1E293B"
                stroke="#FB923C"
                strokeWidth={7}
              />
              <rect x={pipeRightEnd - 8} y={890} width={14} height={160} rx={7} fill="#FEF08A" opacity={0.85} />
            </g>
          ) : null}

          {/* Glowing Hot Center Rim when Overheating */}
          {s7Op > 0.05 ? (
            <ellipse
              cx={555}
              cy={970}
              rx={210}
              ry={88}
              fill="#FB923C"
              opacity={0.36 * s7Op * (0.75 + 0.25 * Math.sin(frame * 0.28))}
            />
          ) : null}
        </g>

        {/* S5: Instant Resistance Cue ("مقاومت بالا!" + Ohm badge) before S6 Voltage Wave */}
        {s5LabelOp > 0.02 ? (
          <g
            transform={`translate(520, 560) scale(${clamp(s5LabelPop, 0, 1.08)})`}
            opacity={s5LabelOp}
          >
            <circle cx={-165} cy={-10} r={42} fill="#9F1239" stroke="#FEF08A" strokeWidth={6} />
            <text
              x={-165}
              y={8}
              textAnchor="middle"
              fontFamily={DEFAULT_MONO_FAMILY}
              fontSize={48}
              fontWeight={900}
              fill="#FEF08A"
            >
              Ω
            </text>
            <text
              x={45}
              y={10}
              textAnchor="middle"
              fontFamily={DEFAULT_FONT_FAMILY}
              fontSize={58}
              fontWeight={900}
              fill="#FEF08A"
              style={{ filter: 'drop-shadow(0 5px 0 rgba(12, 16, 48, 0.92))' }}
            >
              مقاومت بالا!
            </text>
          </g>
        ) : null}

        {/* S6: Bold Live Voltage Wave & 5.0V -> 4.1V Readouts */}
        {s6Op > 0.02 ? (
          <g opacity={s6Op}>
            <line
              x1={85}
              y1={620}
              x2={930}
              y2={620}
              stroke="#FFFFFF"
              strokeWidth={3}
              strokeDasharray="12 14"
              opacity={0.35}
            />
            <path
              d={wavePath}
              fill="none"
              stroke="url(#cc2a2WaveStroke)"
              strokeWidth={24}
              strokeLinecap="round"
              opacity={0.28}
            />
            <path
              d={wavePath}
              fill="none"
              stroke="url(#cc2a2WaveStroke)"
              strokeWidth={10}
              strokeLinecap="round"
            />
            <text
              x={215}
              y={510}
              textAnchor="middle"
              fontFamily={DEFAULT_MONO_FAMILY}
              fontSize={66}
              fontWeight={900}
              fill="#BAE6FD"
              direction="ltr"
              unicodeBidi="isolate"
              style={{ filter: 'drop-shadow(0 5px 0 rgba(12, 16, 48, 0.9))' }}
            >
              5.0V
            </text>
            <path
              d="M 375 488 L 620 488 M 592 466 L 626 488 L 592 510"
              fill="none"
              stroke="#FEF08A"
              strokeWidth={9}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <text
              x={785}
              y={510}
              textAnchor="middle"
              fontFamily={DEFAULT_MONO_FAMILY}
              fontSize={66}
              fontWeight={900}
              fill="#FEF08A"
              direction="ltr"
              unicodeBidi="isolate"
              style={{ filter: 'drop-shadow(0 5px 0 rgba(120, 12, 34, 0.95))' }}
            >
              {`${rightVolt}V ↓`}
            </text>
          </g>
        ) : null}
      </svg>

      {/* EMBEDDED TRAFFIC BARRIERS: Nestled neatly onto the upper & lower bottleneck ledges (electrons funnel between them!) */}
      <PuppetActor
        src={SPRITES.trafficBarrier}
        x={560 + pipeShiftX}
        y={848 + Math.sin(frame * 0.22) * 3}
        size={156}
        scaleX={barrierSq.sx}
        scaleY={barrierSq.sy}
        rotate={-3}
        zIndex={15}
      />
      <PuppetActor
        src={SPRITES.trafficBarrier}
        x={560 + pipeShiftX}
        y={1094 - Math.sin(frame * 0.22) * 3}
        size={156}
        scaleX={barrierSq.sx}
        scaleY={barrierSq.sy}
        rotate={3}
        zIndex={15}
      />

      {/* LIVE ELECTRON PUPPET CROWD: Funneling cleanly THROUGH the narrow bottleneck lane between the barriers! */}
      {ELECTRON_CROWD.map((el) => {
        const raw = ((el.offset + frame * 7.2) % 960) - 40;
        const inJam = raw > 315 && raw < 660;
        const ex =
          (inJam
            ? 315 + (raw - 315) * 0.72 + Math.sin(frame * 0.65 + el.phase) * 8
            : raw >= 660
              ? 563 + (raw - 660) * 1.15
              : raw) + pipeShiftX;
        // Squeeze strictly into the center lane (y = 970 ± 26) inside the choke so electrons never pass over barriers!
        const squeeze = inJam ? 0.16 : 0.82;
        const ey = 970 + el.laneY * squeeze + Math.cos(frame * 0.48 + el.phase) * (inJam ? 8 : 5);
        const isHot = raw > 365 || s7Op > 0.45;
        const squishX = inJam ? 0.84 + Math.sin(frame * 0.7 + el.phase) * 0.09 : 1.06;
        const squishY = inJam ? 1.15 - Math.sin(frame * 0.7 + el.phase) * 0.09 : 0.94;
        const rightCutoff = s7Op > 0.2 ? 660 : 980;
        const op = interpolate(ex, [-50, 20, rightCutoff, rightCutoff + 55], [0, 1, 1, 0], clampOpts);

        return (
          <PuppetActor
            key={`ep-${el.id}`}
            src={isHot ? SPRITES.electronHot : SPRITES.electronHappy}
            x={ex}
            y={ey}
            size={el.size}
            scaleX={squishX}
            scaleY={squishY}
            rotate={Math.sin(frame * 0.28 + el.phase) * (inJam ? 14 : 6)}
            opacity={op}
            shadowOffsetY={8}
            zIndex={12}
          />
        );
      })}

      {/* SCENE 7: Stylized Kurzgesagt Flame-and-Steam Puppets Erupting strictly BEFORE the Battery! */}
      {s7Op > 0.02
        ? FLAME_PUFFS.map((fl, idx) => {
            const cycle = ((s7Local * fl.speed + fl.phase) % 115) / 115;
            const fy = 890 - cycle * 440;
            const fx = fl.x + Math.sin(cycle * 9 + idx) * 24;
            const op = interpolate(cycle, [0, 0.14, 0.72, 1], [0, 1, 0.85, 0], clampOpts) * s7Op;
            const sc = interpolate(cycle, [0, 0.35, 1], [0.55, 1.15, 0.62], clampOpts);
            return (
              <PuppetActor
                key={`flp-${idx}`}
                src={SPRITES.flameCloud}
                x={fx}
                y={fy}
                size={fl.size}
                scaleX={sc}
                scaleY={sc * 1.08}
                rotate={fl.rotDir * cycle * 26}
                opacity={op}
                shadowOffsetY={0}
                glowColor="rgba(251, 146, 60, 0.45)"
                zIndex={16}
              />
            );
          })
        : null}

      {/* SCENE 7: Adorable Worried Smartphone Battery Docked Cleanly to the Pipe Collar (zero pipe sticking past it!) */}
      {s7Local > 0 ? (
        <PuppetActor
          src={SPRITES.batteryCute}
          x={interpolate(batEnter, [0, 1], [1220, 825]) + batShiver}
          y={970 + Math.sin(s7Local * 0.16) * 7}
          size={395}
          scaleX={batSq.sx}
          scaleY={batSq.sy}
          rotate={batTilt}
          opacity={clamp(batEnter * 1.5, 0, 1)}
          glowColor="rgba(56, 189, 248, 0.3)"
          zIndex={17}
        />
      ) : null}

      <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, zIndex: 22 }}>
        <PopBurst x={555} y={970} localFrame={frame - 10} color="#FB923C" secondary="#FEF08A" radius={165} />
        <PopBurst x={825} y={970} localFrame={s7Local - 12} color="#FACC15" secondary="#38BDF8" radius={150} />
      </svg>
    </VibrantKurzgesagtWorld>
  );
};
