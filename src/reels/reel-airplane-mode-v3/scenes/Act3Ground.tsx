import React from 'react';
import { Easing, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_FONT_FAMILY, DEFAULT_MONO_FAMILY } from '../../../engine';
import { REALISTIC_TOWERS, computeTowerHandoffState } from '../math';
import {
  DOC,
  DocumentaryStage,
  TelemetryReadout,
  clampOpts,
  overlaySvgStyle,
} from '../props/DocStage';
import {
  RealisticAirliner,
  RealisticCellTower,
  RealisticSmartphone,
} from '../props/RealisticProps';
import { CUES } from '../timings';

/**
 * Scene 4 (00:33 - 00:41): Sunlit International Airport Takeoff + RF TX Power Surge (+23 dBm MAX)!
 */
const Scene4RealisticTakeoff: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const takeoffStart = CUES.s4Takeoff - CUES.s4Start; // 60f
  const climbT = interpolate(frame, [takeoffStart, takeoffStart + 140], [0, 1], {
    ...clampOpts,
    easing: Easing.out(Easing.cubic),
  });

  const jetX = interpolate(frame, [0, takeoffStart, 240], [180, 415, 635], clampOpts);
  const jetY = interpolate(climbT, [0, 1], [1165, 815], clampOpts);
  const jetPitch = interpolate(climbT, [0, 0.25, 1], [0, -14, -18], clampOpts);
  const gearProgress = interpolate(climbT, [0.15, 0.55], [1, 0], clampOpts);

  const rfPower = interpolate(frame, [takeoffStart + 8, takeoffStart + 110], [0.18, 1], {
    ...clampOpts,
    easing: Easing.out(Easing.cubic),
  });
  const txDbm = Math.round(6 + rfPower * 17); // +6 dBm -> +23 dBm max GSM/LTE
  const gaugeAngle = interpolate(rfPower, [0, 1], [-120, 120], clampOpts);
  const insetSpring = spring({
    frame: Math.max(0, frame - takeoffStart - 4),
    fps,
    config: { damping: 16, stiffness: 170 },
  });

  return (
    <DocumentaryStage
      backdrop="airportTakeoff"
      frame={frame}
      cameraScale={interpolate(climbT, [0, 1], [1.0, 1.05], clampOpts)}
      bgDim={0.12}
      showWisps
      wispSpeed={1.6}
    >
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        <defs>
          <filter id="v3SmokeBlur">
            <feGaussianBlur stdDeviation="8" />
          </filter>
        </defs>

        {/* Ground Cell Base Station beside Airport Perimeter */}
        <RealisticCellTower
          x={842}
          baseY={1220}
          height={205}
          kind="lattice"
          active={frame >= takeoffStart}
          overloaded={rfPower > 0.78}
          frame={frame}
          id={99}
        />

        {/* Subtle Translucent Tire-Liftoff Smoke Wisp on Runway */}
        {climbT > 0.04 && climbT < 0.7 ? (
          <g opacity={interpolate(climbT, [0.04, 0.16, 0.7], [0, 0.55, 0], clampOpts)} filter="url(#v3SmokeBlur)">
            <ellipse cx={395} cy={1210} rx={54} ry={16} fill="#E2E8F0" />
            <ellipse cx={435} cy={1202} rx={36} ry={12} fill="#FFFFFF" />
          </g>
        ) : null}

        {/* Realistic RF Link Beam stretching from Climbing Jet back to Airport Tower */}
        {frame >= takeoffStart ? (
          <line
            x1={jetX + 35}
            y1={jetY + 28}
            x2={842}
            y2={1002}
            stroke={rfPower > 0.78 ? DOC.crimson : DOC.amber}
            strokeWidth={3.5}
            strokeDasharray="10 8"
            strokeDashoffset={-frame * 7}
            opacity={0.78}
          />
        ) : null}

        {/* Realistic Climbing Commercial Widebody Airliner with Retracting Landing Gear */}
        <RealisticAirliner
          x={jetX}
          y={jetY}
          scale={1.12}
          rotate={jetPitch}
          frame={frame}
          prefix="v3S4Jet"
          showContrail={climbT > 0.12}
          gearProgress={gearProgress}
        />

        {/* Upper-Left Frosted-Glass RF Transmit Power Cutaway (cleanly above jet & below 1-2-3 ribbon!) */}
        {frame >= takeoffStart + 4 ? (
          <g opacity={interpolate(frame, [takeoffStart + 4, takeoffStart + 18], [0, 1], clampOpts)}>
            <line
              x1={328}
              y1={598}
              x2={jetX - 24}
              y2={jetY - 12}
              stroke="#F8FAFC"
              strokeWidth={2}
              strokeDasharray="7 7"
              opacity={0.75}
            />
            <circle cx={jetX - 24} cy={jetY - 12} r={5.5} fill={DOC.amber} stroke="#FFFFFF" strokeWidth={2} />

            <g
              transform={`translate(96, 250) scale(${interpolate(insetSpring, [0, 1], [0.85, 1], clampOpts)})`}
            >
              <rect
                x={0}
                y={0}
                width={452}
                height={346}
                rx={18}
                fill="rgba(8, 13, 23, 0.86)"
                stroke={rfPower > 0.78 ? DOC.crimson : 'rgba(226, 232, 240, 0.28)'}
                strokeWidth={2}
              />
              <rect x={0} y={0} width={452} height={46} rx={18} fill="rgba(15, 23, 42, 0.9)" />
              <text
                x={22}
                y={30}
                fill="#94A3B8"
                fontSize={16}
                fontWeight={800}
                fontFamily={DEFAULT_MONO_FAMILY}
                direction="ltr"
              >
                RF TX POWER AMPLIFIER
              </text>
              <text
                x={430}
                y={30}
                textAnchor="end"
                fill={rfPower > 0.78 ? '#FF7875' : DOC.amberLight}
                fontSize={16}
                fontWeight={800}
                fontFamily={DEFAULT_MONO_FAMILY}
                direction="ltr"
              >
                {rfPower > 0.85 ? 'MAX OUTPUT' : 'BOOSTING'}
              </text>

              {/* Left: Mini Titanium Smartphone */}
              <RealisticSmartphone
                x={112}
                y={202}
                scale={0.5}
                frame={frame}
                prefix="v3S4Ph"
                airplaneModeOn={false}
                rfEmitColor={rfPower > 0.78 ? DOC.crimson : DOC.amber}
                rfEmitIntensity={rfPower}
              />

              {/* Right: Precision Aerospace Analog-Digital TX Power Dial */}
              <g transform="translate(324, 190)">
                <circle cx={0} cy={0} r={88} fill="#060A14" stroke="rgba(148,163,184,0.3)" strokeWidth={2} />
                {/* Segmented power arc */}
                <path d="M -64 38 A 74 74 0 0 1 -36 -64" fill="none" stroke={DOC.emerald} strokeWidth={10} strokeLinecap="round" />
                <path d="M -30 -68 A 74 74 0 0 1 36 -64" fill="none" stroke={DOC.amber} strokeWidth={10} strokeLinecap="round" />
                <path d="M 42 -60 A 74 74 0 0 1 64 38" fill="none" stroke={DOC.crimson} strokeWidth={10} strokeLinecap="round" />
                {/* Animated Precision Needle */}
                <g transform={`rotate(${gaugeAngle})`}>
                  <line x1={0} y1={14} x2={0} y2={-62} stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" />
                  <circle cx={0} cy={0} r={8} fill={DOC.crimson} stroke="#FFFFFF" strokeWidth={2} />
                </g>
                <text
                  x={0}
                  y={48}
                  textAnchor="middle"
                  fill={rfPower > 0.78 ? '#FF7875' : DOC.amberLight}
                  fontSize={22}
                  fontWeight={900}
                  fontFamily={DEFAULT_MONO_FAMILY}
                  direction="ltr"
                >
                  {`+${txDbm} dBm`}
                </text>
                <text
                  x={0}
                  y={122}
                  textAnchor="middle"
                  fill="#F8FAFC"
                  fontSize={24}
                  fontWeight={900}
                  fontFamily={DEFAULT_MONO_FAMILY}
                  direction="ltr"
                >
                  {`${Math.round(rfPower * 100)}% MAX`}
                </text>
              </g>
            </g>
          </g>
        ) : null}
      </svg>
    </DocumentaryStage>
  );
};

