import React from 'react';
import { Easing, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_FONT_FAMILY, DEFAULT_MONO_FAMILY } from '../../../engine';
import { computeBatteryDrainState } from '../math';
import { PosterJet, PosterPhone, PosterPilot } from '../props/Characters';
import {
  ComicBurst,
  PRINT,
  PosterStage,
  PrintDefs,
  clampOpts,
  overlaySvgStyle,
} from '../props/Stage';
import { CUES } from '../timings';

/**
 * Scene 6 (00:49 - 01:01): Dramatic Vertical Stratosphere Print + Macro Risograph Battery Drain!
 */
const Scene6StratospherePrint: React.FC = () => {
  const frame = useCurrentFrame();
  const drainStart = CUES.s6Drain - CUES.s6Start; // 210f
  const drain = computeBatteryDrainState(frame);

  const drainT = interpolate(frame, [drainStart - 10, drainStart + 26], [0, 1], {
    ...clampOpts,
    easing: Easing.inOut(Easing.cubic),
  });
  const cameraScale = interpolate(drainT, [0, 1], [1.0, 1.07], clampOpts);
  const phoneScale = interpolate(drainT, [0, 1], [0.7, 1.14], clampOpts);
  const phoneY = interpolate(drainT, [0, 1], [835, 815], clampOpts);
  const shake = drain.phase === 'critical' ? 3.8 : drain.phase === 'warning' ? 1.8 : 0;

  return (
    <PosterStage motif="stratospherePrint" frame={frame} cameraScale={cameraScale} shake={shake}>
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        <PrintDefs prefix="airV2S6" />

        {/* Curved Daylight-Blue Earth Horizon Limb far below */}
        <g opacity={interpolate(drainT, [0, 1], [1, 0.32], clampOpts)}>
          <ellipse cx={540} cy={1736} rx={890} ry={470} fill={PRINT.skyMid} opacity={0.32} />
          <ellipse cx={540} cy={1750} rx={855} ry={450} fill={PRINT.cobalt} stroke={PRINT.cream} strokeWidth={4} />
          <ellipse cx={540} cy={1772} rx={820} ry={428} fill={PRINT.nightDeep} />

          {/* 3 Crisp Inked White X-Truss Towers on Earth's Curved Surface */}
          {[310, 540, 770].map((tx, idx) => {
            const ty = 1292 + Math.abs(idx - 1) * 18;
            return (
              <g key={`v2et-${idx}`} transform={`translate(${tx}, ${ty})`}>
                <path d="M -68 18 A 68 50 0 0 1 68 18 Z" fill={PRINT.skyMid} opacity={0.2} />
                <path
                  d="M -68 18 A 68 50 0 0 1 68 18"
                  fill="none"
                  stroke={PRINT.cream}
                  strokeWidth={2.5}
                  strokeDasharray="6 6"
                  opacity={0.75}
                />
                <line x1={-15} y1={18} x2={-4} y2={-24} stroke={PRINT.cream} strokeWidth={3.5} strokeLinecap="round" />
                <line x1={15} y1={18} x2={4} y2={-24} stroke={PRINT.cream} strokeWidth={3.5} strokeLinecap="round" />
                <line x1={-12} y1={12} x2={8} y2={-4} stroke={PRINT.skyMid} strokeWidth={2.2} />
                <line x1={12} y1={12} x2={-8} y2={-4} stroke={PRINT.skyMid} strokeWidth={2.2} />
                <line x1={-11} y1={-22} x2={11} y2={-22} stroke={PRINT.cream} strokeWidth={3} strokeLinecap="round" />
                <line x1={0} y1={-22} x2={0} y2={-34} stroke={PRINT.cream} strokeWidth={3} strokeLinecap="round" />
                <circle cx={0} cy={-36} r={5} fill={PRINT.amber} stroke={PRINT.ink} strokeWidth={2} />
              </g>
            );
          })}
        </g>

        {/* Architectural Left Altitude Ruler (cleanly separated from cruising jet!) */}
        <g opacity={interpolate(drainT, [0, 0.75], [1, 0], clampOpts)}>
          <line x1={134} y1={470} x2={134} y2={1265} stroke={PRINT.cream} strokeWidth={3.5} opacity={0.75} />
          {[0, 1, 2, 3, 4, 5].map((tick) => {
            const ty = 470 + tick * 159;
            return (
              <line
                key={`v2alt-${tick}`}
                x1={118}
                y1={ty}
                x2={150}
                y2={ty}
                stroke={tick === 0 ? PRINT.amber : PRINT.cream}
                strokeWidth={tick === 0 ? 6 : 3}
              />
            );
          })}
          <text x={168} y={484} fill={PRINT.amber} fontSize={40} fontWeight={900} fontFamily={DEFAULT_MONO_FAMILY} direction="ltr">
            10 km
          </text>
          <text x={168} y={1276} fill={PRINT.cream} fontSize={30} fontWeight={800} fontFamily={DEFAULT_MONO_FAMILY} direction="ltr" opacity={0.9}>
            0 km
          </text>
        </g>

        {/* High-Altitude Cruising Inked Jetliner cleanly above 10km label */}
        <g opacity={interpolate(drainT, [0, 0.65], [1, 0], clampOpts)}>
          <line x1={432} y1={358} x2={342} y2={358} stroke={PRINT.cream} strokeWidth={6} strokeLinecap="round" opacity={0.55} />
          <line x1={444} y1={374} x2={376} y2={374} stroke={PRINT.cream} strokeWidth={4.5} strokeLinecap="round" opacity={0.4} />
          <PosterJet
            x={600 + Math.sin(frame * 0.04) * 14}
            y={366}
            scale={0.76}
            rotate={0}
            frame={frame}
            prefix="airV2S6"
            showContrail={false}
          />
        </g>

        {/* Desperate Empty Search Rings dying out into the stratosphere */}
        <g>
          {[0, 1, 2].map((rIdx) => {
            const prog = ((frame * 0.045 + rIdx * 0.33) % 1 + 1) % 1;
            const r = 105 + prog * 365;
            return (
              <circle
                key={`v2sr-${rIdx}`}
                cx={540}
                cy={phoneY - (drainT > 0.3 ? 255 : 0)}
                r={r}
                fill="none"
                stroke={drain.phase === 'critical' || drain.phase === 'dead' ? PRINT.vermilion : PRINT.amber}
                strokeWidth={5 * (1 - prog)}
                strokeDasharray="16 14"
                opacity={(1 - prog) * drain.searchIntensity * 0.85}
              />
            );
          })}

          {drainT < 0.7
            ? [
                { x: 360, y: 1125 },
                { x: 540, y: 1175 },
                { x: 720, y: 1110 },
              ].map((pt, idx) => (
                <g
                  key={`v2nx-${idx}`}
                  transform={`translate(${pt.x}, ${pt.y})`}
                  opacity={(1 - drainT * 1.4) * (0.55 + 0.45 * Math.sin(frame * 0.22 + idx * 1.9))}
                >
                  <circle cx={0} cy={0} r={24} fill={PRINT.vermilion} stroke={PRINT.ink} strokeWidth={3.5} />
                  <path d="M -9 -9 L 9 9 M 9 -9 L -9 9" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" />
                </g>
              ))
            : null}
        </g>

        {/* Hero Macro Cartoon Phone with Risograph Liquid Battery Drain */}
        <PosterPhone
          x={540}
          y={phoneY}
          scale={phoneScale}
          rotate={drain.phase === 'critical' ? Math.sin(frame * 1.8) * 3.5 : 0}
          frame={frame}
          mood={drain.mood}
          airplaneModeOn={false}
          showBatteryCutaway={drainT > 0.35}
          batteryPercent={drain.percent}
          antennaGlow
          antennaColor={drain.phase === 'critical' || drain.phase === 'dead' ? PRINT.vermilion : PRINT.amber}
          showOffsetShadow={false}
          prefix="airV2S6"
        />

        {/* Comic Sweat Drops & Crisp Side Drain Ticks (kept cleanly BESIDE phone, never colliding with Earth towers!) */}
        {drainT > 0.5 && drain.percent > 0 ? (
          <g>
            {[0, 1, 2].map((d) => {
              const p = ((frame * 0.08 + d * 0.33) % 1 + 1) % 1;
              const dx = d % 2 === 0 ? 316 - d * 18 : 764 + d * 12;
              const dy = 675 + p * 185;
              return (
                <path
                  key={`v2sw-${d}`}
                  d={`M ${dx} ${dy - 14} C ${dx - 11} ${dy + 2} ${dx - 11} ${dy + 15} ${dx} ${dy + 15} C ${dx + 11} ${dy + 15} ${dx + 11} ${dy + 2} ${dx} ${dy - 14} Z`}
                  fill={PRINT.skyMid}
                  stroke={PRINT.ink}
                  strokeWidth={3.5}
                  opacity={Math.sin(p * Math.PI) * 0.95}
                />
              );
            })}

            {/* Downward drain chevrons placed cleanly on RIGHT margin beside phone chassis */}
            {[0, 1, 2].map((ch) => {
              const p = ((frame * 0.09 + ch * 0.33) % 1 + 1) % 1;
              return (
                <path
                  key={`v2dc-${ch}`}
                  d={`M 772 ${830 + p * 145} L 796 ${852 + p * 145} L 820 ${830 + p * 145}`}
                  fill="none"
                  stroke={PRINT.vermilion}
                  strokeWidth={7}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={(1 - p) * 0.95}
                />
              );
            })}
          </g>
        ) : null}

        {drain.percent <= 3 ? (
          <ComicBurst x={540} y={840} localFrame={frame - (drainStart + 108)} color={PRINT.vermilion} secondary={PRINT.amber} radius={225} />
        ) : null}
      </svg>
    </PosterStage>
  );
};

