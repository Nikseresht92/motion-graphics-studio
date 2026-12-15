import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_FONT_FAMILY, DEFAULT_MONO_FAMILY, clamp, toPersianDigits } from '../../../engine';
import {
  KurzgesagtHeadline,
  KurzgesagtPhoneFrame,
  KurzgesagtR50iBud,
  KurzgesagtR50iCase,
  LtrMetricText,
} from '../props/Cast';
import {
  AncV5WorldStage,
  IsoBlock,
  KurzgesagtV5Defs,
  PopBurst,
  SteppedHalo,
  clampOpts,
  isoPt,
  isoPts,
  overlaySvgStyle,
} from '../props/World';
import { KEY_FRAMES } from '../timings';

// Act 3 spans frames 930..1500 (local 0..570)
const S5A1_END = 85; // 930..1015 (Luxury Scale Satire)
const S5A2_END = 180; // 1015..1110 (R50i NC Isometric Reveal)
const S5B_END = 240; // 1110..1170 (45h Sun-Moon Orbit)
const S5C_END = 330; // 1170..1260 (Travel Cinema Phone Stand)
const S6A1_END = 390; // 1260..1320 (Counterfeit Conveyor)
const S6A2_END = 480; // 1320..1410 (Official Soundcore App)

/**
 * Scene 5A-1 (930..1015f): Playful Kurzgesagt Luxury Price Balance Scale Satire
 */
const Scene5A1ScaleSatire: React.FC<{ localFrame: number; fps: number }> = ({ localFrame, fps }) => {
  const enter = spring({ frame: localFrame, fps, config: { damping: 11, stiffness: 155 } });
  const swipeOut = interpolate(localFrame, [66, 84], [0, 1], {
    ...clampOpts,
    easing: Easing.in(Easing.cubic),
  });
  const tiltDeg = interpolate(localFrame, [0, 26, 65], [-6, -18, -20], clampOpts) + swipeOut * 34;

  return (
    <AncV5WorldStage motif="plumSatire" frame={localFrame + 930} cameraScale={1.03}>
      <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, overflow: 'visible' }}>
        <KurzgesagtV5Defs prefix="v5S5A1" />

        <path d="M -40 1185 L 1120 1185 L 1120 1960 L -40 1960 Z" fill="#170730" />
        <line x1={-40} y1={1185} x2={1120} y2={1185} stroke="#A855F7" strokeWidth={5} opacity={0.55} />

        <g transform={`translate(505, 1035) scale(${clamp(enter, 0, 1.04)}) translate(${-swipeOut * 950}, 0)`}>
          <path d="M -140 150 L 140 150 L 108 96 L -108 96 Z" fill="#3B1059" stroke="#F59E0B" strokeWidth={4} />
          <rect x={-18} y={-225} width={36} height={328} rx={12} fill="#F59E0B" />
          <rect x={0} y={-225} width={18} height={328} rx={6} fill="#D97706" />
          <circle cx={0} cy={-230} r={26} fill="#FEF08A" stroke="#B45309" strokeWidth={6} />

          <g transform={`translate(0, -230) rotate(${tiltDeg})`}>
            <rect x={-275} y={-11} width={550} height={22} rx={11} fill="#FACC15" />

            <g transform={`translate(-238, 0) rotate(${-tiltDeg})`}>
              <line x1={0} y1={0} x2={-60} y2={130} stroke="#FDE68A" strokeWidth={5} />
              <line x1={0} y1={0} x2={60} y2={130} stroke="#FDE68A" strokeWidth={5} />
              <path d="M -104 130 Q 0 176 104 130 Z" fill="#D97706" stroke="#FEF08A" strokeWidth={4} />

              {[-52, 52].map((cx, ci) =>
                Array.from({ length: 4 }, (_, si) => (
                  <g key={`coin-${ci}-${si}`} transform={`translate(${cx}, ${112 - si * 20})`}>
                    <ellipse cx={0} cy={5} rx={26} ry={10} fill="#B45309" />
                    <ellipse cx={0} cy={0} rx={26} ry={10} fill="#FACC15" stroke="#FEF08A" strokeWidth={2} />
                  </g>
                )),
              )}

              <rect x={-46} y={14} width={92} height={106} rx={18} fill="#881337" stroke="#FACC15" strokeWidth={4} />
              <polygon points="-32,14 -40,-28 -12,-8 0,-40 12,-8 40,-28 32,14" fill="#FB7185" stroke="#FEF08A" strokeWidth={3.5} strokeLinejoin="round" />
              <text x={0} y={76} textAnchor="middle" fontFamily={DEFAULT_FONT_FAMILY} fontSize={24} fontWeight={900} fill="#FEF08A" direction="rtl">
                +۱۸ میلیون!
              </text>

              <text
                x={0}
                y={212}
                textAnchor="middle"
                fontFamily={DEFAULT_FONT_FAMILY}
                fontSize={32}
                fontWeight={900}
                fill="#FDA4AF"
                direction="rtl"
                style={{ filter: 'drop-shadow(0 4px 0 rgba(22, 6, 44, 0.96))' }}
              >
                مدل‌های خیلی گرون
              </text>
            </g>

            <g transform={`translate(238, 0) rotate(${-tiltDeg})`}>
              <line x1={0} y1={0} x2={-52} y2={130} stroke="#5EEAD4" strokeWidth={5} />
              <line x1={0} y1={0} x2={52} y2={130} stroke="#5EEAD4" strokeWidth={5} />
              <path d="M -88 130 Q 0 170 88 130 Z" fill="#0F766E" stroke="#5EEAD4" strokeWidth={4} />
              <KurzgesagtR50iBud x={4} y={62} scale={0.46} rotate={-8} frame={localFrame} stipplePrefix="v5S5A1" />
              <text
                x={0}
                y={204}
                textAnchor="middle"
                fontFamily={DEFAULT_FONT_FAMILY}
                fontSize={32}
                fontWeight={900}
                fill="#5EEAD4"
                direction="rtl"
                style={{ filter: 'drop-shadow(0 4px 0 rgba(22, 6, 44, 0.96))' }}
              >
                همون سکوت!
              </text>
            </g>
          </g>
        </g>

        <KurzgesagtHeadline
          text="هزینه‌ی نجومی لازم نیست!"
          subText="سکوتِ حرفه‌ای با بودجه‌ی منطقی"
          size={72}
          y={336}
        />
      </svg>
    </AncV5WorldStage>
  );
};

