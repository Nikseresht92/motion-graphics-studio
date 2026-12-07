import React, { useMemo } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import {
  BATTERY_BEAT_PALETTES,
  BatteryBeatPalette,
  KURZGESAGT_BATTERY_COLORS,
} from '../kurzgesagtTheme';

export interface KurzgesagtStageProps {
  palette?: BatteryBeatPalette;
}

interface StarSpec {
  id: number;
  x: number;
  y: number;
  r: number;
  kind: 'dot' | 'spark';
  phase: number;
  speed: number;
  color: string;
}

const createSeededStars = (count: number): StarSpec[] => {
  const colors = [
    KURZGESAGT_BATTERY_COLORS.cream,
    KURZGESAGT_BATTERY_COLORS.cyanLight,
    KURZGESAGT_BATTERY_COLORS.goldLight,
    KURZGESAGT_BATTERY_COLORS.coralLight,
  ];
  const out: StarSpec[] = [];
  let s = 4813;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  for (let i = 0; i < count; i++) {
    out.push({
      id: i,
      x: 52 + rand() * 976,
      y: 68 + rand() * 1764,
      r: 2.2 + rand() * 4.2,
      kind: i % 4 === 0 ? 'spark' : 'dot',
      phase: rand() * Math.PI * 2,
      speed: 0.04 + rand() * 0.055,
      color: colors[i % colors.length],
    });
  }
  return out;
};

const stageWrapStyle: React.CSSProperties = {
  pointerEvents: 'none',
  overflow: 'hidden',
};

const fullSvgStyle: React.CSSProperties = {
  width: '100%',
  height: '100%',
  display: 'block',
};

/**
 * استیج چنددنیایی استودیویی Kurzgesagt برای ریلز باتری:
 * - گرادیان ۳ پله با تغییر رنگ نرم در ۱۴ پلان
 * - بافت نقطه‌ای (Halftone / Stipple) امضادار استودیو
 * - حلقه‌های هم‌مرکز، مدارهای نجومی خط‌چین و ستاره‌های چشمک‌زن کم‌نور در زون متن
 * - هاله حرارتی زنده در پلان داغ شدن باتری
 */
