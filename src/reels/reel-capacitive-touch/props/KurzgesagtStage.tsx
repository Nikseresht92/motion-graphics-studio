import React, { useMemo } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { seededRange, withAlpha } from '../../../engine';
import { KURZGESAGT_COLORS } from '../kurzgesagtTheme';

export interface KurzgesagtStageProps {
  /** رنگ هاله مرکزی پشت سوژه اصلی */
  haloColor?: string;
  /** موقعیت عمودی هاله مرکزی (پیش‌فرض ۱۰۴۰) */
  haloY?: number;
  /** شعاع هاله مرکزی */
  haloRadius?: number;
  /** شدت درخشش حلقه‌های مداری پس‌زمینه */
  orbitOpacity?: number;
  /** بذر تصادفی برای چینش ستاره‌های چهارپر */
  seed?: number;
}

interface SparkleSpec {
  id: number;
  x: number;
  y: number;
  size: number;
  isStar: boolean;
  color: string;
  phase: number;
  speed: number;
}

/**
 * پس‌زمینه کیهانی-فلت عمیق سبک Kurzgesagt:
 * طیف نیلی عمیق با هاله‌های کنترل‌شده و کاهش شدت ستاره‌ها در محدوده تیتر بالا و پایین
 * تا حداکثر کنتراست برای متن‌ها و سوژه‌های مرکزی حفظ شود.
 */
export const KurzgesagtStage: React.FC<KurzgesagtStageProps> = ({
  haloColor = KURZGESAGT_COLORS.turquoise,
  haloY = 1040,
  haloRadius = 380,
  orbitOpacity = 0.34,
  seed = 101,
}) => {
  const frame = useCurrentFrame();

  const sparkles = useMemo<SparkleSpec[]>(() => {
    const palette = [
      KURZGESAGT_COLORS.turquoiseLight,
      KURZGESAGT_COLORS.goldLight,
      KURZGESAGT_COLORS.coralLight,
      '#FFFFFF',
      '#A5B4FC',
    ];
    const items: SparkleSpec[] = [];
    for (let i = 0; i < 30; i++) {
      const s = seed * 97 + i * 19.7;
      items.push({
        id: i,
        x: seededRange(s + 1, 52, 1028),
        y: seededRange(s + 2, 110, 1810),
        size: seededRange(s + 3, 2.8, 8.2),
        isStar: i % 3 === 0,
        color: palette[i % palette.length],
        phase: seededRange(s + 4, 0, Math.PI * 2),
        speed: seededRange(s + 5, 0.04, 0.1),
      });
    }
    return items;
  }, [seed]);

  const slowRot = frame * 0.11;
  const counterRot = -frame * 0.08;
  const pulse = 1 + Math.sin(frame * 0.05) * 0.03;

  const containerStyle: React.CSSProperties = {
    background: `radial-gradient(circle at 50% ${(haloY / 1920) * 100}%, ${KURZGESAGT_COLORS.bgLift} 0%, ${KURZGESAGT_COLORS.bgMid} 44%, ${KURZGESAGT_COLORS.bgDeep} 100%)`,
    pointerEvents: 'none',
  };

  const svgStyle: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
  };

  return (
    <AbsoluteFill style={containerStyle}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={svgStyle}>
        {/* دایره‌های فلت هم‌مرکز کنترل‌شده پشت سوژه میانی */}
        <circle
          cx={540}
          cy={haloY}
          r={haloRadius * 1.42 * pulse}
          fill={withAlpha(haloColor, 0.035)}
        />
        <circle
          cx={540}
          cy={haloY}
          r={haloRadius * 1.06 * pulse}
          fill={withAlpha(haloColor, 0.055)}
        />
        <circle
          cx={540}
          cy={haloY}
          r={haloRadius * 0.72 * pulse}
          fill={withAlpha(haloColor, 0.08)}
        />

        {/* حلقه‌های مداری چرخان آرام */}
        <g
          opacity={orbitOpacity}
          transform={`rotate(${slowRot.toFixed(2)} 540 ${haloY})`}
        >
          <circle
            cx={540}
            cy={haloY}
            r={haloRadius * 1.22}
            fill="none"
            stroke={KURZGESAGT_COLORS.orbitRing}
            strokeWidth={2.5}
            strokeDasharray="16 22"
            strokeLinecap="round"
          />
          <circle
            cx={540 + haloRadius * 1.22}
            cy={haloY}
            r={6}
            fill={KURZGESAGT_COLORS.gold}
            opacity={0.75}
          />
          <circle
            cx={540 - haloRadius * 1.22}
            cy={haloY}
            r={5}
            fill={KURZGESAGT_COLORS.turquoise}
            opacity={0.75}
          />
        </g>

        <g
          opacity={orbitOpacity * 0.65}
          transform={`rotate(${counterRot.toFixed(2)} 540 ${haloY})`}
        >
          <circle
            cx={540}
            cy={haloY}
            r={haloRadius * 1.54}
            fill="none"
            stroke={withAlpha('#6366F1', 0.28)}
            strokeWidth={2}
            strokeDasharray="6 24"
            strokeLinecap="round"
          />
        </g>

        {/* قوس افق عمیق در لبه پایینی */}
        <ellipse
          cx={540}
          cy={2070}
          rx={860}
          ry={320}
          fill={withAlpha('#040618', 0.78)}
        />
        <ellipse
          cx={540}
          cy={2070}
          rx={860}
          ry={320}
          fill="none"
          stroke={withAlpha(haloColor, 0.14)}
          strokeWidth={2.5}
        />

        {/* ستاره‌های چهارپر با شفافیت ملایم‌تر در محدوده تیتر بالا و پایین */}
        {sparkles.map((sp) => {
          const tw = 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(frame * sp.speed + sp.phase));
          const driftY = Math.sin(frame * 0.02 + sp.phase) * 7;
          const cy = sp.y + driftY;
          const inTextZone = cy < 520 || cy > 1520;
          const zoneFade = inTextZone ? 0.35 : 0.8;

          if (sp.isStar) {
            const s = sp.size * (0.85 + tw * 0.3);
            const inner = s * 0.26;
            const d = `M ${sp.x} ${cy - s} Q ${sp.x} ${cy - inner} ${sp.x + s} ${cy} Q ${sp.x} ${cy + inner} ${sp.x} ${cy + s} Q ${sp.x} ${cy + inner} ${sp.x - s} ${cy} Q ${sp.x} ${cy - inner} ${sp.x} ${cy - s} Z`;
            return (
              <path
                key={sp.id}
                d={d}
                fill={sp.color}
                opacity={tw * zoneFade}
              />
            );
          }

          return (
            <circle
              key={sp.id}
              cx={sp.x}
              cy={cy}
              r={sp.size * 0.52}
              fill={sp.color}
              opacity={tw * zoneFade * 0.8}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
