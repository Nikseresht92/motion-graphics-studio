import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_FONT_FAMILY, clamp } from '../../../engine';
import {
  KurzgesagtHeadline,
  KurzgesagtListener,
  KurzgesagtR50iBud,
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
import { KEY_FRAMES, TIMELINE } from '../timings';

const S1_DUR = TIMELINE.scene1.durationInFrames; // 150f
const S2_DUR = TIMELINE.scene2.durationInFrames; // 240f

/**
 * Smooth 44-point sinusoidal sound wave path builder (ZERO jagged zigzags!)
 */
const buildSmoothWavePath = (
  x0: number,
  x1: number,
  yCenter: number,
  amp: number,
  cycles: number,
  phase: number,
  invert = false,
): string => {
  const steps = 44;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const x = x0 + (x1 - x0) * t;
    const env = Math.sin(t * Math.PI); // clean tapered ends
    const s = Math.sin(t * Math.PI * 2 * cycles - phase) * (invert ? -1 : 1);
    const y = yCenter + s * amp * env;
    return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(' ');
};

/**
 * True 3D Extruded Curved Acoustic Wave Sculpture on the 30° Isometric Conveyor!
 * - `crest`: Smooth extruded coral sine-arch hump (+)
 * - `valley`: Smooth extruded teal inverted sine-trough mold (−)
 * Unmistakably reads as a physical sound wave instead of generic Lego blocks!
 */
const IsoCurvedWavePiece: React.FC<{
  u: number;
  v: number;
  z: number;
  kind: 'crest' | 'valley';
  ox: number;
  oy: number;
}> = ({ u, v, z, kind, ox, oy }) => {
  const isCrest = kind === 'crest';
  const samples = 14;
  const du = 78;
  const dv = 34;

  const frontTop: [number, number][] = [];
  const backTop: [number, number][] = [];
  const frontBot: [number, number][] = [];

  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const uu = u + t * du;
    const arch = Math.sin(t * Math.PI);
    const h = isCrest ? 10 + arch * 44 : 52 - arch * 42;
    frontTop.push(isoPt(uu, v + dv, z + h, ox, oy));
    backTop.push(isoPt(uu, v, z + h, ox, oy));
    frontBot.push(isoPt(uu, v + dv, z, ox, oy));
  }

  const frontPoly = [...frontTop, ...[...frontBot].reverse()];
  const topRibbonPoly = [...backTop, ...[...frontTop].reverse()];
  const rightEndTop = frontTop[samples];
  const rightEndBack = backTop[samples];
  const rightEndBotFront = frontBot[samples];
  const rightEndBotBack = isoPt(u + du, v, z, ox, oy);

  const frontFill = isCrest ? '#FB7185' : '#2EE6A6';
  const topFill = isCrest ? '#FFE4E6' : '#A7F3D0';
  const sideFill = isCrest ? '#BE123C' : '#0F766E';
  const signPt = isoPt(u + du * 0.5, v + dv + 2, z + (isCrest ? 24 : 26), ox, oy);

  return (
    <g>
      {/* Side thickness cap */}
      <polygon points={isoPts([rightEndTop, rightEndBack, rightEndBotBack, rightEndBotFront])} fill={sideFill} />
      {/* Extruded curved top wave surface */}
      <polygon points={isoPts(topRibbonPoly)} fill={topFill} />
      {/* Sculpted curved front wave face */}
      <polygon points={isoPts(frontPoly)} fill={frontFill} stroke={isCrest ? '#FDA4AF' : '#5EEAD4'} strokeWidth={2} />
      <text
        x={signPt[0]}
        y={signPt[1] + 6}
        textAnchor="middle"
        fontFamily={DEFAULT_FONT_FAMILY}
        fontSize={24}
        fontWeight={900}
        fill={isCrest ? '#4C0519' : '#042F2E'}
      >
        {isCrest ? '+' : '−'}
      </text>
    </g>
  );
};

/**
 * Scene 1 (0..150f): Twilight Bistro Patio -> Real Spatial Separation from Street & Smooth Waves!
 * Fixes from Visual Audit:
 * - Street & twilight city bus pushed cleanly into mid-ground BEHIND a real wrought-iron café terrace
 *   railing & hedge planters (zero bus slicing behind the hero's head, zero mystery headlight wedge!).
 * - Smooth cubic sinusoidal sound waves replacing the jagged red polyline.
 * - True-to-life matte Anker Soundcore R50i NC earbud inside the callout loupe.
 */