/**
 * Scene 7 (01:01 - 01:09): Luminous Warm Parchment Aviation Poster Recap!
 * Happy inked cruising jet + two slanted Polaroid graphic-novel frames (Grumpy Captain & Dead 0% Phone).
 */
const Scene7PosterRecap: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pilotStart = CUES.s7Pilot - CUES.s7Start; // 60f
  const phoneStart = CUES.s7Phone - CUES.s7Start; // 150f

  const pilotSpring = frame >= pilotStart
    ? spring({ frame: frame - pilotStart, fps, config: { damping: 14, stiffness: 180 } })
    : 0;
  const phoneSpring = frame >= phoneStart
    ? spring({ frame: frame - phoneStart, fps, config: { damping: 14, stiffness: 180 } })
    : 0;

  return (
    <PosterStage motif="creamPoster" frame={frame} cameraScale={interpolate(frame, [0, 240], [1.0, 1.03], clampOpts)}>
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        <PrintDefs prefix="airV2S7" />

        {/* Subtle Mid-Century Print Registration Frame Line */}
        <rect
          x={44}
          y={128}
          width={992}
          height={1284}
          rx={24}
          fill="none"
          stroke={PRINT.ink}
          strokeWidth={3}
          strokeDasharray="12 10"
          opacity={0.22}
        />

        {/* Peaceful Smiling Mid-Century Inked Jetliner */}
        <PosterJet
          x={505}
          y={465 + Math.sin(frame * 0.08) * 9}
          scale={1.06}
          rotate={0}
          frame={frame}
          prefix="airV2S7"
          showFace
          mood="happy"
        />

        {/* Crisp Emerald Inked Checkmark Stamp */}
        <g transform={`translate(838, 412) scale(${spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 13, stiffness: 190 } })})`}>
          <circle cx={6} cy={6} r={50} fill={PRINT.ink} />
          <circle cx={0} cy={0} r={50} fill={PRINT.mint} stroke={PRINT.ink} strokeWidth={5.5} />
          <path d="M -18 2 L -4 16 L 20 -14" fill="none" stroke="#FFFFFF" strokeWidth={9.5} strokeLinecap="round" strokeLinejoin="round" />
        </g>

        {/* Left Slanted Polaroid Editorial Frame: Grumpy Captain (Beat 14) */}
        {frame >= pilotStart ? (
          <g
            transform={`translate(302, ${interpolate(pilotSpring, [0, 1], [1165, 1020], clampOpts)}) rotate(-4) scale(${interpolate(pilotSpring, [0, 1], [0.74, 1], clampOpts)})`}
            opacity={interpolate(frame, [pilotStart, pilotStart + 10], [0, 1], clampOpts)}
          >
            <defs>
              <clipPath id="airV2S7PilotClip">
                <rect x={-162} y={-194} width={324} height={298} rx={12} />
              </clipPath>
            </defs>
            {/* Hard ink offset shadow */}
            <rect x={-172} y={-204} width={364} height={412} rx={18} fill={PRINT.ink} />
            {/* Polaroid cardstock frame */}
            <rect x={-182} y={-214} width={364} height={412} rx={18} fill="#FFFDF8" stroke={PRINT.ink} strokeWidth={6} />
            {/* Inner photo cavity */}
            <rect x={-162} y={-194} width={324} height={298} rx={12} fill={PRINT.vermilionSoft} stroke={PRINT.ink} strokeWidth={4.5} />
            <g clipPath="url(#airV2S7PilotClip)">
              <rect x={-162} y={-194} width={324} height={298} fill={`url(#airV2S7HalftoneRed)`} />
              <PosterPilot x={0} y={-16} scale={0.88} frame={frame} mood="annoyed" staticShake={3.2} />
            </g>
            {/* Vermilion static bolt corner sticker */}
            <path d="M -154 -152 L -186 -174 L -168 -188 L -198 -212" fill="none" stroke={PRINT.vermilion} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
            <text x={0} y={162} textAnchor="middle" fill={PRINT.ink} fontSize={36} fontWeight={900} fontFamily={DEFAULT_FONT_FAMILY} direction="rtl">
              اعصاب خلبان
            </text>
            <ComicBurst x={0} y={-40} localFrame={frame - pilotStart} color={PRINT.vermilion} secondary={PRINT.ink} radius={185} />
          </g>
        ) : null}

        {/* Right Slanted Polaroid Editorial Frame: Dead 0% Phone (Beat 15) */}
        {frame >= phoneStart ? (
          <g
            transform={`translate(778, ${interpolate(phoneSpring, [0, 1], [1165, 1020], clampOpts)}) rotate(4) scale(${interpolate(phoneSpring, [0, 1], [0.74, 1], clampOpts)})`}
            opacity={interpolate(frame, [phoneStart, phoneStart + 10], [0, 1], clampOpts)}
          >
            <defs>
              <clipPath id="airV2S7PhoneClip">
                <rect x={-162} y={-194} width={324} height={298} rx={12} />
              </clipPath>
            </defs>
            <rect x={-172} y={-204} width={364} height={412} rx={18} fill={PRINT.ink} />
            <rect x={-182} y={-214} width={364} height={412} rx={18} fill="#FFFDF8" stroke={PRINT.ink} strokeWidth={6} />
            <rect x={-162} y={-194} width={324} height={298} rx={12} fill={PRINT.skyLight} stroke={PRINT.ink} strokeWidth={4.5} />
            <g clipPath="url(#airV2S7PhoneClip)">
              <rect x={-162} y={-194} width={324} height={298} fill={`url(#airV2S7HalftoneBlue)`} />
              <PosterPhone
                x={0}
                y={-22}
                scale={0.52}
                rotate={8}
                frame={frame}
                mood="sleeping"
                showBatteryCutaway
                batteryPercent={0}
                showOffsetShadow={false}
                prefix="airV2S7"
              />
            </g>
            <text
              x={136}
              y={-188 + Math.sin(frame * 0.14) * 7}
              textAnchor="middle"
              fill={PRINT.cobalt}
              stroke="#FFFDF8"
              strokeWidth={5}
              paintOrder="stroke"
              fontSize={38}
              fontWeight={900}
              fontFamily={DEFAULT_FONT_FAMILY}
              direction="ltr"
            >
              zZz
            </text>
            <text x={0} y={162} textAnchor="middle" fill={PRINT.ink} fontSize={36} fontWeight={900} fontFamily={DEFAULT_FONT_FAMILY} direction="rtl">
              گوشی خاموش
            </text>
            <ComicBurst x={0} y={-40} localFrame={frame - phoneStart} color={PRINT.cobalt} secondary={PRINT.ink} radius={185} />
          </g>
        ) : null}
      </svg>
    </PosterStage>
  );
};

