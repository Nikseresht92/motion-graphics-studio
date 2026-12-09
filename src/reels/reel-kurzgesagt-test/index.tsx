import React, { useMemo } from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { BGM, SFX } from '../../assets/audio';
import desertRoadImg from '../../assets/images/kurzgesagt_desert_road_1796769753450.jpg';
import earthOrbitImg from '../../assets/images/kurzgesagt_earth_orbit_1796769752371.jpg';
import isoCityImg from '../../assets/images/kurzgesagt_iso_city_1796769755938.jpg';
import {
  AudioMixer,
  CinemaEngine,
  DEFAULT_FONT_FAMILY,
  EngineQuality,
  SfxCue,
  clamp,
  createTheme,
  seededRandom,
} from '../../engine';

export const VIDEO_CONFIG = {
  id: 'ReelKurzgesagtTest',
  width: 1080,
  height: 1920,
  fps: 30,
  durationInFrames: 450, // 15 seconds = 3 hybrid 5-second showcase scenes
} as const;

const S1_START = 0;
const S2_START = 150;
const S3_START = 300;
const SCENE_DUR = 150;

const TEST_THEME = createTheme('cosmicIndigo', {
  id: 'kurzgesagtHybridTest',
  name: 'Kurzgesagt Hybrid Illustration Test',
  bgDeepest: '#0B0A2A',
  primary: '#38BDF8',
  secondary: '#FACC15',
  accent: '#2DD4BF',
  grainOpacity: 0,
});

const SFX_CUES: SfxCue[] = [
  { id: 'kt-s1-ping', src: SFX.ding, from: 26, volume: 0.2, playbackRate: 1.15 },
  { id: 'kt-s2-cut', src: SFX.whoosh, from: S2_START - 6, volume: 0.24, playbackRate: 0.96 },
  { id: 'kt-s2-orb', src: SFX.pop, from: S2_START + 18, volume: 0.18, playbackRate: 1.1 },
  { id: 'kt-s3-cut', src: SFX.whoosh, from: S3_START - 6, volume: 0.24, playbackRate: 1.04 },
  { id: 'kt-s3-pin', src: SFX.ding, from: S3_START + 86, volume: 0.24, playbackRate: 1.2 },
];

const clampOpts = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

const fullBleedImgStyle: React.CSSProperties = {
  width: '100%',
  height: '100%',
  objectFit: 'cover',
  display: 'block',
};

const overlaySvgStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  pointerEvents: 'none',
};

const captionWrapStyle: React.CSSProperties = {
  position: 'absolute',
  bottom: 0,
  left: 0,
  right: 0,
  height: 410,
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'center',
  paddingTop: 105,
  paddingLeft: 70,
  paddingRight: 70,
  background:
    'linear-gradient(to top, rgba(10, 8, 36, 0.86) 0%, rgba(10, 8, 36, 0.42) 56%, rgba(10, 8, 36, 0) 100%)',
  direction: 'rtl',
  fontFamily: DEFAULT_FONT_FAMILY,
  pointerEvents: 'none',
  zIndex: 25,
};

const captionTextStyle: React.CSSProperties = {
  margin: 0,
  maxWidth: 930,
  textAlign: 'center',
  fontSize: 45,
  lineHeight: 1.42,
  fontWeight: 900,
  color: '#FFFFFF',
  letterSpacing: -0.3,
  textShadow: '0 5px 0 rgba(12, 7, 42, 0.92), 0 2px 0 rgba(12, 7, 42, 0.85)',
  wordBreak: 'keep-all',
  textWrap: 'balance',
};

const grainStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  pointerEvents: 'none',
  mixBlendMode: 'overlay',
  opacity: 0.065,
  zIndex: 22,
};

const SKY_TWINKLES = Array.from({ length: 18 }, (_, i) => ({
  x: 60 + seededRandom(101 + i * 29) * 960,
  y: 70 + seededRandom(149 + i * 23) * 680,
  r: 4 + seededRandom(197 + i * 17) * 7,
  phase: seededRandom(241 + i * 13) * Math.PI * 2,
}));

