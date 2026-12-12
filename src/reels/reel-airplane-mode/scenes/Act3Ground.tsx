import React from 'react';
import { Easing, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_FONT_FAMILY, DEFAULT_MONO_FAMILY, clamp, toPersianDigits } from '../../../engine';
import { GROUND_TOWERS, computeTowerHandoffState } from '../math';
import { CellTower, KurzgesagtJet, KurzgesagtPhone } from '../props/Characters';
import {
  AirplaneWorldStage,
  KurzgesagtAirDefs,
  PopBurst,
  clampOpts,
  overlaySvgStyle,
} from '../props/World';
import { CUES } from '../timings';

/**
 * Scene 4 (00:33 - 00:41): Trouble #2 on Ground -> Dynamic Liftoff & MAX Power Phone Cutaway.
 */
const Scene4TakeoffBoost: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const takeoffStart = CUES.s4Takeoff - CUES.s4Start; // 60f
  const takeoffT = interpolate(frame, [takeoffStart, takeoffStart + 135], [0, 1], {
    ...clampOpts,
    easing: Easing.inOut(Easing.cubic),
  });

  const jetX = interpolate(frame, [0, takeoffStart, 235], [220, 445, 790], clampOpts);
  const jetY = interpolate(takeoffT, [0, 1], [1075, 700], clampOpts);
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

  // Subtle camera punch when power hits MAX
  const maxPunch = interpolate(frame, [takeoffStart + 104, takeoffStart + 124], [0, 0.06], clampOpts);

  return (
    <AirplaneWorldStage
      motif="groundHorizon"
      frame={frame}
      cameraScale={1.0 + takeoffT * 0.04 + maxPunch}
      shake={powerPct >= 95 ? 2.4 : 0}
      haloY={720}
    >
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        <KurzgesagtAirDefs prefix="airS4" />

        {/* Crisp Mid-Ground Parallax Cloud Ribbons gliding behind climbing jet */}
        <g opacity={0.28}>
          <g transform={`translate(${(((660 - frame * 2.1) % 1400) + 1400) % 1400 - 220}, 485)`}>
            <rect x={0} y={0} width={280} height={46} rx={23} fill="#BAE6FD" />
            <rect x={54} y={-22} width={145} height={38} rx={19} fill="#E0F2FE" />
          </g>
          <g transform={`translate(${(((180 - frame * 1.4) % 1400) + 1400) % 1400 - 220}, 720)`}>
            <rect x={0} y={0} width={220} height={38} rx={19} fill="#99F6E4" />
            <rect x={40} y={-18} width={115} height={32} rx={16} fill="#CCFBF1" />
          </g>
        </g>

        {/* Layered Kurzgesagt Geometric Terrain & Runway */}
        <g>
          <path d="M -40 1185 Q 240 1040 540 1140 T 1120 1120 L 1120 1560 L -40 1560 Z" fill="#0F5C6E" />
          <path d="M -40 1230 Q 340 1135 690 1205 T 1120 1180 L 1120 1560 L -40 1560 Z" fill="#0C4559" />

          {/* Ground tower pulled cleanly inside Instagram Reels right safe zone */}
          <CellTower x={825} groundY={1180} height={155} frame={frame} active={frame > takeoffStart + 32} overload={0.45} />

          <rect x={-40} y={1152} width={1160} height={74} fill="#1E294D" />
          <rect x={-40} y={1152} width={1160} height={8} fill="#38BDF8" opacity={0.45} />
          <line
            x1={-40}
            y1={1188}
            x2={1120}
            y2={1188}
            stroke="#F8FAFC"
            strokeWidth={7}
            strokeDasharray="48 34"
            strokeDashoffset={frame * 7}
            opacity={0.75}
          />
          <rect x={-40} y={1226} width={1160} height={820} fill="#082E42" />
        </g>

        {/* Billowing Kurzgesagt Runway Tire-Smoke Puffs at Liftoff! */}
        {takeoffT > 0.01 && takeoffT < 0.62 ? (
          <g>
            {[0, 1, 2, 3, 4].map((pIdx) => {
              const p = clamp((takeoffT - pIdx * 0.04) / 0.42, 0, 1);
              if (p <= 0 || p >= 1) return null;
              const sx = 415 - p * 235 - pIdx * 24;
              const sy = 1146 - Math.sin(p * Math.PI) * 34 - pIdx * 4;
              const r = 16 + p * 34 + (pIdx % 2) * 8;
              return (
                <circle
                  key={`tsmk-${pIdx}`}
                  cx={sx}
                  cy={sy}
                  r={r}
                  fill="#F1F5F9"
                  opacity={(1 - p) * 0.72}
                />
              );
            })}
          </g>
        ) : null}

        {/* Warm Turbofan Thrust Exhaust Ribbon behind climbing jet */}
        {takeoffT > 0.04 ? (
          <g
            transform={`translate(${jetX - 58}, ${jetY + 62}) rotate(${jetPitch})`}
            opacity={0.5 + Math.sin(frame * 0.8) * 0.18}
          >
            <polygon points="0,-10 -86,-22 -118,0 -86,22 0,10" fill="#FDE047" opacity={0.42} />
            <polygon points="0,-6 -58,-12 -78,0 -58,12 0,6" fill="#FB923C" opacity={0.62} />
          </g>
        ) : null}

        {/* Climbing Jetliner */}
        <KurzgesagtJet
          x={jetX}
          y={jetY}
          scale={1.08}
          rotate={jetPitch}
          frame={frame}
          stipplePrefix="airS4"
          showGear
          gearProgress={gearProgress}
          showContrail={takeoffT > 0.1}
        />

        {/* Cutaway Loupe: Phone pushing Maximum RF Search Power cleanly clear of climbing jet */}
        {cutawayEnter > 0.02 ? (
          <g>
            <line
              x1={jetX - 18}
              y1={jetY - 12}
              x2={355}
              y2={585}
              stroke="#FEF08A"
              strokeWidth={4}
              strokeDasharray="10 10"
              opacity={0.82 * cutawayEnter}
            />
            <circle cx={jetX - 18} cy={jetY - 12} r={9} fill="#FEF08A" opacity={cutawayEnter} />

            {powerPct >= 99 ? (
              <PopBurst
                x={275}
                y={472}
                localFrame={frame - (takeoffStart + 108)}
                color="#FB923C"
                secondary="#FACC15"
                radius={235}
              />
            ) : null}

            <g transform={`translate(275, 472) scale(${cutawayEnter})`}>
              {[0, 1, 2].map((i) => {
                const prog = ((frame * 0.06 + i * 0.33) % 1 + 1) % 1;
                return (
                  <circle
                    key={`maxrf-${i}`}
                    cx={0}
                    cy={0}
                    r={154 + prog * 210}
                    fill="none"
                    stroke={powerPct > 85 ? '#FB923C' : '#FACC15'}
                    strokeWidth={6 * (1 - prog)}
                    opacity={(1 - prog) * 0.8}
                  />
                );
              })}

              <circle cx={0} cy={0} r={168} fill="#0A1B3F" />
              <circle cx={0} cy={0} r={156} fill="#112A5C" stroke="#FACC15" strokeWidth={8} />

              <KurzgesagtPhone
                x={-20}
                y={8}
                scale={0.45}
                rotate={powerPct > 85 ? Math.sin(frame * 2.4) * 3.5 : 0}
                frame={frame}
                mood={powerPct > 80 ? 'panicked' : 'focused'}
                airplaneModeOn={false}
                antennaGlow
                antennaColor="#FB923C"
                showFloorShadow={false}
                stipplePrefix="airS4"
              />

              {/* Punchy numeric MAX gauge centered cleanly inside the cutaway */}
              <g transform="translate(82, 4)">
                <rect x={-11} y={-72} width={22} height={144} rx={11} fill="#081430" />
                <rect
                  x={-9}
                  y={70 - (powerPct / 100) * 140}
                  width={18}
                  height={(powerPct / 100) * 140}
                  rx={9}
                  fill={powerPct > 80 ? '#F43F5E' : '#FACC15'}
                />
                <text
                  x={0}
                  y={-84}
                  textAnchor="middle"
                  fill="#FEF08A"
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
                  fill={powerPct > 85 ? '#FDA4AF' : '#FFFFFF'}
                  fontSize={26}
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
    </AirplaneWorldStage>
  );
};

/**
 * Scene 5 (00:41 - 00:49): Low Altitude, High Speed -> Multi-Tower Simultaneous Overload.
 */
const Scene5TowerCongestion: React.FC = () => {
  const frame = useCurrentFrame();
  const handoff = computeTowerHandoffState(frame);
  const congestStart = CUES.s5Congest - CUES.s5Start; // 90f
  const isCongested = frame >= congestStart;
  const congestT = interpolate(frame, [congestStart, congestStart + 24], [0, 1], {
    ...clampOpts,
    easing: Easing.out(Easing.cubic),
  });

  const activeTowers = GROUND_TOWERS.filter((t) => handoff.activeTowerIds.includes(t.id));

  return (
    <AirplaneWorldStage
      motif="towerGrid"
      frame={frame}
      cameraScale={1.0 + congestT * 0.08}
      shake={isCongested ? handoff.congestionRatio * 3.2 : 0}
      haloY={620}
      cloudDriftSpeed={3.2}
    >
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        <KurzgesagtAirDefs prefix="airS5" />

        {/* Pure punchy numeric speed anchor aligned with safe-zone towers */}
        <g opacity={interpolate(frame, [0, 10], [0, 1], clampOpts)}>
          <text
            x={500}
            y={360}
            textAnchor="middle"
            fill="#FACC15"
            fontSize={58}
            fontWeight={900}
            fontFamily={DEFAULT_MONO_FAMILY}
            direction="ltr"
            style={{ filter: 'drop-shadow(0 5px 0 rgba(11, 40, 84, 0.85))' }}
          >
            ~800 km/h
          </text>
        </g>

        {/* Crisp Horizontal Speedlines behind Jet */}
        <g opacity={0.42}>
          {[465, 535, 615, 675].map((sy, idx) => {
            const sx = (((900 - frame * (26 + idx * 5) + idx * 240) % 1280) + 1280) % 1280 - 160;
            return <rect key={`spd-${idx}`} x={sx} y={sy} width={165 + idx * 32} height={5.5} rx={2.75} fill="#E0F2FE" />;
          })}
        </g>

        {/* Wide Volumetric RF Search Cone projecting from Jet down onto Ground Towers */}
        <g>
          <polygon
            points={`${handoff.jetX},${handoff.jetY + 26} ${handoff.jetX - handoff.coneHalfWidth},1215 ${handoff.jetX + handoff.coneHalfWidth},1215`}
            fill={isCongested ? '#FB7185' : '#FACC15'}
            opacity={0.16 + handoff.congestionRatio * 0.12}
          />
          {[0, 1, 2, 3].map((i) => {
            const p = ((frame * 0.065 + i * 0.25) % 1 + 1) % 1;
            const wy = handoff.jetY + 35 + p * 560;
            const halfW = 18 + p * handoff.coneHalfWidth * 0.92;
            return (
              <path
                key={`cw-${i}`}
                d={`M ${handoff.jetX - halfW} ${wy} Q ${handoff.jetX} ${wy + 34} ${handoff.jetX + halfW} ${wy}`}
                fill="none"
                stroke={isCongested ? '#FB923C' : '#FDE047'}
                strokeWidth={5.5 * (1 - p * 0.45)}
                strokeLinecap="round"
                opacity={(1 - p) * 0.88}
              />
            );
          })}
        </g>

        {/* Direct Signal Beams locking simultaneously onto multiple Cell Towers */}
        {activeTowers.map((tower) => {
          const topY = tower.groundY - tower.height - 20;
          return (
            <line
              key={`beam-${tower.id}`}
              x1={handoff.jetX}
              y1={handoff.jetY + 24}
              x2={tower.x}
              y2={topY}
              stroke={isCongested ? '#F43F5E' : '#FACC15'}
              strokeWidth={5.5}
              strokeDasharray="16 12"
              strokeDashoffset={-frame * 6}
              opacity={0.94}
            />
          );
        })}

        {/* Chaotic Handoff Congestion Arcs bouncing between simultaneously hit Towers */}
        {isCongested && activeTowers.length >= 2
          ? activeTowers.slice(0, -1).map((tower, idx) => {
              const next = activeTowers[idx + 1];
              const y1 = tower.groundY - tower.height - 20;
              const y2 = next.groundY - next.height - 20;
              const midX = (tower.x + next.x) * 0.5;
              const midY = Math.min(y1, y2) - 72;
              return (
                <path
                  key={`ho-${tower.id}-${next.id}`}
                  d={`M ${tower.x} ${y1} Q ${midX} ${midY} ${next.x} ${y2}`}
                  fill="none"
                  stroke="#FDE047"
                  strokeWidth={6.5}
                  strokeDasharray="12 10"
                  strokeDashoffset={frame * 8}
                  strokeLinecap="round"
                />
              );
            })
          : null}

        {/* Low-Altitude High-Speed Jetliner */}
        <KurzgesagtJet
          x={handoff.jetX}
          y={handoff.jetY}
          scale={0.86}
          rotate={0}
          frame={frame}
          stipplePrefix="airS5"
        />

        {/* Ground Horizon Hills, City Blocks & All 5 Sculpted Cell Towers */}
        <g>
          <path d="M -40 1205 Q 260 1135 540 1190 T 1120 1185 L 1120 1560 L -40 1560 Z" fill="#0B3B54" />
          {[
            { x: 215, w: 54, h: 72 },
            { x: 425, w: 62, h: 92 },
            { x: 615, w: 56, h: 84 },
            { x: 815, w: 64, h: 78 },
          ].map((b, idx) => (
            <rect
              key={`cb-${idx}`}
              x={b.x}
              y={1210 - b.h}
              width={b.w}
              height={b.h + 40}
              rx={6}
              fill="#0E4A68"
              opacity={0.75}
            />
          ))}
          <rect x={-40} y={1210} width={1160} height={820} fill="#07273B" />

          {GROUND_TOWERS.map((tower) => (
            <CellTower
              key={tower.id}
              x={tower.x}
              groundY={tower.groundY}
              height={tower.height}
              frame={frame}
              active={handoff.activeTowerIds.includes(tower.id)}
              overload={handoff.congestionRatio}
            />
          ))}
        </g>

        {/* Punchy numeric tower-hit multiplier (replaces long redundant sentence) */}
        {isCongested ? (
          <g opacity={congestT}>
            <PopBurst
              x={handoff.jetX}
              y={940}
              localFrame={frame - congestStart}
              color="#F43F5E"
              secondary="#FACC15"
              radius={145}
            />
            <text
              x={500}
              y={1312}
              textAnchor="middle"
              fill="#FDA4AF"
              fontSize={52}
              fontWeight={900}
              fontFamily={DEFAULT_FONT_FAMILY}
              direction="rtl"
              style={{ filter: 'drop-shadow(0 5px 0 rgba(7, 25, 45, 0.92))' }}
            >
              {`×${toPersianDigits(Math.max(3, activeTowers.length))} دکل هم‌زمان!`}
            </text>
          </g>
        ) : null}
      </svg>
    </AirplaneWorldStage>
  );
};

export const Act3Ground: React.FC = () => {
  const s4Dur = CUES.s5Start - CUES.s4Start;
  const s5Dur = CUES.s6Start - CUES.s5Start;

  return (
    <>
      <Sequence durationInFrames={s4Dur} name="Scene4-TakeoffBoost">
        <Scene4TakeoffBoost />
      </Sequence>
      <Sequence from={s4Dur} durationInFrames={s5Dur} name="Scene5-TowerCongestion">
        <Scene5TowerCongestion />
      </Sequence>
    </>
  );
};
