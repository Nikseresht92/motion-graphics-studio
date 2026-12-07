import React, { useMemo } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import {
  BEAT_PALETTES,
  BeatMoodPalette,
  KURZGESAGT_COLORS,
} from '../kurzgesagtTheme';

export interface KurzgesagtStageProps {
  /** پالت رنگی اختصاصی پلان فعال (تغییر رنگ کامل پس‌زمینه در هر ۴ تا ۵ ثانیه) */
  palette?: BeatMoodPalette;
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
  const palette = [
    KURZGESAGT_COLORS.cream,
    KURZGESAGT_COLORS.turquoiseLight,
    KURZGESAGT_COLORS.goldLight,
    KURZGESAGT_COLORS.coralLight,
  ];
  const out: StarSpec[] = [];
  let s = 9173;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  for (let i = 0; i < count; i++) {
    out.push({
      id: i,
      x: 56 + rand() * 968,
      y: 70 + rand() * 1760,
      r: 2.2 + rand() * 4.4,
      kind: i % 4 === 0 ? 'spark' : 'dot',
      phase: rand() * Math.PI * 2,
      speed: 0.04 + rand() * 0.055,
      color: palette[i % palette.length],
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
 * پس‌زمینه چنددنیایی سبک استودیویی Kurzgesagt:
 * - گرادیان ۳ پله متغیر در هر ۱۴ پلان (سرمه‌ای، بنفش، فیروزه‌ای، نارنجی، زمردی، حرارتی)
 * - بافت نقطه‌ای (Halftone / Stipple) امضادار استودیو
 * - هاله‌های چندلایه و مدارهای نجومی خط‌چین با ستاره‌های چشمک‌زن کم‌نور در ناحیه متن
 */
export const KurzgesagtStage: React.FC<KurzgesagtStageProps> = ({
  palette = BEAT_PALETTES.beat01Desk,
}) => {
  const frame = useCurrentFrame();
  const stars = useMemo(() => createSeededStars(34), []);

  const slowOrbitDeg = (frame * 0.14) % 360;
  const reverseOrbitDeg = (-frame * 0.1) % 360;
  const pulse = 1 + Math.sin(frame * 0.055) * 0.025;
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
          <linearGradient id="kz-stage-sky" x1="0" y1="0" x2="0.2" y2="1">
            <stop offset="0%" stopColor={palette.bgTop} />
            <stop offset="52%" stopColor={palette.bgMid} />
            <stop offset="100%" stopColor={palette.bgBottom} />
          </linearGradient>

          <radialGradient
            id="kz-stage-aura"
            cx="50%"
            cy={`${((palette.haloY / 1920) * 100).toFixed(1)}%`}
            r="56%"
          >
            <stop offset="0%" stopColor={palette.haloColor} stopOpacity={0.28} />
            <stop offset="50%" stopColor={palette.haloColor} stopOpacity={0.1} />
            <stop offset="100%" stopColor={palette.haloColor} stopOpacity={0} />
          </radialGradient>

          <pattern
            id="kz-stage-stipple"
            width={22}
            height={22}
            patternUnits="userSpaceOnUse"
          >
            <circle cx={5} cy={5} r={1.6} fill="#FFFFFF" opacity={0.07} />
            <circle cx={16} cy={16} r={1.2} fill="#040618" opacity={0.14} />
          </pattern>

          <radialGradient id="kz-stage-vignette" cx="50%" cy="48%" r="72%">
            <stop offset="58%" stopColor="rgba(4,6,24,0)" />
            <stop offset="100%" stopColor="rgba(4,6,24,0.58)" />
          </radialGradient>
        </defs>

        {/* ۱. آسمان گرادیانی رنگی اختصاصی پلان */}
        <rect x={0} y={0} width={1080} height={1920} fill="url(#kz-stage-sky)" />

        {/* ۲. بافت ظریف نقطه‌ای (Stipple Texture) روی کل صحنه */}
        <rect x={0} y={0} width={1080} height={1920} fill="url(#kz-stage-stipple)" />

        {/* ۳. هاله نوری مخملی شعاعی پشت سوژه */}
        <rect x={0} y={0} width={1080} height={1920} fill="url(#kz-stage-aura)" />

        {/* ۴. حلقه‌های دایره‌ای پله‌ای و مدارهای نجومی Kurzgesagt */}
        <g transform={`translate(540 ${palette.haloY}) scale(${pulse.toFixed(4)})`}>
          <circle
            cx={0}
            cy={0}
            r={525}
            fill={palette.haloColor}
            opacity={0.06}
          />
          <circle
            cx={0}
            cy={0}
            r={380}
            fill={palette.haloColor}
            opacity={0.085}
          />
          <circle
            cx={0}
            cy={0}
            r={245}
            fill={palette.haloColor}
            opacity={0.11}
          />

          {heatIntensity > 0.02 ? (
            <circle
              cx={0}
              cy={0}
              r={460 + heatPulse * 26}
              fill={KURZGESAGT_COLORS.heatRed}
              opacity={heatIntensity * (0.1 + heatPulse * 0.06)}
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
              opacity={0.72}
            />
            <circle
              cx={468}
              cy={0}
              r={9}
              fill={palette.secondaryColor}
              opacity={0.85}
            />
            <circle
              cx={-468}
              cy={0}
              r={6}
              fill={palette.haloColor}
              opacity={0.78}
            />
          </g>

          <g transform={`rotate(${reverseOrbitDeg.toFixed(2)})`}>
            <circle
              cx={0}
              cy={0}
              r={345}
              fill="none"
              stroke={palette.haloColor}
              strokeWidth={2.4}
              strokeDasharray="10 18"
              opacity={0.34}
            />
            <circle
              cx={0}
              cy={-345}
              r={7}
              fill={KURZGESAGT_COLORS.cream}
              opacity={0.72}
            />
          </g>
        </g>

        {/* ۵. ستاره‌های چشمک‌زن (کم‌نور در زون متن بالا و پایین) */}
        <g>
          {stars.map((st) => {
            const twinkle =
              0.35 + 0.65 * Math.abs(Math.sin(frame * st.speed + st.phase));
            const inTextBand = st.y < 515 || st.y > 1320;
            const op = twinkle * (inTextBand ? 0.2 : 0.66);
            if (st.kind === 'spark') {
              const s = st.r * 2.1;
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

        {/* ۶. افق سیاره‌ای فلت در پایین‌ترین ناحیه بوم */}
        <g opacity={0.82}>
          <ellipse cx={540} cy={1985} rx={780} ry={255} fill={palette.orbitColor} opacity={0.35} />
          <ellipse cx={540} cy={2005} rx={720} ry={222} fill={palette.bgBottom} />
          <ellipse cx={540} cy={2022} rx={660} ry={192} fill={KURZGESAGT_COLORS.plateBg} />
        </g>

        {/* ۷. وینیت سینمایی ملایم */}
        <rect x={0} y={0} width={1080} height={1920} fill="url(#kz-stage-vignette)" />
      </svg>
    </AbsoluteFill>
  );
};
