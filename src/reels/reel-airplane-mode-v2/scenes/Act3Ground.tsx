import React from 'react';
import { Easing, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_FONT_FAMILY, DEFAULT_MONO_FAMILY, clamp, toPersianDigits } from '../../../engine';
import { POSTER_TOWERS, computeTowerHandoffState } from '../math';
import { PosterJet, PosterPhone, PosterTower } from '../props/Characters';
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
 * Scene 4 (00:33 - 00:41): Bright Daylight Airport Runway & Tilted Graphic-Novel MAX Dial Inset!
 */
const Scene4DaylightTakeoff: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const takeoffStart = CUES.s4Takeoff - CUES.s4Start; // 60f
  const takeoffT = interpolate(frame, [takeoffStart, takeoffStart + 135], [0, 1], {
    ...clampOpts,
    easing: Easing.inOut(Easing.cubic),
  });

  const jetX = interpolate(frame, [0, takeoffStart, 235], [220, 445, 790], clampOpts);
  const jetY = interpolate(takeoffT, [0, 1], [1072, 706], clampOpts);
  const jetPitch = interpolate(takeoffT, [0, 0.25, 1], [0, -20, -16], clampOpts);
  const gearProgress = interpolate(takeoffT, [0.15, 0.55], [1, 0], clampOpts);

  const cutawayEnter = spring({
    frame: Math.max(0, frame - (takeoffStart + 14)),
    fps,
    config: { damping: 14, stiffness: 175 },
  });
  const powerPct = Math.round(
    interpolate(frame, [takeoffStart + 20, takeoffStart + 108], [22, 100], clampOpts)
  );
  const needleDeg = interpolate(powerPct, [0, 100], [-125, 125], clampOpts);
  const maxPunch = interpolate(frame, [takeoffStart + 104, takeoffStart + 124], [0, 0.055], clampOpts);

  return (
    <PosterStage
      motif="dayRunway"
      frame={frame}
      cameraScale={1.0 + takeoffT * 0.035 + maxPunch}
      shake={powerPct >= 95 ? 2.2 : 0}
      cloudDriftSpeed={1.6}
    >
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        <PrintDefs prefix="airV2S4" />

        {/* Rolling Mid-Century Daylight Hills, Striped Windsock & Airport Runway */}
        <g>
          <path
            d="M -40 1185 Q 240 1040 540 1138 T 1120 1118 L 1120 1560 L -40 1560 Z"
            fill="#A6D4C2"
            stroke={PRINT.ink}
            strokeWidth={4.5}
          />
          <path
            d="M -40 1230 Q 340 1135 690 1205 T 1120 1180 L 1120 1560 L -40 1560 Z"
            fill="#78B89F"
            stroke={PRINT.ink}
            strokeWidth={4}
          />

          {/* Cute Striped Airport Windsock on Left */}
          <g transform="translate(128, 1152)">
            <line x1={0} y1={0} x2={0} y2={-96} stroke={PRINT.ink} strokeWidth={5.5} strokeLinecap="round" />
            <g transform={`translate(0, -88) rotate(${Math.sin(frame * 0.2) * 5})`}>
              <polygon points="0,-12 72,-6 72,8 0,14" fill={PRINT.vermilion} stroke={PRINT.ink} strokeWidth={4} strokeLinejoin="round" />
              <polygon points="18,-10 34,-9 34,11 18,12" fill={PRINT.cream} />
              <polygon points="48,-8 62,-7 62,9 48,10" fill={PRINT.cream} />
              <polygon points="0,-12 72,-6 72,8 0,14" fill="none" stroke={PRINT.ink} strokeWidth={4} strokeLinejoin="round" />
            </g>
          </g>

          {/* Ground Tower inside Instagram safe zone */}
          <PosterTower
            x={828}
            groundY={1178}
            height={160}
            variant="lattice"
            frame={frame}
            active={frame > takeoffStart + 32}
            overload={0.45}
          />

          {/* Crisp Inked Asphalt Runway + Seamless Warm Parchment Ground extending past y=2040 */}
          <rect x={-40} y={1152} width={1160} height={74} fill={PRINT.inkSoft} stroke={PRINT.ink} strokeWidth={5} />
          <line
            x1={-40}
            y1={1189}
            x2={1120}
            y2={1189}
            stroke={PRINT.cream}
            strokeWidth={7}
            strokeDasharray="48 34"
            strokeDashoffset={frame * 7}
          />
          <rect x={-40} y={1226} width={1160} height={820} fill={PRINT.paper} />
        </g>

        {/* Inked Comic Runway Tire-Smoke Puffs at Liftoff */}
        {takeoffT > 0.01 && takeoffT < 0.62 ? (
          <g>
            {[0, 1, 2, 3, 4].map((pIdx) => {
              const p = clamp((takeoffT - pIdx * 0.04) / 0.42, 0, 1);
              if (p <= 0 || p >= 1) return null;
              const sx = 415 - p * 230 - pIdx * 24;
              const sy = 1146 - Math.sin(p * Math.PI) * 32 - pIdx * 4;
              const r = 16 + p * 32 + (pIdx % 2) * 7;
              return (
                <circle
                  key={`v2smk-${pIdx}`}
                  cx={sx}
                  cy={sy}
                  r={r}
                  fill={PRINT.cream}
                  stroke={PRINT.ink}
                  strokeWidth={3.5}
                  opacity={(1 - p) * 0.88}
                />
              );
            })}
          </g>
        ) : null}

        {/* Warm Amber Turbofan Exhaust behind Climbing Jet */}
        {takeoffT > 0.04 ? (
          <g transform={`translate(${jetX - 58}, ${jetY + 62}) rotate(${jetPitch})`}>
            <polygon points="0,-10 -86,-20 -116,0 -86,20 0,10" fill={PRINT.amber} stroke={PRINT.ink} strokeWidth={3.5} opacity={0.78} />
            <polygon points="0,-5 -54,-10 -74,0 -54,10 0,5" fill={PRINT.vermilion} opacity={0.85} />
          </g>
        ) : null}

        {/* Climbing Mid-Century Inked Jetliner */}
        <PosterJet
          x={jetX}
          y={jetY}
          scale={1.08}
          rotate={jetPitch}
          frame={frame}
          prefix="airV2S4"
          showGear
          gearProgress={gearProgress}
          showContrail={takeoffT > 0.1}
        />

        {/* Tilted Square Graphic-Novel Cutaway Inset: Phone Cranking Analog RF Dial to MAX! */}
        {cutawayEnter > 0.02 ? (
          <g>
            <line
              x1={jetX - 18}
              y1={jetY - 12}
              x2={372}
              y2={610}
              stroke={PRINT.ink}
              strokeWidth={4.5}
              strokeDasharray="11 9"
              opacity={cutawayEnter}
            />
            <circle cx={jetX - 18} cy={jetY - 12} r={9} fill={PRINT.amber} stroke={PRINT.ink} strokeWidth={3.5} opacity={cutawayEnter} />

            {powerPct >= 99 ? (
              <ComicBurst
                x={292}
                y={462}
                localFrame={frame - (takeoffStart + 108)}
                color={PRINT.vermilion}
                secondary={PRINT.amber}
                radius={235}
              />
            ) : null}

            <g transform={`translate(292, 462) rotate(-3.5) scale(${cutawayEnter})`}>
              {/* Expanding dashed radio rings around comic inset */}
              {[0, 1].map((i) => {
                const prog = ((frame * 0.055 + i * 0.5) % 1 + 1) % 1;
                return (
                  <rect
                    key={`v2mrf-${i}`}
                    x={-172 - prog * 54}
                    y={-152 - prog * 54}
                    width={344 + prog * 108}
                    height={304 + prog * 108}
                    rx={26}
                    fill="none"
                    stroke={powerPct > 82 ? PRINT.vermilion : PRINT.amber}
                    strokeWidth={5.5 * (1 - prog)}
                    strokeDasharray="14 10"
                    opacity={(1 - prog) * 0.82}
                  />
                );
              })}

              {/* Hard offset ink drop shadow */}
              <rect x={-162} y={-142} width={344} height={304} rx={22} fill={PRINT.ink} />
              {/* Cream comic inset card */}
              <rect
                x={-172}
                y={-152}
                width={344}
                height={304}
                rx={22}
                fill={PRINT.cream}
                stroke={PRINT.ink}
                strokeWidth={6}
              />
              {/* Subtle amber header band */}
              <path
                d="M -172 -130 A 22 22 0 0 1 -150 -152 L 150 -152 A 22 22 0 0 1 172 -130 L 172 -106 L -172 -106 Z"
                fill={powerPct > 82 ? PRINT.vermilion : PRINT.amber}
                stroke={PRINT.ink}
                strokeWidth={5.5}
              />
              <text
                x={0}
                y={-120}
                textAnchor="middle"
                fill={powerPct > 82 ? '#FFFFFF' : PRINT.ink}
                fontSize={24}
                fontWeight={900}
                fontFamily={DEFAULT_MONO_FAMILY}
                direction="ltr"
              >
                RF TX POWER
              </text>

              {/* Sweating Cartoon Phone on Left of Inset */}
              <PosterPhone
                x={-72}
                y={22}
                scale={0.4}
                rotate={powerPct > 85 ? Math.sin(frame * 2.4) * 3.5 : 0}
                frame={frame}
                mood={powerPct > 80 ? 'panicked' : 'focused'}
                airplaneModeOn={false}
                antennaGlow
                antennaColor={PRINT.vermilion}
                showOffsetShadow={false}
                prefix="airV2S4"
              />

              {/* Analog Retro Aviation Dial Gauge sweeping cleanly to MAX! */}
              <g transform="translate(76, 16)">
                <circle cx={0} cy={0} r={68} fill={PRINT.paper} stroke={PRINT.ink} strokeWidth={5} />
                {/* Green -> Amber -> Red dial arc */}
                <path d="M -46 34 A 56 56 0 0 1 -28 -48" fill="none" stroke={PRINT.mint} strokeWidth={10} strokeLinecap="round" />
                <path d="M -22 -52 A 56 56 0 0 1 28 -48" fill="none" stroke={PRINT.amber} strokeWidth={10} strokeLinecap="round" />
                <path d="M 32 -44 A 56 56 0 0 1 46 34" fill="none" stroke={PRINT.vermilion} strokeWidth={10} strokeLinecap="round" />
                {/* Sweeping needle */}
                <g transform={`rotate(${needleDeg})`}>
                  <line x1={0} y1={10} x2={0} y2={-46} stroke={PRINT.ink} strokeWidth={6} strokeLinecap="round" />
                  <circle cx={0} cy={0} r={9} fill={PRINT.vermilion} stroke={PRINT.ink} strokeWidth={3.5} />
                </g>
                <text
                  x={0}
                  y={44}
                  textAnchor="middle"
                  fill={powerPct > 82 ? PRINT.vermilion : PRINT.ink}
                  fontSize={22}
                  fontWeight={900}
                  fontFamily={DEFAULT_MONO_FAMILY}
                  direction="ltr"
                >
                  MAX
                </text>
                <text
                  x={0}
                  y={104}
                  textAnchor="middle"
                  fill={powerPct > 82 ? PRINT.vermilion : PRINT.ink}
                  fontSize={32}
                  fontWeight={900}
                  fontFamily={DEFAULT_FONT_FAMILY}
                  style={{ fontVariantNumeric: 'tabular-nums' }}
                >
                  {`${toPersianDigits(powerPct)}٪`}
                </text>
              </g>
            </g>
          </g>
        ) : null}
      </svg>
    </PosterStage>
  );
};