const CITY_MOTES = Array.from({ length: 18 }, (_, i) => ({
  x: 80 + seededRandom(503 + i * 31) * 920,
  y: 240 + seededRandom(547 + i * 19) * 1240,
  r: 3 + seededRandom(593 + i * 13) * 6,
  speed: 0.7 + seededRandom(631 + i * 11) * 1.1,
  phase: seededRandom(677 + i * 7) * Math.PI * 2,
}));

/**
 * Reusable crisp geometric PopBurst ticks
 */
const PopBurst: React.FC<{
  x: number;
  y: number;
  localFrame: number;
  color?: string;
  secondary?: string;
  radius?: number;
}> = ({ x, y, localFrame, color = '#FACC15', secondary = '#38BDF8', radius = 110 }) => {
  if (localFrame < 0 || localFrame > 22) {
    return null;
  }
  const prog = interpolate(localFrame, [0, 22], [0, 1], {
    ...clampOpts,
    easing: Easing.out(Easing.cubic),
  });
  const fade = interpolate(localFrame, [0, 4, 14, 22], [0, 1, 0.9, 0], clampOpts);
  const r1 = radius * (0.25 + prog * 0.65);
  const r2 = radius * (0.5 + prog * 0.58);
  return (
    <g transform={`translate(${x}, ${y})`} opacity={fade}>
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2 + 0.15;
        return (
          <line
            key={`pb-${i}`}
            x1={Math.cos(a) * r1}
            y1={Math.sin(a) * r1}
            x2={Math.cos(a) * r2}
            y2={Math.sin(a) * r2}
            stroke={i % 2 === 0 ? color : secondary}
            strokeWidth={Math.max(2, 7 * (1 - prog * 0.6))}
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
};

/**
 * Crisp mini vector satellite designed to harmonize seamlessly with the illustrated Earth
 */
const MiniVectorSatellite: React.FC<{ scale?: number; rotation?: number }> = ({
  scale = 1,
  rotation = 0,
}) => (
  <g transform={`rotate(${rotation}) scale(${scale})`}>
    <rect x={-52} y={-3} width={104} height={6} rx={3} fill="#CBD5E1" />
    {/* Solar Wings */}
    <rect x={-58} y={-15} width={36} height={30} rx={5} fill="#0284C7" />
    <rect x={-54} y={-11} width={28} height={22} rx={3} fill="#38BDF8" />
    <line x1={-40} y1={-11} x2={-40} y2={11} stroke="#0369A1" strokeWidth={2} />
    <rect x={22} y={-15} width={36} height={30} rx={5} fill="#0284C7" />
    <rect x={26} y={-11} width={28} height={22} rx={3} fill="#38BDF8" />
    <line x1={40} y1={-11} x2={40} y2={11} stroke="#0369A1" strokeWidth={2} />
    {/* Gold Foil Core */}
    <rect x={-16} y={-16} width={32} height={32} rx={8} fill="#F59E0B" />
    <rect x={-12} y={-12} width={24} height={24} rx={5} fill="#FACC15" />
    {/* Dish */}
    <path d="M -9 16 Q 0 25 9 16 Z" fill="#FEF08A" />
  </g>
);

/**
 * Scene 1: Hybrid Desert Highway (AI Kurzgesagt Illustration + Live GPS Beacon, Stars & Telemetry)
 */
const HybridScene1Desert: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const camScale = interpolate(frame, [0, SCENE_DUR], [1.03, 1.13], {
    ...clampOpts,
    easing: Easing.inOut(Easing.quad),
  });
  const camY = interpolate(frame, [0, SCENE_DUR], [0, -34], clampOpts);
  const driftX = Math.sin(frame * 0.035) * 10;

  const ping1 = (frame % 44) / 44;
  const ping2 = ((frame + 22) % 44) / 44;
  const beamReveal = interpolate(frame, [18, 62], [0, 1], {
    ...clampOpts,
    easing: Easing.out(Easing.cubic),
  });
  const tagPop = spring({ frame: Math.max(0, frame - 26), fps, config: { damping: 13, stiffness: 175 } });

  // Shooting comet across top sky
  const cometP = interpolate(frame, [20, 115], [0, 1], clampOpts);
  const cometX = interpolate(cometP, [0, 1], [-80, 1160]);
  const cometY = interpolate(cometP, [0, 1], [175, 455]);
  const cometOp = interpolate(cometP, [0, 0.15, 0.78, 1], [0, 0.9, 0.9, 0], clampOpts);

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translate(${driftX}px, ${camY}px) scale(${camScale})`,
          transformOrigin: '540px 1080px',
        }}
      >
        <Img src={desertRoadImg} style={fullBleedImgStyle} />

        {/* Live Animated Vector Layer Locked to the Illustration's Exact Perspective */}
        <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
          {/* Twinkling 4-point diamond stars over cosmic night sky */}
          {SKY_TWINKLES.map((s, i) => {
            const tw = 0.25 + 0.75 * Math.sin(frame * 0.14 + s.phase);
            const d = s.r * (0.75 + tw * 0.5);
            const m = d * 0.22;
            return (
              <path
                key={`st-${i}`}
                d={`M ${s.x} ${s.y - d} L ${s.x + m} ${s.y - m} L ${s.x + d} ${s.y} L ${s.x + m} ${s.y + m} L ${s.x} ${s.y + d} L ${s.x - m} ${s.y + m} L ${s.x - d} ${s.y} L ${s.x - m} ${s.y - m} Z`}
                fill={i % 3 === 0 ? '#FEF08A' : '#FFFFFF'}
                opacity={tw * 0.85}
              />
            );
          })}

          {/* Shooting Comet */}
          <g opacity={cometOp}>
            <line
              x1={cometX}
              y1={cometY}
              x2={cometX - 165}
              y2={cometY - 46}
              stroke="#BAE6FD"
              strokeWidth={4.5}
              strokeLinecap="round"
              opacity={0.7}
            />
            <circle cx={cometX} cy={cometY} r={5.5} fill="#FFFFFF" />
          </g>

          {/* Luminous Vertical Space-Link Signal Beam descending onto the Desert Car (x=665, y=1425) */}
          <g opacity={beamReveal}>
            <polygon
              points={`665,1415 ${665 - 120 * beamReveal},110 ${665 + 120 * beamReveal},110`}
              fill="#38BDF8"
              opacity={0.12}
            />
            <line
              x1={665}
              y1={1415}
              x2={665}
              y2={interpolate(beamReveal, [0, 1], [1415, 110])}
              stroke="#7DD3FC"
              strokeWidth={4.5}
              strokeDasharray="16 18"
              strokeDashoffset={frame * 3.5}
              opacity={0.8}
            />
          </g>

          {/* Pulsing Blue GPS Sonar Rings radiating right from the car roof */}
          <g transform="translate(665, 1418)">
            <ellipse
              cx={0}
              cy={0}
              rx={28 + ping1 * 185}
              ry={(28 + ping1 * 185) * 0.34}
              fill="none"
              stroke="#38BDF8"
              strokeWidth={6 * (1 - ping1)}
              opacity={1 - ping1}
            />
            <ellipse
              cx={0}
              cy={0}
              rx={28 + ping2 * 185}
              ry={(28 + ping2 * 185) * 0.34}
              fill="none"
              stroke="#FEF08A"
              strokeWidth={5 * (1 - ping2)}
              opacity={1 - ping2}
            />
            <circle cx={0} cy={0} r={16} fill="#FFFFFF" />
            <circle cx={0} cy={0} r={10} fill="#0EA5E9" />
          </g>

          {/* Clean Floating Coordinate Callout (minimal editorial tag, zero heavy card) */}
          <g transform={`translate(665, 1295) scale(${clamp(tagPop, 0, 1)})`}>
            <rect x={-168} y={-34} width={336} height={68} rx={34} fill="#0F0B2E" fillOpacity={0.86} />
            <rect x={-168} y={-34} width={336} height={68} rx={34} fill="none" stroke="#38BDF8" strokeWidth={3.5} />
            <circle cx={-132} cy={0} r={9} fill="#34D399" />
            <text
              x={16}
              y={10}
              textAnchor="middle"
              fontFamily="'JetBrains Mono', monospace"
              fontSize={25}
              fontWeight={800}
              fill="#FEF08A"
              direction="ltr"
              unicodeBidi="isolate"
            >
              27.18° N · 56.28° E
            </text>
          </g>

          <PopBurst x={665} y={1418} localFrame={frame - 26} color="#38BDF8" secondary="#FEF08A" radius={125} />
        </svg>
      </div>
    </AbsoluteFill>
  );
};

/**
 * Scene 2: Hybrid Earth Orbit (AI Kurzgesagt Planet + Real 3D-Depth Orbiting Satellites & Beams)
 */
const HybridScene2Orbit: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const camScale = interpolate(frame, [0, SCENE_DUR], [1.11, 1.02], {
    ...clampOpts,
    easing: Easing.out(Easing.cubic),
  });
  const camRot = interpolate(frame, [0, SCENE_DUR], [-1.3, 1.3], clampOpts);
  const labelPop = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 13, stiffness: 165 } });

  // Planet center in the generated 9:16 artwork
  const CX = 540;
  const CY = 1025;

  const orbits = [
    { tilt: -26, rx: 515, ry: 175, phase: 0.4, speed: 0.028, color: '#FACC15' },
    { tilt: 28, rx: 505, ry: 185, phase: 2.6, speed: -0.025, color: '#38BDF8' },
    { tilt: -5, rx: 490, ry: 225, phase: 4.5, speed: 0.022, color: '#2DD4BF' },
  ];

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `scale(${camScale}) rotate(${camRot}deg)`,
          transformOrigin: '540px 1025px',
        }}
      >
        <Img src={earthOrbitImg} style={fullBleedImgStyle} />

        {/* Live 3D-Depth Orbital Tracks, Moving Satellites & Signal Cones */}
        <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
          {/* Soft Atmospheric Pulse Ring hugging the illustrated Earth */}
          <circle
            cx={CX}
            cy={CY}
            r={432 + Math.sin(frame * 0.09) * 6}
            fill="none"
            stroke="#5EEAD4"
            strokeWidth={5}
            opacity={0.34}
          />

          {/* Orbital Dashed Tracks */}
          {orbits.map((orb, idx) => (
            <g key={`track-${idx}`} transform={`translate(${CX}, ${CY}) rotate(${orb.tilt})`}>
              <ellipse
                cx={0}
                cy={0}
                rx={orb.rx}
                ry={orb.ry}
                fill="none"
                stroke={orb.color}
                strokeWidth={3.5}
                strokeDasharray="16 18"
                strokeDashoffset={-frame * 1.4}
                opacity={0.58}
              />
            </g>
          ))}

          {/* Moving Satellites with True Depth Scaling & Golden Downlink Cones */}
          {orbits.map((orb, idx) => {
            const ang = orb.phase + frame * orb.speed;
            const localX = Math.cos(ang) * orb.rx;
            const localY = Math.sin(ang) * orb.ry;
            const rad = (orb.tilt * Math.PI) / 180;
            const sx = CX + localX * Math.cos(rad) - localY * Math.sin(rad);
            const sy = CY + localX * Math.sin(rad) + localY * Math.cos(rad);
            const isFront = Math.sin(ang) > -0.15;
            const depthScale = isFront ? 1.08 : 0.72;
            const depthOp = isFront ? 1 : 0.42;

            // Point dish smoothly toward planet center
            const aimDeg = (Math.atan2(CY - sy, CX - sx) * 180) / Math.PI - 90;

            return (
              <g key={`sat-${idx}`} opacity={depthOp}>
                {/* Golden signal beam to Earth when satellite is in front arc */}
                {isFront ? (
                  <g>
                    <line
                      x1={sx}
                      y1={sy}
                      x2={CX + (sx - CX) * 0.22}
                      y2={CY + (sy - CY) * 0.22}
                      stroke={orb.color}
                      strokeWidth={4}
                      strokeDasharray="12 14"
                      strokeDashoffset={-frame * 3.2}
                      opacity={0.75}
                    />
                    <circle
                      cx={CX + (sx - CX) * 0.22}
                      cy={CY + (sy - CY) * 0.22}
                      r={10 + (frame % 18)}
                      fill="none"
                      stroke={orb.color}
                      strokeWidth={3}
                      opacity={1 - (frame % 18) / 18}
                    />
                  </g>
                ) : null}
                <g transform={`translate(${sx}, ${sy})`}>
                  <MiniVectorSatellite scale={depthScale} rotation={aimDeg} />
                </g>
              </g>
            );
          })}

          {/* Crisp Altitude Measurement Line & Callout ("۲۰٬۰۰۰ کیلومتر") */}
          <g transform={`translate(${CX}, 565) scale(${clamp(labelPop, 0, 1)})`}>
            <line x1={0} y1={28} x2={0} y2={-165} stroke="#FACC15" strokeWidth={5} strokeDasharray="10 10" />
            <circle cx={0} cy={28} r={8} fill="#38BDF8" />
            <circle cx={0} cy={-165} r={9} fill="#FACC15" />
            <g transform="translate(0, -210)">
              <rect x={-160} y={-38} width={320} height={76} rx={38} fill="#0A1030" fillOpacity={0.86} />
              <rect x={-160} y={-38} width={320} height={76} rx={38} fill="none" stroke="#FACC15" strokeWidth={4} />
              <text
                x={0}
                y={12}
                textAnchor="middle"
                fontFamily={DEFAULT_FONT_FAMILY}
                fontSize={34}
                fontWeight={900}
                fill="#FEF08A"
                direction="rtl"
              >
                ۲۰٬۰۰۰ کیلومتر
              </text>
            </g>
          </g>
        </svg>
      </div>
    </AbsoluteFill>
  );
};

/**
 * Scene 3: Hybrid Floating Isometric City (AI Kurzgesagt Diorama + Live Animated GPS Route & Pin)
 */
const HybridScene3City: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const camScale = interpolate(frame, [0, SCENE_DUR], [1.03, 1.12], {
    ...clampOpts,
    easing: Easing.inOut(Easing.quad),
  });
  const floatY = Math.sin(frame * 0.065) * 14;

  // Route drawing smoothly along the illustrated isometric city avenues
  const routeProg = interpolate(frame, [16, 86], [0, 1], {
    ...clampOpts,
    easing: Easing.inOut(Easing.cubic),
  });
  const pinPop = spring({ frame: Math.max(0, frame - 84), fps, config: { damping: 10, stiffness: 210 } });

  // Piecewise polyline matching the clean white isometric roads in kurzgesagt_iso_city
  const P0 = { x: 255, y: 945 };
  const P1 = { x: 432, y: 842 };
  const P2 = { x: 570, y: 905 };
  const P3 = { x: 745, y: 810 };

  const getDotPos = (t: number) => {
    if (t < 0.34) {
      const k = t / 0.34;
      return { x: P0.x + (P1.x - P0.x) * k, y: P0.y + (P1.y - P0.y) * k };
    }
    if (t < 0.66) {
      const k = (t - 0.34) / 0.32;
      return { x: P1.x + (P2.x - P1.x) * k, y: P1.y + (P2.y - P1.y) * k };
    }
    const k = (t - 0.66) / 0.34;
    return { x: P2.x + (P3.x - P2.x) * k, y: P2.y + (P3.y - P2.y) * k };
  };

  const dotPos = getDotPos(routeProg);
  const pathLength = 570;

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translateY(${floatY}px) scale(${camScale})`,
          transformOrigin: '540px 920px',
        }}
      >
        <Img src={isoCityImg} style={fullBleedImgStyle} />

        {/* Live Animated GPS Route, Moving Blue Orb, Destination Pin & Floating Motes */}
        <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
          {/* Luminous Glowing Underlay Route */}
          <path
            d={`M ${P0.x} ${P0.y} L ${P1.x} ${P1.y} L ${P2.x} ${P2.y} L ${P3.x} ${P3.y}`}
            fill="none"
            stroke="#38BDF8"
            strokeWidth={22}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={`${routeProg * pathLength} ${pathLength}`}
            opacity={0.35}
          />
          {/* Crisp Golden Active Route Line */}
          <path
            d={`M ${P0.x} ${P0.y} L ${P1.x} ${P1.y} L ${P2.x} ${P2.y} L ${P3.x} ${P3.y}`}
            fill="none"
            stroke="#FACC15"
            strokeWidth={11}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={`${routeProg * pathLength} ${pathLength}`}
          />

          {/* Live Moving Blue GPS Orb riding the avenue */}
          <g transform={`translate(${dotPos.x}, ${dotPos.y})`}>
            <circle
              cx={0}
              cy={0}
              r={20 + (frame % 26) * 1.4}
              fill="none"
              stroke="#38BDF8"
              strokeWidth={4}
              opacity={1 - (frame % 26) / 26}
            />
            <circle cx={0} cy={0} r={17} fill="#FFFFFF" />
            <circle cx={0} cy={0} r={11} fill="#0284C7" />
          </g>

          {/* Celebratory Destination Pin popping at route end */}
          {frame >= 84 ? (
            <g transform={`translate(${P3.x}, ${P3.y - 18}) scale(${clamp(pinPop, 0, 1.15)})`}>
              <ellipse cx={0} cy={18} rx={24} ry={10} fill="#082032" opacity={0.45} />
              <path
                d="M 0 16 C -22 -6 -32 -22 -32 -38 A 32 32 0 1 1 32 -38 C 32 -22 22 -6 0 16 Z"
                fill="#FF4D6D"
              />
              <circle cx={0} cy={-38} r={13} fill="#FFFFFF" />
            </g>
          ) : null}

          <PopBurst x={P3.x} y={P3.y - 45} localFrame={frame - 86} color="#FACC15" secondary="#FF4D6D" radius={125} />

          {/* Floating Atmospheric Foreground Motes */}
          {CITY_MOTES.map((m, i) => {
            const my = (((m.y - frame * m.speed) % 1300) + 1300) % 1300 + 220;
            const mx = m.x + Math.sin(frame * 0.04 + m.phase) * 18;
            return (
              <circle
                key={`cm-${i}`}
                cx={mx}
                cy={my}
                r={m.r}
                fill={i % 2 === 0 ? '#FEF08A' : '#7DD3FC'}
                opacity={0.35 + 0.25 * Math.sin(frame * 0.08 + m.phase)}
              />
            );
          })}
        </svg>
      </div>
    </AbsoluteFill>
  );
};