/**
 * Scene 5A-2 (1015..1110f): True-to-Life Anker Soundcore R50i NC Hero Reveal on Isometric Island
 */
const Scene5A2ProductIsland: React.FC<{ localFrame: number; fps: number }> = ({ localFrame, fps }) => {
  const islandIn = spring({ frame: localFrame, fps, config: { damping: 11, stiffness: 155 } });
  const lidOpen = spring({ frame: Math.max(0, localFrame - 12), fps, config: { damping: 11, stiffness: 165 } });
  const budsRise = spring({ frame: Math.max(0, localFrame - 22), fps, config: { damping: 10, stiffness: 150 } });
  const ox = 508;
  const oy = 1025;

  const lidDeg = interpolate(lidOpen, [0, 1], [0, 108], clampOpts);
  const budRiseY = interpolate(budsRise, [0, 1], [905, 700]);
  const budSpreadX = interpolate(budsRise, [0, 1], [48, 224]);

  return (
    <AncV5WorldStage motif="tealIsland" frame={localFrame + 1015} cameraScale={1.03}>
      <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, overflow: 'visible' }}>
        <KurzgesagtV5Defs prefix="v5S5A2" />

        <SteppedHalo cx={ox} cy={835} rx={325} color="#2EE6A6" innerColor="#FEF08A" opacity={0.44} />

        <g transform={`scale(${clamp(islandIn, 0, 1.04)})`} style={{ transformOrigin: `${ox}px ${oy}px` }}>
          <polygon
            points={isoPts([isoPt(-205, -135, -72, ox, oy), isoPt(205, -135, -72, ox, oy), isoPt(205, 135, -72, ox, oy), isoPt(-205, 135, -72, ox, oy)])}
            fill="#041524"
            opacity={0.58}
          />
          <IsoBlock u0={-200} v0={-130} du={400} dv={260} z0={-40} h={40} ox={ox} oy={oy} top="#0F766E" left="#0D595C" right="#083B45" topRim="#5EEAD4" />
          <IsoBlock u0={-144} v0={-92} du={288} dv={184} z0={0} h={16} ox={ox} oy={oy} top="#14B8A6" left="#0D9488" right="#0F766E" topRim="#A7F3D0" />
        </g>

        <ellipse cx={ox} cy={1016} rx={144} ry={30} fill="#041E2B" opacity={0.58} />
        <ellipse cx={ox - budSpreadX} cy={988} rx={48} ry={14} fill="#041E2B" opacity={0.34 * clamp(budsRise, 0, 1)} />
        <ellipse cx={ox + budSpreadX} cy={988} rx={48} ry={14} fill="#041E2B" opacity={0.34 * clamp(budsRise, 0, 1)} />

        {/* True-to-Life Matte Obsidian Horizontal Squircle R50i NC Case */}
        <KurzgesagtR50iCase x={ox} y={922} scale={1.1 * clamp(islandIn, 0, 1.04)} lidOpenDeg={lidDeg} stipplePrefix="v5S5A2" />

        {/* Twin True-to-Life R50i NC Earbuds */}
        <KurzgesagtR50iBud x={ox - budSpreadX} y={budRiseY} scale={0.94 * clamp(budsRise, 0, 1.06)} rotate={-12} flipX frame={localFrame} stipplePrefix="v5S5A2" />
        <KurzgesagtR50iBud x={ox + budSpreadX} y={budRiseY} scale={0.94 * clamp(budsRise, 0, 1.06)} rotate={12} frame={localFrame} stipplePrefix="v5S5A2" />

        <PopBurst x={ox} y={785} localFrame={localFrame - 24} color="#2EE6A6" secondary="#FEF08A" radius={210} rays={12} />

        <g transform={`translate(${ox}, 1188)`}>
          <LtrMetricText x={0} y={0} text="ANKER SOUNDCORE R50i NC" size={36} color="#FEF08A" />
          <text x={0} y={50} textAnchor="middle" fontFamily={DEFAULT_FONT_FAMILY} fontSize={33} fontWeight={900} fill="#A7F3D0" direction="rtl">
            حذف نویزِ تطبیقی تا ۴۲ دسی‌بل
          </text>
        </g>

        <KurzgesagtHeadline text="انکر R50i NC" subText="همین سکوتِ عمیق رو می‌سازه" size={78} y={336} />
      </svg>
    </AncV5WorldStage>
  );
};

/**
 * Scene 5B (1110..1170f): 45-Hour Day-vs-Night Celestial Sky-Wheel
 */