export const KurzgesagtStage: React.FC<KurzgesagtStageProps> = ({
  palette = BATTERY_BEAT_PALETTES.beat01TurboCharge,
}) => {
  const frame = useCurrentFrame();
  const stars = useMemo(() => createSeededStars(36), []);

  const slowOrbitDeg = (frame * 0.14) % 360;
  const reverseOrbitDeg = (-frame * 0.1) % 360;
  const pulse = 1 + Math.sin(frame * 0.055) * 0.024;
  const heatIntensity = palette.heatIntensity ?? 0;
  const heatPulse =
    heatIntensity > 0.05 ? 0.5 + 0.5 * Math.sin(frame * 0.24) : 0;

  return (
    <AbsoluteFill style={stageWrapStyle}>
      <svg
        viewBox="0 0 1080 1920"
        preserveAspectRatio="xMidYMid slice"
        style={fullSvgStyle}
      >
        <defs>
          <linearGradient id="kzb-stage-sky" x1="0" y1="0" x2="0.18" y2="1">
            <stop offset="0%" stopColor={palette.bgTop} />
            <stop offset="52%" stopColor={palette.bgMid} />
            <stop offset="100%" stopColor={palette.bgBottom} />
          </linearGradient>

          <radialGradient
            id="kzb-stage-aura"
            cx="48%"
            cy={`${((palette.haloY / 1920) * 100).toFixed(1)}%`}
            r="56%"
          >
            <stop offset="0%" stopColor={palette.haloColor} stopOpacity={0.3} />
            <stop offset="50%" stopColor={palette.haloColor} stopOpacity={0.11} />
            <stop offset="100%" stopColor={palette.haloColor} stopOpacity={0} />
          </radialGradient>

          <pattern
            id="kzb-stage-stipple"
            width={22}
            height={22}
            patternUnits="userSpaceOnUse"
          >
            <circle cx={5} cy={5} r={1.6} fill="#FFFFFF" opacity={0.075} />
            <circle cx={16} cy={16} r={1.2} fill="#030514" opacity={0.15} />
          </pattern>

          <radialGradient id="kzb-stage-vignette" cx="50%" cy="48%" r="72%">
            <stop offset="56%" stopColor="rgba(3,5,20,0)" />
            <stop offset="100%" stopColor="rgba(3,5,20,0.6)" />
          </radialGradient>
        </defs>

        {/* ۱. آسمان گرادیانی */}
        <rect x={0} y={0} width={1080} height={1920} fill="url(#kzb-stage-sky)" />

        {/* ۲. بافت نقطه‌ای (Stipple Texture) */}
        <rect x={0} y={0} width={1080} height={1920} fill="url(#kzb-stage-stipple)" />

        {/* ۳. هاله نوری مخملی شعاعی پشت سوژه */}
        <rect x={0} y={0} width={1080} height={1920} fill="url(#kzb-stage-aura)" />

        {/* ۴. حلقه‌های پله‌ای و مدارهای نجومی */}
        <g transform={`translate(516 ${palette.haloY}) scale(${pulse.toFixed(4)})`}>
          <circle cx={0} cy={0} r={530} fill={palette.haloColor} opacity={0.06} />
          <circle cx={0} cy={0} r={384} fill={palette.haloColor} opacity={0.085} />
          <circle cx={0} cy={0} r={246} fill={palette.haloColor} opacity={0.11} />

          {heatIntensity > 0.02 ? (
            <circle
              cx={0}
              cy={0}
              r={465 + heatPulse * 30}
              fill={KURZGESAGT_BATTERY_COLORS.heatRed}
              opacity={heatIntensity * (0.12 + heatPulse * 0.07)}
            />
          ) : null}

          <g transform={`rotate(${slowOrbitDeg.toFixed(2)})`}>
            <circle
              cx={0}
              cy={0}
              r={468}
              fill="none"
              stroke={palette.orbitColor}
              strokeWidth={3}
              strokeDasharray="16 20"
              opacity={0.74}
            />
            <circle
              cx={468}
              cy={0}
              r={9.5}
              fill={palette.secondaryColor}
              opacity={0.88}
            />
            <circle
              cx={-468}
              cy={0}
              r={6.5}
              fill={palette.haloColor}
              opacity={0.8}
            />
          </g>

          <g transform={`rotate(${reverseOrbitDeg.toFixed(2)})`}>
            <circle
              cx={0}
              cy={0}
              r={344}
              fill="none"
              stroke={palette.haloColor}
              strokeWidth={2.4}
              strokeDasharray="10 18"
              opacity={0.35}
            />
            <circle
              cx={0}
              cy={-344}
              r={7.5}
              fill={KURZGESAGT_BATTERY_COLORS.cream}
              opacity={0.75}
            />
          </g>
        </g>

        {/* ۵. ستاره‌های چشمک‌زن کم‌نور در زون متن */}
        <g>
          {stars.map((st) => {
            const twinkle =
              0.35 + 0.65 * Math.abs(Math.sin(frame * st.speed + st.phase));
            const inTextBand = st.y < 490 || st.y > 1300;
            const op = twinkle * (inTextBand ? 0.2 : 0.68);
            if (st.kind === 'spark') {
              const s = st.r * 2.15;
              return (
                <path
                  key={st.id}
                  d={`M ${st.x} ${st.y - s} Q ${st.x} ${st.y} ${st.x + s} ${st.y} Q ${st.x} ${st.y} ${st.x} ${st.y + s} Q ${st.x} ${st.y} ${st.x - s} ${st.y} Q ${st.x} ${st.y} ${st.x} ${st.y - s} Z`}
                  fill={st.color}
                  opacity={op}
                />
              );
            }
            return (
              <circle
                key={st.id}
                cx={st.x}
                cy={st.y}
                r={st.r}
                fill={st.color}
                opacity={op}
              />
            );
          })}
        </g>

        {/* ۶. افق سیاره‌ای فلت در پایین بوم */}
        <g opacity={0.85}>
          <ellipse cx={540} cy={1985} rx={785} ry={255} fill={palette.orbitColor} opacity={0.35} />
          <ellipse cx={540} cy={2005} rx={720} ry={222} fill={palette.bgBottom} />
          <ellipse cx={540} cy={2022} rx={660} ry={192} fill={KURZGESAGT_BATTERY_COLORS.plateBg} />
        </g>

        {/* ۷. وینیت سینمایی */}
        <rect x={0} y={0} width={1080} height={1920} fill="url(#kzb-stage-vignette)" />
      </svg>
    </AbsoluteFill>
  );
};