/**
 * Geometric Kurzgesagt Iris Wipe Transition between the 3 Showcase Scenes
 */
const HybridTransitionOverlay: React.FC<{ frame: number }> = ({ frame }) => {
  const cuts = [
    { at: S2_START, primary: '#1E1B5E', secondary: '#38BDF8', accent: '#FACC15' },
    { at: S3_START, primary: '#0F4C5C', secondary: '#2DD4BF', accent: '#FACC15' },
  ];
  const active = cuts.find((c) => frame >= c.at - 10 && frame <= c.at + 12);
  if (!active) {
    return null;
  }
  const local = frame - (active.at - 10);
  const prog = interpolate(local, [0, 22], [0, 1], {
    ...clampOpts,
    easing: Easing.inOut(Easing.cubic),
  });
  const outerR = interpolate(prog, [0, 0.46, 1], [0, 1340, 1540], clampOpts);
  const holeR = interpolate(prog, [0.38, 1], [0, 1480], clampOpts);
  const bandW = Math.max(0, outerR - holeR);

  return (
    <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, zIndex: 20 }}>
      {bandW > 2 ? (
        <circle cx={540} cy={960} r={holeR + bandW * 0.5} fill="none" stroke={active.primary} strokeWidth={bandW} />
      ) : null}
      {bandW > 24 ? (
        <circle
          cx={540}
          cy={960}
          r={holeR + bandW * 0.22}
          fill="none"
          stroke={active.secondary}
          strokeWidth={Math.min(96, bandW * 0.32)}
        />
      ) : null}
      <circle
        cx={540}
        cy={960}
        r={interpolate(prog, [0.1, 0.72], [0, 1360], clampOpts)}
        fill="none"
        stroke={active.accent}
        strokeWidth={16}
        strokeDasharray="48 34"
        opacity={interpolate(prog, [0.1, 0.45, 0.78], [0, 0.85, 0], clampOpts)}
      />
    </svg>
  );
};

