import React from 'react';
import { Easing, interpolate, interpolateColors, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_MONO_FAMILY, clamp } from '../../../engine';
import {
  PopBurst,
  PuppetActor,
  VibrantKurzgesagtWorld,
  clampOpts,
  overlaySvgStyle,
  squashFromSpring,
} from '../shared';
import { CUES, SPRITES } from '../timings';

const S8_DUR = CUES.s9Start - CUES.s8Start; // 120f
const S9_DUR = CUES.s10Start - CUES.s9Start; // 240f
const WORLD3_DUR = S8_DUR + S9_DUR; // 360f

const S10_DUR = CUES.s11Start - CUES.s10Start; // 240f
const S11_DUR = CUES.s12Start - CUES.s11Start; // 60f
const S12_DUR = CUES.s13Start - CUES.s12Start; // 90f

const PALETTE_SKY_NEGOTIATION = {
  top: '#0369A1',
  mid: '#0EA5E9',
  bottom: '#0C4A6E',
  halo: '#BAE6FD',
  sunbeam: '#FEF08A',
  moteColor: '#FEF08A',
};

// Exact 20 Kurzgesagt PCB traces branching straight out from the 5x4 pins of emarkerChip centered at (540, 915)!
const PIN_OFFSETS = [-88, -44, 0, 44, 88] as const;

interface PcbTrace {
  id: string;
  side: 0 | 1 | 2 | 3; // 0=top, 1=right, 2=bottom, 3=left
  d: string;
  viaX: number;
  viaY: number;
  length: number;
}

const buildKurzgesagtTraces = (): PcbTrace[] => {
  const cx = 540;
  const cy = 915;
  const padDist = 148;
  const traces: PcbTrace[] = [];

  // Top 5 pins -> upward fan with crisp 45-degree Kurzgesagt elbows
  PIN_OFFSETS.forEach((off, i) => {
    const sx = cx + off;
    const sy = cy - padDist;
    const midY = sy - 110 - Math.abs(i - 2) * 32;
    const ex = sx + (i - 2) * 84;
    const ey = midY - 220;
    traces.push({
      id: `pt-t-${i}`,
      side: 0,
      d: `M ${sx} ${sy} L ${sx} ${midY} L ${ex} ${midY - Math.abs(ex - sx) * 0.65} L ${ex} ${ey}`,
      viaX: ex,
      viaY: ey,
      length: 520,
    });
  });

  // Bottom 5 pins -> downward fan
  PIN_OFFSETS.forEach((off, i) => {
    const sx = cx + off;
    const sy = cy + padDist;
    const midY = sy + 110 + Math.abs(i - 2) * 32;
    const ex = sx + (i - 2) * 84;
    const ey = midY + 230;
    traces.push({
      id: `pt-b-${i}`,
      side: 2,
      d: `M ${sx} ${sy} L ${sx} ${midY} L ${ex} ${midY + Math.abs(ex - sx) * 0.65} L ${ex} ${ey}`,
      viaX: ex,
      viaY: ey,
      length: 520,
    });
  });

  // Left 5 pins -> leftward fan
  PIN_OFFSETS.forEach((off, i) => {
    const sx = cx - padDist;
    const sy = cy + off;
    const midX = sx - 96 - Math.abs(i - 2) * 24;
    const ey = sy + (i - 2) * 86;
    const ex = 48;
    traces.push({
      id: `pt-l-${i}`,
      side: 3,
      d: `M ${sx} ${sy} L ${midX} ${sy} L ${midX - Math.abs(ey - sy) * 0.6} ${ey} L ${ex} ${ey}`,
      viaX: ex,
      viaY: ey,
      length: 440,
    });
  });

  // Right 5 pins -> rightward fan
  PIN_OFFSETS.forEach((off, i) => {
    const sx = cx + padDist;
    const sy = cy + off;
    const midX = sx + 96 + Math.abs(i - 2) * 24;
    const ey = sy + (i - 2) * 86;
    const ex = 1032;
    traces.push({
      id: `pt-r-${i}`,
      side: 1,
      d: `M ${sx} ${sy} L ${midX} ${sy} L ${midX + Math.abs(ey - sy) * 0.6} ${ey} L ${ex} ${ey}`,
      viaX: ex,
      viaY: ey,
      length: 440,
    });
  });

  return traces;
};

const PCB_TRACES = buildKurzgesagtTraces();

