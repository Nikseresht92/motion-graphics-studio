import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_FONT_FAMILY, clamp } from '../../engine';
import {
  KurzgesagtBird,
  KurzgesagtFace,
  KurzgesagtGpsBackdrop,
  KurzgesagtGpsPatterns,
  KurzgesagtGpsStarfield,
  KurzgesagtPopBurst,
  KurzgesagtSatellite,
  KurzgesagtSteppedHalo,
} from './kurzgesagtDefs';
import { CUES, toPersianDigits } from './timings';

const stageStyle: React.CSSProperties = {
  width: 1080,
  height: 1075,
  overflow: 'visible',
};

const clampOpts = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

/**
 * Part 2: Scenes 6–11 (Global frames CUES.scene6Start=545 .. CUES.scene12Start=1591)
 * - Scene 6 (545..730): Truth — Satellite beams one-way golden cone, phone wears headphones & passively listens
 * - Scene 7 (730..885): 20,000 km satellite constellation orbiting cel-shaded Kurzgesagt Earth
 * - Scene 8 (885..1055): Macro cutaway inside hero satellite revealing spinning Cesium Atomic Clock
 * - Scene 9 (1055..1252): Light-speed radio packet racing to phone + micro-stopwatch measuring 0.067s delay
 * - Scene 10 (1252..1422): Thundercloud character lightning bolt flash + explorer bird starting stopwatch
 * - Scene 11 (1422..1591): Soundwaves arrive (3s ≈ 1km) -> morphs into GPS delay-to-distance formula
 */