const Scene5B45HourOrbit: React.FC<{ localFrame: number }> = ({ localFrame }) => {
  const dur = S5B_END - S5A2_END; // 60f
  const p = interpolate(localFrame, [0, dur - 6], [0, 1], {
    ...clampOpts,
    easing: Easing.out(Easing.cubic),
  });
  const hours = Math.round(p * 45);
  const orbitDeg = p * 675;
  const sunRad = ((orbitDeg - 90) * Math.PI) / 180;
  const moonRad = sunRad + Math.PI;
  const orbitR = 216;
  const circ = 2 * Math.PI * orbitR;

  return (
    <AncV5WorldStage motif="cosmicBattery" frame={localFrame + 1110} cameraScale={1.03}>
      <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, overflow: 'visible' }}>
        <KurzgesagtV5Defs prefix="v5S5B" />
        <defs>
          <linearGradient id="v5DayHalfGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="65%" stopColor="#7DD3FC" />
            <stop offset="100%" stopColor="#FDBA74" />
          </linearGradient>
        </defs>

        <g transform="translate(508, 805)">
          <SteppedHalo cx={0} cy={0} rx={272} color="#38BDF8" innerColor="#2EE6A6" opacity={0.34} />

          <path d="M 0 -184 A 184 184 0 0 0 0 184 Z" fill="url(#v5DayHalfGrad)" opacity={0.82} />
          <path d="M 0 -184 A 184 184 0 0 1 0 184 Z" fill="#0A0F33" opacity={0.94} />
          <rect x={-136} y={-92} width={68} height={22} rx={11} fill="#FFFFFF" opacity={0.82} />
          <rect x={-152} y={76} width={56} height={18} rx={9} fill="#FEF3C7" opacity={0.78} />
          {[
            [68, -110, 4], [122, -64, 3], [88, -12, 4.5], [134, 48, 3.5], [64, 114, 4],
          ].map(([sx, sy, sr], i) => (
            <circle key={`nst-${i}`} cx={sx} cy={sy} r={sr} fill="#FEF08A" opacity={0.85} />
          ))}

          <circle cx={0} cy={0} r={orbitR + 30} fill="none" stroke="#6366F1" strokeWidth={3} strokeDasharray="10 14" opacity={0.52} />
          <circle cx={0} cy={0} r={orbitR} fill="none" stroke="#1E293B" strokeWidth={22} />
          <circle
            cx={0}
            cy={0}
            r={orbitR}
            fill="none"
            stroke="#2EE6A6"
            strokeWidth={22}
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={circ * (1 - p * 0.94)}
            transform="rotate(-90)"
          />

          <g transform={`translate(${Math.cos(sunRad) * orbitR}, ${Math.sin(sunRad) * orbitR})`}>
            <g transform={`rotate(${localFrame * 3})`}>
              {Array.from({ length: 8 }, (_, i) => (
                <line
                  key={`sray-${i}`}
                  x1={0}
                  y1={-34}
                  x2={0}
                  y2={-44}
                  stroke="#FEF08A"
                  strokeWidth={5}
                  strokeLinecap="round"
                  transform={`rotate(${i * 45})`}
                />
              ))}
            </g>
            <circle cx={0} cy={0} r={26} fill="#FACC15" stroke="#FEF08A" strokeWidth={4} />
            <circle cx={-6} cy={-6} r={9} fill="#FEF9C3" opacity={0.65} />
          </g>

          <g transform={`translate(${Math.cos(moonRad) * orbitR}, ${Math.sin(moonRad) * orbitR})`}>
            <circle cx={0} cy={0} r={30} fill="#38BDF8" opacity={0.24} />
            <circle cx={0} cy={0} r={22} fill="#E0F2FE" />
            <circle cx={-6} cy={4} r={4} fill="#94A3B8" opacity={0.55} />
            <circle cx={-2} cy={-8} r={3} fill="#94A3B8" opacity={0.5} />
            <circle cx={9} cy={-5} r={18} fill="#0F174A" />
          </g>

          <KurzgesagtR50iCase x={0} y={12} scale={0.86} lidOpenDeg={0} stipplePrefix="v5S5B" />
        </g>

        <g transform="translate(508, 1138)">
          <text
            x={0}
            y={0}
            textAnchor="middle"
            fontFamily={DEFAULT_FONT_FAMILY}
            fontSize={92}
            fontWeight={900}
            fill="#FEF08A"
            style={{ filter: 'drop-shadow(0 6px 0 rgba(9, 12, 42, 0.96))' }}
          >
            {`${toPersianDigits(String(hours))} ساعت`}
          </text>
          <text
            x={0}
            y={68}
            textAnchor="middle"
            fontFamily={DEFAULT_FONT_FAMILY}
            fontSize={34}
            fontWeight={900}
            fill="#5EEAD4"
            direction="rtl"
            style={{ filter: 'drop-shadow(0 4px 0 rgba(9, 12, 42, 0.95))' }}
          >
            ۱۰ ساعت گوش + ۳۵ ساعت شارژ کیس ≈ ۲ شبانه‌روز!
          </text>
        </g>

        <PopBurst x={508} y={805} localFrame={localFrame - 48} color="#2EE6A6" secondary="#FEF08A" radius={225} rays={12} />
        <KurzgesagtHeadline text="۴۵ ساعت شارژِ مداوم!" size={76} y={336} />
      </svg>
    </AncV5WorldStage>
  );
};

/**
 * Scene 5C (1170..1260f): Authentic Airplane Cabin + Real R50i NC 2-in-1 Flip-Out Phone Stand!
 * Fixes from Visual Audit:
 * - Mounted the oval twilight airplane window INSIDE a real curved interior cabin wall panel
 *   (no floating oval in midair!).
 * - Shows the EXACT physical R50i NC 2-in-1 stand mechanism from a crystal-clear 3/4 view:
 *   The closed matte horizontal squircle R50i NC case sits firmly on the tray table (`y=985`);
 *   its built-in bottom-front stand flap flips open forward onto the table (`standOpen`),
 *   and the landscape smartphone rests solidly INSIDE that rubberized front lip leaning back
 *   against the solid matte face of the R50i NC case!
 * - Fixed callout label placement cleanly centered below the tray table (`y=1246`, zero overlap!).
 */
