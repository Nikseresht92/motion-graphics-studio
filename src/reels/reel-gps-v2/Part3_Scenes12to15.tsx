import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_FONT_FAMILY, clamp } from '../../engine';
import {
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

// Geometrically exact symmetric trilateration coordinates (R = 235)
const R = 235;
const SAT1 = { x: 354, y: 374 };
const SAT2 = { x: 686, y: 374 };
const SAT3 = { x: 354, y: 706 };
const SAT4 = { x: 765, y: 735 };
const TARGET = { x: 520, y: 540 };
const FALSE_PT = { x: 520, y: 208 };
const RING_CIRCUMFERENCE = 2 * Math.PI * R;

/**
 * Part 3: Scenes 12–15 (Global frames CUES.scene12Start=1591 .. CUES.scene16Start=2296)
 * Seamless 4-Scene Progressive Geometric Trilateration on a Kurzgesagt Top-Down Map:
 * - Scene 12 (1591..1748): Sat 1 draws amber ring + wandering blue dot "?" on perimeter
 * - Scene 13 (1748..1878): Sat 2 draws golden ring -> narrows to 2 pulsing candidate intersections
 * - Scene 14 (1878..2061): Sat 3 draws turquoise ring -> false point shatters, exact TARGET locks!
 * - Scene 15 (2061..2296): Sat 4 syncs clock error (±180m -> ±3m) & reveals 3D Altitude needle!
 */
export const Part3_Scenes12to15: React.FC = () => {
  const localPartFrame = useCurrentFrame();
  const globalFrame = CUES.scene12Start + localPartFrame;
  const { fps } = useVideoConfig();

  const isS12 = globalFrame < CUES.scene13Start;
  const isS13 = globalFrame >= CUES.scene13Start && globalFrame < CUES.scene14Start;
  const isS14 = globalFrame >= CUES.scene14Start && globalFrame < CUES.scene15Start;
  const isS15 = globalFrame >= CUES.scene15Start;

  const s12Local = Math.max(0, globalFrame - CUES.scene12Start);
  const s13Local = Math.max(0, globalFrame - CUES.scene13Start);
  const s14Local = Math.max(0, globalFrame - CUES.scene14Start);
  const s15Local = Math.max(0, globalFrame - CUES.scene15Start);

  // Progressive Satellite Entrance & Ring Sweep Springs
  const sat1Pop = spring({ frame: s12Local, fps, config: { damping: 12, stiffness: 170 } });
  const ring1Draw = interpolate(s12Local, [8, 42], [0, 1], { ...clampOpts, easing: Easing.out(Easing.cubic) });

  const sat2Pop =
    globalFrame >= CUES.scene13Start
      ? spring({ frame: s13Local, fps, config: { damping: 12, stiffness: 170 } })
      : 0;
  const ring2Draw =
    globalFrame >= CUES.scene13Start
      ? interpolate(s13Local, [6, 38], [0, 1], { ...clampOpts, easing: Easing.out(Easing.cubic) })
      : 0;

  const sat3Pop =
    globalFrame >= CUES.scene14Start
      ? spring({ frame: s14Local, fps, config: { damping: 12, stiffness: 170 } })
      : 0;
  const ring3Draw =
    globalFrame >= CUES.scene14Start
      ? interpolate(s14Local, [4, 34], [0, 1], { ...clampOpts, easing: Easing.out(Easing.cubic) })
      : 0;

  const lockLocal = globalFrame - CUES.s14LockImpact;
  const isLocked = globalFrame >= CUES.s14LockImpact;
  const lockPop = isLocked
    ? spring({ frame: lockLocal, fps, config: { damping: 10, stiffness: 200 } })
    : 0;

  const sat4Pop =
    globalFrame >= CUES.scene15Start
      ? spring({ frame: s15Local, fps, config: { damping: 12, stiffness: 175 } })
      : 0;

  const precisionLocal = globalFrame - CUES.s15PrecisionOk;
  const precisionProg =
    globalFrame >= CUES.s15PrecisionOk
      ? interpolate(precisionLocal, [0, 42], [0, 1], { ...clampOpts, easing: Easing.out(Easing.cubic) })
      : 0;
  const errorMeters = Math.round(interpolate(precisionProg, [0, 1], [180, 3]));
  const errorRadius = interpolate(precisionProg, [0, 1], [112, 24]);

  // Wandering dot angle around Sat 1 during Scene 12
  const wanderAngle = s12Local * 0.055;
  const wanderX = SAT1.x + Math.cos(wanderAngle) * R;
  const wanderY = SAT1.y + Math.sin(wanderAngle) * R;

  // Dynamic subtle camera framing shift across the 4 trilateration beats
  const stageScale = isS15
    ? interpolate(s15Local, [0, 26], [1.02, 0.94], { ...clampOpts, easing: Easing.out(Easing.cubic) })
    : isS14
      ? interpolate(s14Local, [0, 34], [0.98, 1.03], { ...clampOpts, easing: Easing.out(Easing.cubic) })
      : 0.98;

  const stageShiftY = isS15 ? -36 : 0;

  return (
    <svg viewBox="0 0 1080 1075" style={stageStyle}>
      <KurzgesagtGpsPatterns prefix="gpsP3" />
      <KurzgesagtGpsBackdrop localFrame={localPartFrame} theme="radar" />
      <KurzgesagtGpsStarfield localFrame={localPartFrame} showComet={false} opacity={0.45} />

      <g transform={`translate(540, ${525 + stageShiftY}) scale(${stageScale}) translate(-540, -525)`}>
        {/* Stylized Flat Top-Down Kurzgesagt Map Disk */}
        <g transform="translate(540, 520)">
          <circle cx={0} cy={14} r={435} fill="#04192E" />
          <circle cx={0} cy={0} r={435} fill="#0A3459" />
          <circle cx={0} cy={0} r={410} fill="#0D426E" />
          {/* Stylized flat continents/terrain patches */}
          <path d="M -290 -160 Q -140 -260 -20 -180 Q 85 -90 -40 30 Q -190 95 -290 -40 Z" fill="#0F766E" opacity={0.55} />
          <path d="M 110 -120 Q 260 -150 325 20 Q 250 165 120 120 Q 55 30 110 -120 Z" fill="#115E59" opacity={0.55} />
          <path d="M -180 175 Q -40 135 90 240 Q -20 355 -170 300 Z" fill="#0F766E" opacity={0.5} />
          {/* Subtle latitude/longitude radar lines */}
          <circle cx={0} cy={0} r={280} fill="none" stroke="#38BDF8" strokeWidth={2.5} strokeDasharray="10 14" opacity={0.28} />
          <circle cx={0} cy={0} r={140} fill="none" stroke="#38BDF8" strokeWidth={2.5} strokeDasharray="10 14" opacity={0.28} />
          <line x1={-410} y1={0} x2={410} y2={0} stroke="#38BDF8" strokeWidth={2} opacity={0.22} />
          <line x1={0} y1={-410} x2={0} y2={410} stroke="#38BDF8" strokeWidth={2} opacity={0.22} />
        </g>

        {/* ---- RING 1 (AMBER): Satellite 1 Distance Circle ---- */}
        <circle
          cx={SAT1.x}
          cy={SAT1.y}
          r={R}
          fill="#F59E0B"
          fillOpacity={isS12 ? 0.14 : 0.06}
          stroke="#F59E0B"
          strokeWidth={isS12 ? 10 : 7}
          strokeDasharray={`${ring1Draw * RING_CIRCUMFERENCE} ${RING_CIRCUMFERENCE}`}
          strokeLinecap="round"
        />

        {/* ---- RING 2 (GOLD): Satellite 2 Distance Circle ---- */}
        {globalFrame >= CUES.scene13Start ? (
          <circle
            cx={SAT2.x}
            cy={SAT2.y}
            r={R}
            fill="#FACC15"
            fillOpacity={isS13 ? 0.14 : 0.06}
            stroke="#FACC15"
            strokeWidth={isS13 ? 10 : 7}
            strokeDasharray={`${ring2Draw * RING_CIRCUMFERENCE} ${RING_CIRCUMFERENCE}`}
            strokeLinecap="round"
          />
        ) : null}

        {/* ---- RING 3 (TURQUOISE): Satellite 3 Distance Circle ---- */}
        {globalFrame >= CUES.scene14Start ? (
          <circle
            cx={SAT3.x}
            cy={SAT3.y}
            r={R}
            fill="#2DD4BF"
            fillOpacity={isS14 ? 0.14 : 0.06}
            stroke="#2DD4BF"
            strokeWidth={isS14 ? 10 : 7}
            strokeDasharray={`${ring3Draw * RING_CIRCUMFERENCE} ${RING_CIRCUMFERENCE}`}
            strokeLinecap="round"
          />
        ) : null}

        {/* ---- SCENE 12: Wandering Uncertain Dot on Ring 1 ---- */}
        {isS12 && ring1Draw > 0.4 ? (
          <g transform={`translate(${wanderX}, ${wanderY})`}>
            <circle cx={0} cy={0} r={28} fill="#38BDF8" opacity={0.3} />
            <circle cx={0} cy={0} r={18} fill="#38BDF8" />
            <circle cx={0} cy={0} r={8} fill="#FFFFFF" />
            <g transform="translate(0, -46)">
              <rect x={-30} y={-24} width={60} height={44} rx={14} fill="#FACC15" />
              <text x={0} y={9} textAnchor="middle" fontFamily={DEFAULT_FONT_FAMILY} fontSize={30} fontWeight={900} fill="#1E1046">
                ؟
              </text>
            </g>
          </g>
        ) : null}

        {/* ---- SCENE 13 & EARLY SCENE 14: 2 Candidate Intersection Points ---- */}
        {globalFrame >= CUES.scene13Start + 18 && !isLocked ? (
          <g>
            {/* Dashed vertical jump indicator between the 2 candidates */}
            <line
              x1={FALSE_PT.x}
              y1={FALSE_PT.y + 28}
              x2={TARGET.x}
              y2={TARGET.y - 28}
              stroke="#FEF08A"
              strokeWidth={4}
              strokeDasharray="10 12"
              opacity={0.72}
            />
            {[
              { pt: FALSE_PT, label: 'احتمال ۱' },
              { pt: TARGET, label: 'احتمال ۲' },
            ].map((cand, idx) => {
              const pulse = 1 + 0.18 * Math.sin(localPartFrame * 0.22 + idx * Math.PI);
              return (
                <g key={`cand-${idx}`} transform={`translate(${cand.pt.x}, ${cand.pt.y})`}>
                  <circle cx={0} cy={0} r={26 * pulse} fill="#FACC15" opacity={0.35} />
                  <circle cx={0} cy={0} r={16} fill="#FFFFFF" />
                  <circle cx={0} cy={0} r={10} fill="#F59E0B" />
                  <g transform={`translate(98, ${idx === 0 ? -8 : 10})`}>
                    <rect x={-64} y={-22} width={128} height={44} rx={14} fill="#0F172A" />
                    <text x={0} y={8} textAnchor="middle" fontFamily={DEFAULT_FONT_FAMILY} fontSize={22} fontWeight={800} fill="#FEF08A" direction="rtl">
                      {cand.label}
                    </text>
                  </g>
                </g>
              );
            })}
          </g>
        ) : null}

        {/* ---- SCENE 14: Shattering False Intersection Point when Sat 3 Locks ---- */}
        {isLocked && lockLocal < 55 ? (
          <g transform={`translate(${FALSE_PT.x}, ${FALSE_PT.y})`}>
            <g opacity={interpolate(lockLocal, [0, 28, 55], [1, 0.85, 0], clampOpts)}>
              <line x1={-26} y1={-26} x2={26} y2={26} stroke="#FF4D6D" strokeWidth={11} strokeLinecap="round" />
              <line x1={26} y1={-26} x2={-26} y2={26} stroke="#FF4D6D" strokeWidth={11} strokeLinecap="round" />
            </g>
            <KurzgesagtPopBurst x={0} y={0} localFrame={lockLocal} color="#FF4D6D" secondaryColor="#FACC15" radius={95} count={6} />
          </g>
        ) : null}

        {/* ---- SCENE 14 & 15: LOCKED EXACT TARGET PIN ---- */}
        {isLocked ? (
          <g transform={`translate(${TARGET.x}, ${TARGET.y})`}>
            {/* Scene 15 Uncertainty Halo shrinking from ±180m -> ±3m */}
            {isS15 ? (
              <g>
                <circle
                  cx={0}
                  cy={0}
                  r={errorRadius}
                  fill={precisionProg > 0.7 ? '#34D399' : '#FB7185'}
                  fillOpacity={0.22}
                  stroke={precisionProg > 0.7 ? '#34D399' : '#FB7185'}
                  strokeWidth={6}
                  strokeDasharray="14 10"
                />
              </g>
            ) : (
              <KurzgesagtSteppedHalo cx={0} cy={0} rx={96} ry={96} color="#2DD4BF" accentColor="#38BDF8" />
            )}

            {/* Celebratory Blue/Emerald GPS Lock Orb */}
            <g transform={`scale(${clamp(lockPop, 0, 1.15)})`}>
              <circle cx={0} cy={0} r={34} fill="#FFFFFF" />
              <circle cx={0} cy={0} r={25} fill="#0EA5E9" />
              <circle cx={0} cy={0} r={11} fill="#FEF08A" />
            </g>

            {/* Scene 14 Label: "اینجایی!" */}
            {isS14 ? (
              <g transform={`translate(0, -68) scale(${clamp(lockPop, 0, 1)})`}>
                <rect x={-96} y={-32} width={192} height={64} rx={22} fill="#042622" transform="translate(0, 7)" />
                <rect x={-96} y={-32} width={192} height={64} rx={22} fill="#2DD4BF" />
                <text x={0} y={10} textAnchor="middle" fontFamily={DEFAULT_FONT_FAMILY} fontSize={30} fontWeight={900} fill="#042622" direction="rtl">
                  اینجایی! ✓
                </text>
              </g>
            ) : null}

            {/* Scene 15 3D Vertical Altitude Axis Needle ("ارتفاع Z") */}
            {isS15 ? (
              <g opacity={precisionProg}>
                <line
                  x1={0}
                  y1={-28}
                  x2={0}
                  y2={-28 - precisionProg * 150}
                  stroke="#FACC15"
                  strokeWidth={9}
                  strokeLinecap="round"
                />
                <polygon
                  points={`0,${-44 - precisionProg * 150} -18,${-18 - precisionProg * 150} 18,${-18 - precisionProg * 150}`}
                  fill="#FACC15"
                />
                <g transform={`translate(115, ${-118 * precisionProg})`}>
                  <rect x={-92} y={-28} width={184} height={56} rx={18} fill="#04261C" transform="translate(0, 6)" />
                  <rect x={-92} y={-28} width={184} height={56} rx={18} fill="#FACC15" />
                  <text x={0} y={9} textAnchor="middle" fontFamily={DEFAULT_FONT_FAMILY} fontSize={25} fontWeight={900} fill="#1E1046" direction="rtl">
                    ارتفاع سه‌بعدی
                  </text>
                </g>
              </g>
            ) : null}

            <KurzgesagtPopBurst x={0} y={0} localFrame={lockLocal} color="#2DD4BF" secondaryColor="#FACC15" radius={175} count={10} />
          </g>
        ) : null}

        {/* ---- SCENE 15: Satellite 4 Cyan Clock-Sync Beam ---- */}
        {isS15 ? (
          <g>
            <line
              x1={SAT4.x}
              y1={SAT4.y}
              x2={TARGET.x}
              y2={TARGET.y}
              stroke="#38BDF8"
              strokeWidth={10}
              strokeDasharray="16 14"
              opacity={0.9}
            />
            {[0, 1, 2].map((i) => {
              const t = ((s15Local * 0.045) + i * 0.33) % 1;
              const px = interpolate(t, [0, 1], [SAT4.x, TARGET.x]);
              const py = interpolate(t, [0, 1], [SAT4.y, TARGET.y]);
              return <circle key={`cp-${i}`} cx={px} cy={py} r={11} fill="#38BDF8" />;
            })}
          </g>
        ) : null}

        {/* ---- SATELLITE HERO ICONS ON MAP ---- */}
        {/* Sat 1 */}
        <g transform={`translate(${SAT1.x}, ${SAT1.y}) scale(${sat1Pop * 0.56})`}>
          <KurzgesagtSatellite frame={localPartFrame} accentColor="#F59E0B" showFace mood="happy" />
        </g>
        <g transform={`translate(${SAT1.x}, ${SAT1.y - 68}) scale(${sat1Pop})`}>
          <rect x={-48} y={-20} width={96} height={38} rx={14} fill="#F59E0B" />
          <text x={0} y={7} textAnchor="middle" fontFamily={DEFAULT_FONT_FAMILY} fontSize={21} fontWeight={900} fill="#1E1046" direction="rtl">
            ماهواره ۱
          </text>
        </g>

        {/* Sat 2 */}
        {globalFrame >= CUES.scene13Start ? (
          <>
            <g transform={`translate(${SAT2.x}, ${SAT2.y}) scale(${sat2Pop * 0.56})`}>
              <KurzgesagtSatellite frame={localPartFrame} accentColor="#FACC15" showFace mood="happy" />
            </g>
            <g transform={`translate(${SAT2.x}, ${SAT2.y - 68}) scale(${sat2Pop})`}>
              <rect x={-48} y={-20} width={96} height={38} rx={14} fill="#FACC15" />
              <text x={0} y={7} textAnchor="middle" fontFamily={DEFAULT_FONT_FAMILY} fontSize={21} fontWeight={900} fill="#1E1046" direction="rtl">
                ماهواره ۲
              </text>
            </g>
          </>
        ) : null}

        {/* Sat 3 */}
        {globalFrame >= CUES.scene14Start ? (
          <>
            <g transform={`translate(${SAT3.x}, ${SAT3.y}) scale(${sat3Pop * 0.56})`}>
              <KurzgesagtSatellite frame={localPartFrame} accentColor="#2DD4BF" showFace mood="proud" />
            </g>
            <g transform={`translate(${SAT3.x}, ${SAT3.y + 68}) scale(${sat3Pop})`}>
              <rect x={-48} y={-20} width={96} height={38} rx={14} fill="#2DD4BF" />
              <text x={0} y={7} textAnchor="middle" fontFamily={DEFAULT_FONT_FAMILY} fontSize={21} fontWeight={900} fill="#042622" direction="rtl">
                ماهواره ۳
              </text>
            </g>
          </>
        ) : null}

        {/* Sat 4 */}
        {isS15 ? (
          <>
            <g transform={`translate(${SAT4.x}, ${SAT4.y}) scale(${sat4Pop * 0.6})`}>
              <KurzgesagtSatellite frame={localPartFrame} accentColor="#38BDF8" showFace mood="proud" />
            </g>
            <g transform={`translate(${SAT4.x}, ${SAT4.y + 70}) scale(${sat4Pop})`}>
              <rect x={-52} y={-20} width={104} height={38} rx={14} fill="#38BDF8" />
              <text x={0} y={7} textAnchor="middle" fontFamily={DEFAULT_FONT_FAMILY} fontSize={21} fontWeight={900} fill="#041E30" direction="rtl">
                ماهواره ۴
              </text>
            </g>
          </>
        ) : null}
      </g>

      {/* ---- SCENE 15 BOTTOM PRECISION CLOCK SYNC DASHBOARD ---- */}
      {isS15 ? (
        <g transform={`translate(540, 915) scale(${sat4Pop})`}>
          <rect x={-410} y={-68} width={820} height={136} rx={36} fill="#042018" transform="translate(0, 12)" />
          <rect x={-410} y={-68} width={820} height={136} rx={36} fill="#064E3B" />

          {/* Mini Phone Clock Character Syncing */}
          <g transform="translate(-295, 0)">
            <circle cx={0} cy={0} r={48} fill="#0F172A" />
            <circle cx={0} cy={0} r={40} fill={precisionProg > 0.7 ? '#34D399' : '#F59E0B'} />
            <KurzgesagtFace mood={precisionProg > 0.7 ? 'proud' : 'focused'} frame={s15Local} scale={0.56} darkSurface={false} />
          </g>

          <text x={45} y={-10} textAnchor="middle" fontFamily={DEFAULT_FONT_FAMILY} fontSize={26} fontWeight={800} fill="#A7F3D0" direction="rtl">
            اصلاح خطای ساعت گوشی
          </text>
          <text
            x={45}
            y={38}
            textAnchor="middle"
            fontFamily={DEFAULT_FONT_FAMILY}
            fontSize={40}
            fontWeight={900}
            fill={precisionProg > 0.7 ? '#34D399' : '#FACC15'}
            direction="rtl"
          >
            {`دقت موقعیت: ±${toPersianDigits(errorMeters)} متر`}
          </text>

          <KurzgesagtPopBurst x={265} y={0} localFrame={precisionLocal - 24} color="#34D399" secondaryColor="#FACC15" radius={140} />
        </g>
      ) : null}
    </svg>
  );
};
