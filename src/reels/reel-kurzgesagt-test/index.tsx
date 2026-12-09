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
import desertRoadImg from '../../assets/images/kurzgesagt_desert_empty_1796806363319.jpg';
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
 * Kurzgesagt-styled retro-geometric car (rear 3/4 view) with warm headlights & canyon rim lighting
 */
const MovingDesertCar: React.FC<{
  scale: number;
  steerDeg: number;
  bounceY: number;
  frame: number;
}> = ({ scale, steerDeg, bounceY, frame }) => {
  const tailPulse = 0.86 + 0.14 * Math.sin(frame * 0.25);
  return (
    <g transform={`scale(${scale}) rotate(${steerDeg})`}>
      {/* Dynamic Warm Amber Headlight Cones illuminating dark asphalt ahead */}
      <g style={{ mixBlendMode: 'screen' }} opacity={0.78}>
        <polygon points="-58,-44 -148,-245 -22,-245 -14,-44" fill="url(#ktHeadlightBeam)" />
        <polygon points="14,-44 22,-245 148,-245 58,-44" fill="url(#ktHeadlightBeam)" />
      </g>

      {/* Soft Contact Ground Shadow hugging the asphalt */}
      <ellipse cx={0} cy={38} rx={96} ry={24} fill="#0E0826" opacity={0.72} />

      {/* Rear Tires */}
      <rect x={-76} y={14} width={26} height={34} rx={9} fill="#140D33" />
      <rect x={50} y={14} width={26} height={34} rx={9} fill="#140D33" />

      {/* Car Body with suspension micro-bounce */}
      <g transform={`translate(0, ${bounceY})`}>
        {/* Lower Chassis & Hue-Shifted Shadow */}
        <path
          d="M -86 -8 L -80 -36 L 80 -36 L 86 -8 L 86 24 Q 86 34 74 34 L -74 34 Q -86 34 -86 24 Z"
          fill="url(#ktCarBodyGrad)"
        />
        {/* Crisp Upper Rim Highlight catching canyon moonlight */}
        <path
          d="M -80 -36 L 80 -36 L 76 -26 L -76 -26 Z"
          fill="#FDBA74"
          opacity={0.78}
        />

        {/* Cabin Roof & Angled Pillars */}
        <path
          d="M -68 -36 L -50 -80 Q -46 -88 -36 -88 L 36 -88 Q 46 -88 50 -80 L 68 -36 Z"
          fill="url(#ktCarRoofGrad)"
        />
        {/* Sunlit Roof Cap Strip */}
        <path
          d="M -46 -84 L 46 -84 L 42 -74 L -42 -74 Z"
          fill="#FEF08A"
          opacity={0.68}
        />

        {/* Rear Window with deep midnight sky gradient */}
        <path
          d="M -52 -42 L -39 -72 L 39 -72 L 52 -42 Z"
          fill="url(#ktCarGlassGrad)"
        />
        {/* Subtle Diagonal Specular Glint on Glass */}
        <polygon points="-28,-70 -10,-70 -26,-44 -42,-44" fill="#E0F2FE" opacity={0.22} />

        {/* Rear Bumper Bar */}
        <rect x={-82} y={18} width={164} height={15} rx={7} fill="#2A1854" />
        {/* License Plate Glow */}
        <rect x={-22} y={-2} width={44} height={16} rx={4} fill="#FEF08A" opacity={0.85} />

        {/* Glowing Coral-Amber Tail Lights + Stepped Glow */}
        <g opacity={tailPulse}>
          <circle cx={-60} cy={-8} r={22} fill="#FB7185" opacity={0.28} />
          <circle cx={60} cy={-8} r={22} fill="#FB7185" opacity={0.28} />
          <rect x={-72} y={-16} width={28} height={16} rx={6} fill="#FF4D6D" />
          <rect x={-67} y={-13} width={14} height={10} rx={4} fill="#FEF08A" />
          <rect x={44} y={-16} width={28} height={16} rx={6} fill="#FF4D6D" />
          <rect x={53} y={-13} width={14} height={10} rx={4} fill="#FEF08A" />
        </g>

        {/* Side Mirrors */}
        <rect x={-82} y={-46} width={16} height={10} rx={5} fill="#C2410C" />
        <rect x={66} y={-46} width={16} height={10} rx={5} fill="#C2410C" />
      </g>
    </g>
  );
};