const Scene5CTravelCinema: React.FC<{ localFrame: number; fps: number }> = ({ localFrame, fps }) => {
  const standOpen = spring({ frame: Math.max(0, localFrame - 8), fps, config: { damping: 11, stiffness: 170 } });
  const phoneDock = spring({ frame: Math.max(0, localFrame - 22), fps, config: { damping: 12, stiffness: 155 } });
  const standP = clamp(standOpen, 0, 1);
  const dockP = clamp(phoneDock, 0, 1);

  // Phone lowers directly into the open bottom-front stand channel at y=956 (leaning against the case face!)
  const phoneY = interpolate(dockP, [0, 1], [670, 956]);
  const rocketX = interpolate((localFrame * 0.025) % 1, [0, 1], [-155, 155]);
  const steamPhase = localFrame * 0.14;

  const movieScreen = (
    <g>
      <rect x={-200} y={-100} width={400} height={200} rx={16} fill="#0E1B4D" />
      <circle cx={96} cy={-26} r={34} fill="#FB7185" />
      <ellipse cx={96} cy={-26} rx={58} ry={13} fill="none" stroke="#FEF08A" strokeWidth={5} transform="rotate(-18 96 -26)" />
      {[-145, -80, -20, 35, 155].map((sx, i) => (
        <circle key={`ms-${i}`} cx={sx} cy={-62 + (i % 3) * 44} r={3.5} fill="#FEF08A" opacity={0.85} />
      ))}
      <g transform={`translate(${rocketX}, ${18 + Math.sin(localFrame * 0.25) * 10}) rotate(12)`}>
        <polygon points="-46,0 -74,-12 -64,0 -74,12" fill="#F97316" />
        <path d="M -38 -14 L 18 -14 Q 44 0 18 14 L -38 14 Z" fill="#F8FAFC" />
        <path d="M 12 -14 Q 44 0 12 14 Z" fill="#E11D48" />
        <circle cx={-6} cy={0} r={8} fill="#38BDF8" />
      </g>
    </g>
  );

  return (
    <AncV5WorldStage motif="cozyCinema" frame={localFrame + 1170} cameraScale={1.02}>
      <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, overflow: 'visible' }}>
        <KurzgesagtV5Defs prefix="v5S5C" />

        {/* 1. REAL CURVED AIRPLANE CABIN INTERIOR WALL WITH BUILT-IN OVAL WINDOW */}
        <g>
          {/* Left curved fuselage cabin wall paneling */}
          <path d="M -40 440 L 380 440 C 350 670 340 870 355 1130 L -40 1130 Z" fill="#23194A" />
          <path d="M 358 440 L 382 440 C 352 670 342 870 357 1130 L 333 1130 Z" fill="#35276B" opacity={0.75} />
          {/* Subtle seatback partition silhouette on right */}
          <path d="M 420 530 C 420 495 452 475 500 475 L 960 475 C 1020 475 1060 510 1060 565 L 1060 1130 L 420 1130 Z" fill="#1C143D" opacity={0.75} />

          {/* Recessed Oval Airplane Window mounted cleanly INSIDE the cabin wall */}
          <g transform="translate(178, 665)">
            <rect x={-96} y={-130} width={192} height={260} rx={96} fill="#3F3275" />
            <rect x={-82} y={-116} width={164} height={232} rx={82} fill="#1E1B4B" stroke="#64748B" strokeWidth={6} />
            <rect x={-72} y={-106} width={144} height={212} rx={72} fill="#0B1330" />
            {/* Twilight stars, crescent moon & distant airplane wing cloud horizon */}
            <circle cx={-34} cy={-58} r={3} fill="#FEF08A" opacity={0.85} />
            <circle cx={-12} cy={-78} r={2.5} fill="#FEF08A" opacity={0.75} />
            <circle cx={24} cy={-46} r={22} fill="#FEF08A" />
            <circle cx={34} cy={-52} r={18} fill="#0B1330" />
            <path d="M -72 52 Q 0 34 72 48 L 72 106 L -72 106 Z" fill="#312E81" opacity={0.65} />
            {/* Subtle top rolled-up window blind shade */}
            <path d="M -70 -76 L 70 -76 L 70 -96 C 50 -108 -50 -108 -70 -96 Z" fill="#475569" />
          </g>
        </g>

        {/* 2. WARM PERSPECTIVE AIRPLANE TRAY TABLE (Clean horizontal studio surface!) */}
        <g>
          <path d="M 48 1110 L 972 1110 L 1030 1205 L -10 1205 Z" fill="#3B2361" stroke="#6D48A8" strokeWidth={4} />
          <path d="M -10 1205 L 1030 1205 L 1030 1230 L -10 1230 Z" fill="#251342" />
          <rect x={-40} y={1230} width={1160} height={700} fill="#150C2E" />
          {/* Warm tea cup resting on left corner of tray table */}
          <g transform="translate(158, 1138)">
            <ellipse cx={6} cy={14} rx={28} ry={10} fill="#17082A" opacity={0.55} />
            <rect x={-18} y={-26} width={36} height={36} rx={9} fill="#F59E0B" />
            <ellipse cx={0} cy={-26} rx={18} ry={6.5} fill="#FEF3C7" />
            <path d={`M -4 -38 Q ${-10 + Math.sin(steamPhase) * 6} -54 -2 -70`} fill="none" stroke="#E0F2FE" strokeWidth={3.5} strokeLinecap="round" opacity={0.5} />
          </g>
        </g>

        {/* 3. TRUE-TO-LIFE R50i NC CASE WITH FLIP-OUT STAND FLAP SUPPORTING THE SMARTPHONE! */}
        <g>
          {/* Grounded tray-table shadow under case + open stand flap */}
          <ellipse cx={505} cy={1136} rx={210} ry={26} fill="#0A041A" opacity={0.62} />

          {/* Solid matte charcoal R50i NC case sitting as the weighted backstop (slightly visible behind top/left of phone!) */}
          <KurzgesagtR50iCase
            x={428}
            y={998}
            scale={1.06}
            lidOpenDeg={0}
            standOpen={standP}
            ledColor="#F8FAFC"
            stipplePrefix="v5S5C"
          />

          {/* Landscape Smartphone leaning cleanly back onto the R50i NC case & resting INSIDE its front stand channel */}
          <g opacity={dockP}>
            <KurzgesagtPhoneFrame x={538} y={phoneY} scale={0.94} rotate={0} landscape screen={movieScreen} />
          </g>

          {/* Foreground Molded Front-Flap Retaining Lip (Physically overlaps & holds the bottom phone bezel!) */}
          {standP > 0.2 ? (
            <g opacity={standP}>
              {/* Extended tray lip gripping the phone's bottom frame */}
              <path
                d="M 332 1068 L 620 1068 L 614 1114 C 608 1126 344 1126 338 1114 Z"
                fill="#1D2432"
                stroke="#475569"
                strokeWidth={3}
              />
              {/* Matte rubberized phone-edge cushion bar */}
              <rect x={356} y={1082} width={240} height={14} rx={7} fill="#0B0F18" stroke="#38BDF8" strokeWidth={2.5} />
              <line x1={382} y1={1089} x2={570} y2={1089} stroke="#2EE6A6" strokeWidth={3.5} strokeLinecap="round" opacity={0.85} />
            </g>
          ) : null}

          {/* True-to-life matte R50i NC earbud resting cleanly on right side of tray table */}
          <KurzgesagtR50iBud x={845} y={1035} scale={0.66} rotate={14} frame={localFrame} stipplePrefix="v5S5C" />
        </g>

        {/* 4. CLEAN NON-OVERLAPPING CALLOUT CENTERED BELOW THE TRAY EDGE */}
        {standP > 0.35 ? (
          <g opacity={standP}>
            <path d="M 508 1244 L 508 1114" fill="none" stroke="#FACC15" strokeWidth={4} strokeDasharray="8 8" strokeLinecap="round" />
            <circle cx={508} cy={1112} r={7} fill="#FACC15" />
            <text
              x={508}
              y={1282}
              textAnchor="middle"
              fontFamily={DEFAULT_FONT_FAMILY}
              fontSize={31}
              fontWeight={900}
              fill="#FEF08A"
              direction="rtl"
              style={{ filter: 'drop-shadow(0 3px 0 rgba(12, 6, 30, 0.96))' }}
            >
              پایه‌ی تاشویِ مخفیِ زیرِ کیسِ R50i NC
            </text>
          </g>
        ) : null}

        <PopBurst x={508} y={1084} localFrame={localFrame - 28} color="#38BDF8" secondary="#FEF08A" radius={155} rays={10} />

        <KurzgesagtHeadline
          text="کیسِ پایه گوشی!"
          subText="پایه‌ی مخفی زیرش باز می‌شه برای فیلم دیدن"
          size={76}
          y={336}
        />
      </svg>
    </AncV5WorldStage>
  );
};

