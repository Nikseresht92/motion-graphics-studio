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

const S13_DUR = CUES.s14Start - CUES.s13Start; // 210f
const S14_DUR = CUES.s15Start - CUES.s14Start; // 210f
const S15_DUR = CUES.end - CUES.s15Start; // 150f

const PORT_SPARKS = Array.from({ length: 12 }, (_, i) => ({
  ang: -Math.PI * 0.9 + (i / 11) * Math.PI * 1.8,
  len: 44 + seededRandom(1409 + i * 17) * 86,
}));

const PORT_FLAMES = [
  { dx: -175, speed: 2.5, phase: 0, size: 125 },
  { dx: -65, speed: 3.1, phase: 32, size: 145 },
  { dx: 70, speed: 2.8, phase: 64, size: 135 },
  { dx: 175, speed: 2.6, phase: 92, size: 120 },
];

const PALETTE_BERRY_THERMAL = {
  top: '#6B0F33',
  mid: '#BE123C',
  bottom: '#4C0519',
  halo: '#FB923C',
  sunbeam: '#FEF08A',
  moteColor: '#FDBA74',
};

const PALETTE_JOYFUL_FINALE = {
  top: '#0F766E',
  mid: '#0284C7',
  bottom: '#1E1B5E',
  halo: '#99F6E4',
  sunbeam: '#FEF08A',
  floor: '#1E1B4B',
  floorRim: '#FFD166',
  moteColor: '#FEF08A',
};

/**
 * Scene 13 (1620..1830f, local 0..210f): Dramatic Berry-Crimson Thermal Port Wear World!
 * Fixes:
 * - Plug tip sits DEEPLY INSIDE the oval USB-C slot (y=778) and pivots strictly around its tip (transformOrigin="50% 16%")!
 * - Continuous live-bending slate vector cord extends cleanly from the plug's bottom tail off-screen!
 * - Progressive Port Health Meter (100% -> 32%) + growing micro-cracks & scorch glow make port wear unmistakably visible over all 7 seconds!
 */