// Exact right-lane S-curve road trajectory matching kurzgesagt_desert_empty_1796806363319.jpg
const sampleDesertRoadPath = (t: number) => {
  // Smooth cubic Bezier following the right lane from bottom foreground into the canyon S-bend
  const u = clamp(t, 0, 1);
  // Segment 1 (0..0.58): Bottom right lane (740, 1740) -> curving smoothly into left canyon bend (448, 1255)
  // Segment 2 (0.58..1.0): Sweeping right around the S-curve (448, 1255) -> distant bend (595, 1142)
  let x: number;
  let y: number;
  let steer: number;

  if (u <= 0.62) {
    const k = u / 0.62;
    const p0 = { x: 730, y: 1745 };
    const p1 = { x: 705, y: 1510 };
    const p2 = { x: 565, y: 1345 };
    const p3 = { x: 435, y: 1245 };
    const inv = 1 - k;
    x = inv ** 3 * p0.x + 3 * inv ** 2 * k * p1.x + 3 * inv * k ** 2 * p2.x + k ** 3 * p3.x;
    y = inv ** 3 * p0.y + 3 * inv ** 2 * k * p1.y + 3 * inv * k ** 2 * p2.y + k ** 3 * p3.y;
    steer = interpolate(k, [0, 0.45, 0.82, 1], [-3, -12, -16, -2], clampOpts);
  } else {
    const k = (u - 0.62) / 0.38;
    const p0 = { x: 435, y: 1245 };
    const p1 = { x: 410, y: 1202 };
    const p2 = { x: 565, y: 1178 };
    const p3 = { x: 605, y: 1138 };
    const inv = 1 - k;
    x = inv ** 3 * p0.x + 3 * inv ** 2 * k * p1.x + 3 * inv * k ** 2 * p2.x + k ** 3 * p3.x;
    y = inv ** 3 * p0.y + 3 * inv ** 2 * k * p1.y + 3 * inv * k ** 2 * p2.y + k ** 3 * p3.y;
    steer = interpolate(k, [0, 0.5, 1], [-2, 11, 4], clampOpts);
  }

  // True perspective shrinking as car travels deeper into the desert canyon
  const scale = interpolate(u, [0, 0.62, 1], [1.26, 0.62, 0.4], clampOpts);
  return { x, y, scale, steer };
};

/**
 * Scene 1: Hybrid Desert Highway (EMPTY AI Kurzgesagt Plate + Live Driving Car, Headlights & Tracking GPS Beacon)
 */