/**
 * Scene 6A-1 (1260..1320f): Solid Cheap Plastic Counterfeit Cases Under Detective Spotlight!
 * Fixes from Visual Audit:
 * - Replaced hollow pink wireframes with solid cheap-plastic molded counterfeit horizontal cases
 *   (crooked misaligned lids, mismatched seams, garish blinking red LEDs, peeling fake stickers!).
 * - Removed cluttered overlapping burst lines behind the clean `✕ نسخه‌ی فیک!` editorial stamp!
 */
const Scene6A1FakeParade: React.FC<{ localFrame: number; fps: number }> = ({ localFrame, fps }) => {
  const beltShift = (localFrame * 4.6) % 290;
  const beamAngle = Math.sin(localFrame * 0.14) * 14;
  const stampAt = 24;
  const stamped = localFrame >= stampAt;
  const stampPop = spring({ frame: Math.max(0, localFrame - stampAt), fps, config: { damping: 9, stiffness: 240 } });
  const shake = localFrame >= stampAt && localFrame <= stampAt + 9 ? (stampAt + 9 - localFrame) * 0.9 : 0;

  return (
    <AncV5WorldStage motif="crimsonInspect" frame={localFrame + 1260} cameraScale={1.03} shake={shake}>
      <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, overflow: 'visible' }}>
        <KurzgesagtV5Defs prefix="v5S6A1" />

        <g transform={`translate(508, 450) rotate(${beamAngle})`}>
          <polygon points="-28,0 28,0 285,720 -285,720" fill="#FACC15" opacity={0.13} />
          <path d="M -42 -14 L 42 -14 L 56 26 L -56 26 Z" fill="#475569" />
          <ellipse cx={0} cy={26} rx={52} ry={12} fill="#FEF08A" />
        </g>

        <g transform="translate(0, 995)">
          <rect x={-40} y={0} width={1160} height={64} fill="#1E0A26" stroke="#9F1239" strokeWidth={5} />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <circle key={`rol-${i}`} cx={70 + i * 140} cy={32} r={19} fill="#3B113D" stroke="#9F1239" strokeWidth={4} />
          ))}
          <rect x={-40} y={64} width={1160} height={880} fill="#14061C" />
        </g>

        {/* SOLID CHEAP PLASTIC KNOCKOFF CASES (Zero hollow wireframes!) */}
        {[0, 1, 2, 3].map((idx) => {
          const bx = -130 + idx * 290 + beltShift;
          const wobble = Math.sin(localFrame * 0.25 + idx * 2) * 4.5;
          const labels = ['R5Oi?', 'Ankar', 'Sondcor', 'R50?'];
          const ledBlink = Math.sin(localFrame * 0.85 + idx) > 0;
          return (
            <g key={`fake-${idx}`} transform={`translate(${bx}, ${918 + wobble}) rotate(${idx % 2 === 0 ? -3.5 : 4})`}>
              {/* Contact shadow on conveyor */}
              <ellipse cx={0} cy={76} rx={84} ry={12} fill="#09020E" opacity={0.6} />

              {/* Crooked, poorly molded top lid leaving an uneven cheap gap */}
              <g transform="rotate(-7 -74 -26)">
                <path
                  d="M -92 -24 L -92 -42 C -92 -62 -76 -74 -56 -74 L 56 -74 C 76 -74 92 -62 92 -42 L 92 -24 Z"
                  fill="#4A254E"
                />
                <path
                  d="M -86 -24 L -86 -40 C -86 -56 -72 -68 -54 -68 L 54 -68 C 72 -68 86 -56 86 -40 L 86 -24 Z"
                  fill="#66366B"
                />
                {/* Cheap shiny plastic streak */}
                <line x1={-60} y1={-56} x2={42} y2={-56} stroke="#C084FC" strokeWidth={4} strokeLinecap="round" opacity={0.4} />
              </g>

              {/* Solid cheap molded plastic lower body */}
              <path
                d="M -94 -22 L 94 -22 L 94 34 C 94 60 76 74 52 74 L -52 74 C -76 74 -94 60 -94 34 Z"
                fill="#341838"
              />
              <path
                d="M -88 -20 L 88 -20 L 88 30 C 88 54 72 68 50 68 L -50 68 C -72 68 -88 54 -88 30 Z"
                fill="#4C2252"
              />
              {/* Right side cheap plastic shadow */}
              <path
                d="M 38 -20 L 88 -20 L 88 30 C 88 54 72 68 50 68 L 24 68 Z"
                fill="#341838"
                opacity={0.7}
              />
              {/* Crooked flashing bright red knockoff LED */}
              <circle cx={-8} cy={-4} r={5.5} fill={ledBlink ? '#F43F5E' : '#4C0519'} />

              {/* Peeling crooked white knockoff sticker */}
              <g transform="rotate(6 0 28)">
                <rect x={-58} y={10} width={116} height={36} rx={5} fill="#FFE4E6" stroke="#FDA4AF" strokeWidth={2} />
                <text
                  x={0}
                  y={35}
                  textAnchor="middle"
                  fontFamily={DEFAULT_MONO_FAMILY}
                  fontSize={22}
                  fontWeight={900}
                  fill="#881337"
                  direction="ltr"
                  unicodeBidi="isolate"
                >
                  {labels[idx % labels.length]}
                </text>
              </g>
            </g>
          );
        })}

        {/* Clean Unboxed Angled Editorial Warning Stamp (Zero messy circle overlapping text!) */}
        {stamped ? (
          <g transform={`translate(508, 680) rotate(-7) scale(${interpolate(clamp(stampPop, 0, 1.15), [0, 1], [1.75, 1])})`}>
            <text
              x={0}
              y={18}
              textAnchor="middle"
              fontFamily={DEFAULT_FONT_FAMILY}
              fontSize={76}
              fontWeight={900}
              fill="#FB7185"
              direction="rtl"
              style={{ filter: 'drop-shadow(0 7px 0 rgba(22, 4, 24, 0.96))' }}
            >
              ✕ نسخه‌ی فیک!
            </text>
          </g>
        ) : null}

        <text
          x={508}
          y={1185}
          textAnchor="middle"
          fontFamily={DEFAULT_FONT_FAMILY}
          fontSize={38}
          fontWeight={900}
          fill="#FDA4AF"
          direction="rtl"
          style={{ filter: 'drop-shadow(0 4px 0 rgba(20, 6, 28, 0.96))' }}
        >
          ظاهرِ شبیه، ولی بدونِ چیپ و کیفیتِ اصلی!
        </text>

        <KurzgesagtHeadline
          text="حواست باشه!"
          subText="نسخه‌ی فیکش توی بازار خیلی زیاده"
          size={78}
          color="#FEF08A"
          subColor="#FDA4AF"
          y={336}
        />
      </svg>
    </AncV5WorldStage>
  );
};