/**
 * Scene 8 (01:09 - 01:16): Tactile Mid-Century Print Safety Card First-Person POV!
 */
const Scene8PrintSafetyCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const s8Dur = CUES.end - CUES.s8Start; // 210f
  const cardSpring = spring({ frame: Math.max(0, frame - 10), fps, config: { damping: 14, stiffness: 145 } });
  const cardY = interpolate(cardSpring, [0, 1], [320, 0], clampOpts);
  const cardRot = interpolate(cardSpring, [0, 1], [6, -1.6], clampOpts) + Math.sin(frame * 0.05) * 0.85;
  const activePanel = Math.floor(frame / 32) % 4;
  const engageOpacity = interpolate(frame, [78, 96], [0, 1], clampOpts);
  const loopBlendOpacity = interpolate(frame, [s8Dur - 16, s8Dur], [0, 0.52], clampOpts);

  return (
    <PosterStage motif="cabinFabric" frame={frame}>
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        <PrintDefs prefix="airV2S8" />

        {/* Full-Height Sculpted Cobalt Cabin Seatback with Crisp Ink Stitching */}
        <g>
          <path
            d="M 104 220 C 104 142 210 112 540 112 C 870 112 976 142 976 220 L 1010 2020 L 70 2020 Z"
            fill={PRINT.cobalt}
            stroke={PRINT.ink}
            strokeWidth={7}
          />
          <path
            d="M 810 132 C 925 148 976 178 976 220 L 1010 2020 L 845 2020 Z"
            fill={PRINT.ink}
            opacity={0.28}
          />
          {/* Cream quilted headrest cloth */}
          <path
            d="M 192 192 C 192 152 310 134 540 134 C 770 134 888 152 888 192 L 876 340 Q 540 364 204 340 Z"
            fill={PRINT.cream}
            stroke={PRINT.ink}
            strokeWidth={6}
          />
          <path d="M 218 326 Q 540 350 862 326" fill="none" stroke={PRINT.vermilion} strokeWidth={5} strokeDasharray="10 8" />

          {/* Folded Tray Table outline & latch */}
          <rect x={166} y={380} width={748} height={590} rx={32} fill={PRINT.nightMid} stroke={PRINT.ink} strokeWidth={7} />
          <rect x={492} y={366} width={96} height={32} rx={12} fill={PRINT.ink} />
          <rect x={516} y={373} width={48} height={18} rx={7} fill={PRINT.amber} />
        </g>

        {/* Minimalist Swiss Railway Cabin Clock (with iconic red lollipop second hand!) */}
        <g
          transform={`translate(814, ${282 + Math.sin(frame * 0.08) * 5}) scale(${spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 14, stiffness: 160 } })})`}
        >
          <circle cx={4} cy={4} r={54} fill={PRINT.ink} />
          <circle cx={0} cy={0} r={52} fill={PRINT.cream} stroke={PRINT.ink} strokeWidth={6} />
          {[0, 90, 180, 270].map((deg) => (
            <line key={`v2ck-${deg}`} x1={0} y1={-40} x2={0} y2={-30} stroke={PRINT.ink} strokeWidth={5} transform={`rotate(${deg})`} />
          ))}
          <line x1={0} y1={0} x2={0} y2={-22} stroke={PRINT.ink} strokeWidth={6} strokeLinecap="round" transform={`rotate(${frame * 1.4})`} />
          <g transform={`rotate(${frame * 16})`}>
            <line x1={0} y1={8} x2={0} y2={-32} stroke={PRINT.vermilion} strokeWidth={4} strokeLinecap="round" />
            <circle cx={0} cy={-32} r={5.5} fill={PRINT.vermilion} />
          </g>
          <circle cx={0} cy={0} r={4.5} fill={PRINT.ink} />
        </g>

        {/* Seatback Pocket Interior Cavity (behind tucked-in sleeping phone) */}
        <path d="M 166 1098 Q 540 1138 914 1098 L 914 1430 L 166 1430 Z" fill={PRINT.nightDeep} />

        {/* Poor Dead 0% Sleeping Phone tucked physically INSIDE left corner of pocket */}
        <g transform="translate(216, 1144) rotate(-13)">
          <PosterPhone
            x={0}
            y={0}
            scale={0.44}
            frame={frame}
            mood="sleeping"
            showBatteryCutaway
            batteryPercent={0}
            showOffsetShadow={false}
            prefix="airV2S8"
          />
          <text
            x={-68}
            y={-110 + Math.sin(frame * 0.14) * 7}
            textAnchor="middle"
            fill={PRINT.skyMid}
            fontSize={32}
            fontWeight={900}
            fontFamily={DEFAULT_FONT_FAMILY}
            direction="ltr"
          >
            zZz
          </text>
        </g>

        {/* Translucent Stitched Canvas Mesh Pocket Front layered OVER lower half of phone! */}
        <g>
          <path d="M 166 1098 Q 540 1138 914 1098 L 914 1430 L 166 1430 Z" fill={PRINT.nightMid} opacity={0.8} stroke={PRINT.ink} strokeWidth={5} />
          <g opacity={0.28} stroke={PRINT.cream} strokeWidth={2.5}>
            {Array.from({ length: 12 }, (_, idx) => (
              <line key={`v2pm-a-${idx}`} x1={202 + idx * 64} y1={1116} x2={172 + idx * 64} y2={1418} />
            ))}
            {Array.from({ length: 12 }, (_, idx) => (
              <line key={`v2pm-b-${idx}`} x1={172 + idx * 64} y1={1116} x2={202 + idx * 64} y2={1418} opacity={0.55} />
            ))}
          </g>
          {/* Bold amber elastic pocket binding */}
          <path d="M 162 1098 Q 540 1138 918 1098" fill="none" stroke={PRINT.ink} strokeWidth={18} strokeLinecap="round" />
          <path d="M 162 1098 Q 540 1138 918 1098" fill="none" stroke={PRINT.amber} strokeWidth={11} strokeLinecap="round" />
        </g>

        {/* Hero Mid-Century Print Aviation Safety Card held up by Inked Comic Hands! */}
        <g transform={`translate(540, ${752 + cardY}) rotate(${cardRot})`}>
          <rect x={-266} y={-344} width={556} height={696} rx={26} fill={PRINT.ink} opacity={0.65} />
          <rect x={-278} y={-356} width={556} height={696} rx={26} fill={PRINT.cream} stroke={PRINT.ink} strokeWidth={7} />
          {/* Vermilion vintage aviation safety header */}
          <path
            d="M -278 -330 A 26 26 0 0 1 -252 -356 L 252 -356 A 26 26 0 0 1 278 -330 L 278 -254 L -278 -254 Z"
            fill={PRINT.vermilion}
            stroke={PRINT.ink}
            strokeWidth={7}
            strokeLinejoin="round"
          />
          <text x={0} y={-292} textAnchor="middle" fill="#FFFFFF" fontSize={44} fontWeight={900} fontFamily={DEFAULT_FONT_FAMILY} direction="rtl">
            کارت ایمنی پرواز
          </text>

          {/* Panel 1 (Top-Right): Seatbelt */}
          <g transform="translate(128, -118)">
            <rect
              x={-114}
              y={-104}
              width={228}
              height={208}
              rx={16}
              fill={activePanel === 0 ? PRINT.amberSoft : PRINT.paper}
              stroke={PRINT.ink}
              strokeWidth={activePanel === 0 ? 6 : 4}
            />
            <g transform="translate(0, -18)">
              <rect x={-52} y={-62} width={104} height={96} rx={16} fill={PRINT.skyLight} stroke={PRINT.ink} strokeWidth={3.5} />
              <circle cx={0} cy={-30} r={24} fill="#F9CEAE" stroke={PRINT.ink} strokeWidth={4} />
              <path d="M -24 -36 C -18 -58 18 -58 24 -36 Z" fill={PRINT.ink} />
              <circle cx={-7} cy={-30} r={3} fill={PRINT.ink} />
              <circle cx={7} cy={-30} r={3} fill={PRINT.ink} />
              <path d="M -5 -20 Q 0 -15 5 -20" fill="none" stroke={PRINT.ink} strokeWidth={3} strokeLinecap="round" />
              <path d="M -38 30 C -38 -2 38 -2 38 30 Z" fill={PRINT.skyMid} stroke={PRINT.ink} strokeWidth={4} />
              <rect x={-48} y={14} width={96} height={16} rx={6} fill={PRINT.cobalt} stroke={PRINT.ink} strokeWidth={3.5} />
              <rect x={-14} y={10} width={28} height={24} rx={5} fill={PRINT.cream} stroke={PRINT.ink} strokeWidth={3.5} />
            </g>
            <text x={0} y={76} textAnchor="middle" fill={PRINT.ink} fontSize={26} fontWeight={900} fontFamily={DEFAULT_FONT_FAMILY}>
              کمربند ایمنی
            </text>
          </g>

          {/* Panel 2 (Top-Left): Oxygen Mask */}
          <g transform="translate(-128, -118)">
            <rect
              x={-114}
              y={-104}
              width={228}
              height={208}
              rx={16}
              fill={activePanel === 1 ? PRINT.amberSoft : PRINT.paper}
              stroke={PRINT.ink}
              strokeWidth={activePanel === 1 ? 6 : 4}
            />
            <g transform="translate(0, -18)">
              <line x1={0} y1={-84} x2={0} y2={-40} stroke={PRINT.ink} strokeWidth={4} />
              <circle cx={0} cy={-26} r={26} fill="#F9CEAE" stroke={PRINT.ink} strokeWidth={4} />
              <path d="M -26 -32 C -20 -56 20 -56 26 -32 Z" fill="#78350F" stroke={PRINT.ink} strokeWidth={3.5} />
              <circle cx={-8} cy={-30} r={3.5} fill={PRINT.ink} />
              <circle cx={8} cy={-30} r={3.5} fill={PRINT.ink} />
              <path d="M -38 34 C -38 0 38 0 38 34 Z" fill={PRINT.cobaltLight} stroke={PRINT.ink} strokeWidth={4} />
              <path d="M -22 -14 L 22 -14 L 14 4 L -14 4 Z" fill={PRINT.amber} stroke={PRINT.ink} strokeWidth={3.5} strokeLinejoin="round" />
              <path d="M -8 4 C -10 24 10 24 8 4 Z" fill={PRINT.skyMid} stroke={PRINT.ink} strokeWidth={3} />
            </g>
            <text x={0} y={76} textAnchor="middle" fill={PRINT.ink} fontSize={26} fontWeight={900} fontFamily={DEFAULT_FONT_FAMILY}>
              ماسک اکسیژن
            </text>
          </g>

          {/* Panel 3 (Bottom-Right): Life Vest */}
          <g transform="translate(128, 134)">
            <rect
              x={-114}
              y={-104}
              width={228}
              height={208}
              rx={16}
              fill={activePanel === 2 ? PRINT.amberSoft : PRINT.paper}
              stroke={PRINT.ink}
              strokeWidth={activePanel === 2 ? 6 : 4}
            />
            <g transform="translate(0, -16)">
              <circle cx={0} cy={-44} r={23} fill="#F9CEAE" stroke={PRINT.ink} strokeWidth={4} />
              <path d="M -23 -50 C -17 -70 17 -70 23 -50 Z" fill={PRINT.ink} />
              <circle cx={-7} cy={-44} r={3} fill={PRINT.ink} />
              <circle cx={7} cy={-44} r={3} fill={PRINT.ink} />
              <path d="M -5 -34 Q 0 -29 5 -34" fill="none" stroke={PRINT.ink} strokeWidth={3} strokeLinecap="round" />
              <path
                d="M -26 -18 L -8 -18 L -6 4 L 6 4 L 8 -18 L 26 -18 L 38 34 L -38 34 Z"
                fill={PRINT.amber}
                stroke={PRINT.ink}
                strokeWidth={4}
                strokeLinejoin="round"
              />
              <rect x={-38} y={14} width={76} height={11} rx={4} fill={PRINT.ink} />
              <circle cx={18} cy={6} r={6} fill={PRINT.vermilion} stroke={PRINT.ink} strokeWidth={2.5} />
            </g>
            <text x={0} y={76} textAnchor="middle" fill={PRINT.ink} fontSize={26} fontWeight={900} fontFamily={DEFAULT_FONT_FAMILY}>
              جلیقه نجات
            </text>
          </g>

          {/* Panel 4 (Bottom-Left): Emergency Slide */}
          <g transform="translate(-128, 134)">
            <rect
              x={-114}
              y={-104}
              width={228}
              height={208}
              rx={16}
              fill={activePanel === 3 ? PRINT.amberSoft : PRINT.paper}
              stroke={PRINT.ink}
              strokeWidth={activePanel === 3 ? 6 : 4}
            />
            <g transform="translate(-12, -8)">
              <rect x={-72} y={-68} width={44} height={92} rx={8} fill={PRINT.mint} stroke={PRINT.ink} strokeWidth={4} />
              <rect x={-62} y={-56} width={24} height={24} rx={5} fill={PRINT.cream} stroke={PRINT.ink} strokeWidth={3} />
              <polygon points="-28,-22 86,28 70,42 -28,6" fill={PRINT.amber} stroke={PRINT.ink} strokeWidth={4} strokeLinejoin="round" />
              <circle cx={24} cy={-26} r={14} fill="#F9CEAE" stroke={PRINT.ink} strokeWidth={3.5} />
              <path d="M 14 -36 C 22 -44 36 -38 36 -26 Z" fill={PRINT.ink} />
              <rect x={4} y={-10} width={24} height={24} rx={8} fill={PRINT.cobalt} stroke={PRINT.ink} strokeWidth={3.5} />
            </g>
            <text x={0} y={76} textAnchor="middle" fill={PRINT.ink} fontSize={26} fontWeight={900} fontFamily={DEFAULT_FONT_FAMILY}>
              خروج اضطراری
            </text>
          </g>

          {/* Crisp Ligne-Claire Inked Cartoon Hands + Connected Cobalt Forearms entering from Frame Edges */}
          <g transform="translate(-282, 130)">
            <rect x={-18} y={-38} width={38} height={92} rx={18} fill="#E6A97E" stroke={PRINT.ink} strokeWidth={5} />
            <path d="M -310 26 L -16 -14 L -4 56 L -310 112 Z" fill={PRINT.vermilion} stroke={PRINT.ink} strokeWidth={5.5} strokeLinejoin="round" />
            <path d="M -32 -12 L -14 -14 L -2 54 L -20 58 Z" fill={PRINT.cream} stroke={PRINT.ink} strokeWidth={4.5} />
            <rect x={-16} y={-24} width={62} height={36} rx={18} fill="#F9CEAE" stroke={PRINT.ink} strokeWidth={5} />
          </g>

          <g transform="translate(282, 130)">
            <rect x={-20} y={-38} width={38} height={92} rx={18} fill="#E6A97E" stroke={PRINT.ink} strokeWidth={5} />
            <path d="M 310 26 L 16 -14 L 4 56 L 310 112 Z" fill={PRINT.vermilion} stroke={PRINT.ink} strokeWidth={5.5} strokeLinejoin="round" />
            <path d="M 32 -12 L 14 -14 L 2 54 L 20 58 Z" fill={PRINT.cream} stroke={PRINT.ink} strokeWidth={4.5} />
            <rect x={-46} y={-24} width={62} height={36} rx={18} fill="#F9CEAE" stroke={PRINT.ink} strokeWidth={5} />
          </g>
        </g>

        {/* High-Contrast Vintage Amber Sticker Band cleanly printed on the seat pocket */}
        {engageOpacity > 0.01 ? (
          <g transform="translate(556, 1304)" opacity={engageOpacity}>
            <rect x={-214} y={-32} width={440} height={72} rx={12} fill={PRINT.ink} />
            <rect x={-220} y={-38} width={440} height={72} rx={12} fill={PRINT.amber} stroke={PRINT.ink} strokeWidth={5} />
            <text
              x={0}
              y={11}
              textAnchor="middle"
              fill={PRINT.ink}
              fontSize={36}
              fontWeight={900}
              fontFamily={DEFAULT_FONT_FAMILY}
              direction="rtl"
            >
              تو حالت پرواز می‌زنی؟
            </text>
          </g>
        ) : null}

        <ComicBurst x={540} y={420} localFrame={frame - 14} color={PRINT.amber} secondary={PRINT.cream} radius={165} />

        {loopBlendOpacity > 0.01 ? (
          <rect x={0} y={0} width={1080} height={1920} fill={PRINT.skyMid} opacity={loopBlendOpacity} />
        ) : null}
      </svg>
    </PosterStage>
  );
};

export const Act4BatteryAndFinale: React.FC = () => {
  const s6Dur = CUES.s7Start - CUES.s6Start;
  const s7Dur = CUES.s8Start - CUES.s7Start;
  const s8Dur = CUES.end - CUES.s8Start;

  return (
    <>
      <Sequence durationInFrames={s6Dur} name="V2-Scene6-StratospherePrint">
        <Scene6StratospherePrint />
      </Sequence>
      <Sequence from={s6Dur} durationInFrames={s7Dur} name="V2-Scene7-PosterRecap">
        <Scene7PosterRecap />
      </Sequence>
      <Sequence from={s6Dur + s7Dur} durationInFrames={s8Dur} name="V2-Scene8-PrintSafetyCard">
        <Scene8PrintSafetyCard />
      </Sequence>
    </>
  );
};