const Scene1TwilightCafe: React.FC<{ localFrame: number; fps: number }> = ({ localFrame, fps }) => {
  const budPutP = spring({
    frame: Math.max(0, localFrame - 48),
    fps,
    config: { damping: 12, stiffness: 165 },
  });
  const waveExpand = interpolate(localFrame, [64, 132], [0, 1], {
    ...clampOpts,
    easing: Easing.inOut(Easing.cubic),
  });
  const calmLocked = localFrame >= KEY_FRAMES.s1Collide;

  // Bus glides smoothly across elevated distant boulevard (well above hero's head)
  const busX = interpolate(localFrame, [0, S1_DUR], [890, 290], clampOpts);
  const fanRot = localFrame * 14;
  const steamPhase = localFrame * 0.14;

  const insideNoiseOp = interpolate(localFrame, [84, 128], [1, 0], clampOpts);
  const oasisR = interpolate(waveExpand, [0, 1], [0, 288], clampOpts);

  const camScale = 1.02 + interpolate(localFrame, [0, S1_DUR], [0, 0.035], clampOpts);
  const camShake =
    localFrame < 56
      ? Math.max(0, Math.sin(localFrame * 0.65) * 2.6)
      : localFrame >= 130 && localFrame <= 140
        ? (140 - localFrame) * 0.38
        : 0;

  return (
    <AncV5WorldStage motif="twilightCafe" frame={localFrame} cameraScale={camScale} shake={camShake}>
      <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, overflow: 'visible' }}>
        <KurzgesagtV5Defs prefix="v5S1" />

        {/* 1. DISTANT TWILIGHT SKYLINE & SETTING SUN */}
        <g>
          <circle cx={685} cy={665} r={136} fill="#FDBA74" opacity={0.26} />
          <circle cx={685} cy={665} r={82} fill="#FDE68A" opacity={0.82} />
          <path d="M -40 835 L 220 715 L 520 790 L 820 690 L 1120 800 L 1120 910 L -40 910 Z" fill="#1F164E" opacity={0.72} />
          <path
            d="M -40 875 L -40 645 L 70 645 L 70 595 L 150 595 L 150 695 L 240 695 L 240 565 L 290 530 L 340 565 L 340 665 L 455 665 L 455 600 L 555 600 L 555 715 L 658 715 L 658 585 L 775 585 L 775 685 L 895 685 L 895 615 L 1120 615 L 1120 875 Z"
            fill="#271A59"
          />
          {[
            [94, 618], [118, 618], [274, 588], [304, 588], [274, 620],
            [486, 628], [516, 628], [692, 612], [728, 612], [692, 646],
          ].map(([wx, wy], i) => (
            <rect key={`s1win-${i}`} x={wx} y={wy} width={14} height={20} rx={3} fill="#FEF08A" opacity={0.72} />
          ))}
        </g>

        {/* 2. MID-GROUND BOULEVARD ROAD & SCALED CITY BUS (Cleanly BEHIND the café fence!) */}
        <g>
          <rect x={-40} y={855} width={1160} height={82} fill="#18123D" />
          <line x1={-40} y1={898} x2={1120} y2={898} stroke="#FACC15" strokeWidth={4} strokeDasharray="34 26" opacity={0.48} />

          {/* Proportionally Scaled Mid-Ground City Bus */}
          <g transform={`translate(${busX}, 804) scale(0.72)`}>
            <rect x={-60} y={-38} width={120} height={16} rx={8} fill="#94A3B8" />
            <path
              d="M -168 62 L -158 -12 C -156 -24 -144 -28 -128 -28 L 154 -28 C 168 -28 176 -18 176 -4 L 176 86 C 176 92 170 96 162 96 L -158 96 C -168 96 -174 88 -172 76 Z"
              fill="#E11D48"
            />
            <rect x={-166} y={48} width={342} height={44} rx={10} fill="#9F1239" />
            <rect x={-158} y={40} width={326} height={8} rx={4} fill="#FEF08A" opacity={0.82} />
            <path d="M -154 34 L -148 -14 L -84 -14 L -84 34 Z" fill="#BAE6FD" />
            <circle cx={-122} cy={14} r={11} fill="#312E81" opacity={0.55} />
            <rect x={-70} y={-14} width={104} height={48} rx={9} fill="#FEF08A" opacity={0.78} />
            <rect x={48} y={-14} width={104} height={48} rx={9} fill="#FEF08A" opacity={0.78} />
            {/* Soft warm headlight glow stays strictly in road lane */}
            <polygon points="-168,58 -244,40 -244,86 -168,78" fill="#FEF08A" opacity={0.22} />
            <circle cx={-162} cy={65} r={8.5} fill="#FEF08A" />
            <circle cx={-94} cy={96} r={24} fill="#0F172A" stroke="#64748B" strokeWidth={6} />
            <circle cx={-94} cy={96} r={9} fill="#CBD5E1" />
            <circle cx={102} cy={96} r={24} fill="#0F172A" stroke="#64748B" strokeWidth={6} />
            <circle cx={102} cy={96} r={9} fill="#CBD5E1" />

            {[0, 1].map((rIdx) => {
              const p = ((localFrame * 0.045 + rIdx * 0.5) % 1 + 1) % 1;
              return (
                <path
                  key={`horn-${rIdx}`}
                  d={`M ${-182 - p * 85} ${26 - p * 30} Q ${-205 - p * 95} 55 ${-182 - p * 85} ${84 + p * 30}`}
                  fill="none"
                  stroke="#FB7185"
                  strokeWidth={Math.max(2, 6.5 - p * 4)}
                  strokeLinecap="round"
                  opacity={(1 - p) * (calmLocked ? 0.25 : 0.85)}
                />
              );
            })}
          </g>
        </g>

        {/* 3. CAFÉ TERRACE STONE CURB, HEDGE PLANTERS & WROUGHT-IRON RAILING (Clear spatial separation!) */}
        <g>
          {/* Low greenery hedge separating street from café patio */}
          <rect x={165} y={918} width={955} height={44} fill="#14532D" />
          {[220, 310, 405, 505, 610, 720, 830, 940].map((hx, hi) => (
            <circle key={`hdg-${hi}`} cx={hx} cy={918} r={28 + (hi % 2) * 6} fill={hi % 2 === 0 ? '#166534' : '#15803D'} />
          ))}
          {/* Wrought-iron terrace railing & stone planter wall */}
          <rect x={165} y={934} width={955} height={38} fill="#312061" />
          <line x1={165} y1={934} x2={1120} y2={934} stroke="#7C3AED" strokeWidth={5} />
          {[240, 360, 480, 600, 720, 840, 960].map((px, pi) => (
            <line key={`post-${pi}`} x1={px} y1={890} x2={px} y2={934} stroke="#4C1D95" strokeWidth={6} />
          ))}
          <line x1={165} y1={892} x2={1120} y2={892} stroke="#5B21B6" strokeWidth={6} />
        </g>

        {/* 4. FOREGROUND CAFÉ PATIO FLOOR */}
        <g>
          <rect x={-40} y={970} width={1160} height={970} fill="#1B1345" />
          <line x1={-40} y1={970} x2={1120} y2={970} stroke="#6D28D9" strokeWidth={6} />
          {[140, 330, 520, 710, 900].map((tx, i) => (
            <line key={`tile-${i}`} x1={tx} y1={970} x2={tx + (tx - 520) * 0.42} y2={1520} stroke="#3B2578" strokeWidth={3} opacity={0.38} />
          ))}
        </g>

        {/* 5. ARCHITECTURAL BISTRO FAÇADE, ARCHED WINDOW, STRING LIGHTS & WALL AC */}
        <g>
          <rect x={-40} y={455} width={220} height={595} fill="#311C5E" />
          <rect x={164} y={455} width={18} height={595} fill="#4C2A85" />
          <path d="M 18 1030 L 18 875 A 58 58 0 0 1 134 875 L 134 1030 Z" fill="#F59E0B" opacity={0.26} />
          <path d="M 28 1030 L 28 880 A 48 48 0 0 1 124 880 L 124 1030 Z" fill="#FDE68A" opacity={0.55} />
          <line x1={76} y1={832} x2={76} y2={1030} stroke="#311C5E" strokeWidth={7} />
          <line x1={26} y1={920} x2={126} y2={920} stroke="#311C5E" strokeWidth={7} />

          {/* Hanging warm bistro string lights */}
          <path d="M 182 505 Q 520 578 960 508" fill="none" stroke="#1E1B4B" strokeWidth={3.5} opacity={0.7} />
          {[285, 395, 515, 635, 755, 865].map((lx, i) => {
            const ly = 530 + Math.sin(((lx - 182) / 778) * Math.PI) * 32;
            return (
              <g key={`bulb-${i}`} transform={`translate(${lx}, ${ly})`}>
                <circle cx={0} cy={0} r={14} fill="#FDE68A" opacity={0.24} />
                <circle cx={0} cy={0} r={6} fill="#FEF08A" />
              </g>
            );
          })}

          {/* Scalloped 3D-shaded café awning */}
          <g transform="translate(0, 455)">
            {[0, 1, 2, 3, 4].map((idx) => (
              <g key={`awn-${idx}`}>
                <path
                  d={`M ${idx * 84} 0 L ${(idx + 1) * 84} 0 L ${(idx + 1) * 84} 42 Q ${idx * 84 + 42} 64 ${idx * 84} 42 Z`}
                  fill={idx % 2 === 0 ? '#BE123C' : '#FEF3C7'}
                />
                <path
                  d={`M ${idx * 84} 36 L ${(idx + 1) * 84} 36 L ${(idx + 1) * 84} 42 Q ${idx * 84 + 42} 64 ${idx * 84} 42 Z`}
                  fill="#0F172A"
                  opacity={0.18}
                />
              </g>
            ))}
          </g>

          {/* Wall-mounted outdoor AC unit */}
          <g transform="translate(86, 695)">
            <rect x={-68} y={-48} width={136} height={96} rx={14} fill="#CBD5E1" />
            <rect x={12} y={-48} width={56} height={96} rx={14} fill="#94A3B8" />
            <circle cx={-16} cy={0} r={34} fill="#1E293B" stroke="#64748B" strokeWidth={5} />
            <g transform={`translate(-16, 0) rotate(${fanRot})`}>
              <rect x={-26} y={-5} width={52} height={10} rx={5} fill="#94A3B8" />
              <rect x={-5} y={-26} width={10} height={52} rx={5} fill="#94A3B8" />
              <circle cx={0} cy={0} r={7} fill="#FACC15" />
            </g>
            {[0, 1].map((vi) => {
              const p = ((localFrame * 0.055 + vi * 0.5) % 1 + 1) % 1;
              return (
                <path
                  key={`acw-${vi}`}
                  d={`M ${74 + p * 80} ${-28 - p * 16} Q ${90 + p * 90} 0 ${74 + p * 80} ${28 + p * 16}`}
                  fill="none"
                  stroke="#FB923C"
                  strokeWidth={5.5 * (1 - p) + 1.5}
                  strokeLinecap="round"
                  opacity={(1 - p) * (calmLocked ? 0.25 : 0.85)}
                />
              );
            })}
          </g>
        </g>

        {/* 6. EXPANDING TURQUOISE QUIET OASIS */}
        {oasisR > 4 ? (
          <g>
            <SteppedHalo cx={515} cy={1025} rx={oasisR * 1.05} ry={oasisR * 0.92} color="#2EE6A6" innerColor="#5EEAD4" opacity={calmLocked ? 0.78 : 0.56} />
            <circle cx={515} cy={1025} r={oasisR} fill="#0A3B4C" fillOpacity={calmLocked ? 0.36 : 0.22} stroke="#2EE6A6" strokeWidth={calmLocked ? 6 : 9} />
            {!calmLocked ? (
              <circle cx={515} cy={1025} r={Math.max(12, oasisR - 22)} fill="none" stroke="#FEF08A" strokeWidth={4.5} strokeDasharray="24 16" opacity={0.76} />
            ) : null}
          </g>
        ) : null}

        {/* 7. SMOOTH SINUSOIDAL SOUND-VS-SOUND WAVE DUEL (Zero clumsy zigzags!) */}
        {insideNoiseOp > 0.03 ? (
          <g opacity={insideNoiseOp}>
            <path
              d={buildSmoothWavePath(190, 445, 950, 26 * insideNoiseOp, 2.8, localFrame * 0.36, false)}
              fill="none"
              stroke="#FB7185"
              strokeWidth={7}
              strokeLinecap="round"
            />
            {localFrame >= 58 ? (
              <path
                d={buildSmoothWavePath(
                  190,
                  445,
                  950,
                  26 * insideNoiseOp * interpolate(localFrame, [58, 92], [0, 1], clampOpts),
                  2.8,
                  localFrame * 0.36,
                  true,
                )}
                fill="none"
                stroke="#2EE6A6"
                strokeWidth={7}
                strokeLinecap="round"
              />
            ) : null}
          </g>
        ) : null}

        {/* 8. PROTAGONIST SEATED ON BISTRO CHAIR BEHIND WAIST-LEVEL CAFÉ TABLE */}
        <g>
          <KurzgesagtListener
            x={515}
            y={1028}
            scale={1.02}
            facing="right"
            pose="seated"
            mood={calmLocked ? 'peaceful' : localFrame >= 64 ? 'curious' : 'stressed'}
            jacketColor="#0EA5E9"
            jacketShade="#0369A1"
            wearingBud={localFrame >= 46}
            handUpToEar={localFrame >= 44 && localFrame <= 88 ? clamp(budPutP, 0, 1) : 0}
            frame={localFrame}
          />

          <g transform="translate(515, 1212)">
            <ellipse cx={0} cy={136} rx={118} ry={22} fill="#090621" opacity={0.55} />
            <rect x={-14} y={14} width={28} height={126} fill="#1E293B" />
            <path d="M -78 140 Q 0 112 78 140" fill="none" stroke="#334155" strokeWidth={12} strokeLinecap="round" />
            <ellipse cx={0} cy={12} rx={224} ry={38} fill="#78350F" />
            <ellipse cx={0} cy={0} rx={224} ry={36} fill="#B45309" stroke="#FDBA74" strokeWidth={3} />
            <g transform="translate(-116, -16)">
              <path d="M -15 -6 L 15 -6 L 11 16 L -11 16 Z" fill="#E11D48" />
              <circle cx={0} cy={-14} r={13} fill="#10B981" />
              <circle cx={-10} cy={-8} r={8.5} fill="#34D399" />
              <circle cx={10} cy={-8} r={8.5} fill="#059669" />
            </g>
            <g transform="translate(106, -16)">
              <ellipse cx={0} cy={16} rx={26} ry={8} fill="#E2E8F0" />
              <path d="M 18 -14 C 34 -14 34 8 18 8" fill="none" stroke="#EA580C" strokeWidth={6} strokeLinecap="round" />
              <rect x={-18} y={-24} width={36} height={38} rx={9} fill="#F97316" />
              <ellipse cx={0} cy={-24} rx={18} ry={6} fill="#FFEDD5" />
              <path
                d={`M -5 -36 Q ${-12 + Math.sin(steamPhase) * 6} -54 -4 -70`}
                fill="none"
                stroke="#FDE68A"
                strokeWidth={3.5}
                strokeLinecap="round"
                opacity={0.55}
              />
            </g>
          </g>
        </g>

        {/* 9. MACRO CALLOUT LOUPE WITH REAL R50i NC EARBUD */}
        {localFrame >= 50 ? (
          <g transform={`translate(755, 625) scale(${clamp(budPutP, 0, 1.04)})`}>
            <line x1={-78} y1={68} x2={-268} y2={334} stroke="#2EE6A6" strokeWidth={4} strokeDasharray="10 10" opacity={0.78} />
            <circle cx={0} cy={8} r={92} fill="#08122E" opacity={0.62} />
            <circle cx={0} cy={0} r={92} fill="#0E294B" stroke="#2EE6A6" strokeWidth={5.5} />
            <KurzgesagtR50iBud x={4} y={-6} scale={0.44} rotate={-10} frame={localFrame} accentGlow="#2EE6A6" stipplePrefix="v5S1" />
          </g>
        ) : null}

        <PopBurst x={515} y={1025} localFrame={localFrame - KEY_FRAMES.s1Collide} color="#2EE6A6" secondary="#FEF08A" radius={235} rays={12} />

        <KurzgesagtHeadline
          text={calmLocked ? 'سکوت با خودِ صدا!' : 'صدا، صدا رو می‌خوره؟'}
          subText={calmLocked ? 'شلوغی خیابون، بیرونِ حباب موند' : 'رازِ حذف نویزِ فعال (ANC)'}
          size={72}
          y={336}
        />
      </svg>
    </AncV5WorldStage>
  );
};