/**
 * Scene 6A-2 (1320..1410f): Official Soundcore App Live Connection & Verification Studio
 */
const Scene6A2SoundcoreApp: React.FC<{ localFrame: number; fps: number }> = ({ localFrame, fps }) => {
  const enter = spring({ frame: localFrame, fps, config: { damping: 11, stiffness: 165 } });
  const verifyAt = 24;
  const verified = localFrame >= verifyAt;
  const toggleP = spring({ frame: Math.max(0, localFrame - verifyAt), fps, config: { damping: 11, stiffness: 210 } });
  const badgePop = spring({ frame: Math.max(0, localFrame - verifyAt - 4), fps, config: { damping: 9, stiffness: 205 } });

  const appScreen = (
    <g>
      <rect x={-114} y={-219} width={228} height={438} rx={20} fill="#071E2E" />
      <path d="M -114 -219 L 114 -219 L 114 -116 Q 0 -92 -114 -116 Z" fill="#0E4A6B" />
      <text x={0} y={-158} textAnchor="middle" fontFamily={DEFAULT_MONO_FAMILY} fontSize={23} fontWeight={900} fill="#38BDF8" direction="ltr" unicodeBidi="isolate">
        soundcore
      </text>
      <text x={0} y={-126} textAnchor="middle" fontFamily={DEFAULT_MONO_FAMILY} fontSize={18} fontWeight={800} fill="#FFFFFF" direction="ltr" unicodeBidi="isolate">
        R50i NC • Connected
      </text>

      <g transform="translate(0, -76)">
        <rect x={-96} y={-18} width={88} height={38} rx={12} fill="#0F344A" />
        <rect x={-86} y={-5} width={24} height={12} rx={4} fill="#2EE6A6" />
        <text x={-26} y={6} textAnchor="middle" fontFamily={DEFAULT_MONO_FAMILY} fontSize={15} fontWeight={800} fill="#E2E8F0" direction="ltr" unicodeBidi="isolate">
          L 100%
        </text>

        <rect x={8} y={-18} width={88} height={38} rx={12} fill="#0F344A" />
        <rect x={18} y={-5} width={24} height={12} rx={4} fill="#2EE6A6" />
        <text x={76} y={6} textAnchor="middle" fontFamily={DEFAULT_MONO_FAMILY} fontSize={15} fontWeight={800} fill="#E2E8F0" direction="ltr" unicodeBidi="isolate">
          R 100%
        </text>
      </g>

      <g transform="translate(0, -16)">
        <rect x={-96} y={-20} width={192} height={40} rx={20} fill="#0F293D" />
        <rect
          x={interpolate(clamp(toggleP, 0, 1), [0, 1], [-32, -92])}
          y={-16}
          width={64}
          height={32}
          rx={16}
          fill={verified ? '#2EE6A6' : '#38BDF8'}
        />
        <text x={-60} y={5} textAnchor="middle" fontFamily={DEFAULT_MONO_FAMILY} fontSize={14} fontWeight={900} fill={verified ? '#042F2E' : '#94A3B8'} direction="ltr" unicodeBidi="isolate">
          ANC
        </text>
        <text x={0} y={5} textAnchor="middle" fontFamily={DEFAULT_MONO_FAMILY} fontSize={13} fontWeight={800} fill="#94A3B8" direction="ltr" unicodeBidi="isolate">
          NORM
        </text>
        <text x={62} y={5} textAnchor="middle" fontFamily={DEFAULT_MONO_FAMILY} fontSize={13} fontWeight={800} fill="#94A3B8" direction="ltr" unicodeBidi="isolate">
          TRNS
        </text>
      </g>

      <g transform="translate(0, 62)">
        <rect x={-96} y={-34} width={192} height={74} rx={16} fill="#0B2E40" stroke="#2EE6A6" strokeWidth={2.5} strokeOpacity={0.65} />
        <path
          d={Array.from({ length: 13 }, (_, k) => {
            const x = -80 + k * 13.3;
            const y = 8 - Math.sin((k / 12) * Math.PI) * (verified ? 26 : 8) + Math.sin(localFrame * 0.2 + k) * 3;
            return `${k === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
          }).join(' ')}
          fill="none"
          stroke="#2EE6A6"
          strokeWidth={4}
          strokeLinecap="round"
        />
        <text x={0} y={28} textAnchor="middle" fontFamily={DEFAULT_MONO_FAMILY} fontSize={15} fontWeight={900} fill="#FEF08A" direction="ltr" unicodeBidi="isolate">
          {verified ? 'ADAPTIVE -42 dB' : 'CONNECTING...'}
        </text>
      </g>

      {verified ? (
        <g transform={`translate(0, 152) scale(${clamp(badgePop, 0, 1.1)})`}>
          <circle cx={0} cy={0} r={34} fill="#2EE6A6" />
          <path d="M -13 2 L -3 12 L 15 -11" fill="none" stroke="#042F2E" strokeWidth={7.5} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ) : null}
    </g>
  );

  return (
    <AncV5WorldStage motif="emeraldVerify" frame={localFrame + 1320} cameraScale={1.03}>
      <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, overflow: 'visible' }}>
        <KurzgesagtV5Defs prefix="v5S6A2" />

        <g opacity={0.48}>
          <rect x={115} y={585} width={220} height={12} rx={6} fill="#0E5A68" />
          <rect x={140} y={536} width={24} height={49} rx={4} fill="#10B981" />
          <rect x={170} y={548} width={20} height={37} rx={4} fill="#FACC15" opacity={0.78} />
          <rect x={198} y={530} width={26} height={55} rx={4} fill="#38BDF8" opacity={0.7} />
        </g>

        <path d="M -40 1155 L 1120 1155 L 1120 1960 L -40 1960 Z" fill="#04222D" />
        <line x1={-40} y1={1155} x2={1120} y2={1155} stroke="#2EE6A6" strokeWidth={4} opacity={0.55} />

        <path
          d="M 355 925 Q 480 755 595 880"
          fill="none"
          stroke="#2EE6A6"
          strokeWidth={10}
          strokeDasharray="18 16"
          strokeDashoffset={-localFrame * 6}
          strokeLinecap="round"
        />

        {/* True-to-Life Matte Anker R50i NC Case & Earbud */}
        <g transform={`scale(${clamp(enter, 0, 1.04)})`} style={{ transformOrigin: '255px 995px' }}>
          <ellipse cx={255} cy={1162} rx={126} ry={24} fill="#02151C" opacity={0.6} />
          <KurzgesagtR50iCase x={255} y={1062} scale={0.92} lidOpenDeg={96} stipplePrefix="v5S6A2" />
          <KurzgesagtR50iBud x={260} y={848} scale={0.78} rotate={-8} frame={localFrame} stipplePrefix="v5S6A2" />
        </g>

        <g transform={`scale(${clamp(enter, 0, 1.04)})`} style={{ transformOrigin: '688px 920px' }}>
          <ellipse cx={688} cy={1174} rx={122} ry={26} fill="#02151C" opacity={0.6} />
          <KurzgesagtPhoneFrame x={688} y={915} scale={1.04} screen={appScreen} />
        </g>

        <PopBurst x={688} y={1075} localFrame={localFrame - verifyAt} color="#2EE6A6" secondary="#FEF08A" radius={180} rays={12} />

        <KurzgesagtHeadline
          text="تشخیصِ نسخه‌ی اصلی"
          subText="اتصالِ مستقیم به اپلیکیشن Soundcore"
          size={74}
          y={336}
        />
      </svg>
    </AncV5WorldStage>
  );
};

/**
 * Scene 6B (1410..1500f): Sunrise Horizon Finale & Clean Non-Overlapping Comment Bar CTA!
 * Fixes from Visual Audit:
 * - FIXED avatar/text collision inside the comment bar! (`textAnchor="start"` with `direction="rtl"`
 *   anchors cleanly at `x=246` with generous breathing room left of the user avatar at `x=298`!).
 * - Lowered the sunrise glow slightly so the confirmation line `✓ لینک و قیمتِ اصلی دایرکت شد!`
 *   reads with crisp contrast over deep dusk blue.
 */
const Scene6BSunriseCTA: React.FC<{ localFrame: number; fps: number }> = ({ localFrame, fps }) => {
  const heroPop = spring({ frame: Math.max(0, localFrame - 2), fps, config: { damping: 10, stiffness: 165 } });
  const cardPop = spring({ frame: Math.max(0, localFrame - 8), fps, config: { damping: 11, stiffness: 175 } });

  const typeStart = KEY_FRAMES.s6TypeStart - 1410; // 10
  const typeEnd = KEY_FRAMES.s6TypeEnd - 1410; // 22
  const sendAt = KEY_FRAMES.s6SendPulse - 1410; // 26
  const word = 'انکر';
  const charCount = Math.round(interpolate(localFrame, [typeStart, typeEnd], [0, word.length], clampOpts));
  const typedText = word.slice(0, charCount);
  const sent = localFrame >= sendAt;
  const cursorVisible = !sent && Math.floor(localFrame / 4) % 2 === 0;
  const replyPop = spring({ frame: Math.max(0, localFrame - sendAt - 4), fps, config: { damping: 11, stiffness: 185 } });
  const sendScale =
    localFrame >= sendAt - 2 && localFrame <= sendAt + 10
      ? interpolate(localFrame, [sendAt - 2, sendAt + 2, sendAt + 10], [1, 0.88, 1.06], clampOpts)
      : 1;

  return (
    <AncV5WorldStage motif="sunriseFinale" frame={localFrame + 1410} cameraScale={1.02 + interpolate(localFrame, [0, 90], [0, 0.03], clampOpts)}>
      <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, overflow: 'visible' }}>
        <KurzgesagtV5Defs prefix="v5S6B" />

        {/* 1. KURZGESAGT LAYERED SUNRISE HORIZON & MOUNTAIN RANGE (Positioned neatly below CTA!) */}
        <g>
          <circle cx={510} cy={1425} r={310} fill="#FDBA74" opacity={0.14} />
          <circle cx={510} cy={1425} r={215} fill="#FDE047" opacity={0.22} />
          <circle cx={510} cy={1425} r={148} fill="#FEF08A" opacity={0.9} />

          <path d="M -40 1545 L 180 1355 L 395 1475 L 620 1330 L 860 1455 L 1120 1345 L 1120 1960 L -40 1960 Z" fill="#173A69" />
          <path d="M -40 1630 L 240 1455 L 495 1560 L 755 1425 L 1120 1550 L 1120 1960 L -40 1960 Z" fill="#0E2952" />
          <path d="M -40 1730 L 330 1605 L 675 1675 L 1120 1590 L 1120 1960 L -40 1960 Z" fill="#081A3B" />
        </g>

        {/* 2. TRUE-TO-LIFE ANKER SOUNDCORE R50i NC HERO CELEBRATION */}
        <SteppedHalo cx={510} cy={585} rx={275} color="#2EE6A6" innerColor="#FEF08A" opacity={0.5 * clamp(heroPop, 0, 1)} />

        <g transform={`scale(${clamp(heroPop, 0, 1.05)})`} style={{ transformOrigin: '510px 600px' }}>
          <KurzgesagtR50iBud x={290} y={598} scale={0.82} rotate={-14} flipX frame={localFrame} stipplePrefix="v5S6B" />
          <KurzgesagtR50iBud x={730} y={598} scale={0.82} rotate={14} frame={localFrame} stipplePrefix="v5S6B" />
          <KurzgesagtR50iCase x={510} y={622} scale={0.94} lidOpenDeg={92} stipplePrefix="v5S6B" />
        </g>

        {/* 3. BOLD EDITORIAL CTA HEADLINE */}
        <g transform={`translate(510, ${882 + (1 - clamp(cardPop, 0, 1)) * 22})`} opacity={clamp(cardPop, 0, 1)}>
          <text
            x={0}
            y={0}
            textAnchor="middle"
            fontFamily={DEFAULT_FONT_FAMILY}
            fontSize={76}
            fontWeight={900}
            fill="#FFFFFF"
            direction="rtl"
            style={{ filter: 'drop-shadow(0 6px 0 rgba(7, 16, 46, 0.96))' }}
          >
            «انکر» رو کامنت کن!
          </text>
          <text
            x={0}
            y={66}
            textAnchor="middle"
            fontFamily={DEFAULT_FONT_FAMILY}
            fontSize={38}
            fontWeight={800}
            fill="#FEF08A"
            direction="rtl"
            style={{ filter: 'drop-shadow(0 4px 0 rgba(7, 16, 46, 0.94))' }}
          >
            قیمتِ روز و لینکِ نسخه‌ی اصلی برات میاد
          </text>
        </g>

        {/* 4. SLEEK AIRY EDITORIAL COMMENT BAR (FIXED RTL ALIGNMENT — ZERO AVATAR OVERLAP!) */}
        <g transform={`translate(510, 1086) scale(${clamp(cardPop, 0, 1.03)})`} opacity={clamp(cardPop, 0, 1)}>
          <rect
            x={-355}
            y={-48}
            width={710}
            height={96}
            rx={48}
            fill="#071836"
            fillOpacity={0.78}
            stroke={sent ? '#2EE6A6' : '#5EEAD4'}
            strokeWidth={2.5}
            strokeOpacity={0.88}
          />

          {/* User Avatar cleanly on right edge (x=298, r=28 -> left edge at x=270) */}
          <g transform="translate(298, 0)">
            <circle cx={0} cy={0} r={28} fill="#1E3A8A" stroke="#38BDF8" strokeWidth={2.5} />
            <circle cx={0} cy={-6} r={9} fill="#FDBA74" />
            <path d="M -14 14 C -12 4 12 4 14 14" fill="#0EA5E9" />
          </g>

          {/* Animated Persian typed word «انکر» anchored at x=246 flowing LEFTWARD (zero collision!) */}
          <text
            x={246}
            y={15}
            textAnchor="start"
            fontFamily={DEFAULT_FONT_FAMILY}
            fontSize={46}
            fontWeight={900}
            fill="#FFFFFF"
            direction="rtl"
          >
            {typedText ? `${typedText}${cursorVisible ? '|' : ''}` : 'اینجا بنویس...'}
          </text>

          {/* Crisp Send Button Medallion on left */}
          <g transform={`translate(-296, 0) scale(${sendScale})`}>
            <circle cx={0} cy={0} r={34} fill={sent ? '#2EE6A6' : '#FACC15'} />
            {sent ? (
              <path d="M -13 2 L -3 11 L 14 -11" fill="none" stroke="#042F2E" strokeWidth={7.5} strokeLinecap="round" strokeLinejoin="round" />
            ) : (
              <polygon points="-11,-11 16,0 -11,11 -5,0" fill="#091636" />
            )}
          </g>
        </g>

        {/* Clean Unboxed Editorial DM Confirmation cleanly above sunrise core */}
        {sent ? (
          <g
            transform={`translate(510, ${1196 + (1 - clamp(replyPop, 0, 1)) * 18}) scale(${clamp(replyPop, 0, 1.04)})`}
            opacity={clamp(replyPop, 0, 1)}
          >
            <text
              x={0}
              y={0}
              textAnchor="middle"
              fontFamily={DEFAULT_FONT_FAMILY}
              fontSize={34}
              fontWeight={900}
              fill="#5EEAD4"
              direction="rtl"
              style={{ filter: 'drop-shadow(0 4px 0 rgba(7, 16, 46, 0.96))' }}
            >
              ✓ لینک و قیمتِ اصلی دایرکت شد!
            </text>
          </g>
        ) : null}

        <PopBurst x={214} y={1086} localFrame={localFrame - sendAt} color="#2EE6A6" secondary="#FEF08A" radius={165} rays={12} />
      </svg>
    </AncV5WorldStage>
  );
};

export const Act3ProductAndTrust: React.FC = () => {
  const local = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (local < S5A1_END) {
    return <Scene5A1ScaleSatire localFrame={local} fps={fps} />;
  }
  if (local < S5A2_END) {
    return <Scene5A2ProductIsland localFrame={local - S5A1_END} fps={fps} />;
  }
  if (local < S5B_END) {
    return <Scene5B45HourOrbit localFrame={local - S5A2_END} />;
  }
  if (local < S5C_END) {
    return <Scene5CTravelCinema localFrame={local - S5B_END} fps={fps} />;
  }
  if (local < S6A1_END) {
    return <Scene6A1FakeParade localFrame={local - S5C_END} fps={fps} />;
  }
  if (local < S6A2_END) {
    return <Scene6A2SoundcoreApp localFrame={local - S6A1_END} fps={fps} />;
  }
  return <Scene6BSunriseCTA localFrame={local - S6A2_END} fps={fps} />;
};