/**
 * Scene 5 (00:41 - 00:49): Realistic Low-Altitude Metropolitan Flyover & Multi-Tower Handoff Overload!
 */
const Scene5RealisticCityTowers: React.FC = () => {
  const frame = useCurrentFrame();
  const s5Dur = CUES.s6Start - CUES.s5Start; // 240f
  const { planeX, activeTowerIds, congested, overloadRatio } = computeTowerHandoffState(frame, s5Dur);
  const planeY = 548 + Math.sin(frame * 0.1) * 8;
  const activeTowers = REALISTIC_TOWERS.filter((t) => activeTowerIds.includes(t.id));

  return (
    <DocumentaryStage
      backdrop="aerialCity"
      frame={frame}
      cameraScale={interpolate(frame, [0, s5Dur], [1.0, 1.05], clampOpts)}
      shake={congested ? overloadRatio * 2.4 : 0}
      bgDim={0.14}
      showWisps
      wispSpeed={2.6}
    >
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        <defs>
          <linearGradient id="v3RfCone" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={congested ? DOC.crimson : DOC.amber} stopOpacity="0.48" />
            <stop offset="65%" stopColor={congested ? DOC.crimson : DOC.amber} stopOpacity="0.18" />
            <stop offset="100%" stopColor={congested ? DOC.crimson : DOC.amber} stopOpacity="0.03" />
          </linearGradient>
        </defs>

        {/* Aerospace Speed & Altitude Telemetry Readout cleanly below 1-2-3 ribbon */}
        <TelemetryReadout
          x={96}
          y={246}
          title="GROUND SPEED"
          value="~800 km/h"
          accent={DOC.amber}
          width={248}
        />
        <TelemetryReadout
          x={652}
          y={246}
          title="ACTIVE HANDOFFS"
          value={congested ? `${activeTowers.length}x OVERLOAD` : `${activeTowers.length} CELLS`}
          accent={congested ? DOC.crimson : DOC.sky}
          width={260}
        />

        {/* Translucent Electromagnetic Radiation Cone Sweeping Over Metropolitan Towers */}
        <g>
          <polygon
            points={`${planeX},${planeY + 34} ${planeX - (congested ? 355 : 225)},1315 ${planeX + (congested ? 355 : 225)},1315`}
            fill="url(#v3RfCone)"
          />
          {/* Expanding electromagnetic wave fronts inside cone */}
          {[0, 1, 2].map((w) => {
            const p = ((frame * 0.055 + w * 0.33) % 1 + 1) % 1;
            const wy = interpolate(p, [0, 1], [planeY + 70, 1245], clampOpts);
            const hw = interpolate(p, [0, 1], [45, congested ? 320 : 205], clampOpts);
            return (
              <path
                key={`v3wf-${w}`}
                d={`M ${planeX - hw} ${wy} Q ${planeX} ${wy + 34} ${planeX + hw} ${wy}`}
                fill="none"
                stroke={congested ? '#FCA5A5' : DOC.amberLight}
                strokeWidth={2.5}
                opacity={(1 - p) * 0.72}
              />
            );
          })}
        </g>

        {/* Direct RF Lock Beams & Rapid Handoff Arcs between Simultaneous Active Cell Towers */}
        {activeTowers.map((t) => (
          <line
            key={`v3lk-${t.id}`}
            x1={planeX}
            y1={planeY + 36}
            x2={t.x}
            y2={t.baseY - t.height - 10}
            stroke={congested ? '#FF7875' : DOC.amberLight}
            strokeWidth={congested ? 3.5 : 2.5}
            strokeDasharray="10 8"
            strokeDashoffset={-frame * 9}
            opacity={0.9}
          />
        ))}
        {congested && activeTowers.length >= 2
          ? activeTowers.slice(0, -1).map((t, idx) => {
              const next = activeTowers[idx + 1];
              const y1 = t.baseY - t.height - 14;
              const y2 = next.baseY - next.height - 14;
              const midX = (t.x + next.x) / 2;
              const midY = Math.min(y1, y2) - 72;
              return (
                <path
                  key={`v3ho-${t.id}`}
                  d={`M ${t.x} ${y1} Q ${midX} ${midY} ${next.x} ${y2}`}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth={3.5}
                  strokeDasharray="9 7"
                  strokeDashoffset={-frame * 11}
                  opacity={0.92}
                />
              );
            })
          : null}

        {/* 5 Realistic Steel Telecom Towers Rising from the Painted Metropolitan Skyline */}
        {REALISTIC_TOWERS.map((t) => (
          <RealisticCellTower
            key={`v3tw-${t.id}`}
            x={t.x}
            baseY={t.baseY}
            height={t.height}
            kind={t.kind}
            active={activeTowerIds.includes(t.id)}
            overloaded={congested && activeTowerIds.includes(t.id)}
            frame={frame}
            id={t.id}
          />
        ))}

        {/* Sleek High-Speed Cruising Airliner */}
        <RealisticAirliner
          x={planeX}
          y={planeY}
          scale={0.96}
          rotate={0}
          frame={frame}
          prefix="v3S5Jet"
          showContrail
        />

        {/* Network Overload Callout Strip cleanly below tower bases & above bottom caption */}
        {congested ? (
          <g transform="translate(500, 1378)" opacity={overloadRatio}>
            <rect
              x={-260}
              y={-34}
              width={520}
              height={64}
              rx={12}
              fill="rgba(127, 29, 29, 0.92)"
              stroke="#FCA5A5"
              strokeWidth={1.8}
            />
            <text
              x={0}
              y={10}
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize={31}
              fontWeight={900}
              fontFamily={DEFAULT_FONT_FAMILY}
              direction="rtl"
            >
              ×۳ دکل هم‌زمان — ترافیک شبکه!
            </text>
          </g>
        ) : null}
      </svg>
    </DocumentaryStage>
  );
};

export const Act3Ground: React.FC = () => {
  const s4Dur = CUES.s5Start - CUES.s4Start;
  const s5Dur = CUES.s6Start - CUES.s5Start;

  return (
    <>
      <Sequence durationInFrames={s4Dur} name="V3-Scene4-RealisticTakeoff">
        <Scene4RealisticTakeoff />
      </Sequence>
      <Sequence from={s4Dur} durationInFrames={s5Dur} name="V3-Scene5-RealisticCityTowers">
        <Scene5RealisticCityTowers />
      </Sequence>
    </>
  );
};