const HybridScene1Desert: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const camScale = interpolate(frame, [0, SCENE_DUR], [1.02, 1.13], {
    ...clampOpts,
    easing: Easing.inOut(Easing.quad),
  });
  const camY = interpolate(frame, [0, SCENE_DUR], [0, -32], clampOpts);
  const driftX = Math.sin(frame * 0.035) * 9;

  // Car travels smoothly up the winding desert highway over the 5-second scene
  const driveT = interpolate(frame, [0, SCENE_DUR], [0.06, 0.88], {
    ...clampOpts,
    easing: Easing.inOut(Easing.quad),
  });
  const car = sampleDesertRoadPath(driveT);
  const bounceY = Math.sin(frame * 0.72) * 2.2;
  const roofX = car.x;
  const roofY = car.y - 78 * car.scale;

  const ping1 = (frame % 40) / 40;
  const ping2 = ((frame + 20) % 40) / 40;
  const beamReveal = interpolate(frame, [16, 56], [0, 1], {
    ...clampOpts,
    easing: Easing.out(Easing.cubic),
  });
  const tagPop = spring({ frame: Math.max(0, frame - 24), fps, config: { damping: 13, stiffness: 175 } });

  // Live subtly ticking GPS latitude as car drives north!
  const latNum = (27.182 + driveT * 0.014).toFixed(3);
  const lonNum = (56.281 + driveT * 0.008).toFixed(3);

  // Shooting comet across top sky
  const cometP = interpolate(frame, [18, 112], [0, 1], clampOpts);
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

        {/* Live Animated Vector Layer: Moving Car + Headlights + Space-Link Tracking Beacon */}
        <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
          <defs>
            <linearGradient id="ktHeadlightBeam" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.88" />
              <stop offset="45%" stopColor="#F59E0B" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="ktCarBodyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#EA580C" />
              <stop offset="52%" stopColor="#9A3412" />
              <stop offset="100%" stopColor="#4C1D4F" />
            </linearGradient>
            <linearGradient id="ktCarRoofGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FB923C" />
              <stop offset="100%" stopColor="#C2410C" />
            </linearGradient>
            <linearGradient id="ktCarGlassGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#312E81" />
              <stop offset="100%" stopColor="#140A33" />
            </linearGradient>
          </defs>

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

          {/* Luminous Vertical Space-Link Beam dynamically tracking the MOVING car roof! */}
          <g opacity={beamReveal}>
            <polygon
              points={`${roofX},${roofY} ${roofX - 115 * beamReveal},95 ${roofX + 115 * beamReveal},95`}
              fill="#38BDF8"
              opacity={0.13}
            />
            <line
              x1={roofX}
              y1={roofY}
              x2={roofX}
              y2={interpolate(beamReveal, [0, 1], [roofY, 95])}
              stroke="#7DD3FC"
              strokeWidth={4.5}
              strokeDasharray="16 18"
              strokeDashoffset={frame * 3.5}
              opacity={0.82}
            />
          </g>

          {/* Animated Kurzgesagt Car actually driving up the empty highway! */}
          <g transform={`translate(${car.x}, ${car.y})`}>
            <MovingDesertCar scale={car.scale} steerDeg={car.steer} bounceY={bounceY} frame={frame} />
          </g>

          {/* Pulsing Blue GPS Sonar Rings locked onto the moving car roof */}
          <g transform={`translate(${roofX}, ${roofY})`}>
            <ellipse
              cx={0}
              cy={0}
              rx={(24 + ping1 * 165) * Math.max(0.65, car.scale)}
              ry={(24 + ping1 * 165) * 0.34 * Math.max(0.65, car.scale)}
              fill="none"
              stroke="#38BDF8"
              strokeWidth={5.5 * (1 - ping1)}
              opacity={1 - ping1}
            />
            <ellipse
              cx={0}
              cy={0}
              rx={(24 + ping2 * 165) * Math.max(0.65, car.scale)}
              ry={(24 + ping2 * 165) * 0.34 * Math.max(0.65, car.scale)}
              fill="none"
              stroke="#FEF08A"
              strokeWidth={4.5 * (1 - ping2)}
              opacity={1 - ping2}
            />
            <circle cx={0} cy={0} r={12 * Math.max(0.7, car.scale)} fill="#FFFFFF" />
            <circle cx={0} cy={0} r={7.5 * Math.max(0.7, car.scale)} fill="#0EA5E9" />
          </g>

          {/* Clean Live-Updating Coordinate Callout tracking smoothly above the moving car */}
          <g
            transform={`translate(${clamp(roofX, 240, 840)}, ${roofY - 115}) scale(${clamp(tagPop, 0, 1)})`}
          >
            <rect x={-182} y={-34} width={364} height={68} rx={34} fill="#0F0B2E" fillOpacity={0.86} />
            <rect x={-182} y={-34} width={364} height={68} rx={34} fill="none" stroke="#38BDF8" strokeWidth={3.5} />
            <circle cx={-146} cy={0} r={9} fill="#34D399" />
            <text
              x={16}
              y={10}
              textAnchor="middle"
              fontFamily="'JetBrains Mono', monospace"
              fontSize={24}
              fontWeight={800}
              fill="#FEF08A"
              direction="ltr"
              unicodeBidi="isolate"
            >
              {`${latNum}° N · ${lonNum}° E`}
            </text>
          </g>

          <PopBurst x={roofX} y={roofY} localFrame={frame - 26} color="#38BDF8" secondary="#FEF08A" radius={120} />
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