// Cute decorative flat-shaded Kurzgesagt PCB capacitors & micro-nodes framing the board
const PCB_COMPONENTS = [
  { x: 170, y: 455, w: 68, h: 34, color: '#F59E0B', rim: '#FEF08A' },
  { x: 865, y: 465, w: 68, h: 34, color: '#0EA5E9', rim: '#BAE6FD' },
  { x: 145, y: 1295, w: 72, h: 36, color: '#38BDF8', rim: '#E0F2FE' },
  { x: 860, y: 1285, w: 72, h: 36, color: '#F59E0B', rim: '#FEF08A' },
  { x: 225, y: 610, w: 46, h: 46, color: '#1E1B4B', rim: '#34D399' },
  { x: 810, y: 610, w: 46, h: 46, color: '#1E1B4B', rim: '#34D399' },
];

/**
 * Scenes 8 & 9 (local 0..360f): Bright Sky-Blue Kurzgesagt World!
 * Fixes:
 * - S8: Seamless matching turquoise-and-gold curved vector cord extending off the USB-C head's diagonal top-right stub!
 * - S9: Cable routes cleanly into the BOTTOM charging port of smartphone + 3 progressive storytelling beats across all 8 seconds!
 */
const World3NegotiationStage: React.FC<{ localFrame: number; fps: number }> = ({
  localFrame,
  fps,
}) => {
  const s9Local = Math.max(0, localFrame - S8_DUR);
  const s8Out = interpolate(localFrame, [S8_DUR - 10, S8_DUR + 10], [1, 0], clampOpts);

  // S8: Giant USB-C Plug Head entering with seamless vector cable tail!
  const plugEnter = spring({ frame: localFrame, fps, config: { damping: 10, stiffness: 165 } });
  const plugSq = squashFromSpring(plugEnter, 0.22);
  const plugBobY = Math.sin(localFrame * 0.12) * 11;
  const plugRot = interpolate(plugEnter, [0, 1], [-18, 0]) + Math.sin(localFrame * 0.09) * 3.5;
  const plugCx = 495;
  const plugCy = 940 + plugBobY;
  const plugSize = 570;

  // Compute exact rotated world coordinate of usbc_head's top-right cable stub (rel +0.40, -0.34 of size)
  const plugRad = (plugRot * Math.PI) / 180;
  const relStubX = plugSize * 0.39 * plugSq.sx;
  const relStubY = -plugSize * 0.32 * plugSq.sy;
  const stubX = plugCx + relStubX * Math.cos(plugRad) - relStubY * Math.sin(plugRad);
  const stubY = plugCy + relStubX * Math.sin(plugRad) + relStubY * Math.cos(plugRad);
  const s8TailD = `M ${stubX} ${stubY} C ${stubX + 175} ${stubY - 125}, ${980} ${540 + plugBobY * 0.3}, ${1165} ${425}`;

  const xrayP = interpolate(localFrame, [26, 78], [0, 1], {
    ...clampOpts,
    easing: Easing.inOut(Easing.cubic),
  });
  const scanX = interpolate(xrayP, [0, 1], [190, 820]);
  const miniChipOp = interpolate(localFrame, [34, 56], [0, 1], clampOpts) * s8Out;

  // S9: 3 Progressive Visual Beats over 240 frames (8 seconds)!
  // Beat 1 (0..72f): Raw power blocked by playful pause shield -> phones don't charge blindly!
  // Beat 2 (72..158f): Active negotiation: 5V? -> 9V? -> 20V / 5A? with animated talking leans & zipping packets!
  // Beat 3 (158..240f): Phone replies OK ✓ at 4.2 ms -> both leap joyfully & emerald fast-charge surges into bottom port!
  const charEnter = spring({ frame: s9Local, fps, config: { damping: 10, stiffness: 160 } });
  const charSq = squashFromSpring(charEnter, 0.25);

  const pauseShieldPop = spring({ frame: Math.max(0, s9Local - 14), fps, config: { damping: 9, stiffness: 210 } });
  const pauseShieldOut = interpolate(s9Local, [60, 74], [1, 0], clampOpts);

  const adapterTalk =
    (s9Local >= 72 && s9Local <= 112) || (s9Local >= 116 && s9Local <= 154)
      ? Math.sin(((s9Local - 72) / 13) * Math.PI * 2) * 14
      : 0;
  const phoneTalk =
    s9Local >= 154 && s9Local <= 194 ? Math.sin(((s9Local - 154) / 14) * Math.PI * 2) * 14 : 0;
  const agreed = s9Local >= 158;
  const agreeJump =
    s9Local >= 158 && s9Local <= 182 ? Math.sin(((s9Local - 158) / 24) * Math.PI) * -48 : 0;

  const adapterX = interpolate(charEnter, [0, 1], [-260, 232]);
  const adapterY = 905 + Math.sin(s9Local * 0.12) * 8 - Math.abs(adapterTalk) * 0.55 + agreeJump;
  const adapterRot = 3 + adapterTalk * 0.45 + (agreed ? -6 : 0);

  const phoneX = interpolate(charEnter, [0, 1], [1340, 792]);
  const phoneY = 855 + Math.cos(s9Local * 0.12) * 8 - Math.abs(phoneTalk) * 0.55 + agreeJump;
  const phoneRot = -3 - phoneTalk * 0.45 + (agreed ? 6 : 0);

  // Cable connects cleanly from Adapter's USB-C mouth (adapterX+106, adapterY+8) DOWN & UP into Smartphone's BOTTOM port (phoneX, phoneY+172)!
  const p0 = { x: adapterX + 106, y: adapterY + 8 };
  const p3 = { x: phoneX, y: phoneY + 174 };
  const sagY = 1235 + Math.sin(s9Local * 0.14) * 15;
  const p1 = { x: adapterX + 275, y: sagY };
  const p2 = { x: phoneX, y: sagY + 40 };
  const cableD = `M ${p0.x} ${p0.y} C ${p1.x} ${p1.y}, ${p2.x} ${p2.y}, ${p3.x} ${p3.y}`;

  const sampleCable = (t: number) => {
    const inv = 1 - t;
    return {
      x: inv ** 3 * p0.x + 3 * inv ** 2 * t * p1.x + 3 * inv * t ** 2 * p2.x + t ** 3 * p3.x,
      y: inv ** 3 * p0.y + 3 * inv ** 2 * t * p1.y + 3 * inv * t ** 2 * p2.y + t ** 3 * p3.y,
    };
  };

  const bubble1Pop = spring({ frame: Math.max(0, s9Local - 72), fps, config: { damping: 10, stiffness: 205 } });
  const bubble1Upgrade = s9Local >= 114;
  const bubble1Bump =
    s9Local >= 114 && s9Local <= 128 ? 1 + Math.sin(((s9Local - 114) / 14) * Math.PI) * 0.14 : 1;
  const bubble2Pop = spring({ frame: Math.max(0, s9Local - 158), fps, config: { damping: 10, stiffness: 205 } });
  const msVal = interpolate(s9Local, [70, 158], [0.0, 4.2], clampOpts).toFixed(1);

  return (
    <VibrantKurzgesagtWorld
      palette={PALETTE_SKY_NEGOTIATION}
      frame={localFrame + CUES.s8Start}
      cameraScale={1.02 + interpolate(localFrame, [0, WORLD3_DUR], [0, 0.05], clampOpts)}
      showClouds
      showSunbeams
    >
      {/* SCENE 8: Bold Macro USB-C Head + Seamless Extending Vector Cable Tail + X-Ray Sweep */}
      {s8Out > 0.01 ? (
        <div style={{ position: 'absolute', inset: 0, opacity: s8Out }}>
          {/* Seamless Matching Turquoise & Gold Vector Cable continuing out to top-right frame edge! */}
          <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, zIndex: 8 }}>
            <path d={s8TailD} fill="none" stroke="#0B1340" strokeWidth={58} strokeLinecap="round" opacity={0.35} />
            <path d={s8TailD} fill="none" stroke="#0E7490" strokeWidth={46} strokeLinecap="round" />
            <path d={s8TailD} fill="none" stroke="#22D3EE" strokeWidth={16} strokeLinecap="round" opacity={0.75} />
          </svg>

          <PuppetActor
            src={SPRITES.usbcHead}
            x={plugCx}
            y={plugCy}
            size={plugSize}
            scaleX={plugSq.sx}
            scaleY={plugSq.sy}
            rotate={plugRot}
            glowColor="rgba(56, 189, 248, 0.4)"
            zIndex={10}
          />

          <PuppetActor
            src={SPRITES.emarkerChip}
            x={518}
            y={924 + plugBobY}
            size={165}
            scaleX={0.9 + Math.sin(localFrame * 0.25) * 0.06}
            scaleY={0.9 + Math.sin(localFrame * 0.25) * 0.06}
            rotate={-26}
            opacity={miniChipOp * 0.94}
            shadowOffsetY={0}
            glowColor="rgba(250, 204, 21, 0.85)"
            zIndex={14}
          />

          <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, zIndex: 16 }}>
            {xrayP > 0.01 && xrayP < 0.98 ? (
              <g>
                <line x1={scanX} y1={590} x2={scanX} y2={1270} stroke="#FEF08A" strokeWidth={24} opacity={0.32} />
                <line x1={scanX} y1={590} x2={scanX} y2={1270} stroke="#FFFFFF" strokeWidth={6} />
              </g>
            ) : null}
            <g transform={`translate(518, ${924 + plugBobY}) rotate(${localFrame * 1.4})`} opacity={miniChipOp}>
              <circle cx={0} cy={0} r={142} fill="none" stroke="#FEF08A" strokeWidth={6} strokeDasharray="24 16" />
            </g>
            <PopBurst x={518} y={924} localFrame={localFrame - 42} color="#FEF08A" secondary="#FFFFFF" radius={170} />
          </svg>
        </div>
      ) : null}

      {/* SCENE 9: Expressive Wall Adapter & Smartphone Negotiating Through a Real Bottom-Port Cable! */}
      {localFrame >= S8_DUR - 4 ? (
        <div style={{ position: 'absolute', inset: 0, opacity: clamp(charEnter * 1.6, 0, 1) }}>
          <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, zIndex: 9 }}>
            {/* Live Flexing Cable terminating cleanly UP into Smartphone's Bottom Port */}
            <path d={cableD} fill="none" stroke="#0F172A" strokeWidth={30} strokeLinecap="round" opacity={0.35} />
            <path d={cableD} fill="none" stroke="#1E3A8A" strokeWidth={22} strokeLinecap="round" />
            <path
              d={cableD}
              fill="none"
              stroke={agreed ? '#34D399' : s9Local >= 72 ? '#7DD3FC' : '#FDBA74'}
              strokeWidth={9}
              strokeDasharray="18 16"
              strokeDashoffset={s9Local >= 72 ? -s9Local * (agreed ? 10 : 7) : 0}
              strokeLinecap="round"
            />

            {/* Crisp USB-C Plug Boot seated flush into the Bottom Center of Smartphone! */}
            <g transform={`translate(${p3.x}, ${p3.y})`}>
              <rect x={-18} y={-8} width={36} height={36} rx={8} fill="#1E293B" stroke="#FACC15" strokeWidth={4} />
              <rect x={-8} y={24} width={16} height={14} rx={5} fill="#475569" />
            </g>

            {/* Beat 1 (0..72f): Playful Pause/Hold Shield showing phones don't accept raw un-negotiated power! */}
            {pauseShieldOut > 0.02 ? (
              <g
                transform={`translate(${sampleCable(0.52).x}, ${sampleCable(0.52).y - 12}) scale(${clamp(pauseShieldPop, 0, 1.12)})`}
                opacity={pauseShieldOut}
              >
                <circle cx={0} cy={0} r={54} fill="#9F1239" stroke="#FEF08A" strokeWidth={7} />
                <rect x={-18} y={-22} width={13} height={44} rx={6} fill="#FFFFFF" />
                <rect x={5} y={-22} width={13} height={44} rx={6} fill="#FFFFFF" />
              </g>
            ) : null}

            {/* Beats 2 & 3 (72..240f): Bidirectional Negotiation Data Orbs -> Fast-Charge Power Surge! */}
            {s9Local >= 72
              ? [0, 1, 2].map((pIdx) => {
                  const speed = agreed ? 0.042 : 0.028;
                  const fwd = sampleCable((s9Local * speed + pIdx * 0.33) % 1);
                  const back = sampleCable(1 - ((s9Local * 0.028 + pIdx * 0.33 + 0.16) % 1));
                  return (
                    <g key={`np-${pIdx}`}>
                      <circle
                        cx={fwd.x}
                        cy={fwd.y}
                        r={agreed ? 20 : 17}
                        fill={agreed ? '#A7F3D0' : '#FFFFFF'}
                        stroke={agreed ? '#10B981' : '#38BDF8'}
                        strokeWidth={6}
                      />
                      {!agreed ? (
                        <circle cx={back.x} cy={back.y} r={15} fill="#FEF08A" stroke="#F59E0B" strokeWidth={5} />
                      ) : null}
                    </g>
                  );
                })
              : null}
          </svg>

          <PuppetActor
            src={SPRITES.wallAdapter}
            x={adapterX}
            y={adapterY}
            size={355}
            scaleX={charSq.sx}
            scaleY={charSq.sy}
            rotate={adapterRot}
            zIndex={12}
          />

          <PuppetActor
            src={SPRITES.smartphone}
            x={phoneX}
            y={phoneY}
            size={400}
            scaleX={charSq.sx}
            scaleY={charSq.sy}
            rotate={phoneRot}
            glowColor={agreed ? 'rgba(52, 211, 153, 0.55)' : undefined}
            zIndex={12}
          />

          {/* Progressive Millisecond Timer & Dynamic Speech Bubbles */}
          <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, zIndex: 20 }}>
            {s9Local >= 64 ? (
              <text
                x={515}
                y={445}
                textAnchor="middle"
                fontFamily={DEFAULT_MONO_FAMILY}
                fontSize={66}
                fontWeight={900}
                fill={agreed ? '#A7F3D0' : '#FEF08A'}
                direction="ltr"
                unicodeBidi="isolate"
                style={{ filter: 'drop-shadow(0 5px 0 rgba(12, 24, 68, 0.9))' }}
              >
                {`${msVal} ms`}
              </text>
            ) : null}

            {/* Adapter Progressive Speech Bubble: 5V / 9V? -> upgrades to 20V / 5A? */}
            {s9Local >= 70 ? (
              <g transform={`translate(275, 650) scale(${clamp(bubble1Pop, 0, 1.08) * bubble1Bump})`}>
                <rect x={-124} y={-40} width={248} height={80} rx={40} fill="#1E1B4B" stroke="#FEF08A" strokeWidth={5} />
                <polygon points="-24,40 4,40 -14,62" fill="#1E1B4B" />
                <text
                  x={0}
                  y={13}
                  textAnchor="middle"
                  fontFamily={DEFAULT_MONO_FAMILY}
                  fontSize={34}
                  fontWeight={900}
                  fill="#FEF08A"
                  direction="ltr"
                  unicodeBidi="isolate"
                >
                  {bubble1Upgrade ? '20V / 5A?' : '5V → 9V?'}
                </text>
              </g>
            ) : null}

            {/* Phone Agreement Bubble: OK ✓ */}
            {s9Local >= 156 ? (
              <g transform={`translate(755, 590) scale(${clamp(bubble2Pop, 0, 1.08)})`}>
                <rect x={-98} y={-40} width={196} height={80} rx={40} fill="#10B981" stroke="#FFFFFF" strokeWidth={5} />
                <polygon points="8,40 34,40 24,62" fill="#10B981" />
                <text
                  x={0}
                  y={13}
                  textAnchor="middle"
                  fontFamily={DEFAULT_MONO_FAMILY}
                  fontSize={36}
                  fontWeight={900}
                  fill="#FFFFFF"
                  direction="ltr"
                  unicodeBidi="isolate"
                >
                  OK ✓
                </text>
              </g>
            ) : null}

            <PopBurst x={515} y={960} localFrame={s9Local - 158} color="#FEF08A" secondary="#34D399" radius={190} rays={12} />
          </svg>
        </div>
      ) : null}
    </VibrantKurzgesagtWorld>
  );
};