/**
 * Scene 2 (150..390f): Inside the Earbud's 30° Isometric Sound Factory!
 * Fixes from Visual Audit:
 * - Eliminated ALL overlapping Persian labels! Three well-spaced architectural callouts float cleanly
 *   at y=560 (`x=215`, `x=510`, `x=805`) with crisp dashed leader lines down to each station!
 * - Replaced boxy Lego wave cubes with TRUE 3D extruded curved sinusoidal wave crests (+) & inverted valleys (−)!
 * - Added a crisp mini 2D phase-cancellation equation strip below the factory so the physics is instant!
 */
const Scene2MicroFactory: React.FC<{ localFrame: number; fps: number }> = ({ localFrame, fps }) => {
  const ox = 515;
  const oy = 965;

  const isPhase2B = localFrame >= 120;
  const isPhase2C = localFrame >= 150;

  const stampSlam = interpolate(localFrame, [120, 127, 136, 146], [0, 1, 1, 0.25], clampOpts);
  const stampZ = interpolate(stampSlam, [0, 1], [110, 26], clampOpts);
  const stampShake = localFrame >= 126 && localFrame <= 136 ? (136 - localFrame) * 0.85 : 0;

  const collideP = interpolate(localFrame, [154, 222], [0, 1], {
    ...clampOpts,
    easing: Easing.inOut(Easing.cubic),
  });
  const cancelled = localFrame >= 225;
  const cancelPop = spring({ frame: Math.max(0, localFrame - 225), fps, config: { damping: 9, stiffness: 200 } });

  const intakePhase = (localFrame * 0.026) % 1;
  const intakeU = interpolate(intakePhase, [0, 1], [-228, -58]);

  const crestZ = interpolate(collideP, [0, 1], [86, 20]);
  const valleyZ = interpolate(collideP, [0, 1], [16, 20]);
  const [colCenterX, colCenterY] = isoPt(155, 8, 56, ox, oy);

  const camScale = 1.02 + interpolate(localFrame, [0, S2_DUR], [0, 0.035], clampOpts);

  // Leader anchor points on the 3D isometric diorama
  const micAnchor = isoPt(-170, -40, 88, ox, oy);
  const invAnchor = isoPt(4, -36, 206, ox, oy);
  const colAnchor = isoPt(155, 8, 92, ox, oy);

  return (
    <AncV5WorldStage motif="microFactory" frame={localFrame + 150} cameraScale={camScale} shake={stampShake}>
      <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, overflow: 'visible' }}>
        <KurzgesagtV5Defs prefix="v5S2" />

        {/* 1. THREE CLEAN NON-OVERLAPPING ARCHITECTURAL CALLOUTS WITH DASHED LEADER LINES */}
        <g>
          {/* Left: Intake Mic */}
          <line x1={210} y1={585} x2={micAnchor[0]} y2={micAnchor[1]} stroke="#FDA4AF" strokeWidth={3} strokeDasharray="8 8" opacity={0.68} />
          <circle cx={micAnchor[0]} cy={micAnchor[1]} r={6} fill="#FDA4AF" />
          <text
            x={210}
            y={565}
            textAnchor="middle"
            fontFamily={DEFAULT_FONT_FAMILY}
            fontSize={28}
            fontWeight={900}
            fill="#FDA4AF"
            direction="rtl"
            style={{ filter: 'drop-shadow(0 3px 0 rgba(7, 13, 38, 0.96))' }}
          >
            ۱. میکروفونِ نویز
          </text>

          {/* Center: 180° Phase Inverter */}
          <line x1={515} y1={585} x2={invAnchor[0]} y2={invAnchor[1]} stroke="#FEF08A" strokeWidth={3} strokeDasharray="8 8" opacity={0.72} />
          <circle cx={invAnchor[0]} cy={invAnchor[1]} r={6} fill="#FEF08A" />
          <text
            x={515}
            y={565}
            textAnchor="middle"
            fontFamily={DEFAULT_FONT_FAMILY}
            fontSize={28}
            fontWeight={900}
            fill={isPhase2B ? '#5EEAD4' : '#FEF08A'}
            direction="rtl"
            style={{ filter: 'drop-shadow(0 3px 0 rgba(7, 13, 38, 0.96))' }}
          >
            ۲. وارونه‌ساز ۱۸۰°
          </text>

          {/* Right: Cancellation Chamber */}
          <line x1={812} y1={585} x2={colAnchor[0]} y2={colAnchor[1]} stroke="#5EEAD4" strokeWidth={3} strokeDasharray="8 8" opacity={0.68} />
          <circle cx={colAnchor[0]} cy={colAnchor[1]} r={6} fill="#5EEAD4" />
          <text
            x={812}
            y={565}
            textAnchor="middle"
            fontFamily={DEFAULT_FONT_FAMILY}
            fontSize={28}
            fontWeight={900}
            fill="#5EEAD4"
            direction="rtl"
            style={{ filter: 'drop-shadow(0 3px 0 rgba(7, 13, 38, 0.96))' }}
          >
            ۳. برخورد و سکوت
          </text>
        </g>

        {/* 2. FLOATING 30° ISOMETRIC EARBUD MICRO-FACTORY PLATFORM */}
        <g>
          <polygon
            points={isoPts([
              isoPt(-265, -155, -80, ox, oy),
              isoPt(265, -155, -80, ox, oy),
              isoPt(265, 155, -80, ox, oy),
              isoPt(-265, 155, -80, ox, oy),
            ])}
            fill="#040A24"
            opacity={0.58}
          />
          <IsoBlock u0={-260} v0={-150} du={520} dv={300} z0={-48} h={48} ox={ox} oy={oy} top="#132F5C" left="#0C2145" right="#071530" topRim="#38BDF8" />
          <polygon points={isoPts([isoPt(-245, -130, 1, ox, oy), isoPt(-80, -130, 1, ox, oy), isoPt(-80, 130, 1, ox, oy), isoPt(-245, 130, 1, ox, oy)])} fill="#1D265E" />
          <polygon points={isoPts([isoPt(-70, -130, 1, ox, oy), isoPt(75, -130, 1, ox, oy), isoPt(75, 130, 1, ox, oy), isoPt(-70, 130, 1, ox, oy)])} fill="#3B1A6B" />
          <polygon points={isoPts([isoPt(85, -130, 1, ox, oy), isoPt(245, -130, 1, ox, oy), isoPt(245, 130, 1, ox, oy), isoPt(85, 130, 1, ox, oy)])} fill="#0B4A59" />

          {/* Conveyor belt */}
          <IsoBlock u0={-230} v0={-26} du={455} dv={72} z0={1} h={14} ox={ox} oy={oy} top="#0F172A" left="#1E293B" right="#090F1F" topRim="#64748B" />
          {[-195, -145, -95, -45, 5, 55, 105, 155, 200].map((cu, idx) => {
            const shift = (localFrame * 2.2) % 45;
            const p0 = isoPt(cu + (shift - 22) * 0.4, -22, 16, ox, oy);
            const p1 = isoPt(cu + (shift - 22) * 0.4, 42, 16, ox, oy);
            return <line key={`conv-${idx}`} x1={p0[0]} y1={p0[1]} x2={p1[0]} y2={p1[1]} stroke="#38BDF8" strokeWidth={3} opacity={0.45} />;
          })}
        </g>

        {/* 3. TRUE 30° ISOMETRIC NOISE SOURCES (AC UNIT + STREET CAR) & MIC GATE */}
        <g>
          <IsoBlock u0={-240} v0={-122} du={64} dv={48} z0={1} h={58} ox={ox} oy={oy} top="#E2E8F0" left="#94A3B8" right="#64748B" topRim="#FFFFFF" />
          <g transform={`translate(${isoPt(-208, -74, 30, ox, oy)[0]}, ${isoPt(-208, -74, 30, ox, oy)[1]})`}>
            <ellipse cx={0} cy={0} rx={18} ry={16} fill="#1E293B" />
            <g transform={`rotate(${localFrame * 14})`}>
              <line x1={-12} y1={0} x2={12} y2={0} stroke="#FACC15" strokeWidth={4} strokeLinecap="round" />
              <line x1={0} y1={-12} x2={0} y2={12} stroke="#FACC15" strokeWidth={4} strokeLinecap="round" />
            </g>
          </g>
          <IsoBlock u0={-236} v0={68} du={66} dv={42} z0={4} h={22} ox={ox} oy={oy} top="#FB7185" left="#E11D48" right="#9F1239" topRim="#FECDD3" />
          <IsoBlock u0={-222} v0={74} du={36} dv={30} z0={26} h={16} ox={ox} oy={oy} top="#BAE6FD" left="#38BDF8" right="#0284C7" />
          <IsoBlock u0={-168} v0={-42} du={34} dv={102} z0={16} h={74} ox={ox} oy={oy} top="#FACC15" left="#D97706" right="#92400E" topRim="#FEF08A" />
        </g>

        {/* TRUE 3D EXTRUDED CURVED SINE-CREST WAVE GLIDING INTO THE INVERTER */}
        {!isPhase2C ? <IsoCurvedWavePiece u={intakeU} v={-8} z={16} kind="crest" ox={ox} oy={oy} /> : null}

        {/* 4. CENTRAL PHASE-INVERTER STAMP PRESS */}
        <g>
          <IsoBlock u0={-48} v0={-86} du={24} dv={24} z0={15} h={160} ox={ox} oy={oy} top="#A855F7" left="#7E22CE" right="#581C87" />
          <IsoBlock u0={36} v0={-86} du={24} dv={24} z0={15} h={160} ox={ox} oy={oy} top="#A855F7" left="#7E22CE" right="#581C87" />
          <IsoBlock u0={-58} v0={-92} du={126} dv={116} z0={174} h={32} ox={ox} oy={oy} top="#F59E0B" left="#D97706" right="#B45309" topRim="#FEF08A" />
          <IsoBlock
            u0={-32}
            v0={-34}
            du={74}
            dv={84}
            z0={stampZ}
            h={40}
            ox={ox}
            oy={oy}
            top={isPhase2B ? '#2EE6A6' : '#C084FC'}
            left={isPhase2B ? '#10B981' : '#9333EA'}
            right={isPhase2B ? '#047857' : '#6B21A8'}
            topRim="#FEF08A"
          />
        </g>

        <PopBurst
          x={isoPt(4, 10, 48, ox, oy)[0]}
          y={isoPt(4, 10, 48, ox, oy)[1]}
          localFrame={localFrame - 127}
          color="#2EE6A6"
          secondary="#FEF08A"
          radius={165}
          rays={12}
        />

        {/* 5. RIGHT COLLISION CHAMBER: CURVED CREST (+) DROPPING INTO CURVED VALLEY (−)! */}
        {isPhase2C && !cancelled ? (
          <g>
            <ellipse cx={colCenterX} cy={colCenterY + 34} rx={70} ry={24} fill="none" stroke="#5EEAD4" strokeWidth={3.5} strokeDasharray="10 8" opacity={0.65} />
            <IsoCurvedWavePiece u={116} v={-8} z={valleyZ} kind="valley" ox={ox} oy={oy} />
            <IsoCurvedWavePiece u={116} v={-8} z={crestZ} kind="crest" ox={ox} oy={oy} />
          </g>
        ) : null}

        {cancelled ? (
          <g transform={`translate(${colCenterX}, ${colCenterY}) scale(${clamp(cancelPop, 0, 1.08)})`}>
            <SteppedHalo cx={0} cy={0} rx={110} color="#2EE6A6" innerColor="#FEF08A" opacity={0.68} />
            <line x1={-76} y1={0} x2={76} y2={0} stroke="#5EEAD4" strokeWidth={10} strokeLinecap="round" />
            <circle cx={0} cy={0} r={14} fill="#FEF08A" />
            <text
              x={0}
              y={-42}
              textAnchor="middle"
              fontFamily={DEFAULT_FONT_FAMILY}
              fontSize={38}
              fontWeight={900}
              fill="#FEF08A"
              direction="rtl"
              style={{ filter: 'drop-shadow(0 4px 0 rgba(4, 24, 38, 0.96))' }}
            >
              محو شد!
            </text>
          </g>
        ) : null}

        <PopBurst x={colCenterX} y={colCenterY} localFrame={localFrame - 225} color="#2EE6A6" secondary="#FEF08A" radius={200} rays={14} />

        {/* 6. LIVE 2D PHYSICS WAVE-INVERSION STRIP (Instant visual comprehension of + wave vs − wave!) */}
        <g transform="translate(510, 1218)">
          <line x1={-310} y1={0} x2={310} y2={0} stroke="#38BDF8" strokeWidth={2.5} strokeDasharray="8 8" opacity={0.4} />
          {!cancelled ? (
            <g>
              <path
                d={buildSmoothWavePath(-290, 290, 0, isPhase2C ? 34 * (1 - collideP * 0.85) : 34, 3, localFrame * 0.25, false)}
                fill="none"
                stroke="#FB7185"
                strokeWidth={7}
                strokeLinecap="round"
              />
              {isPhase2B ? (
                <path
                  d={buildSmoothWavePath(-290, 290, 0, isPhase2C ? 34 * (1 - collideP * 0.85) : 34, 3, localFrame * 0.25, true)}
                  fill="none"
                  stroke="#2EE6A6"
                  strokeWidth={7}
                  strokeLinecap="round"
                />
              ) : null}
            </g>
          ) : (
            <line x1={-290} y1={0} x2={290} y2={0} stroke="#5EEAD4" strokeWidth={8} strokeLinecap="round" />
          )}

          <text
            x={0}
            y={74}
            textAnchor="middle"
            fontFamily={DEFAULT_FONT_FAMILY}
            fontSize={32}
            fontWeight={900}
            fill={cancelled ? '#5EEAD4' : isPhase2B ? '#FEF08A' : '#FDA4AF'}
            direction="rtl"
            style={{ filter: 'drop-shadow(0 4px 0 rgba(7, 13, 38, 0.95))' }}
          >
            {cancelled
              ? 'قله‌ی (+) + دره‌ی (−) = خطِ صافِ سکوت!'
              : isPhase2B
                ? 'ساختِ موجِ دقیقاً برعکس (۱۸۰ درجه)'
                : 'میکروفون ریز، موجِ نویزِ محیط رو می‌گیره'}
          </text>
        </g>

        <KurzgesagtHeadline
          text={isPhase2C ? 'برخورد و محو شدن' : isPhase2B ? 'ساختِ دقیقاً برعکس' : 'کارخانه‌ی ضدِ صدا'}
          subText={isPhase2C ? 'تداخل ویرانگرِ دو موج هم‌قد' : isPhase2B ? 'وارونه‌سازیِ آنی در چیپ' : 'داخلِ هندزفری چه خبر است؟'}
          size={72}
          y={336}
        />
      </svg>
    </AncV5WorldStage>
  );
};

export const Act1HookAndFactory: React.FC = () => {
  const local = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (local < S1_DUR) {
    return <Scene1TwilightCafe localFrame={local} fps={fps} />;
  }
  return <Scene2MicroFactory localFrame={local - S1_DUR} fps={fps} />;
};