const World5PortWearPuppets: React.FC<{ localFrame: number; fps: number }> = ({
  localFrame,
  fps,
}) => {
  const portEnter = spring({ frame: localFrame, fps, config: { damping: 11, stiffness: 155 } });
  const plugInsert = spring({ frame: Math.max(0, localFrame - 8), fps, config: { damping: 12, stiffness: 145 } });
  const wobbleActive = interpolate(localFrame, [22, 38], [0, 1], clampOpts);

  // Authentic tip-pivoted wobble: tip stays locked inside the port slot while body & cable whip side-to-side!
  const wobbleWave = Math.sin(localFrame * 0.27);
  const wobbleDeg = wobbleWave * 13.5 * wobbleActive;
  const wobbleRad = (wobbleDeg * Math.PI) / 180;
  const sparkPeak = Math.pow(Math.abs(wobbleWave), 5) * wobbleActive;

  const phoneJoltX = Math.sign(wobbleWave) * sparkPeak * 9;
  const phoneJoltY = -sparkPeak * 6;
  const portShake = sparkPeak * 5.2;

  // Progressive wear over the full 7-second duration (100% -> 32%)
  const wearProg = interpolate(localFrame, [24, 196], [0, 1], clampOpts);
  const healthPct = Math.round(interpolate(wearProg, [0, 1], [100, 32], clampOpts));
  const healthColor = interpolateColors(wearProg, [0, 0.5, 1], ['#34D399', '#FACC15', '#FF4D6D']);

  const portY = interpolate(portEnter, [0, 1], [460, 775]) + phoneJoltY;
  // Measured loose_plug.png (504x504): tip top = 16.3%, tip/body seam = 28.2%, bottom cord exit = 86.1% (width 24px -> 22px at size=460).
  // Pivot at (50%, 20%): pivot offset from center = -0.30 * 460 = -138px.
  // When seated at plugY=948, metal tip pivot locks at y=810 directly inside the phone port rim (y=775..826)!
  const plugY = interpolate(plugInsert, [0, 1], [1340, 948]);
  const tipPivotX = 540;
  const tipPivotY = plugY - 138;

  // Tucked 12px inside loose_plug's measured bottom cord stub (83.7% - 20% = 63.7% -> 293px below tip pivot!)
  const cordDist = 293;
  const tailX = tipPivotX - Math.sin(wobbleRad) * cordDist;
  const tailY = tipPivotY + Math.cos(wobbleRad) * cordDist;
  const tanX = -Math.sin(wobbleRad);
  const tanY = Math.cos(wobbleRad);
  const cordD = `M ${tailX} ${tailY} C ${tailX + tanX * 195} ${tailY + tanY * 195}, ${540 + Math.sin(wobbleRad) * 45} ${1600}, 540 1980`;

  return (
    <VibrantKurzgesagtWorld
      palette={PALETTE_BERRY_THERMAL}
      frame={localFrame + CUES.s13Start}
      cameraScale={1.02 + interpolate(localFrame, [0, S13_DUR], [0, 0.06], clampOpts)}
      shake={portShake}
      showSunbeams
    >
      {/* Rising Stylized Kurzgesagt Flame-and-Steam Puffs Surrounding the Overheating Port */}
      {PORT_FLAMES.map((fl, idx) => {
        const cycle = ((localFrame * fl.speed + fl.phase) % 105) / 105;
        const fy = 850 - cycle * 410;
        const fx = 540 + fl.dx + Math.sin(cycle * 8 + idx) * 20;
        const op = interpolate(cycle, [0, 0.16, 0.72, 1], [0, 0.9, 0.72, 0], clampOpts) * (0.35 + wearProg * 0.65);
        return (
          <PuppetActor
            key={`pfl-${idx}`}
            src={SPRITES.flameCloud}
            x={fx}
            y={fy}
            size={fl.size}
            scaleX={0.8 + cycle * 0.3}
            scaleY={0.85 + cycle * 0.35}
            rotate={(idx % 2 === 0 ? 1 : -1) * cycle * 24}
            opacity={op}
            shadowOffsetY={0}
            zIndex={8}
          />
        );
      })}

      {/* Sleek Flat Kurzgesagt Smartphone Body Silhouette rising cleanly above phone_port (jolts in unison!) */}
      <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, zIndex: 9 }}>
        <g
          transform={`translate(${540 + phoneJoltX}, ${portY}) rotate(${wobbleWave * sparkPeak * 1.4})`}
          opacity={clamp(portEnter, 0, 1)}
        >
          <rect
            x={-322}
            y={-185}
            width={644}
            height={185}
            rx={44}
            fill="#1E293B"
            stroke="#475569"
            strokeWidth={8}
          />
          <rect x={-306} y={-172} width={612} height={156} rx={34} fill="#0F172A" />
          {/* Subtle screen-bevel reflection */}
          <polygon points="-240,-172 -110,-172 -215,-18 -298,-18" fill="#38BDF8" opacity={0.12} />
        </g>
      </svg>

      {/* Zero-Gap Welded Live-Bending Cord matching exact loose_plug bottom width (22px) & 3-tone shading! */}
      <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, zIndex: 10 }}>
        {/* Right/outer dark contour matching sampled #445672 */}
        <path d={cordD} fill="none" stroke="#445672" strokeWidth={24} strokeLinecap="round" />
        {/* Main slate body matching sampled #6d84a0 */}
        <path d={cordD} fill="none" stroke="#6D84A0" strokeWidth={17} strokeLinecap="round" />
        {/* Crisp left highlight stripe matching sampled #87a9c6 */}
        <path
          d={cordD}
          fill="none"
          stroke="#87A9C6"
          strokeWidth={5.5}
          strokeLinecap="round"
          transform="translate(-4, 0)"
        />
      </svg>

      {/* BOTTOM PUPPET: Loose Cheap USB-C Plug Wedged INTO the Port & Pivoting Strictly Around Its Tip (50% 20%)! */}
      <PuppetActor
        src={SPRITES.loosePlug}
        x={540}
        y={plugY}
        size={460}
        rotate={wobbleDeg}
        transformOrigin="50% 20%"
        glowColor={sparkPeak > 0.2 ? 'rgba(251, 146, 60, 0.72)' : undefined}
        zIndex={11}
      />

      {/* TOP PUPPET: Crisp Macro Smartphone Bottom Edge with Glowing USB-C Port (Jolts on Impact!) */}
      <PuppetActor
        src={SPRITES.phonePort}
        x={540 + phoneJoltX}
        y={portY}
        size={760}
        rotate={wobbleWave * sparkPeak * 1.4}
        glowColor={`rgba(251, 146, 60, ${0.26 + wearProg * 0.6})`}
        zIndex={14}
      />

      {/* Progressive Port Health Meter, Growing Rim Cracks & Electric Sparks */}
      <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, zIndex: 20 }}>
        {/* Clean Floating Port Health Meter (100% -> 32%) safely above the smartphone body */}
        <g transform="translate(520, 495)" opacity={clamp(portEnter, 0, 1)}>
          <text
            x={165}
            y={-22}
            textAnchor="end"
            fontFamily={DEFAULT_FONT_FAMILY}
            fontSize={36}
            fontWeight={900}
            fill="#FFFFFF"
            style={{ filter: 'drop-shadow(0 4px 0 rgba(48, 8, 22, 0.9))' }}
          >
            سلامت پورت
          </text>
          <text
            x={-165}
            y={-22}
            textAnchor="start"
            fontFamily={DEFAULT_MONO_FAMILY}
            fontSize={38}
            fontWeight={900}
            fill={healthColor}
            direction="ltr"
            unicodeBidi="isolate"
            style={{ filter: 'drop-shadow(0 4px 0 rgba(48, 8, 22, 0.9))' }}
          >
            {`${healthPct}%`}
          </text>
          <rect x={-175} y={0} width={350} height={30} rx={15} fill="#2A0817" stroke="#FDA4AF" strokeWidth={4} />
          <rect
            x={-169}
            y={6}
            width={Math.max(18, 338 * (healthPct / 100))}
            height={18}
            rx={9}
            fill={healthColor}
          />
        </g>

        {/* Progressive Scorch Rim & Micro-Cracks radiating outward from the worn port */}
        {wearProg > 0.12 ? (
          <g transform={`translate(${540 + phoneJoltX}, ${portY})`} opacity={wearProg * 0.9}>
            <ellipse cx={0} cy={8} rx={92} ry={40} fill="#450A0A" opacity={0.48 * wearProg} />
            <path d="M -82 -14 L -112 -32 L -128 -24" fill="none" stroke="#FEF08A" strokeWidth={4.5} strokeLinecap="round" opacity={wearProg} />
            <path d="M 80 -12 L 108 -34 L 126 -26" fill="none" stroke="#FEF08A" strokeWidth={4.5} strokeLinecap="round" opacity={wearProg} />
            <path d="M -72 28 L -102 48" fill="none" stroke="#FB923C" strokeWidth={4} strokeLinecap="round" opacity={Math.max(0, wearProg - 0.3) * 1.4} />
            <path d="M 74 28 L 106 46" fill="none" stroke="#FB923C" strokeWidth={4} strokeLinecap="round" opacity={Math.max(0, wearProg - 0.3) * 1.4} />
          </g>
        ) : null}

        {/* Electric Sparks Bursting Out of the Port Rim on Peak Wobble Impacts */}
        {sparkPeak > 0.18 ? (
          <g transform={`translate(${540 + Math.sign(wobbleWave) * 32}, ${portY + 20})`} opacity={sparkPeak}>
            {PORT_SPARKS.map((sp, i) => (
              <line
                key={`pspk-${i}`}
                x1={Math.cos(sp.ang) * 20}
                y1={Math.sin(sp.ang) * 20}
                x2={Math.cos(sp.ang) * sp.len}
                y2={Math.sin(sp.ang) * sp.len}
                stroke={i % 2 === 0 ? '#FEF08A' : '#FB923C'}
                strokeWidth={8}
                strokeLinecap="round"
              />
            ))}
            <circle cx={0} cy={0} r={22} fill="#FEF08A" />
          </g>
        ) : null}

        {/* Crisp Curved Wobble Direction Arcs Flanking the Swinging Plug Body */}
        <g opacity={wobbleActive * 0.85}>
          <path d="M 365 1135 Q 328 1075 365 1015" fill="none" stroke="#FEF08A" strokeWidth={9} strokeLinecap="round" />
          <path d="M 715 1015 Q 752 1075 715 1135" fill="none" stroke="#FEF08A" strokeWidth={9} strokeLinecap="round" />
        </g>

        <PopBurst x={540} y={785} localFrame={localFrame - 44} color="#FEF08A" secondary="#FB923C" radius={175} />
        <PopBurst x={540} y={785} localFrame={localFrame - 100} color="#FB923C" secondary="#FEF08A" radius={175} />
        <PopBurst x={540} y={785} localFrame={localFrame - 156} color="#FF4D6D" secondary="#FEF08A" radius={185} />
      </svg>
    </VibrantKurzgesagtWorld>
  );
};