/**
 * Scenes 10, 11, 12 (local 0..390f): UNIFIED VIBRANT KURZGESAGT EMERALD CIRCUIT WORLD!
 * Replaces the old dark semi-realistic PCB photo with a 100% cohesive, flat-shaded Kurzgesagt circuit stage:
 * - 20 exact pin-aligned geometric traces connecting directly to every golden pin of emarkerChip!
 * - Smooth world color shifts: Vivid Emerald (S10) -> Urgent Berry-Rose (S11) -> Caution Ocean-Teal (S12)
 * - 3 progressive visual beats across S10's 8 seconds (Slam -> Pin-by-Pin Verify Scan -> Full 20-Trace Power Surge!)
 */
const World4KurzgesagtCircuitStage: React.FC<{ localFrame: number; fps: number }> = ({
  localFrame,
  fps,
}) => {
  const s11Start = S10_DUR; // 240f
  const s12Start = S10_DUR + S11_DUR; // 300f

  // Smooth Kurzgesagt world palette interpolation across S10 -> S11 -> S12
  const topColor = interpolateColors(
    localFrame,
    [0, s11Start - 6, s11Start + 10, s12Start - 4, s12Start + 12],
    ['#065F46', '#065F46', '#881337', '#881337', '#0C4A6E']
  );
  const midColor = interpolateColors(
    localFrame,
    [0, s11Start - 6, s11Start + 10, s12Start - 4, s12Start + 12],
    ['#10B981', '#059669', '#BE123C', '#BE123C', '#0284C7']
  );
  const botColor = interpolateColors(
    localFrame,
    [0, s11Start - 6, s11Start + 10, s12Start - 4, s12Start + 12],
    ['#064E3B', '#064E3B', '#4C0519', '#4C0519', '#082F49']
  );
  const haloColor = interpolateColors(
    localFrame,
    [0, s11Start, s12Start],
    ['#5EEAD4', '#FDA4AF', '#7DD3FC']
  );

  // S10 Beat 1 (0..75f): Superhero E-Marker Chip slams dead-center onto the 20 golden solder pads at frame 38!
  const dropSpring = spring({
    frame: Math.max(0, localFrame - 12),
    fps,
    config: { damping: 10, stiffness: 165 },
  });
  const chipSq = squashFromSpring(dropSpring, 0.25);
  const chipEject = interpolate(localFrame, [s11Start - 4, s11Start + 16], [0, 1], {
    ...clampOpts,
    easing: Easing.in(Easing.cubic),
  });
  const chipY = interpolate(dropSpring, [0, 1], [310, 915]) - chipEject * 820;
  const chipRot = chipEject * 48;
  const seated = localFrame >= 38 && localFrame < s11Start;

  // S10 Beat 2 (75..150f): Verification sweep & pin-bank activation -> 100W · 5A ✓ badge pops at frame 122!
  const verifyScanY = interpolate(localFrame, [74, 124], [740, 1090], {
    ...clampOpts,
    easing: Easing.inOut(Easing.cubic),
  });
  const verifyScanOp = interpolate(localFrame, [72, 80, 118, 128], [0, 1, 1, 0], clampOpts);
  const verifiedPop = spring({ frame: Math.max(0, localFrame - 122), fps, config: { damping: 10, stiffness: 195 } });
  // S10 Beat 3 (122..240f): Full 20-trace high-speed energy surge + happy electron bursts!
  const powerSurge = localFrame >= 122 && localFrame < s11Start;

  const slamShake =
    (localFrame >= 36 && localFrame <= 48 ? (48 - localFrame) * 1.15 : 0) +
    (localFrame >= s12Start + 26 && localFrame <= s12Start + 38 ? (s12Start + 38 - localFrame) * 1.3 : 0);

  const pulseRing = (Math.max(0, localFrame - 38) % 34) / 34;

  // S11: Bare 20-Pad Empty Socket Flashing Coral X
  const s11Local = Math.max(0, localFrame - s11Start);
  const s11Op =
    interpolate(localFrame, [s11Start + 2, s11Start + 12], [0, 1], clampOpts) *
    interpolate(localFrame, [s12Start - 6, s12Start + 8], [1, 0], clampOpts);
  const xPop = spring({ frame: s11Local, fps, config: { damping: 9, stiffness: 225 } });
  const xFlash = 0.62 + 0.38 * Math.sin(s11Local * 0.5);

  // S12: Speedometer Arc (65W -> 10W) + Chunky Golden Padlock Slam!
  const s12Local = Math.max(0, localFrame - s12Start);
  const s12Op = interpolate(localFrame, [s12Start - 2, s12Start + 12], [0, 1], clampOpts);
  const dropProg = interpolate(s12Local, [6, 44], [0, 1], {
    ...clampOpts,
    easing: Easing.out(Easing.cubic),
  });
  const watts = Math.round(interpolate(dropProg, [0, 1], [65, 10]));
  const needleDeg = interpolate(dropProg, [0, 1], [54, -92]);
  const lockSpring = spring({
    frame: Math.max(0, s12Local - 24),
    fps,
    config: { damping: 9, stiffness: 190 },
  });
  const lockSq = squashFromSpring(lockSpring, 0.28);

  const camScale = interpolate(
    localFrame,
    [0, s11Start, s12Start, s12Start + S12_DUR],
    [1.01, 1.07, 1.11, 1.04],
    clampOpts
  );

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
      frame={localFrame + CUES.s10Start}
      cameraScale={camScale}
      shake={slamShake}
      showSunbeams
    >
      {/* VIBRANT FLAT KURZGESAGT CIRCUIT BOARD LAYER — 20 Exact Pin-Aligned Traces + Golden Pads + Micro-Components */}
      <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, zIndex: 6 }}>
        {/* Crisp Geometric Board Grid Dots */}
        {Array.from({ length: 7 }, (_, r) =>
          Array.from({ length: 5 }, (_, c) => (
            <circle
              key={`gd-${r}-${c}`}
              cx={110 + c * 215}
              cy={280 + r * 215}
              r={5}
              fill="#FFFFFF"
              opacity={0.14}
            />
          ))
        )}

        {/* 20 Exact Pin-to-Edge Kurzgesagt Circuit Traces */}
        {PCB_TRACES.map((tr, idx) => {
          // Sequentially light up each side during Beat 2 (76..122f), then surge full power on Beat 3!
          const sideUnlockFrame = 78 + tr.side * 10;
          const sideLit = seated && localFrame >= sideUnlockFrame;
          const baseStroke = s11Op > 0.2 ? '#FDA4AF' : s12Op > 0.2 ? '#7DD3FC' : '#34D399';
          return (
            <g key={tr.id}>
              {/* Flat dark-teal trace channel */}
              <path
                d={tr.d}
                fill="none"
                stroke="#042F2E"
                strokeWidth={16}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={0.52}
              />
              {/* Crisp flat Kurzgesagt copper-emerald core trace */}
              <path
                d={tr.d}
                fill="none"
                stroke={sideLit ? '#FACC15' : baseStroke}
                strokeWidth={7}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={s11Op > 0.2 || s12Op > 0.2 ? 0.36 : sideLit ? 0.95 : 0.55}
              />
              {/* Animated high-speed energy pulses racing outward along all 20 traces in Beat 2 & 3! */}
              {sideLit ? (
                <path
                  d={tr.d}
                  fill="none"
                  stroke={powerSurge && idx % 2 === 0 ? '#FFFFFF' : '#FEF08A'}
                  strokeWidth={powerSurge ? 9 : 6}
                  strokeDasharray={powerSurge ? '36 74' : '22 88'}
                  strokeDashoffset={-localFrame * (powerSurge ? 11 : 7) - idx * 19}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ) : null}
              {/* Cute Golden PCB Via Ring at trace endpoint */}
              <circle
                cx={tr.viaX}
                cy={tr.viaY}
                r={12}
                fill="#042F2E"
                stroke={sideLit ? '#FEF08A' : '#FACC15'}
                strokeWidth={5}
                opacity={s11Op > 0.2 || s12Op > 0.2 ? 0.45 : 0.92}
              />
            </g>
          );
        })}

        {/* Decorative Flat Kurzgesagt SMD Capacitors & Chips */}
        {PCB_COMPONENTS.map((comp, idx) => (
          <g key={`pcbc-${idx}`} opacity={s12Op > 0.2 ? 0.45 : 0.9}>
            <rect
              x={comp.x - comp.w / 2}
              y={comp.y - comp.h / 2}
              width={comp.w}
              height={comp.h}
              rx={10}
              fill={comp.color}
              stroke={comp.rim}
              strokeWidth={5}
            />
          </g>
        ))}

        {/* Central 20-Pin Golden Solder Socket Pedestal dead-center at (540, 915) */}
        <g transform="translate(540, 915)">
          <rect x={-166} y={-166} width={332} height={332} rx={34} fill="#042F2E" fillOpacity={0.78} stroke="#FACC15" strokeWidth={7} />
          {/* 20 Golden Solder Pads matching exact emarkerChip pin spacing */}
          {PIN_OFFSETS.map((off, i) => (
            <g key={`pad-${i}`}>
              <rect x={off - 9} y={-158} width={18} height={24} rx={5} fill="#FACC15" />
              <rect x={off - 9} y={134} width={18} height={24} rx={5} fill="#FACC15" />
              <rect x={-158} y={off - 9} width={24} height={18} rx={5} fill="#FACC15" />
              <rect x={134} y={off - 9} width={24} height={18} rx={5} fill="#FACC15" />
            </g>
          ))}
        </g>

        {/* S10 Expanding Pulse Rings & Verified 100W · 5A ✓ Badge */}
        {seated ? (
          <g>
            <circle
              cx={540}
              cy={915}
              r={185 + pulseRing * 280}
              fill="none"
              stroke={powerSurge ? '#FEF08A' : '#5EEAD4'}
              strokeWidth={11 * (1 - pulseRing)}
              opacity={(1 - pulseRing) * 0.85}
            />
            {localFrame >= 122 ? (
              <g transform={`translate(540, 525) scale(${clamp(verifiedPop, 0, 1.12)})`}>
                <rect x={-195} y={-44} width={390} height={88} rx={44} fill="#064E3B" stroke="#FEF08A" strokeWidth={6} />
                <text
                  x={0}
                  y={18}
                  textAnchor="middle"
                  fontFamily={DEFAULT_MONO_FAMILY}
                  fontSize={52}
                  fontWeight={900}
                  fill="#FEF08A"
                  direction="ltr"
                  unicodeBidi="isolate"
                >
                  100W · 5A ✓
                </text>
              </g>
            ) : null}
          </g>
        ) : null}
      </svg>

      {/* S10 HERO PUPPET: Transparent Gleaming E-Marker Gatekeeper Chip Seated Perfectly Onto the 20 Solder Pads! */}
      {chipEject < 0.98 ? (
        <PuppetActor
          src={SPRITES.emarkerChip}
          x={540}
          y={chipY}
          size={430}
          scaleX={chipSq.sx}
          scaleY={chipSq.sy}
          rotate={chipRot}
          glowColor={powerSurge ? 'rgba(250, 204, 21, 0.78)' : seated ? 'rgba(52, 211, 153, 0.65)' : 'rgba(250, 204, 21, 0.45)'}
          zIndex={12}
        />
      ) : null}

      {/* S10 Beat 2 Golden Shield Verification Scanner Line */}
      {verifyScanOp > 0.02 ? (
        <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, zIndex: 14, opacity: verifyScanOp }}>
          <line x1={375} y1={verifyScanY} x2={705} y2={verifyScanY} stroke="#FEF08A" strokeWidth={18} strokeLinecap="round" opacity={0.4} />
          <line x1={375} y1={verifyScanY} x2={705} y2={verifyScanY} stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" />
        </svg>
      ) : null}

      {/* S10 Beat 3: Happy Blue Electrons Zipping Outward in Celebration Once E-Marker Verifies 100W! */}
      {powerSurge ? (
        <>
          <PuppetActor
            src={SPRITES.electronHappy}
            x={210 + Math.sin(localFrame * 0.16) * 24}
            y={710 + Math.cos(localFrame * 0.18) * 18}
            size={112}
            rotate={Math.sin(localFrame * 0.2) * 10}
            shadowOffsetY={8}
            zIndex={14}
          />
          <PuppetActor
            src={SPRITES.electronHappy}
            x={855 + Math.cos(localFrame * 0.16) * 24}
            y={1110 + Math.sin(localFrame * 0.18) * 18}
            size={112}
            rotate={-Math.sin(localFrame * 0.2) * 10}
            shadowOffsetY={8}
            zIndex={14}
          />
        </>
      ) : null}

      {/* S11: Bare Empty 20-Pad Socket Flashing Bold Coral Warning X */}
      {s11Op > 0.01 ? (
        <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, opacity: s11Op, zIndex: 14 }}>
          <g transform="translate(540, 915)">
            <rect
              x={-166}
              y={-166}
              width={332}
              height={332}
              rx={34}
              fill="#4C0519"
              fillOpacity={0.55}
              stroke="#FDA4AF"
              strokeWidth={11}
              strokeDasharray="24 16"
            />
            <g transform={`scale(${clamp(xPop, 0, 1.15)})`} opacity={xFlash}>
              <line x1={-84} y1={-84} x2={84} y2={84} stroke="#FEF08A" strokeWidth={28} strokeLinecap="round" />
              <line x1={84} y1={-84} x2={-84} y2={84} stroke="#FEF08A" strokeWidth={28} strokeLinecap="round" />
            </g>
          </g>
        </svg>
      ) : null}

      {/* S12: Vibrant Speedometer Arc (65W -> 10W) + Slamming Golden Padlock Puppet! */}
      {s12Op > 0.01 ? (
        <div style={{ position: 'absolute', inset: 0, opacity: s12Op, zIndex: 15 }}>
          <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
            <g transform="translate(540, 915)">
              <circle cx={0} cy={0} r={266} fill="#081630" fillOpacity={0.82} stroke="#38BDF8" strokeWidth={8} />
              <path
                d="M -210 120 A 242 242 0 1 1 210 120"
                fill="none"
                stroke="#334155"
                strokeWidth={28}
                strokeLinecap="round"
              />
              <path
                d="M -68 -232 A 242 242 0 0 1 210 120"
                fill="none"
                stroke="#38BDF8"
                strokeWidth={28}
                strokeLinecap="round"
                opacity={interpolate(dropProg, [0, 1], [0.95, 0.2], clampOpts)}
              />
              <path
                d="M -210 120 A 242 242 0 0 1 -184 -158"
                fill="none"
                stroke="#FF4D6D"
                strokeWidth={28}
                strokeLinecap="round"
              />
              <g transform={`rotate(${needleDeg})`}>
                <polygon points="-13,22 0,-198 13,22" fill="#FEF08A" />
                <circle cx={0} cy={0} r={24} fill="#FACC15" stroke="#081630" strokeWidth={6} />
              </g>
              <text
                x={0}
                y={124}
                textAnchor="middle"
                fontFamily={DEFAULT_MONO_FAMILY}
                fontSize={94}
                fontWeight={900}
                fill={watts <= 18 ? '#FF4D6D' : '#38BDF8'}
                direction="ltr"
                unicodeBidi="isolate"
                style={{ filter: 'drop-shadow(0 5px 0 rgba(7, 10, 28, 0.92))' }}
              >
                {`${watts}W`}
              </text>
            </g>
          </svg>

          {s12Local >= 22 ? (
            <PuppetActor
              src={SPRITES.padlockGold}
              x={695}
              y={interpolate(lockSpring, [0, 1], [440, 745])}
              size={235}
              scaleX={lockSq.sx}
              scaleY={lockSq.sy}
              rotate={interpolate(lockSpring, [0, 1], [18, 8])}
              glowColor="rgba(250, 204, 21, 0.55)"
              zIndex={18}
            />
          ) : null}
        </div>
      ) : null}

      <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, zIndex: 22 }}>
        <PopBurst x={540} y={915} localFrame={localFrame - 38} color="#FACC15" secondary="#5EEAD4" radius={240} rays={12} />
        <PopBurst x={540} y={525} localFrame={localFrame - 122} color="#FEF08A" secondary="#34D399" radius={180} />
        <PopBurst x={695} y={745} localFrame={s12Local - 28} color="#FF4D6D" secondary="#FEF08A" radius={175} />
      </svg>
    </VibrantKurzgesagtWorld>
  );
};

/**
 * Act 3 (Frames 870..1620): USB-C + Seamless Tail & 3-Beat Bottom-Port Negotiation -> Unified Vibrant Kurzgesagt Circuit World!
 */
export const Act3_ConnectorAndEMarker: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < WORLD3_DUR) {
    return <World3NegotiationStage localFrame={frame} fps={fps} />;
  }
  return <World4KurzgesagtCircuitStage localFrame={frame - WORLD3_DUR} fps={fps} />;
};
