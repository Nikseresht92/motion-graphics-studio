import React from 'react';
import { Easing, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_FONT_FAMILY, DEFAULT_MONO_FAMILY } from '../../../engine';
import { computeBatteryDrainState } from '../math';
import {
  DOC,
  DocumentaryStage,
  TelemetryReadout,
  clampOpts,
  overlaySvgStyle,
} from '../props/DocStage';
import {
  RealisticAirliner,
  RealisticPilot,
  RealisticSmartphone,
} from '../props/RealisticProps';
import { CUES } from '../timings';

/**
 * Scene 6 (00:49 - 01:01): 10 km Stratosphere Cruise over Curved Earth Horizon + Thermal Li-Ion Battery Drain!
 */
const Scene6StratosphereDrain: React.FC = () => {
  const frame = useCurrentFrame();
  const drainStart = CUES.s6Drain - CUES.s6Start; // 210f
  const drain = computeBatteryDrainState(frame);

  const drainT = interpolate(frame, [drainStart - 10, drainStart + 26], [0, 1], {
    ...clampOpts,
    easing: Easing.inOut(Easing.cubic),
  });
  const cameraScale = interpolate(drainT, [0, 1], [1.0, 1.06], clampOpts);
  const phoneScale = interpolate(drainT, [0, 1], [0.76, 1.16], clampOpts);
  const phoneY = interpolate(drainT, [0, 1], [830, 815], clampOpts);
  const shake = drain.phase === 'critical' ? 3.2 : drain.phase === 'warning' ? 1.4 : 0;

  return (
    <DocumentaryStage
      backdrop="stratosphereEarth"
      frame={frame}
      cameraScale={cameraScale}
      shake={shake}
      bgDim={0.14}
    >
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        {/* Left Precision Aerospace Altitude Scale (10 km down to 0 km — fades out during macro battery zoom) */}
        <g opacity={interpolate(drainT, [0, 0.72], [1, 0], clampOpts)}>
          <line x1={126} y1={452} x2={126} y2={1224} stroke="rgba(248,250,252,0.55)" strokeWidth={2.5} />
          {[0, 1, 2, 3, 4, 5].map((tick) => {
            const ty = 452 + tick * 154;
            return (
              <line
                key={`v3alt-${tick}`}
                x1={112}
                y1={ty}
                x2={140}
                y2={ty}
                stroke={tick === 0 ? DOC.amber : '#E2E8F0'}
                strokeWidth={tick === 0 ? 4.5 : 2}
              />
            );
          })}
          <text x={156} y={464} fill={DOC.amberLight} fontSize={36} fontWeight={900} fontFamily={DEFAULT_MONO_FAMILY} direction="ltr">
            10 km
          </text>
          <text x={156} y={492} fill="#94A3B8" fontSize={16} fontWeight={700} fontFamily={DEFAULT_MONO_FAMILY} direction="ltr">
            FL330 · CRUISE
          </text>
          <text
            x={156}
            y={1234}
            fill="#F8FAFC"
            stroke="#080D17"
            strokeWidth={5}
            paintOrder="stroke"
            fontSize={26}
            fontWeight={800}
            fontFamily={DEFAULT_MONO_FAMILY}
            direction="ltr"
          >
            0 km · SURFACE
          </text>
        </g>

        {/* Distant Faint Cell Coverage Domes far below on Earth's Curved Horizon Limb */}
        <g opacity={interpolate(drainT, [0, 1], [0.85, 0.2], clampOpts)}>
          {[320, 540, 760].map((tx, idx) => {
            const ty = 1235 + Math.abs(idx - 1) * 18;
            return (
              <g key={`v3ec-${idx}`} transform={`translate(${tx}, ${ty})`}>
                <path
                  d="M -58 14 A 58 42 0 0 1 58 14"
                  fill="rgba(56, 189, 248, 0.12)"
                  stroke="rgba(186, 230, 253, 0.55)"
                  strokeWidth={1.8}
                  strokeDasharray="6 5"
                />
                <line x1={0} y1={14} x2={0} y2={-14} stroke="#E2E8F0" strokeWidth={2.5} />
                <circle cx={0} cy={-16} r={3.5} fill={DOC.amber} />
              </g>
            );
          })}
        </g>

        {/* High-Altitude Cruising Realistic Airliner cleanly above 10 km line */}
        <g opacity={interpolate(drainT, [0, 0.65], [1, 0], clampOpts)}>
          <RealisticAirliner
            x={590 + Math.sin(frame * 0.04) * 14}
            y={356}
            scale={0.78}
            rotate={0}
            frame={frame}
            prefix="v3S6Jet"
            showContrail
            nightMode
          />
        </g>

        {/* Expanding Unanswered Electromagnetic Search Rings dying out in thin stratosphere */}
        <g>
          {[0, 1, 2].map((rIdx) => {
            const p = ((frame * 0.045 + rIdx * 0.33) % 1 + 1) % 1;
            const r = 115 + p * 360;
            return (
              <circle
                key={`v3sr-${rIdx}`}
                cx={540}
                cy={phoneY - (drainT > 0.3 ? 210 : 0)}
                r={r}
                fill="none"
                stroke={drain.phase === 'critical' || drain.phase === 'dead' ? DOC.crimson : DOC.amber}
                strokeWidth={3 * (1 - p)}
                strokeDasharray="14 12"
                opacity={(1 - p) * drain.searchIntensity * 0.78}
              />
            );
          })}

          {/* Crisp NO CARRIER Markers below Phone before macro zoom */}
          {drainT < 0.7 ? (
            <g transform="translate(540, 1110)" opacity={(1 - drainT * 1.4) * 0.92}>
              <rect
                x={-144}
                y={-26}
                width={288}
                height={48}
                rx={10}
                fill="rgba(8, 13, 23, 0.84)"
                stroke="rgba(239, 68, 68, 0.55)"
                strokeWidth={1.6}
              />
              <text
                x={0}
                y={6}
                textAnchor="middle"
                fill="#FCA5A5"
                fontSize={20}
                fontWeight={800}
                fontFamily={DEFAULT_MONO_FAMILY}
                direction="ltr"
              >
                × NO CELLULAR SIGNAL
              </text>
            </g>
          ) : null}
        </g>

        {/* Macro Titanium Smartphone Switching to Translucent Li-Ion Battery X-Ray Cutaway */}
        <RealisticSmartphone
          x={540}
          y={phoneY}
          scale={phoneScale}
          rotate={drain.phase === 'critical' ? Math.sin(frame * 1.9) * 2.2 : 0}
          frame={frame}
          prefix="v3S6Ph"
          airplaneModeOn={false}
          showBatteryCutaway={drainT > 0.35}
          batteryPercent={drain.percent}
          txPowerDbm={drain.txPowerDbm}
          thermalRatio={drain.thermalRatio}
          signalLost
          rfEmitColor={drain.phase === 'critical' ? DOC.crimson : DOC.amber}
          rfEmitIntensity={drain.searchIntensity}
        />

        {/* Right-Margin Clean Drain Rate Indicator Arrows during Macro Drain (clear of Earth horizon!) */}
        {drainT > 0.5 && drain.percent > 0 ? (
          <g>
            {[0, 1, 2].map((ch) => {
              const p = ((frame * 0.085 + ch * 0.33) % 1 + 1) % 1;
              return (
                <path
                  key={`v3dc-${ch}`}
                  d={`M 756 ${800 + p * 155} L 778 ${820 + p * 155} L 800 ${800 + p * 155}`}
                  fill="none"
                  stroke={DOC.crimson}
                  strokeWidth={5.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={(1 - p) * 0.9}
                />
              );
            })}
            <TelemetryReadout
              x={682}
              y={264}
              title="BATTERY DRAIN"
              value={`-${Math.round(drain.txPowerDbm * 0.9)}%/HR`}
              accent={DOC.crimson}
              width={230}
              opacity={drainT}
            />
          </g>
        ) : null}
      </svg>
    </DocumentaryStage>
  );
};

/**
 * Scene 7 (01:01 - 01:09): Sunlit Sky Calm Flight + Dual Frosted-Glass Documentary Recap Frames!
 */
const Scene7CalmRecap: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pilotStart = CUES.s7Pilot - CUES.s7Start; // 60f
  const phoneStart = CUES.s7Phone - CUES.s7Start; // 150f

  const pilotSpring = frame >= pilotStart
    ? spring({ frame: frame - pilotStart, fps, config: { damping: 16, stiffness: 170 } })
    : 0;
  const phoneSpring = frame >= phoneStart
    ? spring({ frame: frame - phoneStart, fps, config: { damping: 16, stiffness: 170 } })
    : 0;

  return (
    <DocumentaryStage
      backdrop="skyClouds"
      frame={frame}
      cameraScale={interpolate(frame, [0, 240], [1.0, 1.04], clampOpts)}
      bgDim={0.14}
      bgFilter="brightness(1.03) saturate(1.06)"
      showWisps={false}
    >
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        {/* Smooth Level-Cruising Realistic Airliner */}
        <RealisticAirliner
          x={505}
          y={460 + Math.sin(frame * 0.08) * 7}
          scale={1.08}
          rotate={0}
          frame={frame}
          prefix="v3S7Jet"
          showContrail
        />

        {/* Emerald Flight-Safety Confirmation Readout */}
        <g transform="translate(362, 232)">
          <rect
            x={0}
            y={0}
            width={356}
            height={76}
            rx={14}
            fill="rgba(6, 78, 59, 0.86)"
            stroke={DOC.emeraldLight}
            strokeWidth={1.8}
          />
          <circle cx={308} cy={38} r={20} fill={DOC.emerald} />
          <path
            d="M 299 39 L 306 46 L 319 31"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text
            x={145}
            y={48}
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize={32}
            fontWeight={900}
            fontFamily={DEFAULT_FONT_FAMILY}
          >
            سقوط نمی‌کنی!
          </text>
        </g>

        {/* Left Documentary Recap Card: Strained Airline Captain (Beat 14) */}
        {frame >= pilotStart ? (
          <g
            transform={`translate(298, ${interpolate(pilotSpring, [0, 1], [1180, 1020], clampOpts)})`}
            opacity={interpolate(frame, [pilotStart, pilotStart + 10], [0, 1], clampOpts)}
          >
            <defs>
              <clipPath id="v3S7PilotClip">
                <rect x={-166} y={-194} width={332} height={292} rx={12} />
              </clipPath>
            </defs>
            <rect
              x={-182}
              y={-210}
              width={364}
              height={408}
              rx={20}
              fill="rgba(8, 13, 23, 0.88)"
              stroke={DOC.crimson}
              strokeWidth={2}
            />
            <g clipPath="url(#v3S7PilotClip)">
              <rect x={-166} y={-194} width={332} height={292} fill="#111A2E" />
              <RealisticPilot
                x={0}
                y={-8}
                scale={0.96}
                frame={frame}
                prefix="v3S7Cap"
                mood="stressed"
                shake={2.4}
              />
            </g>
            <text
              x={0}
              y={152}
              textAnchor="middle"
              fill="#F8FAFC"
              fontSize={34}
              fontWeight={900}
              fontFamily={DEFAULT_FONT_FAMILY}
            >
              اعصاب خلبان
            </text>
            <text
              x={0}
              y={180}
              textAnchor="middle"
              fill="#FCA5A5"
              fontSize={15}
              fontWeight={700}
              fontFamily={DEFAULT_MONO_FAMILY}
              direction="ltr"
            >
              HEADSET STATIC NOISE
            </text>
          </g>
        ) : null}

        {/* Right Documentary Recap Card: Dead 0% Titanium Smartphone (Beat 15) */}
        {frame >= phoneStart ? (
          <g
            transform={`translate(762, ${interpolate(phoneSpring, [0, 1], [1180, 1020], clampOpts)})`}
            opacity={interpolate(frame, [phoneStart, phoneStart + 10], [0, 1], clampOpts)}
          >
            <defs>
              <clipPath id="v3S7PhoneClip">
                <rect x={-166} y={-194} width={332} height={292} rx={12} />
              </clipPath>
            </defs>
            <rect
              x={-182}
              y={-210}
              width={364}
              height={408}
              rx={20}
              fill="rgba(8, 13, 23, 0.88)"
              stroke={DOC.sky}
              strokeWidth={2}
            />
            <g clipPath="url(#v3S7PhoneClip)">
              <rect x={-166} y={-194} width={332} height={292} fill="#09111F" />
              <RealisticSmartphone
                x={0}
                y={-48}
                scale={0.56}
                rotate={6}
                frame={frame}
                prefix="v3S7Ph"
                showBatteryCutaway
                batteryPercent={0}
              />
            </g>
            <text
              x={0}
              y={152}
              textAnchor="middle"
              fill="#F8FAFC"
              fontSize={34}
              fontWeight={900}
              fontFamily={DEFAULT_FONT_FAMILY}
            >
              گوشی خاموش
            </text>
            <text
              x={0}
              y={180}
              textAnchor="middle"
              fill={DOC.skyLight}
              fontSize={15}
              fontWeight={700}
              fontFamily={DEFAULT_MONO_FAMILY}
              direction="ltr"
            >
              0% BATTERY DEPLETED
            </text>
          </g>
        ) : null}
      </svg>
    </DocumentaryStage>
  );
};

