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
import { CUES } from './timings';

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
 * Part 1: Scenes 1–5 (Global frames 0 .. CUES.scene6Start = 545)
 * - Scene 1 (0..115): Desert night road + explorer bird + Airplane mode ON + No signal/Wi-Fi
 * - Scene 2 (115..248): Macro hero smartphone with glowing pulsing blue GPS dot & radar cone
 * - Scene 3 (248..339): Dramatic cosmic zoom-out + bold "چطوری؟" burst + orbital satellites peeking
 * - Scene 4 (339..491): Myth scene (ruby): straining phone trying to send coral uplink waves to space
 * - Scene 5 (491..545): Dramatic flat stepped Red X myth-bust + shattered waves + startled bird!
 */
export const Part1_Scenes1to5: React.FC = () => {
  const frame = useCurrentFrame(); // Local frame inside Part1 = global frame 0..545
  const { fps } = useVideoConfig();

  const isS1 = frame < CUES.scene2Start;
  const isS2 = frame >= CUES.scene2Start && frame < CUES.scene3Start;
  const isS3 = frame >= CUES.scene3Start && frame < CUES.scene4Start;
  const isS4 = frame >= CUES.scene4Start && frame < CUES.scene5Start;
  const isS5 = frame >= CUES.scene5Start;

  // ---- SCENE 1: Desert Night Road + Airplane Mode ----
  const s1Enter = spring({ frame, fps, config: { damping: 14, stiffness: 140, mass: 0.85 } });
  const s1ToggleLocal = Math.max(0, frame - CUES.s1AirplaneOn);
  const s1ToggleProg = spring({ frame: s1ToggleLocal, fps, config: { damping: 12, stiffness: 190, mass: 0.7 } });
  const s1OfflineLocal = Math.max(0, frame - CUES.s1OfflineCross);
  const s1OfflineProg = spring({ frame: s1OfflineLocal, fps, config: { damping: 11, stiffness: 210, mass: 0.65 } });
  const s1RoadScroll = (frame * 5) % 90;

  // ---- SCENE 2: Macro Glowing Blue GPS Dot ----
  const s2Local = Math.max(0, frame - CUES.scene2Start);
  const s2Enter = spring({ frame: s2Local, fps, config: { damping: 13, stiffness: 155, mass: 0.82 } });
  const s2RadarAngle = -35 + Math.sin(s2Local * 0.07) * 42;
  const s2Ping1 = (s2Local % 38) / 38;
  const s2Ping2 = ((s2Local + 19) % 38) / 38;

  // ---- SCENE 3: Cosmic "چطوری؟" Burst ----
  const s3Local = Math.max(0, frame - CUES.scene3Start);
  const s3Enter = spring({ frame: s3Local, fps, config: { damping: 11, stiffness: 175, mass: 0.72 } });
  const s3EarthRise = spring({ frame: Math.max(0, s3Local - 4), fps, config: { damping: 15, stiffness: 120 } });

  // ---- SCENE 4: Myth Uplink to Space ----
  const s4Local = Math.max(0, frame - CUES.scene4Start);
  const s4Enter = spring({ frame: s4Local, fps, config: { damping: 14, stiffness: 145, mass: 0.85 } });
  const s4WavePhase = (s4Local * 0.04) % 1;

  // ---- SCENE 5: Red X Myth Bust! ----
  const s5Local = Math.max(0, frame - CUES.scene5Start);
  const s5Slam = spring({ frame: s5Local, fps, config: { damping: 9, stiffness: 240, mass: 0.65 } });
  const s5ShakeX = s5Local < 12 ? Math.sin(s5Local * 2.4) * (12 - s5Local) * 1.4 : 0;

  return (
    <svg viewBox="0 0 1080 1075" style={stageStyle}>
      <KurzgesagtGpsPatterns prefix="gpsP1" />

      {/* ====================================================================
          SCENE 1 (0..115): DESERT HIGHWAY AT NIGHT + AIRPLANE MODE + NO SIGNAL
      ==================================================================== */}
      {isS1 ? (
        <g>
          <KurzgesagtGpsBackdrop localFrame={frame} theme="desert" />
          <KurzgesagtGpsStarfield localFrame={frame} showComet={false} opacity={0.85} />

          {/* Warm stepped desert hills & winding midnight road */}
          <g transform={`translate(0, ${interpolate(s1Enter, [0, 1], [120, 0])})`}>
            {/* Distant dusty rose-amber mesa silhouette */}
            <path
              d="M -60 760 L 110 610 L 280 610 L 360 710 L 720 710 L 820 595 L 980 595 L 1140 725 L 1140 1040 L -60 1040 Z"
              fill="#3B1D6E"
            />
            <path
              d="M -60 800 Q 260 695 540 755 Q 820 690 1140 785 L 1140 1080 L -60 1080 Z"
              fill="#4C1D95"
            />
            {/* Foreground warm canyon sand shelf */}
            <path
              d="M -60 835 Q 290 775 540 815 Q 800 770 1140 840 L 1140 1120 L -60 1120 Z"
              fill="#C2410C"
            />
            <path
              d="M -60 875 Q 320 825 540 855 Q 780 825 1140 880 L 1140 1120 L -60 1120 Z"
              fill="#9A3412"
            />
            {/* Directional desert stipple shadow */}
            <path
              d="M -60 835 Q 290 775 540 815 Q 800 770 1140 840 L 1140 1120 L -60 1120 Z"
              fill="url(#gpsP1StippleWarm)"
              mask="url(#gpsP1StippleMaskBottom)"
            />

            {/* Perspective Midnight Desert Highway */}
            <path d="M 488 758 L 592 758 L 835 1110 L 245 1110 Z" fill="#1E1B4B" />
            <path d="M 498 758 L 512 758 L 285 1110 L 258 1110 Z" fill="#312E81" />
            <path d="M 568 758 L 582 758 L 822 1110 L 795 1110 Z" fill="#312E81" />
            {/* Animated golden road centerline dashes */}
            {[0, 1, 2, 3, 4].map((idx) => {
              const t = ((idx * 90 + s1RoadScroll) % 360) / 360;
              const y = 768 + t * t * 330;
              const h = 10 + t * 34;
              const w = 5 + t * 11;
              return (
                <rect
                  key={`rd-${idx}`}
                  x={540 - w / 2}
                  y={y}
                  width={w}
                  height={h}
                  rx={w / 2}
                  fill="#FACC15"
                  opacity={0.9}
                />
              );
            })}

            {/* Stylized Desert Saguaro Cacti Silhouettes */}
            <g transform="translate(135, 765)" fill="#1E1046">
              <rect x={-12} y={-88} width={24} height={110} rx={12} />
              <path d="M -12 -36 L -42 -36 Q -52 -36 -52 -46 L -52 -74" fill="none" stroke="#1E1046" strokeWidth={18} strokeLinecap="round" />
              <path d="M 12 -52 L 38 -52 Q 48 -52 48 -62 L 48 -84" fill="none" stroke="#1E1046" strokeWidth={16} strokeLinecap="round" />
            </g>
            <g transform="translate(945, 785) scale(0.85)" fill="#1E1046">
              <rect x={-12} y={-82} width={24} height={102} rx={12} />
              <path d="M -12 -45 L -38 -45 L -38 -72" fill="none" stroke="#1E1046" strokeWidth={16} strokeLinecap="round" />
            </g>

            {/* Explorer Kurzgesagt Bird lost by the desert road holding mini map/phone */}
            <g transform="translate(275, 795)">
              <KurzgesagtBird frame={frame} scale={1.18} mood="curious" accessory="explorer" />
            </g>
          </g>

          {/* Hero Top-Center Floating Airplane Mode Toggle Card */}
          <g
            transform={`translate(540, 295) scale(${interpolate(s1Enter, [0, 1], [0.7, 1])})`}
          >
            <KurzgesagtSteppedHalo
              cx={0}
              cy={0}
              rx={265}
              ry={180}
              color={frame >= CUES.s1AirplaneOn ? '#F59E0B' : '#38BDF8'}
            />
            {/* Flat stepped capsule card */}
            <rect x={-235} y={-105} width={470} height={210} rx={42} fill="#0F0A2E" transform="translate(0, 12)" />
            <rect x={-235} y={-105} width={470} height={210} rx={42} fill="#1E1552" />
            <rect x={-221} y={-91} width={442} height={182} rx={32} fill="#2A1F6E" />

            {/* Flat stepped Airplane Toggle Switch */}
            <g transform="translate(-75, -12)">
              <rect
                x={-96}
                y={-46}
                width={192}
                height={92}
                rx={46}
                fill={frame >= CUES.s1AirplaneOn ? '#F59E0B' : '#334155'}
              />
              <rect
                x={-96}
                y={8}
                width={192}
                height={38}
                rx={19}
                fill={frame >= CUES.s1AirplaneOn ? '#D97706' : '#1E293B'}
                opacity={0.55}
              />
              {/* Sliding Knob with flat Airplane silhouette */}
              <g transform={`translate(${interpolate(s1ToggleProg, [0, 1], [-46, 46])}, 0)`}>
                <circle cx={0} cy={4} r={38} fill="#0F172A" opacity={0.3} />
                <circle cx={0} cy={0} r={38} fill="#FFFFFF" />
                <path
                  d="M -18 2 L -4 -2 L -2 -20 L 4 -20 L 6 -2 L 20 2 L 20 7 L 6 6 L 4 17 L 10 20 L 10 23 L 0 21 L -10 23 L -10 20 L -4 17 L -6 6 L -18 7 Z"
                  fill={frame >= CUES.s1AirplaneOn ? '#D97706' : '#475569'}
                  transform="rotate(45)"
                />
              </g>
            </g>

            {/* Label */}
            <text
              x={118}
              y={-6}
              textAnchor="middle"
              fontFamily={DEFAULT_FONT_FAMILY}
              fontSize={31}
              fontWeight={900}
              fill="#FFFFFF"
              direction="rtl"
            >
              حالت هواپیما
            </text>
            <text
              x={118}
              y={34}
              textAnchor="middle"
              fontFamily={DEFAULT_FONT_FAMILY}
              fontSize={24}
              fontWeight={800}
              fill={frame >= CUES.s1AirplaneOn ? '#FACC15' : '#94A3B8'}
              direction="rtl"
            >
              {frame >= CUES.s1AirplaneOn ? 'روشن شد!' : 'خاموش'}
            </text>
          </g>

          {/* Pop-burst when Airplane toggle switches ON */}
          <KurzgesagtPopBurst
            x={510}
            y={282}
            localFrame={frame - CUES.s1AirplaneOn}
            color="#FACC15"
            secondaryColor="#FB923C"
            radius={150}
          />

          {/* Offline Badges (No Cellular + No Wi-Fi) popping below toggle */}
          <g transform="translate(540, 565)">
            {/* Cellular Signal Card */}
            <g
              transform={`translate(-155, 0) scale(${interpolate(s1Enter, [0, 1], [0.6, 1])})`}
            >
              <rect x={-110} y={-70} width={220} height={140} rx={28} fill="#0F0A2E" transform="translate(0, 10)" />
              <rect x={-110} y={-70} width={220} height={140} rx={28} fill="#1E1552" />
              {/* Signal bars */}
              {[0, 1, 2, 3].map((b) => (
                <rect
                  key={`sb-${b}`}
                  x={-48 + b * 26}
                  y={10 - b * 14}
                  width={16}
                  height={24 + b * 14}
                  rx={6}
                  fill={frame >= CUES.s1OfflineCross ? '#475569' : '#38BDF8'}
                />
              ))}
              <text
                x={0}
                y={58}
                textAnchor="middle"
                fontFamily={DEFAULT_FONT_FAMILY}
                fontSize={22}
                fontWeight={800}
                fill="#CBD5E1"
                direction="rtl"
              >
                بدون آنتن
              </text>
              {/* Bold flat coral X slash */}
              {frame >= CUES.s1OfflineCross ? (
                <g transform={`scale(${s1OfflineProg})`}>
                  <line x1={-56} y1={-42} x2={56} y2={38} stroke="#FF4D6D" strokeWidth={13} strokeLinecap="round" />
                  <line x1={56} y1={-42} x2={-56} y2={38} stroke="#FF4D6D" strokeWidth={13} strokeLinecap="round" />
                </g>
              ) : null}
            </g>

            {/* Wi-Fi Internet Card */}
            <g
              transform={`translate(155, 0) scale(${interpolate(s1Enter, [0, 1], [0.6, 1])})`}
            >
              <rect x={-110} y={-70} width={220} height={140} rx={28} fill="#0F0A2E" transform="translate(0, 10)" />
              <rect x={-110} y={-70} width={220} height={140} rx={28} fill="#1E1552" />
              {/* Wi-Fi Arcs */}
              <g transform="translate(0, 22)" stroke={frame >= CUES.s1OfflineCross ? '#475569' : '#34D399'} strokeWidth={10} fill="none" strokeLinecap="round">
                <path d="M -42 -34 A 58 58 0 0 1 42 -34" />
                <path d="M -26 -18 A 36 36 0 0 1 26 -18" />
                <circle cx={0} cy={-2} r={7} fill={frame >= CUES.s1OfflineCross ? '#475569' : '#34D399'} stroke="none" />
              </g>
              <text
                x={0}
                y={58}
                textAnchor="middle"
                fontFamily={DEFAULT_FONT_FAMILY}
                fontSize={22}
                fontWeight={800}
                fill="#CBD5E1"
                direction="rtl"
              >
                بدون اینترنت
              </text>
              {frame >= CUES.s1OfflineCross ? (
                <g transform={`scale(${s1OfflineProg})`}>
                  <line x1={-56} y1={-42} x2={56} y2={38} stroke="#FF4D6D" strokeWidth={13} strokeLinecap="round" />
                  <line x1={56} y1={-42} x2={-56} y2={38} stroke="#FF4D6D" strokeWidth={13} strokeLinecap="round" />
                </g>
              ) : null}
            </g>
          </g>

          <KurzgesagtPopBurst
            x={540}
            y={555}
            localFrame={frame - CUES.s1OfflineCross}
            color="#FF4D6D"
            secondaryColor="#FACC15"
            radius={180}
          />
        </g>
      ) : null}

      {/* ====================================================================
          SCENE 2 (115..248): MACRO GLOWING BLUE GPS DOT ON OFFLINE PHONE
      ==================================================================== */}
      {isS2 ? (
        <g>
          <KurzgesagtGpsBackdrop localFrame={s2Local} theme="radar" />
          <KurzgesagtGpsStarfield localFrame={s2Local} showComet={false} opacity={0.5} />

          <KurzgesagtSteppedHalo cx={540} cy={520} rx={380} ry={400} color="#38BDF8" accentColor="#0EA5E9" />

          {/* Hero Flat Stepped Kurzgesagt Smartphone */}
          <g
            transform={`translate(540, ${525 + Math.sin(s2Local * 0.08) * 7}) scale(${interpolate(s2Enter, [0, 1], [0.76, 1])})`}
          >
            {/* Offset hard shadow */}
            <rect x={-230} y={-410} width={460} height={820} rx={62} fill="#041530" transform="translate(14, 18)" />
            {/* Chassis */}
            <rect x={-230} y={-410} width={460} height={820} rx={62} fill="#1E293B" />
            <rect x={-216} y={-396} width={432} height={792} rx={52} fill="#334155" />
            {/* Screen Canvas */}
            <rect x={-202} y={-376} width={404} height={752} rx={42} fill="#0B2545" />

            {/* Stylized Flat Map Terrain Inside Phone Screen (clipped cleanly by matching geometry) */}
            <g opacity={0.9}>
              {/* Flat map grid streets */}
              <path d="M -202 -120 L 202 -175" stroke="#1E3A5F" strokeWidth={18} />
              <path d="M -202 125 L 202 60" stroke="#1E3A5F" strokeWidth={22} />
              <path d="M -70 -376 L -15 376" stroke="#1E3A5F" strokeWidth={20} />
              <path d="M 95 -376 L 130 376" stroke="#1E3A5F" strokeWidth={16} />
              {/* Stylized Turquoise River Bend */}
              <path
                d="M -202 250 Q -50 180 40 245 T 202 220"
                fill="none"
                stroke="#0E7490"
                strokeWidth={34}
                opacity={0.75}
              />
              {/* Flat Green Park Block */}
              <rect x={-172} y={-85} width={112} height={135} rx={22} fill="#0F766E" opacity={0.62} />
              <rect x={55} y={-230} width={115} height={95} rx={20} fill="#155E75" opacity={0.55} />
            </g>

            {/* Offline Top Status Bar inside phone */}
            <rect x={-175} y={-350} width={350} height={58} rx={29} fill="#0F172A" />
            {/* Airplane icon ON */}
            <g transform="translate(-130, -321) scale(0.65)">
              <circle cx={0} cy={0} r={26} fill="#F59E0B" />
              <path
                d="M -12 2 L -3 -1 L -1 -14 L 3 -14 L 5 -1 L 14 2 L 14 5 L 5 4 L 3 12 L 7 14 L 7 16 L 0 15 L -7 16 L -7 14 L -3 12 L -5 4 L -12 5 Z"
                fill="#1E103C"
                transform="rotate(45)"
              />
            </g>
            <text
              x={22}
              y={-312}
              textAnchor="middle"
              fontFamily={DEFAULT_FONT_FAMILY}
              fontSize={23}
              fontWeight={800}
              fill="#FB7185"
              direction="rtl"
            >
              آفلاین · بدون آنتن
            </text>

            {/* HERO PULSING BLUE GPS DOT + DIRECTIONAL RADAR CONE */}
            <g transform="translate(0, 10)">
              {/* Expanding flat stepped sonar rings */}
              <circle
                cx={0}
                cy={0}
                r={36 + s2Ping1 * 155}
                fill="none"
                stroke="#38BDF8"
                strokeWidth={7 * (1 - s2Ping1)}
                opacity={1 - s2Ping1}
              />
              <circle
                cx={0}
                cy={0}
                r={36 + s2Ping2 * 155}
                fill="none"
                stroke="#7DD3FC"
                strokeWidth={7 * (1 - s2Ping2)}
                opacity={1 - s2Ping2}
              />

              {/* Sweeping Flat Directional Cone */}
              <g transform={`rotate(${s2RadarAngle})`}>
                <path d="M 0 0 L -76 -155 A 170 170 0 0 1 76 -155 Z" fill="#38BDF8" opacity={0.28} />
                <path d="M 0 0 L -44 -105 A 115 115 0 0 1 44 -105 Z" fill="#7DD3FC" opacity={0.34} />
              </g>

              {/* Crisp Flat Blue GPS Orb with Curious/Proud Kurzgesagt Face */}
              <circle cx={0} cy={0} r={54} fill="#0284C7" />
              <circle cx={0} cy={0} r={44} fill="#38BDF8" />
              <circle cx={-12} cy={-14} r={11} fill="#BAE6FD" opacity={0.75} />
              <KurzgesagtFace mood="proud" frame={s2Local} scale={0.58} darkSurface={false} />
            </g>

            {/* Live Coordinate Pill Readout at bottom of phone screen */}
            <g transform="translate(0, 275)">
              <rect x={-166} y={-44} width={332} height={88} rx={24} fill="#0F172A" />
              <rect x={-166} y={-44} width={332} height={88} rx={24} fill="none" stroke="#38BDF8" strokeWidth={4} />
              <text
                x={0}
                y={-8}
                textAnchor="middle"
                fontFamily={DEFAULT_FONT_FAMILY}
                fontSize={22}
                fontWeight={800}
                fill="#7DD3FC"
                direction="rtl"
              >
                موقعیت قفل شد ✓
              </text>
              <text
                x={0}
                y={28}
                textAnchor="middle"
                fontFamily="'JetBrains Mono', monospace"
                fontSize={24}
                fontWeight={800}
                fill="#FACC15"
                direction="ltr"
                unicodeBidi="isolate"
              >
                27.18° N · 56.28° E
              </text>
            </g>
          </g>

          <KurzgesagtPopBurst
            x={540}
            y={535}
            localFrame={s2Local - 20}
            color="#38BDF8"
            secondaryColor="#FACC15"
            radius={210}
          />
        </g>
      ) : null}

      {/* ====================================================================
          SCENE 3 (248..339): COSMIC ZOOM-OUT + "چطوری؟" EXPLOSION
      ==================================================================== */}
      {isS3 ? (
        <g>
          <KurzgesagtGpsBackdrop localFrame={s3Local} theme="space" />
          <KurzgesagtGpsStarfield localFrame={s3Local} showComet opacity={0.95} />

          {/* Curved Kurzgesagt Earth Horizon rising at bottom */}
          <g transform={`translate(540, ${interpolate(s3EarthRise, [0, 1], [1340, 1185])})`}>
            {/* Stepped Atmosphere Rings */}
            <circle cx={0} cy={0} r={590} fill="#38BDF8" opacity={0.14} />
            <circle cx={0} cy={0} r={545} fill="#0EA5E9" opacity={0.22} />
            {/* Ocean Sphere */}
            <circle cx={0} cy={0} r={505} fill="#0284C7" />
            <circle cx={0} cy={0} r={505} fill="url(#gpsP1StippleCyan)" mask="url(#gpsP1StippleMaskBottom)" />
            {/* Stylized Flat Continents */}
            <path d="M -290 -400 Q -150 -460 -35 -415 Q 40 -365 -55 -320 Q -195 -310 -290 -400 Z" fill="#10B981" />
            <path d="M 110 -435 Q 250 -455 340 -365 Q 260 -285 135 -340 Z" fill="#34D399" />
            {/* Tiny pulsing blue GPS beacon on Earth's surface */}
            <g transform="translate(0, -505)">
              <circle cx={0} cy={0} r={22 + (s3Local % 24)} fill="none" stroke="#38BDF8" strokeWidth={5} opacity={1 - (s3Local % 24) / 24} />
              <circle cx={0} cy={0} r={14} fill="#FFFFFF" />
              <circle cx={0} cy={0} r={9} fill="#38BDF8" />
            </g>
          </g>

          {/* 3 Golden Mystery Satellites peeking cleanly along orbital arc */}
          {[
            { x: 185, y: 270, rot: 22, delay: 8 },
            { x: 540, y: 155, rot: 0, delay: 4 },
            { x: 895, y: 270, rot: -22, delay: 12 },
          ].map((sat, idx) => {
            const p = spring({ frame: Math.max(0, s3Local - sat.delay), fps, config: { damping: 12, stiffness: 170 } });
            const floatY = Math.sin(s3Local * 0.1 + idx * 1.9) * 8;
            return (
              <g
                key={`s3sat-${idx}`}
                transform={`translate(${sat.x}, ${sat.y + floatY}) scale(${p * 0.62})`}
              >
                <KurzgesagtSatellite frame={s3Local} rotation={sat.rot} accentColor="#FACC15" />
              </g>
            );
          })}

          {/* Giant Center "چطوری؟" Flat Stepped Emblem */}
          <g
            transform={`translate(540, 470) scale(${interpolate(s3Enter, [0, 1], [0.35, 1])})`}
          >
            <KurzgesagtSteppedHalo cx={0} cy={0} rx={270} ry={170} color="#FACC15" accentColor="#F59E0B" />
            <rect x={-220} y={-104} width={440} height={208} rx={52} fill="#140A3D" transform="translate(0, 14)" />
            <rect x={-220} y={-104} width={440} height={208} rx={52} fill="#FACC15" />
            <rect x={-204} y={-88} width={408} height={176} rx={42} fill="#FEF08A" />
            <text
              x={0}
              y={34}
              textAnchor="middle"
              fontFamily={DEFAULT_FONT_FAMILY}
              fontSize={106}
              fontWeight={900}
              fill="#1E1046"
              direction="rtl"
            >
              چطوری؟
            </text>
          </g>

          <KurzgesagtPopBurst
            x={540}
            y={470}
            localFrame={s3Local - 4}
            color="#FACC15"
            secondaryColor="#38BDF8"
            radius={260}
            count={12}
          />
        </g>
      ) : null}

      {/* ====================================================================
          SCENE 4 (339..491): MYTH — PHONE TRYING TO BEAM SIGNAL TO SPACE
      ==================================================================== */}
      {isS4 ? (
        <g>
          <KurzgesagtGpsBackdrop localFrame={s4Local} theme="myth" />
          <KurzgesagtGpsStarfield localFrame={s4Local} showComet={false} opacity={0.48} />

          {/* Orbiting Satellite at Top looking curious */}
          <g
            transform={`translate(540, ${185 + Math.sin(s4Local * 0.08) * 10}) scale(${interpolate(s4Enter, [0, 1], [0.7, 1.05])})`}
          >
            <KurzgesagtSatellite frame={s4Local} showFace mood="curious" accentColor="#FB7185" />
          </g>

          {/* Straining Coral Uplink Radio Waves trying to shoot UP */}
          <g transform="translate(540, 565)">
            {[0, 1, 2, 3].map((i) => {
              const p = (s4WavePhase + i * 0.25) % 1;
              const y = interpolate(p, [0, 1], [110, -290]);
              const halfW = interpolate(p, [0, 1], [52, 165]);
              const op = interpolate(p, [0, 0.18, 0.85, 1], [0, 0.95, 0.75, 0], clampOpts);
              return (
                <path
                  key={`upw-${i}`}
                  d={`M ${-halfW} ${y} Q 0 ${y - 54} ${halfW} ${y}`}
                  fill="none"
                  stroke={i % 2 === 0 ? '#FB7185' : '#FACC15'}
                  strokeWidth={11}
                  strokeLinecap="round"
                  opacity={op}
                />
              );
            })}

            {/* Speech Bubble "من کجام؟" floating upward */}
            <g transform={`translate(215, ${-85 + Math.sin(s4Local * 0.14) * 12})`}>
              <rect x={-118} y={-44} width={236} height={88} rx={30} fill="#4C0519" transform="translate(0, 8)" />
              <rect x={-118} y={-44} width={236} height={88} rx={30} fill="#FFF1F2" />
              <path d="M -90 22 L -126 42 L -74 36 Z" fill="#FFF1F2" />
              <text
                x={0}
                y={12}
                textAnchor="middle"
                fontFamily={DEFAULT_FONT_FAMILY}
                fontSize={34}
                fontWeight={900}
                fill="#9F1239"
                direction="rtl"
              >
                من کجام؟
              </text>
            </g>
          </g>

          {/* Straining Phone Character at Bottom */}
          <g
            transform={`translate(540, ${800 + Math.sin(s4Local * 0.38) * 3}) scale(${interpolate(s4Enter, [0, 1], [0.75, 1])})`}
          >
            <rect x={-135} y={-155} width={270} height={310} rx={44} fill="#4C0519" transform="translate(10, 14)" />
            <rect x={-135} y={-155} width={270} height={310} rx={44} fill="#1E293B" />
            <rect x={-116} y={-136} width={232} height={272} rx={32} fill="#312E81" />
            {/* Tiny rooftop antenna straining */}
            <line x1={0} y1={-155} x2={0} y2={-196} stroke="#FB7185" strokeWidth={10} strokeLinecap="round" />
            <circle cx={0} cy={-202} r={14} fill="#FACC15" />
            <g transform="translate(0, -10)">
              <KurzgesagtFace mood="focused" frame={s4Local} scale={1.15} darkSurface />
            </g>
            {/* Myth tag */}
            <rect x={-94} y={64} width={188} height={46} rx={16} fill="#E11D48" />
            <text
              x={0}
              y={95}
              textAnchor="middle"
              fontFamily={DEFAULT_FONT_FAMILY}
              fontSize={23}
              fontWeight={900}
              fill="#FFFFFF"
              direction="rtl"
            >
              ارسال سیگنال؟
            </text>
          </g>
        </g>
      ) : null}

      {/* ====================================================================
          SCENE 5 (491..545): DRAMATIC RED X MYTH BUST + STARTLED BIRD
      ==================================================================== */}
      {isS5 ? (
        <g transform={`translate(${s5ShakeX}, 0)`}>
          <KurzgesagtGpsBackdrop localFrame={s5Local} theme="myth" />

          {/* Shattering Uplink Wave Shards flying apart */}
          <g transform="translate(540, 520)">
            {[
              { dx: -1, dy: -1, rot: -35 },
              { dx: 1, dy: -1, rot: 40 },
              { dx: -1.1, dy: 0.7, rot: -55 },
              { dx: 1.1, dy: 0.7, rot: 50 },
              { dx: 0, dy: -1.3, rot: 18 },
              { dx: 0, dy: 1.2, rot: -22 },
            ].map((sh, i) => {
              const fly = interpolate(s5Local, [0, 32], [0, 1], { ...clampOpts, easing: Easing.out(Easing.cubic) });
              const op = interpolate(s5Local, [0, 26, 48], [1, 0.85, 0], clampOpts);
              return (
                <rect
                  key={`sh-${i}`}
                  x={sh.dx * 270 * fly - 34}
                  y={sh.dy * 240 * fly - 10}
                  width={68}
                  height={20}
                  rx={10}
                  fill={i % 2 === 0 ? '#FB7185' : '#FACC15'}
                  transform={`rotate(${sh.rot * fly}, ${sh.dx * 270 * fly}, ${sh.dy * 240 * fly})`}
                  opacity={op}
                />
              );
            })}
          </g>

          {/* Giant Flat Stepped Kurzgesagt Red X Stamp */}
          <g transform={`translate(540, 495) scale(${interpolate(s5Slam, [0, 1], [1.95, 1])})`}>
            <KurzgesagtSteppedHalo cx={0} cy={0} rx={300} ry={300} color="#FF4D6D" accentColor="#FACC15" />
            {/* Hard shadow */}
            <g transform="translate(0, 18)" opacity={0.9}>
              <rect x={-215} y={-44} width={430} height={88} rx={44} fill="#4C0519" transform="rotate(45)" />
              <rect x={-215} y={-44} width={430} height={88} rx={44} fill="#4C0519" transform="rotate(-45)" />
            </g>
            {/* Primary Coral-Crimson X */}
            <rect x={-215} y={-44} width={430} height={88} rx={44} fill="#FF4D6D" transform="rotate(45)" />
            <rect x={-215} y={-44} width={430} height={88} rx={44} fill="#FB7185" transform="rotate(-45)" />
            {/* Inner highlight strips */}
            <rect x={-185} y={-16} width={370} height={18} rx={9} fill="#FECDD3" opacity={0.55} transform="rotate(45)" />
            <rect x={-185} y={-16} width={370} height={18} rx={9} fill="#FECDD3" opacity={0.55} transform="rotate(-45)" />
          </g>

          {/* Startled Kurzgesagt Bird jumping back in comedic shock */}
          <g
            transform={`translate(${interpolate(s5Slam, [0, 1], [340, 195])}, ${interpolate(s5Slam, [0, 1], [820, 775])})`}
          >
            <KurzgesagtBird frame={s5Local} scale={1.3} mood="surprised" />
          </g>

          {/* Bold Verdict Pill */}
          <g transform={`translate(625, 815) scale(${clamp(s5Slam, 0, 1)})`}>
            <rect x={-185} y={-44} width={370} height={88} rx={28} fill="#4C0519" transform="translate(0, 10)" />
            <rect x={-185} y={-44} width={370} height={88} rx={28} fill="#FACC15" />
            <text
              x={0}
              y={13}
              textAnchor="middle"
              fontFamily={DEFAULT_FONT_FAMILY}
              fontSize={36}
              fontWeight={900}
              fill="#1E1046"
              direction="rtl"
            >
              اصلاً این‌جوری نیست!
            </text>
          </g>

          <KurzgesagtPopBurst
            x={540}
            y={495}
            localFrame={s5Local}
            color="#FACC15"
            secondaryColor="#FF4D6D"
            radius={290}
            count={12}
          />
        </g>
      ) : null}
    </svg>
  );
};