const CAPTIONS = [
  { start: S1_START, end: S2_START, text: 'وسط جاده بی‌آنتن، اما هنوز به آسمان وصلی!' },
  { start: S2_START, end: S3_START, text: 'ده‌ها ماهواره، ۲۰٬۰۰۰ کیلومتر بالاتر دور زمین می‌چرخن' },
  { start: S3_START, end: VIDEO_CONFIG.durationInFrames, text: 'و مختصات فضایی دقیقاً روی خیابان‌های شهر قفل می‌شه!' },
] as const;

const TestCaptionOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const active = CAPTIONS.find((c) => frame >= c.start && frame < c.end) ?? CAPTIONS[CAPTIONS.length - 1];
  const local = Math.max(0, frame - active.start);
  const enter = spring({ frame: local, fps, config: { damping: 14, stiffness: 190 } });
  const exit = interpolate(frame, [active.end - 8, active.end], [1, 0], clampOpts);

  return (
    <div style={{ ...captionWrapStyle, opacity: exit }}>
      <p
        style={{
          ...captionTextStyle,
          opacity: clamp(enter * exit, 0, 1),
          transform: `translateY(${interpolate(enter, [0, 1], [22, 0])}px)`,
        }}
      >
        {active.text}
      </p>
    </div>
  );
};