export const Part2_Scenes6to11: React.FC = () => {
  const localPartFrame = useCurrentFrame();
  const globalFrame = CUES.scene6Start + localPartFrame;
  const { fps } = useVideoConfig();

  const isS6 = globalFrame < CUES.scene7Start;
  const isS7 = globalFrame >= CUES.scene7Start && globalFrame < CUES.scene8Start;
  const isS8 = globalFrame >= CUES.scene8Start && globalFrame < CUES.scene9Start;
  const isS9 = globalFrame >= CUES.scene9Start && globalFrame < CUES.scene10Start;
  const isS10 = globalFrame >= CUES.scene10Start && globalFrame < CUES.scene11Start;
  const isS11 = globalFrame >= CUES.scene11Start;

  // ---- SCENE 6: Passive Listening Receiver ----
  const s6Local = Math.max(0, globalFrame - CUES.scene6Start);
  const s6Enter = spring({ frame: s6Local, fps, config: { damping: 14, stiffness: 140, mass: 0.85 } });
  const s6WavePhase = (s6Local * 0.036) % 1;

  // ---- SCENE 7: 20,000 km Orbit Constellation ----
  const s7Local = Math.max(0, globalFrame - CUES.scene7Start);
  const s7Enter = spring({ frame: s7Local, fps, config: { damping: 14, stiffness: 130, mass: 0.9 } });

  // ---- SCENE 8: Atomic Clock Macro Cutaway ----
  const s8Local = Math.max(0, globalFrame - CUES.scene8Start);
  const s8Enter = spring({ frame: s8Local, fps, config: { damping: 13, stiffness: 150, mass: 0.85 } });
  const s8ShellOpen = spring({ frame: Math.max(0, s8Local - 10), fps, config: { damping: 14, stiffness: 120 } });
  const msTick = String(410 + ((s8Local * 17) % 580)).padStart(3, '0');

  // ---- SCENE 9: Light-Speed 0.067s Delay Measurement ----
  const s9Local = Math.max(0, globalFrame - CUES.scene9Start);
  const s9Enter = spring({ frame: s9Local, fps, config: { damping: 14, stiffness: 145 } });
  const s9Flight = interpolate(s9Local, [18, 78], [0, 1], { ...clampOpts, easing: Easing.inOut(Easing.quad) });
  const s9DelaySec = (s9Flight * 0.067).toFixed(3);

  // ---- SCENE 10: Thundercloud Lightning Flash + Stopwatch ----
  const s10Local = Math.max(0, globalFrame - CUES.scene10Start);
  const s10Enter = spring({ frame: s10Local, fps, config: { damping: 14, stiffness: 140 } });
  const boltLocal = globalFrame - CUES.s10BoltStrike;
  const boltFlash =
    boltLocal >= 0 && boltLocal <= 24
      ? interpolate(boltLocal, [0, 4, 14, 24], [0, 1, 0.85, 0], clampOpts)
      : 0;
  const s10WatchVal = interpolate(boltLocal, [0, 120], [0, 3.0], clampOpts);

  // ---- SCENE 11: Acoustic Rings -> GPS Distance Formula ----
  const s11Local = Math.max(0, globalFrame - CUES.scene11Start);
  const s11Enter = spring({ frame: s11Local, fps, config: { damping: 14, stiffness: 145 } });
  const s11GpsCard = spring({ frame: Math.max(0, s11Local - 52), fps, config: { damping: 12, stiffness: 165 } });

  return (
    <svg viewBox="0 0 1080 1075" style={stageStyle}>
      <KurzgesagtGpsPatterns prefix="gpsP2" />

      {/* ====================================================================
          SCENE 6 (545..730): TRUTH — ONE-WAY GOLDEN CONE + LISTENING PHONE
      ==================================================================== */}
      {isS6 ? (
        <g>
          <KurzgesagtGpsBackdrop localFrame={s6Local} theme="space" />
          <KurzgesagtGpsStarfield localFrame={s6Local} showComet opacity={0.78} />

          {/* Wide Flat Stepped Golden Downward Broadcast Cone */}
          <g opacity={interpolate(s6Enter, [0, 1], [0, 1])}>
            <polygon points="540,220 215,785 865,785" fill="#FACC15" opacity={0.14} />
            <polygon points="540,220 315,785 765,785" fill="#FEF08A" opacity={0.16} />

            {/* Smooth Downward-Only Arc Waves */}
            {[0, 1, 2, 3].map((i) => {
              const p = (s6WavePhase + i * 0.25) % 1;
              const y = interpolate(p, [0, 1], [275, 695]);
              const halfW = interpolate(p, [0, 1], [54, 225]);
              const op = interpolate(p, [0, 0.15, 0.85, 1], [0, 0.95, 0.85, 0], clampOpts);
              return (
                <path
                  key={`dnw-${i}`}
                  d={`M ${540 - halfW} ${y} Q 540 ${y + 52} ${540 + halfW} ${y}`}
                  fill="none"
                  stroke={i % 2 === 0 ? '#FACC15' : '#38BDF8'}
                  strokeWidth={11}
                  strokeLinecap="round"
                  opacity={op}
                />
              );
            })}
          </g>

          {/* Cheerful Smiling Satellite Broadcasting From Top */}
          <g transform={`translate(540, ${175 + Math.sin(s6Local * 0.08) * 9}) scale(${interpolate(s6Enter, [0, 1], [0.7, 1.08])})`}>
            <KurzgesagtSatellite frame={s6Local} showFace mood="happy" accentColor="#FACC15" />
          </g>

          {/* Calm Smartphone Character Wearing Cute Flat Headphones (Passive Listener!) */}
          <g transform={`translate(540, ${785 + Math.sin(s6Local * 0.09) * 5}) scale(${interpolate(s6Enter, [0, 1], [0.75, 1])})`}>
            {/* Headphone Band Arc */}
            <path d="M -160 -40 C -160 -215 160 -215 160 -40" fill="none" stroke="#FACC15" strokeWidth={22} strokeLinecap="round" />
            <path d="M -160 -40 C -160 -215 160 -215 160 -40" fill="none" stroke="#FEF08A" strokeWidth={8} strokeLinecap="round" opacity={0.7} />
            {/* Left & Right Headphone Ear Cups */}
            <rect x={-188} y={-78} width={48} height={116} rx={24} fill="#F59E0B" />
            <rect x={-152} y={-64} width={22} height={88} rx={11} fill="#1E1046" />
            <rect x={140} y={-78} width={48} height={116} rx={24} fill="#F59E0B" />
            <rect x={130} y={-64} width={22} height={88} rx={11} fill="#1E1046" />

            {/* Phone Body */}
            <rect x={-136} y={-155} width={272} height={310} rx={44} fill="#090726" transform="translate(10, 14)" />
            <rect x={-136} y={-155} width={272} height={310} rx={44} fill="#1E293B" />
            <rect x={-118} y={-137} width={236} height={274} rx={32} fill="#0F3559" />

            {/* Happy listening face */}
            <g transform="translate(0, -34)">
              <KurzgesagtFace mood="proud" frame={s6Local} scale={1.08} darkSurface />
            </g>

            {/* Live Golden Equalizer Waveform Bars inside screen */}
            <g transform="translate(0, 62)">
              {[-72, -48, -24, 0, 24, 48, 72].map((bx, i) => {
                const h = 16 + Math.abs(Math.sin(s6Local * 0.24 + i * 0.9)) * 42;
                return (
                  <rect
                    key={`eq-${i}`}
                    x={bx - 7}
                    y={-h / 2}
                    width={14}
                    height={h}
                    rx={7}
                    fill={i % 2 === 0 ? '#FACC15' : '#38BDF8'}
                  />
                );
              })}
            </g>
          </g>

          {/* Crisp Side Badge: One-way Receive Only */}
          <g transform={`translate(845, 480) scale(${interpolate(s6Enter, [0, 1], [0.6, 1])})`}>
            <rect x={-125} y={-44} width={250} height={88} rx={26} fill="#0C0728" transform="translate(0, 9)" />
            <rect x={-125} y={-44} width={250} height={88} rx={26} fill="#2DD4BF" />
            <text
              x={0}
              y={11}
              textAnchor="middle"
              fontFamily={DEFAULT_FONT_FAMILY}
              fontSize={29}
              fontWeight={900}
              fill="#042622"
              direction="rtl"
            >
              فقط دریافت ↓
            </text>
          </g>

          <KurzgesagtPopBurst x={540} y={640} localFrame={s6Local - 16} color="#FACC15" secondaryColor="#2DD4BF" radius={190} />
        </g>
      ) : null}

      {/* ====================================================================
          SCENE 7 (730..885): 20,000 KM SATELLITE CONSTELLATION AROUND EARTH
      ==================================================================== */}
      {isS7 ? (
        <g>
          <KurzgesagtGpsBackdrop localFrame={s7Local} theme="space" />
          <KurzgesagtGpsStarfield localFrame={s7Local} showComet opacity={0.95} />

          <g transform={`translate(540, 520) scale(${interpolate(s7Enter, [0, 1], [0.72, 1])})`}>
            {/* Outer Orbital Rings (3 inclined planes) */}
            {[-28, 32, 0].map((tilt, idx) => (
              <g key={`orb-${idx}`} transform={`rotate(${tilt})`}>
                <ellipse
                  cx={0}
                  cy={0}
                  rx={425 - idx * 24}
                  ry={215 + idx * 78}
                  fill="none"
                  stroke={idx === 2 ? '#FACC15' : '#38BDF8'}
                  strokeWidth={idx === 2 ? 4.5 : 3.5}
                  strokeDasharray="18 16"
                  opacity={idx === 2 ? 0.65 : 0.42}
                />
              </g>
            ))}

            {/* Stepped Atmosphere Halo around Earth */}
            <KurzgesagtSteppedHalo cx={0} cy={0} rx={245} ry={245} color="#38BDF8" accentColor="#2DD4BF" />

            {/* Flat Cel-Shaded Kurzgesagt Earth */}
            <circle cx={0} cy={0} r={178} fill="#0284C7" />
            {/* Deep hue-shifted terminator crescent */}
            <path d="M -90 -153 A 178 178 0 0 0 148 98 A 178 178 0 0 1 -90 -153 Z" fill="#0369A1" opacity={0.7} />
            {/* Continents */}
            <path d="M -112 -74 Q -52 -128 24 -86 Q 74 -42 18 10 Q -48 34 -112 -22 Z" fill="#10B981" />
            <path d="M 52 -106 Q 124 -82 136 -18 Q 92 18 54 -28 Z" fill="#34D399" />
            <path d="M -42 64 Q 32 48 88 94 Q 44 148 -32 132 Z" fill="#10B981" />
            {/* Floating white flat cloud pills */}
            <rect x={-125 + Math.sin(s7Local * 0.03) * 14} y={-28} width={88} height={22} rx={11} fill="#FFFFFF" opacity={0.85} />
            <rect x={28 - Math.sin(s7Local * 0.025) * 12} y={48} width={96} height={20} rx={10} fill="#E0F2FE" opacity={0.8} />
            <circle cx={0} cy={0} r={178} fill="url(#gpsP2StippleCyan)" mask="url(#gpsP2StippleMaskEdge)" />

            {/* 6 Animated Orbiting Mini Kurzgesagt Satellites */}
            {[
              { tilt: -28, rx: 425, ry: 215, phase: 0.2, speed: 0.024 },
              { tilt: -28, rx: 425, ry: 215, phase: 3.34, speed: 0.024 },
              { tilt: 32, rx: 401, ry: 293, phase: 1.1, speed: -0.021 },
              { tilt: 32, rx: 401, ry: 293, phase: 4.24, speed: -0.021 },
              { tilt: 0, rx: 377, ry: 371, phase: 2.3, speed: 0.019 },
              { tilt: 0, rx: 377, ry: 371, phase: 5.44, speed: 0.019 },
            ].map((orb, idx) => {
              const ang = orb.phase + s7Local * orb.speed;
              const ox = Math.cos(ang) * orb.rx;
              const oy = Math.sin(ang) * orb.ry;
              const rad = (orb.tilt * Math.PI) / 180;
              const rxPos = ox * Math.cos(rad) - oy * Math.sin(rad);
              const ryPos = ox * Math.sin(rad) + oy * Math.cos(rad);
              return (
                <g key={`osat-${idx}`} transform={`translate(${rxPos}, ${ryPos}) scale(0.46)`}>
                  <KurzgesagtSatellite frame={s7Local + idx * 11} rotation={(ang * 180) / Math.PI + 90} />
                </g>
              );
            })}

            {/* Crisp Geometric Altitude Measurement Bracket: 20,000 km */}
            <g transform="translate(0, -182)">
              <line x1={0} y1={0} x2={0} y2={-188} stroke="#FACC15" strokeWidth={6} strokeDasharray="12 10" />
              <circle cx={0} cy={0} r={9} fill="#38BDF8" />
              <circle cx={0} cy={-188} r={9} fill="#FACC15" />
              <g transform="translate(155, -102)">
                <rect x={-130} y={-40} width={260} height={80} rx={24} fill="#0A1436" transform="translate(0, 8)" />
                <rect x={-130} y={-40} width={260} height={80} rx={24} fill="#FACC15" />
                <text
                  x={0}
                  y={12}
                  textAnchor="middle"
                  fontFamily={DEFAULT_FONT_FAMILY}
                  fontSize={31}
                  fontWeight={900}
                  fill="#1E1046"
                  direction="rtl"
                >
                  ۲۰٬۰۰۰ کیلومتر
                </text>
              </g>
            </g>
          </g>
        </g>
      ) : null}

      {/* ====================================================================
          SCENE 8 (885..1055): MACRO ATOMIC CLOCK CUTAWAY INSIDE SATELLITE
      ==================================================================== */}
      {isS8 ? (
        <g>
          <KurzgesagtGpsBackdrop localFrame={s8Local} theme="atomic" />
          <KurzgesagtGpsStarfield localFrame={s8Local} showComet={false} opacity={0.62} />

          <KurzgesagtSteppedHalo cx={540} cy={495} rx={360} ry={340} color="#2DD4BF" accentColor="#FACC15" />

          {/* Hero Giant Satellite Chassis Splitting Open to Reveal Atomic Clock */}
          <g transform={`translate(540, ${495 + Math.sin(s8Local * 0.08) * 7}) scale(${interpolate(s8Enter, [0, 1], [0.76, 1])})`}>
            {/* Solar Wing Stubs on Sides */}
            <rect x={-480} y={-68} width={160} height={136} rx={22} fill="#0284C7" />
            <rect x={-466} y={-54} width={132} height={108} rx={14} fill="#0EA5E9" />
            <rect x={320} y={-68} width={160} height={136} rx={22} fill="#0284C7" />
            <rect x={334} y={-54} width={132} height={108} rx={14} fill="#0EA5E9" />

            {/* Deep Interior Chamber */}
            <rect x={-295} y={-245} width={590} height={490} rx={64} fill="#091D2E" transform="translate(0, 16)" />
            <rect x={-295} y={-245} width={590} height={490} rx={64} fill="#112E45" />
            <rect x={-268} y={-218} width={536} height={436} rx={48} fill="#082032" />

            {/* Sliding Gold Foil Outer Doors Parting Left & Right */}
            <rect
              x={-295 - s8ShellOpen * 72}
              y={-245}
              width={118}
              height={490}
              rx={42}
              fill="#F59E0B"
            />
            <rect
              x={-282 - s8ShellOpen * 72}
              y={-228}
              width={92}
              height={456}
              rx={32}
              fill="#FACC15"
            />
            <rect
              x={177 + s8ShellOpen * 72}
              y={-245}
              width={118}
              height={490}
              rx={42}
              fill="#F59E0B"
            />
            <rect
              x={190 + s8ShellOpen * 72}
              y={-228}
              width={92}
              height={456}
              rx={32}
              fill="#FACC15"
            />

            {/* Luminous Spinning Cesium Atomic Core inside Chamber */}
            <g transform="translate(0, -45)">
              <g transform={`rotate(${s8Local * 1.4})`}>
                <ellipse cx={0} cy={0} rx={165} ry={60} fill="none" stroke="#2DD4BF" strokeWidth={8} />
                <ellipse cx={0} cy={0} rx={165} ry={60} fill="none" stroke="#38BDF8" strokeWidth={8} transform="rotate(60)" />
                <ellipse cx={0} cy={0} rx={165} ry={60} fill="none" stroke="#FACC15" strokeWidth={8} transform="rotate(120)" />
                {/* Orbiting electrons */}
                <circle cx={165} cy={0} r={14} fill="#FEF08A" />
                <circle cx={-82} cy={142} r={14} fill="#5EEAD4" />
                <circle cx={-82} cy={-142} r={14} fill="#7DD3FC" />
              </g>
              {/* Nucleus */}
              <circle cx={0} cy={0} r={44} fill="#F59E0B" />
              <circle cx={0} cy={0} r={32} fill="#FEF08A" />
              <circle cx={-10} cy={-10} r={10} fill="#FFFFFF" opacity={0.85} />
            </g>

            {/* High-Precision Digital Atomic Clock Display */}
            <g transform="translate(0, 145)">
              <rect x={-215} y={-48} width={430} height={96} rx={24} fill="#0F172A" />
              <rect x={-215} y={-48} width={430} height={96} rx={24} fill="none" stroke="#2DD4BF" strokeWidth={5} />
              <text
                x={0}
                y={-10}
                textAnchor="middle"
                fontFamily={DEFAULT_FONT_FAMILY}
                fontSize={22}
                fontWeight={800}
                fill="#5EEAD4"
                direction="rtl"
              >
                ساعت اتمی ماهواره
              </text>
              <text
                x={0}
                y={32}
                textAnchor="middle"
                fontFamily="'JetBrains Mono', monospace"
                fontSize={36}
                fontWeight={900}
                fill="#FACC15"
                direction="ltr"
                unicodeBidi="isolate"
              >
                {`14:30:12.${msTick}`}
              </text>
            </g>
          </g>

          {/* Broadcast Tag Pill Below */}
          <g transform={`translate(540, 865) scale(${clamp(s8ShellOpen, 0, 1)})`}>
            <rect x={-255} y={-42} width={510} height={84} rx={28} fill="#041E2B" transform="translate(0, 9)" />
            <rect x={-255} y={-42} width={510} height={84} rx={28} fill="#2DD4BF" />
            <text
              x={0}
              y={11}
              textAnchor="middle"
              fontFamily={DEFAULT_FONT_FAMILY}
              fontSize={30}
              fontWeight={900}
              fill="#042622"
              direction="rtl"
            >
              «من اینجام و ساعت دقیق الان اینه!»
            </text>
          </g>

          <KurzgesagtPopBurst x={540} y={450} localFrame={s8Local - 16} color="#2DD4BF" secondaryColor="#FACC15" radius={240} />
        </g>
      ) : null}

      {/* ====================================================================
          SCENE 9 (1055..1252): LIGHT-SPEED PACKET & 0.067s DELAY STOPWATCH
      ==================================================================== */}
      {isS9 ? (
        <g>
          <KurzgesagtGpsBackdrop localFrame={s9Local} theme="space" />
          <KurzgesagtGpsStarfield localFrame={s9Local} showComet opacity={0.82} />

          {/* Diagonal Light-Speed Trajectory Beam from Top-Left Sat to Bottom-Right Phone */}
          <line
            x1={235}
            y1={235}
            x2={835}
            y2={795}
            stroke="#38BDF8"
            strokeWidth={8}
            strokeDasharray="18 18"
            opacity={0.55}
          />
          <line
            x1={235}
            y1={235}
            x2={interpolate(s9Flight, [0, 1], [235, 835])}
            y2={interpolate(s9Flight, [0, 1], [235, 795])}
            stroke="#FACC15"
            strokeWidth={14}
            strokeLinecap="round"
          />

          {/* Racing Golden Light-Speed Signal Packet */}
          <g
            transform={`translate(${interpolate(s9Flight, [0, 1], [235, 835])}, ${interpolate(s9Flight, [0, 1], [235, 795])})`}
          >
            <KurzgesagtSteppedHalo cx={0} cy={0} rx={72} ry={72} color="#FACC15" accentColor="#FFFFFF" />
            <circle cx={0} cy={0} r={28} fill="#FACC15" />
            <circle cx={0} cy={0} r={14} fill="#FFFFFF" />
          </g>

          {/* Top-Left Sender Satellite */}
          <g transform={`translate(215, 210) scale(${interpolate(s9Enter, [0, 1], [0.65, 0.85])})`}>
            <KurzgesagtSatellite frame={s9Local} rotation={-38} showFace mood="happy" />
          </g>
          {/* Timestamp Tag: Sent */}
          <g transform="translate(230, 345)">
            <rect x={-120} y={-32} width={240} height={64} rx={20} fill="#0F172A" />
            <text x={0} y={10} textAnchor="middle" fontFamily={DEFAULT_FONT_FAMILY} fontSize={25} fontWeight={800} fill="#7DD3FC" direction="rtl">
              ارسال: ۱۲.۴۸۲
            </text>
          </g>

          {/* Bottom-Right Receiver Phone */}
          <g transform={`translate(855, 815) scale(${interpolate(s9Enter, [0, 1], [0.65, 0.92])})`}>
            <rect x={-95} y={-125} width={190} height={250} rx={36} fill="#090726" transform="translate(8, 12)" />
            <rect x={-95} y={-125} width={190} height={250} rx={36} fill="#1E293B" />
            <rect x={-80} y={-110} width={160} height={220} rx={26} fill="#0E7490" />
            <KurzgesagtFace mood={s9Flight >= 0.98 ? 'proud' : 'curious'} frame={s9Local} scale={0.85} darkSurface />
          </g>
          {/* Timestamp Tag: Received */}
          <g transform="translate(555, 835)">
            <rect x={-135} y={-32} width={270} height={64} rx={20} fill="#0F172A" />
            <text x={0} y={10} textAnchor="middle" fontFamily={DEFAULT_FONT_FAMILY} fontSize={25} fontWeight={800} fill="#34D399" direction="rtl">
              دریافت: ۱۲.۵۴۹
            </text>
          </g>

          {/* Hero Flat Kurzgesagt Stopwatch Center-Right Measuring Δt = 0.067s */}
          <g transform={`translate(765, 345) scale(${interpolate(s9Enter, [0, 1], [0.7, 1])})`}>
            <rect x={-26} y={-172} width={52} height={26} rx={10} fill="#F59E0B" />
            <rect x={-12} y={-150} width={24} height={26} fill="#94A3B8" />
            <circle cx={0} cy={12} r={146} fill="#0B0928" />
            <circle cx={0} cy={0} r={146} fill="#1E1B5E" />
            <circle cx={0} cy={0} r={126} fill="#312E81" />
            <circle
              cx={0}
              cy={0}
              r={110}
              fill="none"
              stroke="#FACC15"
              strokeWidth={12}
              strokeDasharray={`${s9Flight * 691} 691`}
              transform="rotate(-90)"
              strokeLinecap="round"
            />
            <text x={0} y={-24} textAnchor="middle" fontFamily={DEFAULT_FONT_FAMILY} fontSize={24} fontWeight={800} fill="#BAE6FD" direction="rtl">
              اختلاف زمان
            </text>
            <text
              x={0}
              y={26}
              textAnchor="middle"
              fontFamily={DEFAULT_FONT_FAMILY}
              fontSize={44}
              fontWeight={900}
              fill="#FACC15"
              direction="rtl"
            >
              {`${toPersianDigits(s9DelaySec)} ثانیه`}
            </text>
            <text x={0} y={64} textAnchor="middle" fontFamily={DEFAULT_FONT_FAMILY} fontSize={22} fontWeight={800} fill="#34D399" direction="rtl">
              با سرعت نور!
            </text>
          </g>

          <KurzgesagtPopBurst x={855} y={760} localFrame={s9Local - 78} color="#FACC15" secondaryColor="#34D399" radius={180} />
        </g>
      ) : null}

      {/* ====================================================================
          SCENE 10 (1252..1422): THUNDERCLOUD LIGHTNING BOLT + BIRD STOPWATCH
      ==================================================================== */}
      {isS10 ? (
        <g>
          <KurzgesagtGpsBackdrop localFrame={s10Local} theme="storm" />

          {/* Brief Sky Flash on Lightning Strike */}
          {boltFlash > 0.02 ? (
            <rect x={-80} y={-240} width={1240} height={1520} fill="#FEF08A" opacity={boltFlash * 0.24} />
          ) : null}

          {/* Rolling Kurzgesagt Night Hills */}
          <path d="M -60 845 Q 240 725 560 815 Q 840 730 1140 825 L 1140 1120 L -60 1120 Z" fill="#1E1B4B" />
          <path d="M -60 895 Q 340 815 640 880 Q 890 835 1140 905 L 1140 1120 L -60 1120 Z" fill="#0F766E" />

          {/* Jagged Flat Stepped Golden Lightning Bolt striking Left Hill */}
          {boltLocal >= 0 ? (
            <g opacity={interpolate(boltLocal, [0, 3, 22, 65], [0, 1, 0.92, 0.28], clampOpts)}>
              <polygon
                points="325,355 245,540 315,540 235,765 375,515 305,515 385,355"
                fill="#FACC15"
              />
              <polygon
                points="325,365 268,528 320,528 258,725 358,525 308,525 366,365"
                fill="#FFFFFF"
              />
            </g>
          ) : null}

          {/* Expressive Puffy Flat Stepped Kurzgesagt Thundercloud Character */}
          <g transform={`translate(335, ${245 + Math.sin(s10Local * 0.09) * 8}) scale(${interpolate(s10Enter, [0, 1], [0.7, 1])})`}>
            {/* Hard shadow underside */}
            <g transform="translate(0, 18)">
              <circle cx={-125} cy={30} r={78} fill="#1E1046" />
              <circle cx={125} cy={35} r={72} fill="#1E1046" />
              <circle cx={-45} cy={-25} r={96} fill="#1E1046" />
              <circle cx={65} cy={-12} r={88} fill="#1E1046" />
              <rect x={-135} y={18} width={270} height={88} rx={44} fill="#1E1046" />
            </g>
            {/* Main Stepped Indigo-Slate Cloud */}
            <circle cx={-125} cy={30} r={78} fill="#4338CA" />
            <circle cx={125} cy={35} r={72} fill="#4338CA" />
            <circle cx={-45} cy={-25} r={96} fill="#6366F1" />
            <circle cx={65} cy={-12} r={88} fill="#4F46E5" />
            <rect x={-135} y={18} width={270} height={88} rx={44} fill="#4338CA" />
            {/* Face on cloud */}
            <g transform="translate(8, 22)">
              <KurzgesagtFace mood={boltLocal >= 0 && boltLocal < 28 ? 'proud' : 'focused'} frame={s10Local} scale={1.08} darkSurface />
            </g>
          </g>

          {/* Explorer Bird Watching Flash from Right Hill */}
          <g transform="translate(835, 815)">
            <KurzgesagtBird
              frame={s10Local}
              scale={1.32}
              facingLeft
              mood={boltLocal >= 0 && boltLocal < 30 ? 'surprised' : 'happy'}
              accessory="explorer"
            />
          </g>

          {/* Big Crisp Stopwatch on Right Measuring Sound Delay */}
          <g transform={`translate(795, 455) scale(${interpolate(s10Enter, [0, 1], [0.65, 1])})`}>
            <rect x={-24} y={-152} width={48} height={24} rx={8} fill="#FACC15" />
            <circle cx={0} cy={12} r={134} fill="#140A3D" />
            <circle cx={0} cy={0} r={134} fill="#2A1B6E" />
            <circle cx={0} cy={0} r={112} fill="#1B1248" />
            <text x={0} y={-22} textAnchor="middle" fontFamily={DEFAULT_FONT_FAMILY} fontSize={23} fontWeight={800} fill="#BAE6FD" direction="rtl">
              شمارش تا صدا
            </text>
            <text x={0} y={32} textAnchor="middle" fontFamily={DEFAULT_FONT_FAMILY} fontSize={48} fontWeight={900} fill="#FACC15" direction="rtl">
              {`${toPersianDigits(s10WatchVal.toFixed(1))} ثانیه`}
            </text>
          </g>

          <KurzgesagtPopBurst x={275} y={760} localFrame={boltLocal} color="#FACC15" secondaryColor="#FFFFFF" radius={195} count={10} />
        </g>
      ) : null}

      {/* ====================================================================
          SCENE 11 (1422..1591): SOUNDWAVES -> GPS DELAY-TO-DISTANCE FORMULA
      ==================================================================== */}
      {isS11 ? (
        <g>
          <KurzgesagtGpsBackdrop localFrame={s11Local} theme="radar" />
          <KurzgesagtGpsStarfield localFrame={s11Local} showComet={false} opacity={0.55} />

          {/* Top Acoustic Wave Illustration (3s ≈ 1 km) */}
          <g transform={`translate(540, 255) scale(${interpolate(s11Enter, [0, 1], [0.76, 1])})`}>
            <rect x={-425} y={-135} width={850} height={270} rx={42} fill="#071B36" transform="translate(0, 14)" />
            <rect x={-425} y={-135} width={850} height={270} rx={42} fill="#10365C" />

            {/* Lightning icon on Left */}
            <g transform="translate(-310, 0)">
              <circle cx={0} cy={0} r={62} fill="#1E1B5E" />
              <polygon points="8,-40 -22,6 2,6 -12,42 26,-6 2,-6" fill="#FACC15" />
            </g>

            {/* Expanding Acoustic Soundwave Arcs traveling Left -> Right */}
            {[0, 1, 2, 3].map((i) => {
              const p = ((s11Local * 0.032) + i * 0.25) % 1;
              const x = interpolate(p, [0, 1], [-230, 185]);
              const op = interpolate(p, [0, 0.2, 0.8, 1], [0, 1, 0.9, 0], clampOpts);
              return (
                <path
                  key={`sw-${i}`}
                  d={`M ${x} -58 Q ${x + 36} 0 ${x} 58`}
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth={10}
                  strokeLinecap="round"
                  opacity={op}
                />
              );
            })}

            {/* Bird Listener on Right */}
            <g transform="translate(295, 10)">
              <KurzgesagtBird frame={s11Local} scale={0.95} facingLeft accessory="explorer" />
            </g>

            {/* Crisp Ratio Pill */}
            <rect x={-165} y={56} width={330} height={58} rx={22} fill="#FACC15" />
            <text x={0} y={95} textAnchor="middle" fontFamily={DEFAULT_FONT_FAMILY} fontSize={29} fontWeight={900} fill="#1E1046" direction="rtl">
              ۳ ثانیه تاخیر ≈ ۱ کیلومتر
            </text>
          </g>

          {/* Downward Connector Arrow */}
          <g transform="translate(540, 465)" opacity={clamp(s11GpsCard, 0, 1)}>
            <line x1={0} y1={-34} x2={0} y2={24} stroke="#FACC15" strokeWidth={10} strokeLinecap="round" />
            <polyline points="-22,6 0,30 22,6" fill="none" stroke="#FACC15" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
          </g>

          {/* Bottom Hero GPS Distance Formula Board */}
          <g transform={`translate(540, 715) scale(${interpolate(s11GpsCard, [0, 1], [0.7, 1])})`}>
            <KurzgesagtSteppedHalo cx={0} cy={0} rx={420} ry={220} color="#38BDF8" accentColor="#2DD4BF" />
            <rect x={-435} y={-175} width={870} height={350} rx={46} fill="#05172E" transform="translate(0, 16)" />
            <rect x={-435} y={-175} width={870} height={350} rx={46} fill="#0D4A6E" />
            <rect x={-416} y={-156} width={832} height={312} rx={36} fill="#0B3354" />

            {/* Visual Distance Ruler: Mini Satellite <---- Distance ----> Mini Phone */}
            <g transform="translate(0, -52)">
              <g transform="translate(-295, 0) scale(0.54)">
                <KurzgesagtSatellite frame={s11Local} accentColor="#FACC15" />
              </g>
              <line x1={-195} y1={0} x2={220} y2={0} stroke="#2DD4BF" strokeWidth={10} strokeDasharray="16 14" strokeLinecap="round" />
              <circle cx={-195} cy={0} r={11} fill="#FACC15" />
              <circle cx={220} cy={0} r={11} fill="#38BDF8" />
              {/* Mini Phone Icon */}
              <g transform="translate(295, 0)">
                <rect x={-36} y={-54} width={72} height={108} rx={16} fill="#1E293B" />
                <rect x={-28} y={-44} width={56} height={88} rx={10} fill="#38BDF8" />
                <circle cx={0} cy={0} r={11} fill="#FFFFFF" />
              </g>
            </g>

            {/* Formula Equation Bar */}
            <rect x={-370} y={42} width={740} height={86} rx={26} fill="#091D34" />
            <text
              x={0}
              y={96}
              textAnchor="middle"
              fontFamily={DEFAULT_FONT_FAMILY}
              fontSize={34}
              fontWeight={900}
              fill="#FACC15"
              direction="rtl"
            >
              تاخیر زمان × سرعت نور = فاصله دقیق تا ماهواره
            </text>
          </g>

          <KurzgesagtPopBurst x={540} y={715} localFrame={s11Local - 56} color="#2DD4BF" secondaryColor="#FACC15" radius={230} />
        </g>
      ) : null}
    </svg>
  );
};