/**
 * Scene 5 (00:41 - 00:49): Swiss Technical Blueprint Cross-Section (Daylight Drafting Grid)!
 * High-speed jet hitting 5 architecturally varied ground towers & city skyline simultaneously.
 */
const Scene5BlueprintTowers: React.FC = () => {
  const frame = useCurrentFrame();
  const handoff = computeTowerHandoffState(frame);
  const congestStart = CUES.s5Congest - CUES.s5Start; // 90f
  const isCongested = frame >= congestStart;
  const congestT = interpolate(frame, [congestStart, congestStart + 24], [0, 1], {
    ...clampOpts,
    easing: Easing.out(Easing.cubic),
  });

  const activeTowers = POSTER_TOWERS.filter((t) => handoff.activeTowerIds.includes(t.id));

  return (
    <PosterStage
      motif="blueprintDay"
      frame={frame}
      cameraScale={1.0 + congestT * 0.06}
      shake={isCongested ? handoff.congestionRatio * 3.0 : 0}
      cloudDriftSpeed={3.2}
    >
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        <PrintDefs prefix="airV2S5" />

        {/* Crisp Technical Speed Callout Anchor */}
        <g opacity={interpolate(frame, [0, 10], [0, 1], clampOpts)}>
          <rect x={312} y={306} width={384} height={74} rx={12} fill={PRINT.ink} transform="translate(6, 6)" />
          <rect x={312} y={306} width={384} height={74} rx={12} fill={PRINT.amber} stroke={PRINT.ink} strokeWidth={5} />
          <text
            x={504}
            y={360}
            textAnchor="middle"
            fill={PRINT.ink}
            fontSize={48}
            fontWeight={900}
            fontFamily={DEFAULT_MONO_FAMILY}
            direction="ltr"
          >
            ~800 km/h
          </text>
        </g>

        {/* Crisp Inked Horizontal Speedlines */}
        <g opacity={0.42}>
          {[465, 535, 615, 675].map((sy, idx) => {
            const sx = (((900 - frame * (26 + idx * 5) + idx * 240) % 1280) + 1280) % 1280 - 160;
            return <rect key={`v2spd-${idx}`} x={sx} y={sy} width={165 + idx * 32} height={5} rx={2.5} fill={PRINT.cobalt} />;
          })}
        </g>

        {/* Risograph Halftone RF Radar Fan Cone projecting down onto Ground Towers */}
        <g>
          <polygon
            points={`${handoff.jetX},${handoff.jetY + 26} ${handoff.jetX - handoff.coneHalfWidth},1215 ${handoff.jetX + handoff.coneHalfWidth},1215`}
            fill={isCongested ? `url(#airV2S5HalftoneRed)` : `url(#airV2S5HalftoneAmber)`}
          />
          <polygon
            points={`${handoff.jetX},${handoff.jetY + 26} ${handoff.jetX - handoff.coneHalfWidth},1215 ${handoff.jetX + handoff.coneHalfWidth},1215`}
            fill={isCongested ? PRINT.vermilion : PRINT.amber}
            opacity={0.14}
          />
          {[0, 1, 2, 3].map((i) => {
            const p = ((frame * 0.065 + i * 0.25) % 1 + 1) % 1;
            const wy = handoff.jetY + 35 + p * 560;
            const halfW = 18 + p * handoff.coneHalfWidth * 0.92;
            return (
              <path
                key={`v2cw-${i}`}
                d={`M ${handoff.jetX - halfW} ${wy} Q ${handoff.jetX} ${wy + 34} ${handoff.jetX + halfW} ${wy}`}
                fill="none"
                stroke={isCongested ? PRINT.vermilion : PRINT.cobalt}
                strokeWidth={5 * (1 - p * 0.45)}
                strokeLinecap="round"
                opacity={(1 - p) * 0.88}
              />
            );
          })}
        </g>

        {/* Simultaneous Tower Lock Beams */}
        {activeTowers.map((tower) => {
          const topY = tower.groundY - tower.height - 24;
          return (
            <line
              key={`v2beam-${tower.id}`}
              x1={handoff.jetX}
              y1={handoff.jetY + 24}
              x2={tower.x}
              y2={topY}
              stroke={isCongested ? PRINT.vermilion : PRINT.cobalt}
              strokeWidth={5.5}
              strokeDasharray="16 12"
              strokeDashoffset={-frame * 6}
            />
          );
        })}

        {/* Chaotic Handoff Arcs snapping between simultaneously hit Towers */}
        {isCongested && activeTowers.length >= 2
          ? activeTowers.slice(0, -1).map((tower, idx) => {
              const next = activeTowers[idx + 1];
              const y1 = tower.groundY - tower.height - 24;
              const y2 = next.groundY - next.height - 24;
              const midX = (tower.x + next.x) * 0.5;
              const midY = Math.min(y1, y2) - 72;
              return (
                <path
                  key={`v2ho-${tower.id}-${next.id}`}
                  d={`M ${tower.x} ${y1} Q ${midX} ${midY} ${next.x} ${y2}`}
                  fill="none"
                  stroke={PRINT.ink}
                  strokeWidth={6}
                  strokeDasharray="12 10"
                  strokeDashoffset={frame * 8}
                  strokeLinecap="round"
                />
              );
            })
          : null}

        {/* High-Speed Inked Jetliner */}
        <PosterJet
          x={handoff.jetX}
          y={handoff.jetY}
          scale={0.86}
          rotate={0}
          frame={frame}
          prefix="airV2S5"
        />

        {/* Lively Mid-Century Inked City Skyline, Stylized Trees & 5 Distinct Varied Towers */}
        <g>
          {/* Rolling sage hills */}
          <path
            d="M -40 1205 Q 260 1135 540 1190 T 1120 1185 L 1120 1560 L -40 1560 Z"
            fill="#A6D4C2"
            stroke={PRINT.ink}
            strokeWidth={4}
          />
          {/* Varied mid-century city skyline silhouettes */}
          {[
            { x: 196, w: 62, h: 88, c: PRINT.skyMid },
            { x: 392, w: 58, h: 112, c: PRINT.paper },
            { x: 565, w: 68, h: 94, c: PRINT.amberSoft },
            { x: 748, w: 58, h: 82, c: PRINT.skyMid },
          ].map((b, idx) => (
            <g key={`v2cb-${idx}`}>
              <rect
                x={b.x}
                y={1210 - b.h}
                width={b.w}
                height={b.h + 18}
                rx={4}
                fill={b.c}
                stroke={PRINT.ink}
                strokeWidth={3.5}
              />
              <rect x={b.x + 12} y={1210 - b.h + 16} width={12} height={14} fill={PRINT.cream} stroke={PRINT.ink} strokeWidth={2} />
              <rect x={b.x + b.w - 24} y={1210 - b.h + 16} width={12} height={14} fill={PRINT.cream} stroke={PRINT.ink} strokeWidth={2} />
            </g>
          ))}
          {/* Stylized mid-century round trees */}
          {[72, 266, 464, 646, 922].map((tx, idx) => (
            <g key={`tr-${idx}`} transform={`translate(${tx}, 1210)`}>
              <line x1={0} y1={0} x2={0} y2={-34} stroke={PRINT.ink} strokeWidth={4.5} />
              <circle cx={0} cy={-44} r={20} fill={PRINT.mint} stroke={PRINT.ink} strokeWidth={3.5} />
            </g>
          ))}

          {/* Seamless warm archival paper ground extending past y=2040 */}
          <rect x={-40} y={1210} width={1160} height={830} fill={PRINT.paper} />
          <line x1={-40} y1={1210} x2={1120} y2={1210} stroke={PRINT.ink} strokeWidth={5} />

          {POSTER_TOWERS.map((tower) => (
            <PosterTower
              key={tower.id}
              x={tower.x}
              groundY={tower.groundY}
              height={tower.height}
              variant={tower.variant}
              frame={frame}
              active={handoff.activeTowerIds.includes(tower.id)}
              overload={handoff.congestionRatio}
            />
          ))}
        </g>

        {/* Bold Editorial Stamp Callout for Multi-Tower Overload */}
        {isCongested ? (
          <g opacity={congestT}>
            <ComicBurst
              x={handoff.jetX}
              y={940}
              localFrame={frame - congestStart}
              color={PRINT.vermilion}
              secondary={PRINT.ink}
              radius={145}
            />
            <g transform="translate(500, 1308)">
              <rect x={-198} y={-40} width={396} height={74} rx={12} fill={PRINT.ink} transform="translate(6, 6)" />
              <rect x={-198} y={-40} width={396} height={74} rx={12} fill={PRINT.vermilion} stroke={PRINT.ink} strokeWidth={5} />
              <text
                x={0}
                y={14}
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize={44}
                fontWeight={900}
                fontFamily={DEFAULT_FONT_FAMILY}
                direction="rtl"
              >
                {`×${toPersianDigits(Math.max(3, activeTowers.length))} دکل هم‌زمان!`}
              </text>
            </g>
          </g>
        ) : null}
      </svg>
    </PosterStage>
  );
};

export const Act3Ground: React.FC = () => {
  const s4Dur = CUES.s5Start - CUES.s4Start;
  const s5Dur = CUES.s6Start - CUES.s5Start;

  return (
    <>
      <Sequence durationInFrames={s4Dur} name="V2-Scene4-DaylightTakeoff">
        <Scene4DaylightTakeoff />
      </Sequence>
      <Sequence from={s4Dur} durationInFrames={s5Dur} name="V2-Scene5-BlueprintTowers">
        <Scene5BlueprintTowers />
      </Sequence>
    </>
  );
};