export interface ReelKurzgesagtTestProps {
  quality?: EngineQuality;
  muted?: boolean;
}

const TestTimeline: React.FC<{ muted: boolean }> = ({ muted }) => {
  const frame = useCurrentFrame();

  const bgmConfig = useMemo(
    () => ({
      src: BGM.curiousCircuits,
      maxVolume: 0.14,
      fadeInFrames: 18,
      fadeOutFrames: 30,
      loop: true,
    }),
    []
  );

  return (
    <AbsoluteFill style={{ backgroundColor: '#0B0A2A', overflow: 'hidden' }}>
      <AudioMixer bgm={bgmConfig} sfx={SFX_CUES} sfxMasterScale={0.9} muted={muted} />

      <Sequence from={S1_START} durationInFrames={SCENE_DUR} name="01-HybridDesertRoad">
        <HybridScene1Desert />
      </Sequence>
      <Sequence from={S2_START} durationInFrames={SCENE_DUR} name="02-HybridEarthOrbit">
        <HybridScene2Orbit />
      </Sequence>
      <Sequence from={S3_START} durationInFrames={SCENE_DUR} name="03-HybridIsoCity">
        <HybridScene3City />
      </Sequence>

      <HybridTransitionOverlay frame={frame} />

      {/* Subtle static paper grain unifying illustration & SVG overlays */}
      <svg viewBox="0 0 1080 1920" style={grainStyle} preserveAspectRatio="none">
        <defs>
          <filter id="ktHybridGrain">
            <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="3" seed="23" stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>
        <rect x={0} y={0} width={1080} height={1920} filter="url(#ktHybridGrain)" />
      </svg>

      <TestCaptionOverlay />
    </AbsoluteFill>
  );
};

export const ReelKurzgesagtTest: React.FC<ReelKurzgesagtTestProps> = ({
  quality = 'final',
  muted = false,
}) => {
  return (
    <CinemaEngine
      theme={TEST_THEME}
      quality={quality}
      safeZonePreset="instagram-reels"
      direction="rtl"
    >
      <TestTimeline muted={muted} />
    </CinemaEngine>
  );
};

export default ReelKurzgesagtTest;