/**
 * Scenes 14 & 15 (1830..2190f, local 0..360f): Joyful Warm Turquoise & Gold Finale!
 * Fixes:
 * - S14: 3 progressive seesaw beats across all 7 seconds (hot cable -> clock slam at f=60 -> heavy wrench slam at f=120!)
 *   + pulled arm width (250px) so pan labels stay safely clear of Instagram's right icon bar!
 * - S15: Two cheering happy blue electron puppets join the @pixlod.ir Follow Finale!
 */
const World6SeesawAndFollowFinale: React.FC<{ localFrame: number; fps: number }> = ({
  localFrame,
  fps,
}) => {
  const s14Fade = interpolate(localFrame, [S14_DUR - 10, S14_DUR + 8], [1, 0], clampOpts);
  const s15Local = Math.max(0, localFrame - S14_DUR);
  const s15Fade = interpolate(localFrame, [S14_DUR, S14_DUR + 16], [0, 1], clampOpts);

  // S14 Progressive 3-Beat Seesaw Physics:
  // Beat 1 (0..56f): Hot steaming cheap cable tips left (-10 deg)
  // Beat 2 (56..116f): Alarm Clock ("وقتت") slams down at f=60 -> tips halfway (+3 deg)
  // Beat 3 (116..210f): Heavy Repair Wrench + Coins ("پول تعمیر") slams down at f=120 -> tips steeply (+17 deg) & pops cheap cable upward!
  const scaleEnter = spring({ frame: localFrame, fps, config: { damping: 11, stiffness: 155 } });
  const clockDrop = spring({ frame: Math.max(0, localFrame - 52), fps, config: { damping: 9, stiffness: 185 } });
  const wrenchDrop = spring({ frame: Math.max(0, localFrame - 112), fps, config: { damping: 9, stiffness: 185 } });
  const clockSq = squashFromSpring(clockDrop, 0.28);
  const wrenchSq = squashFromSpring(wrenchDrop, 0.28);

  const beamDeg = -10 + clockDrop * 13 + wrenchDrop * 14;
  const rad = (beamDeg * Math.PI) / 180;
  const arm = 248;
  const pivotX = 520;
  const pivotY = 1030;
  const leftPanX = pivotX - Math.cos(rad) * arm;
  const leftPanY = pivotY - Math.sin(rad) * arm;
  const rightPanX = pivotX + Math.cos(rad) * arm;
  const rightPanY = pivotY + Math.sin(rad) * arm;

  // Cheap cable pops slightly upward on the heavy wrench impact at f=120!
  const cableCatapultHop =
    localFrame >= 120 && localFrame <= 144
      ? Math.sin(((localFrame - 120) / 24) * Math.PI) * -42
      : 0;

  const thudShake =
    (localFrame >= 58 && localFrame <= 69 ? (69 - localFrame) * 0.95 : 0) +
    (localFrame >= 118 && localFrame <= 132 ? (132 - localFrame) * 1.25 : 0);

  // S15 Interactive Follow CTA + Cheering Happy Electron Puppets!
  const avatarPop = spring({ frame: Math.max(0, s15Local - 4), fps, config: { damping: 10, stiffness: 170 } });
  const textPop = spring({ frame: Math.max(0, s15Local - 14), fps, config: { damping: 12, stiffness: 175 } });
  const btnPop = spring({ frame: Math.max(0, s15Local - 24), fps, config: { damping: 10, stiffness: 180 } });

  const tapFrame = 60;
  const cursorP = interpolate(s15Local, [32, tapFrame], [0, 1], {
    ...clampOpts,
    easing: Easing.out(Easing.cubic),
  });
  const cursorX = interpolate(cursorP, [0, 1], [800, 565]);
  const cursorY = interpolate(cursorP, [0, 1], [1440, 1185]);
  const cursorOp = interpolate(s15Local, [30, 38, 92, 112], [0, 1, 1, 0], clampOpts);
  const followed = s15Local >= tapFrame;
  const cheerJump =
    s15Local >= tapFrame && s15Local <= tapFrame + 22
      ? Math.sin(((s15Local - tapFrame) / 22) * Math.PI) * -45
      : 0;
  const btnPressScale =
    s15Local >= tapFrame - 3 && s15Local <= tapFrame + 10
      ? interpolate(s15Local, [tapFrame - 3, tapFrame + 1, tapFrame + 10], [1, 0.89, 1.06], clampOpts)
      : 1;

  return (
    <VibrantKurzgesagtWorld
      palette={PALETTE_JOYFUL_FINALE}
      frame={localFrame + CUES.s14Start}
      cameraScale={1.01 + interpolate(localFrame, [0, S14_DUR + S15_DUR], [0, 0.05], clampOpts)}
      shake={thudShake}
      showClouds
      showSunbeams
      floorY={s14Fade > 0.1 ? 1295 : undefined}
    >
      {/* SCENE 14: 3-Beat Progressive Kinetic Kurzgesagt Seesaw! */}
      {s14Fade > 0.01 ? (
        <div style={{ position: 'absolute', inset: 0, opacity: s14Fade }}>
          <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, zIndex: 8 }}>
            <g transform={`translate(${pivotX}, 1295) scale(${clamp(scaleEnter, 0, 1.05)}) translate(${-pivotX}, -1295)`}>
              <ellipse cx={pivotX} cy={1310} rx={155} ry={26} fill="#0B092C" opacity={0.45} />
              <polygon
                points={`${pivotX - 90},1305 ${pivotX + 90},1305 ${pivotX},${pivotY}`}
                fill="#1E1B4B"
                stroke="#FFD166"
                strokeWidth={8}
                strokeLinejoin="round"
              />

              <g transform={`translate(${pivotX}, ${pivotY}) rotate(${beamDeg})`}>
                <rect x={-290} y={-16} width={580} height={32} rx={16} fill="#FFD166" stroke="#B45309" strokeWidth={5} />
                <circle cx={-arm} cy={0} r={14} fill="#FFFFFF" />
                <circle cx={arm} cy={0} r={14} fill="#FFFFFF" />
              </g>
              <circle cx={pivotX} cy={pivotY} r={26} fill="#0F172A" stroke="#FFD166" strokeWidth={7} />

              <rect x={leftPanX - 125} y={leftPanY - 18} width={250} height={24} rx={12} fill="#475569" stroke="#CBD5E1" strokeWidth={4} />
              <rect x={rightPanX - 150} y={rightPanY - 18} width={300} height={26} rx={13} fill="#9F1239" stroke="#FDA4AF" strokeWidth={4} />
            </g>
          </svg>

          {/* LEFT PAN: Steaming Red-Hot Cheap Cable */}
          <PuppetActor
            src={SPRITES.flameCloud}
            x={leftPanX - 42}
            y={leftPanY - 210 - ((localFrame * 2.2) % 45) + cableCatapultHop * 0.5}
            size={120}
            opacity={0.85}
            rotate={Math.sin(localFrame * 0.2) * 14}
            shadowOffsetY={0}
            zIndex={10}
          />
          <PuppetActor
            src={SPRITES.flameCloud}
            x={leftPanX + 48}
            y={leftPanY - 230 - (((localFrame + 22) * 2.4) % 45) + cableCatapultHop * 0.5}
            size={112}
            opacity={0.8}
            rotate={-Math.sin(localFrame * 0.2) * 14}
            shadowOffsetY={0}
            zIndex={10}
          />
          <PuppetActor
            src={SPRITES.cableCheap}
            x={leftPanX}
            y={leftPanY - 112 + cableCatapultHop}
            size={270}
            rotate={beamDeg * 0.35 + Math.sin(localFrame * 0.4) * 3}
            glowColor="rgba(239, 68, 68, 0.72)"
            zIndex={12}
          />

          {/* RIGHT PAN BEAT 2 (f=52+): Alarm Clock ("وقتت") */}
          {localFrame >= 50 ? (
            <PuppetActor
              src={SPRITES.alarmClock}
              x={rightPanX - 66}
              y={rightPanY - 108 - interpolate(clockDrop, [0, 1], [420, 0])}
              size={210}
              scaleX={clockSq.sx}
              scaleY={clockSq.sy}
              rotate={Math.sin(localFrame * 0.55) * 7}
              zIndex={13}
            />
          ) : null}

          {/* RIGHT PAN BEAT 3 (f=112+): Heavy Repair Wrench & Gold Coins ("پول تعمیر") */}
          {localFrame >= 110 ? (
            <PuppetActor
              src={SPRITES.repairWrench}
              x={rightPanX + 64}
              y={rightPanY - 108 - interpolate(wrenchDrop, [0, 1], [440, 0])}
              size={225}
              scaleX={wrenchSq.sx}
              scaleY={wrenchSq.sy}
              rotate={-6 + Math.cos(localFrame * 0.2) * 4}
              zIndex={14}
            />
          ) : null}

          {/* Safe-Zone Floating Labels Below Each Pan (kept well left of x=900!) */}
          <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, zIndex: 20 }}>
            <text
              x={leftPanX}
              y={leftPanY + 56}
              textAnchor="middle"
              fontFamily={DEFAULT_FONT_FAMILY}
              fontSize={35}
              fontWeight={900}
              fill="#E2E8F0"
              style={{ filter: 'drop-shadow(0 4px 0 rgba(14, 10, 48, 0.9))' }}
            >
              کابل ارزون
            </text>
            {localFrame >= 56 ? (
              <text
                x={Math.min(735, rightPanX)}
                y={rightPanY + 60}
                textAnchor="middle"
                fontFamily={DEFAULT_FONT_FAMILY}
                fontSize={36}
                fontWeight={900}
                fill="#FEF08A"
                style={{ filter: 'drop-shadow(0 4px 0 rgba(120, 12, 34, 0.92))' }}
              >
                {localFrame >= 116 ? 'وقتت + پول تعمیر!' : 'وقتت!'}
              </text>
            ) : null}

            <PopBurst x={rightPanX - 66} y={rightPanY - 60} localFrame={localFrame - 60} color="#38BDF8" secondary="#FEF08A" radius={155} />
            <PopBurst x={rightPanX + 55} y={rightPanY - 60} localFrame={localFrame - 120} color="#FEF08A" secondary="#FF4D6D" radius={190} />
          </svg>
        </div>
      ) : null}

      {/* SCENE 15: Joyful Kurzgesagt @pixlod.ir Follow Finale with Cheering Electron Puppets! */}
      {s15Fade > 0.01 ? (
        <div style={{ position: 'absolute', inset: 0, opacity: s15Fade }}>
          {/* Two Cheering Happy Blue Electron Puppets framing the Brand Emblem */}
          <PuppetActor
            src={SPRITES.electronHappy}
            x={215}
            y={595 + Math.sin(s15Local * 0.14) * 14 + cheerJump}
            size={150}
            scaleX={clamp(avatarPop, 0, 1.08)}
            scaleY={clamp(avatarPop, 0, 1.08)}
            rotate={-10 + Math.sin(s15Local * 0.18) * 9}
            shadowOffsetY={10}
            zIndex={18}
          />
          <PuppetActor
            src={SPRITES.electronHappy}
            x={825}
            y={605 + Math.cos(s15Local * 0.14) * 14 + cheerJump}
            size={145}
            scaleX={clamp(avatarPop, 0, 1.08)}
            scaleY={clamp(avatarPop, 0, 1.08)}
            rotate={10 - Math.sin(s15Local * 0.18) * 9}
            flipX
            shadowOffsetY={10}
            zIndex={18}
          />

          <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, zIndex: 20 }}>
            <g transform={`translate(520, 585) scale(${clamp(avatarPop, 0, 1.08)})`}>
              <g transform={`rotate(${s15Local * 1.2})`}>
                <circle
                  cx={0}
                  cy={0}
                  r={140}
                  fill="none"
                  stroke="#FEF08A"
                  strokeWidth={6}
                  strokeDasharray="28 18"
                  opacity={0.88}
                />
              </g>
              <circle cx={0} cy={0} r={112} fill="#1B1464" stroke="#38BDF8" strokeWidth={9} />
              <path d="M 16 -58 L -34 10 L 4 10 L -14 62 L 38 -8 L 0 -8 Z" fill="#FACC15" />
            </g>

            <g transform={`translate(520, 770) scale(${clamp(avatarPop, 0, 1.04)})`}>
              <text
                x={0}
                y={0}
                textAnchor="middle"
                fontFamily={DEFAULT_MONO_FAMILY}
                fontSize={42}
                fontWeight={900}
                fill="#FEF08A"
                direction="ltr"
                unicodeBidi="isolate"
                style={{ filter: 'drop-shadow(0 4px 0 rgba(14, 10, 48, 0.85))' }}
              >
                @pixlod.ir
              </text>
            </g>

            <g transform={`translate(520, ${915 + (1 - textPop) * 28})`} opacity={clamp(textPop, 0, 1)}>
              <text
                x={0}
                y={0}
                textAnchor="middle"
                fontFamily={DEFAULT_FONT_FAMILY}
                fontSize={52}
                fontWeight={900}
                fill="#FFFFFF"
                style={{ filter: 'drop-shadow(0 5px 0 rgba(14, 10, 48, 0.9))' }}
              >
                احتمالاً دیگه توی اکسپلور
              </text>
              <text
                x={0}
                y={74}
                textAnchor="middle"
                fontFamily={DEFAULT_FONT_FAMILY}
                fontSize={52}
                fontWeight={900}
                fill="#FEF08A"
                style={{ filter: 'drop-shadow(0 5px 0 rgba(14, 10, 48, 0.9))' }}
              >
                همدیگه رو نبینیم!
              </text>
              <text
                x={0}
                y={156}
                textAnchor="middle"
                fontFamily={DEFAULT_FONT_FAMILY}
                fontSize={37}
                fontWeight={800}
                fill="#E0F2FE"
              >
                اگه این سبک رو دوست داری، الان فالو کن
              </text>
            </g>

            <g transform={`translate(520, 1185) scale(${clamp(btnPop, 0, 1.08) * btnPressScale})`}>
              <rect x={-210} y={-44} width={420} height={106} rx={53} fill="#0C0A3A" opacity={0.68} />
              <rect
                x={-210}
                y={-56}
                width={420}
                height={106}
                rx={53}
                fill={followed ? '#10B981' : '#FF4D6D'}
                stroke="#FEF08A"
                strokeWidth={6}
              />
              <text
                x={0}
                y={14}
                textAnchor="middle"
                fontFamily={DEFAULT_FONT_FAMILY}
                fontSize={45}
                fontWeight={900}
                fill="#FFFFFF"
              >
                {followed ? 'دنبال شد ✓' : 'دنبال کردن +'}
              </text>
            </g>

            {cursorOp > 0.02 ? (
              <g transform={`translate(${cursorX}, ${cursorY})`} opacity={cursorOp}>
                <polygon
                  points="0,0 0,62 18,48 34,74 48,66 32,40 54,36"
                  fill="#FFFFFF"
                  stroke="#0F172A"
                  strokeWidth={5}
                  strokeLinejoin="round"
                />
              </g>
            ) : null}

            <PopBurst x={520} y={1185} localFrame={s15Local - tapFrame} color="#34D399" secondary="#FEF08A" radius={235} rays={12} />
          </svg>
        </div>
      ) : null}
    </VibrantKurzgesagtWorld>
  );
};

/**
 * Act 4 (Frames 1620..2190): Tip-Pivoted Progressive Port Wear -> 3-Beat Seesaw -> Cheering Electron Follow Finale
 */
export const Act4_PortWearAndOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < S13_DUR) {
    return <World5PortWearPuppets localFrame={frame} fps={fps} />;
  }
  return <World6SeesawAndFollowFinale localFrame={frame - S13_DUR} fps={fps} />;
};