/**
 * Scene 8 (01:09 - 01:16): Photorealistic-Shaded Commercial Aircraft Seatback POV + Printed Safety Card!
 */
const Scene8RealisticSafetyCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const s8Dur = CUES.end - CUES.s8Start; // 210f
  const cardSpring = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 16, stiffness: 140 } });
  const cardY = interpolate(cardSpring, [0, 1], [310, 0], clampOpts);
  const cardRot = interpolate(cardSpring, [0, 1], [5, -1.2], clampOpts) + Math.sin(frame * 0.045) * 0.7;
  const activePanel = Math.floor(frame / 32) % 4;
  const engageOpacity = interpolate(frame, [74, 92], [0, 1], clampOpts);
  const loopBlendOpacity = interpolate(frame, [s8Dur - 16, s8Dur], [0, 0.55], clampOpts);

  return (
    <DocumentaryStage backdrop="cabinDark" frame={frame} bgDim={0}>
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        <defs>
          <linearGradient id="v3SeatFabric" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#16233D" />
            <stop offset="22%" stopColor="#1F3254" />
            <stop offset="76%" stopColor="#1A2B48" />
            <stop offset="100%" stopColor="#0D1628" />
          </linearGradient>
          <linearGradient id="v3TrayPlastic" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1E293B" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
          <linearGradient id="v3CardPaper" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#E2E8F0" />
          </linearGradient>
          <linearGradient id="v3HandSkin" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F0C2A0" />
            <stop offset="100%" stopColor="#C48F6C" />
          </linearGradient>
          <radialGradient id="v3ReadingLamp" cx="50%" cy="18%" r="64%">
            <stop offset="0%" stopColor="#FEF3C7" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#FEF3C7" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Warm Overhead Cabin Reading-Light Illumination Cone */}
        <rect x={0} y={0} width={1080} height={1920} fill="url(#v3ReadingLamp)" />

        {/* Sculpted Commercial Aircraft Seatback Shell with Contoured Side Bolsters */}
        <g>
          <path
            d="M 96 226 C 96 144 210 112 540 112 C 870 112 984 144 984 226 L 1018 2020 L 62 2020 Z"
            fill="url(#v3SeatFabric)"
            stroke="#090F1D"
            strokeWidth={4}
          />
          {/* Contoured Quilted Leatherette Headrest Antimacassar */}
          <path
            d="M 190 192 C 190 154 308 134 540 134 C 772 134 890 154 890 192 L 876 336 Q 540 356 204 336 Z"
            fill="#283854"
            stroke="rgba(226,232,240,0.22)"
            strokeWidth={2}
          />
          <path d="M 218 320 Q 540 340 862 320" fill="none" stroke="rgba(226,232,240,0.25)" strokeWidth={2} strokeDasharray="8 6" />

          {/* Recessed Molded Composite Tray Table & Brushed-Aluminum Twist Latch */}
          <rect
            x={168}
            y={382}
            width={744}
            height={584}
            rx={28}
            fill="url(#v3TrayPlastic)"
            stroke="rgba(148,163,184,0.26)"
            strokeWidth={2.5}
          />
          <rect x={488} y={366} width={104} height={32} rx={10} fill="#090D16" stroke="#475569" strokeWidth={1.5} />
          <rect x={512} y={373} width={56} height={18} rx={6} fill="#94A3B8" />
        </g>

        {/* Seatback Pocket Deep Shadow Cavity */}
        <path d="M 168 1102 Q 540 1138 912 1102 L 912 1428 L 168 1428 Z" fill="#060A13" />

        {/* Dead 0% Titanium Smartphone Tucked Physically INSIDE Left Corner of Seatback Pocket */}
        <g transform="translate(222, 1146) rotate(-13)">
          <RealisticSmartphone
            x={0}
            y={0}
            scale={0.44}
            frame={frame}
            prefix="v3S8Ph"
            showBatteryCutaway
            batteryPercent={0}
          />
        </g>

        {/* Realistic Translucent Woven Mesh Seatback Pocket Layered OVER Lower Phone */}
        <g>
          <path
            d="M 168 1102 Q 540 1138 912 1102 L 912 1428 L 168 1428 Z"
            fill="rgba(15, 23, 42, 0.78)"
            stroke="rgba(148, 163, 184, 0.28)"
            strokeWidth={2}
          />
          <g opacity={0.24} stroke="#CBD5E1" strokeWidth={1.6}>
            {Array.from({ length: 14 }, (_, idx) => (
              <line key={`v3pm-a-${idx}`} x1={196 + idx * 54} y1={1118} x2={170 + idx * 54} y2={1418} />
            ))}
            {Array.from({ length: 14 }, (_, idx) => (
              <line key={`v3pm-b-${idx}`} x1={170 + idx * 54} y1={1118} x2={196 + idx * 54} y2={1418} opacity={0.5} />
            ))}
          </g>
          {/* Matte Elastic Binding Lip */}
          <path d="M 164 1102 Q 540 1138 916 1102" fill="none" stroke="#090D16" strokeWidth={14} strokeLinecap="round" />
          <path d="M 164 1102 Q 540 1138 916 1102" fill="none" stroke="#475569" strokeWidth={7} strokeLinecap="round" />
        </g>

        {/* Authentic Laminated Airline Safety Instruction Card Held by Realistic Shaded Human Hands */}
        <g transform={`translate(540, ${752 + cardY}) rotate(${cardRot})`}>
          {/* Cast shadow on tray table */}
          <rect x={-268} y={-340} width={564} height={696} rx={22} fill="rgba(0,0,0,0.52)" />
          {/* Laminated Cardstock */}
          <rect
            x={-278}
            y={-354}
            width={556}
            height={694}
            rx={22}
            fill="url(#v3CardPaper)"
            stroke="#94A3B8"
            strokeWidth={2}
          />

          {/* Official Airline Crimson Safety Header Band */}
          <path
            d="M -278 -332 A 22 22 0 0 1 -256 -354 L 256 -354 A 22 22 0 0 1 278 -332 L 278 -254 L -278 -254 Z"
            fill="#B91C1C"
          />
          <text
            x={0}
            y={-292}
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize={42}
            fontWeight={900}
            fontFamily={DEFAULT_FONT_FAMILY}
            direction="rtl"
          >
            کارت ایمنی پرواز
          </text>
          <text
            x={0}
            y={-266}
            textAnchor="middle"
            fill="#FECACA"
            fontSize={13}
            fontWeight={700}
            fontFamily={DEFAULT_MONO_FAMILY}
            direction="ltr"
          >
            BOEING 787 / AIRBUS A350 · SAFETY INSTRUCTIONS
          </text>

          {/* 4 Authentic Laminated Airline Safety Pictogram Panels */}
          {/* Panel 1 (Top-Right): Seatbelt */}
          <g transform="translate(128, -118)">
            <rect
              x={-114}
              y={-104}
              width={228}
              height={208}
              rx={14}
              fill={activePanel === 0 ? '#FEF3C7' : '#F8FAFC'}
              stroke={activePanel === 0 ? DOC.amber : '#CBD5E1'}
              strokeWidth={activePanel === 0 ? 3.5 : 2}
            />
            <g transform="translate(0, -18)">
              <rect x={-62} y={-14} width={124} height={24} rx={5} fill="#1E293B" />
              <rect x={-26} y={-22} width={52} height={40} rx={6} fill="#94A3B8" stroke="#334155" strokeWidth={2.5} />
              <rect x={-14} y={-12} width={28} height={20} rx={3} fill="#E2E8F0" />
              <path d="M -42 -42 L -26 -30 L -42 -18" fill="none" stroke={DOC.amber} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
              <path d="M 42 -42 L 26 -30 L 42 -18" fill="none" stroke={DOC.amber} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
            </g>
            <text x={0} y={74} textAnchor="middle" fill="#0F172A" fontSize={25} fontWeight={900} fontFamily={DEFAULT_FONT_FAMILY}>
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
              rx={14}
              fill={activePanel === 1 ? '#FEF3C7' : '#F8FAFC'}
              stroke={activePanel === 1 ? DOC.amber : '#CBD5E1'}
              strokeWidth={activePanel === 1 ? 3.5 : 2}
            />
            <g transform="translate(0, -16)">
              <line x1={0} y1={-76} x2={0} y2={-34} stroke="#475569" strokeWidth={3.5} />
              <circle cx={0} cy={-24} r={22} fill="#CBD5E1" stroke="#334155" strokeWidth={2} />
              <path d="M -34 32 C -32 0 32 0 34 32 Z" fill="#334155" />
              <path d="M -18 -14 L 18 -14 L 12 4 L -12 4 Z" fill={DOC.amber} stroke="#92400E" strokeWidth={2} />
              <path d="M -7 4 C -10 24 10 24 7 4 Z" fill="#BAE6FD" stroke="#0284C7" strokeWidth={2} />
            </g>
            <text x={0} y={74} textAnchor="middle" fill="#0F172A" fontSize={25} fontWeight={900} fontFamily={DEFAULT_FONT_FAMILY}>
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
              rx={14}
              fill={activePanel === 2 ? '#FEF3C7' : '#F8FAFC'}
              stroke={activePanel === 2 ? DOC.amber : '#CBD5E1'}
              strokeWidth={activePanel === 2 ? 3.5 : 2}
            />
            <g transform="translate(0, -14)">
              <circle cx={0} cy={-44} r={19} fill="#CBD5E1" stroke="#334155" strokeWidth={2} />
              <path
                d="M -24 -18 L -8 -18 L -6 4 L 6 4 L 8 -18 L 24 -18 L 36 32 L -36 32 Z"
                fill={DOC.amber}
                stroke="#92400E"
                strokeWidth={2.5}
                strokeLinejoin="round"
              />
              <rect x={-36} y={12} width={72} height={9} rx={3} fill="#1E293B" />
              <circle cx={18} cy={4} r={5.5} fill="#DC2626" />
            </g>
            <text x={0} y={74} textAnchor="middle" fill="#0F172A" fontSize={25} fontWeight={900} fontFamily={DEFAULT_FONT_FAMILY}>
              جلیقه نجات
            </text>
          </g>

          {/* Panel 4 (Bottom-Left): Emergency Exit Slide */}
          <g transform="translate(-128, 134)">
            <rect
              x={-114}
              y={-104}
              width={228}
              height={208}
              rx={14}
              fill={activePanel === 3 ? '#FEF3C7' : '#F8FAFC'}
              stroke={activePanel === 3 ? DOC.amber : '#CBD5E1'}
              strokeWidth={activePanel === 3 ? 3.5 : 2}
            />
            <g transform="translate(-10, -8)">
              <rect x={-70} y={-64} width={42} height={88} rx={6} fill={DOC.emerald} />
              <rect x={-60} y={-52} width={22} height={22} rx={4} fill="#F8FAFC" />
              <polygon points="-28,-20 82,28 66,40 -28,6" fill="#94A3B8" stroke="#334155" strokeWidth={2} />
              <circle cx={22} cy={-26} r={12} fill="#1E293B" />
              <path d="M 10 -12 L 28 -4 L 46 6" fill="none" stroke="#1E293B" strokeWidth={8} strokeLinecap="round" />
            </g>
            <text x={0} y={74} textAnchor="middle" fill="#0F172A" fontSize={25} fontWeight={900} fontFamily={DEFAULT_FONT_FAMILY}>
              خروج اضطراری
            </text>
          </g>

          {/* Realistic Shaded Human Forearms & Hands Gripping Both Edges of the Safety Card */}
          <g transform="translate(-282, 130)">
            {/* Dark knit sweater sleeve entering from left edge */}
            <path d="M -310 34 L -16 -12 L -2 54 L -310 116 Z" fill="#1E293B" stroke="#0F172A" strokeWidth={2} />
            {/* Realistic shaded left thumb & curled fingers gripping card edge */}
            <path
              d="M -20 -30 C -4 -34 18 -26 26 -16 C 34 -6 30 12 16 14 L -20 12 Z"
              fill="url(#v3HandSkin)"
              stroke="#7C4D33"
              strokeWidth={1.6}
            />
            <ellipse cx={16} cy={-6} rx={9} ry={5} fill="#FAD9BE" opacity={0.45} />
          </g>

          <g transform="translate(282, 130)">
            <path d="M 310 34 L 16 -12 L 2 54 L 310 116 Z" fill="#1E293B" stroke="#0F172A" strokeWidth={2} />
            <path
              d="M 20 -30 C 4 -34 -18 -26 -26 -16 C -34 -6 -30 12 -16 14 L 20 12 Z"
              fill="url(#v3HandSkin)"
              stroke="#7C4D33"
              strokeWidth={1.6}
            />
            <ellipse cx={-16} cy={-6} rx={9} ry={5} fill="#FAD9BE" opacity={0.45} />
          </g>
        </g>

        {/* High-Contrast Documentary Engagement Question cleanly across the Seat Pocket */}
        {engageOpacity > 0.01 ? (
          <g transform="translate(556, 1304)" opacity={engageOpacity}>
            <rect
              x={-224}
              y={-38}
              width={448}
              height={72}
              rx={14}
              fill="rgba(245, 158, 11, 0.95)"
              stroke="#FEF3C7"
              strokeWidth={2}
            />
            <text
              x={0}
              y={11}
              textAnchor="middle"
              fill="#0A0F1A"
              fontSize={36}
              fontWeight={900}
              fontFamily={DEFAULT_FONT_FAMILY}
              direction="rtl"
            >
              تو حالت پرواز می‌زنی؟
            </text>
          </g>
        ) : null}

        {loopBlendOpacity > 0.01 ? (
          <rect x={0} y={0} width={1080} height={1920} fill="#080D17" opacity={loopBlendOpacity} />
        ) : null}
      </svg>
    </DocumentaryStage>
  );
};

export const Act4BatteryAndFinale: React.FC = () => {
  const s6Dur = CUES.s7Start - CUES.s6Start;
  const s7Dur = CUES.s8Start - CUES.s7Start;
  const s8Dur = CUES.end - CUES.s8Start;

  return (
    <>
      <Sequence durationInFrames={s6Dur} name="V3-Scene6-StratosphereDrain">
        <Scene6StratosphereDrain />
      </Sequence>
      <Sequence from={s6Dur} durationInFrames={s7Dur} name="V3-Scene7-CalmRecap">
        <Scene7CalmRecap />
      </Sequence>
      <Sequence from={s6Dur + s7Dur} durationInFrames={s8Dur} name="V3-Scene8-RealisticSafetyCard">
        <Scene8RealisticSafetyCard />
      </Sequence>
    </>
  );
};
