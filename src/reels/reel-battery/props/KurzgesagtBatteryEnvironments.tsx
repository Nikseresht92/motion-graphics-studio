import React from 'react';
import { useCurrentFrame } from 'remotion';
import { clamp, lerp } from '../../../engine';
import { KURZGESAGT_BATTERY_COLORS } from '../kurzgesagtTheme';

/* ============================================================================
   ۱. محیط میز شارژ فضایی-علمی (صحنه ۱: شارژ سریع و ترمز ۸۰٪)
   ============================================================================ */
export const ChargingDeskEnvironment: React.FC<{
  isSlowPhase: boolean;
}> = ({ isSlowPhase }) => {
  const frame = useCurrentFrame();
  const accent = isSlowPhase
    ? KURZGESAGT_BATTERY_COLORS.amber
    : KURZGESAGT_BATTERY_COLORS.cyan;
  const cableDash = -(frame * (isSlowPhase ? 1.8 : 7.5)) % 44;

  return (
    <g>
      <defs>
        <linearGradient id="kzb-desk-top" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#172357" />
          <stop offset="50%" stopColor="#23347A" />
          <stop offset="100%" stopColor="#141E4A" />
        </linearGradient>
        <linearGradient id="kzb-desk-side" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0E1538" />
          <stop offset="100%" stopColor="#070A21" />
        </linearGradient>
      </defs>

      {/* افق ابرهای هندسی فلت در پس‌زمینه */}
      <g opacity={0.28}>
        <rect x={85} y={640} width={220} height={36} rx={18} fill={accent} />
        <rect x={140} y={608} width={130} height={36} rx={18} fill={accent} />
        <rect x={715} y={590} width={215} height={34} rx={17} fill={KURZGESAGT_BATTERY_COLORS.violetLight} />
        <rect x={760} y={560} width={125} height={34} rx={17} fill={KURZGESAGT_BATTERY_COLORS.violetLight} />
      </g>

      {/* سکوی آزمایشگاهی زیر باتری */}
      <g transform="translate(516 1168)">
        <ellipse cx={0} cy={38} rx={360} ry={46} fill="#04071B" opacity={0.62} />
        <path
          d="M -340 0 L 340 0 L 368 38 L -368 38 Z"
          fill="url(#kzb-desk-side)"
          stroke={KURZGESAGT_BATTERY_COLORS.slateLight}
          strokeWidth={2.5}
        />
        <rect
          x={-344}
          y={-22}
          width={688}
          height={28}
          rx={14}
          fill="url(#kzb-desk-top)"
          stroke={accent}
          strokeWidth={3}
        />
        {/* نوار انرژی جریان برق روی سکو */}
        <line
          x1={-290}
          y1={-8}
          x2={290}
          y2={-8}
          stroke={accent}
          strokeWidth={6}
          strokeLinecap="round"
          strokeDasharray="24 20"
          strokeDashoffset={cableDash}
          opacity={0.9}
        />
      </g>

      {/* ذرات انرژی شناور بالارونده */}
      {[0, 1, 2, 3, 4, 5].map((idx) => {
        const speed = isSlowPhase ? 1.1 : 3.2;
        const cycle = ((frame * speed + idx * 58) % 340) / 340;
        const px = 210 + idx * 124 + Math.sin(frame * 0.06 + idx) * 18;
        const py = lerp(1140, 560, cycle);
        const op = Math.sin(cycle * Math.PI) * 0.72;
        return (
          <circle
            key={idx}
            cx={px}
            cy={py}
            r={idx % 2 === 0 ? 5.5 : 3.8}
            fill={idx % 3 === 0 ? KURZGESAGT_BATTERY_COLORS.gold : accent}
            opacity={op}
          />
        );
      })}
    </g>
  );
};

/* ============================================================================
   ۲. محیط نقشه کیهانی و شبکه کریستالی اتم لیتیوم (صحنه ۲: استعاره پارکینگ)
   ============================================================================ */
export const BlueprintLabEnvironment: React.FC<{
  morphProgress: number;
}> = ({ morphProgress }) => {
  const frame = useCurrentFrame();
  const gridOpacity = lerp(0.14, 0.28, morphProgress);
  const pulse = 0.5 + 0.5 * Math.sin(frame * 0.08);

  return (
    <g>
      {/* شبکه فنی کیهانی با خطوط ظریف */}
      <g opacity={gridOpacity}>
        {Array.from({ length: 7 }, (_, i) => (
          <line
            key={`v-${i}`}
            x1={140 + i * 126}
            y1={510}
            x2={140 + i * 126}
            y2={1255}
            stroke={KURZGESAGT_BATTERY_COLORS.cyanLight}
            strokeWidth={1.6}
            strokeDasharray="6 14"
          />
        ))}
        {Array.from({ length: 6 }, (_, i) => (
          <line
            key={`h-${i}`}
            x1={100}
            y1={560 + i * 128}
            x2={932}
            y2={560 + i * 128}
            stroke={KURZGESAGT_BATTERY_COLORS.cyanLight}
            strokeWidth={1.6}
            strokeDasharray="6 14"
          />
        ))}
      </g>

      {/* شش‌ضلعی‌های گرافیت شناور در گوشه‌ها (اشاره دقیق به ساختار آند باتری لیتیومی) */}
      {[
        { x: 155, y: 620, r: 34, c: KURZGESAGT_BATTERY_COLORS.mint },
        { x: 878, y: 650, r: 28, c: KURZGESAGT_BATTERY_COLORS.gold },
        { x: 148, y: 1120, r: 26, c: KURZGESAGT_BATTERY_COLORS.cyan },
        { x: 884, y: 1100, r: 32, c: KURZGESAGT_BATTERY_COLORS.violetLight },
      ].map((hex, idx) => {
        const dy = Math.sin(frame * 0.06 + idx * 1.6) * 10;
        const rot = (frame * (idx % 2 === 0 ? 0.35 : -0.3) + idx * 24) % 360;
        const pts = Array.from({ length: 6 }, (_, k) => {
          const a = (k * Math.PI) / 3;
          return `${(Math.cos(a) * hex.r).toFixed(1)},${(Math.sin(a) * hex.r).toFixed(1)}`;
        }).join(' ');
        return (
          <g
            key={idx}
            transform={`translate(${hex.x} ${(hex.y + dy).toFixed(1)}) rotate(${rot.toFixed(1)})`}
            opacity={0.34 + pulse * 0.14}
          >
            <polygon
              points={pts}
              fill="none"
              stroke={hex.c}
              strokeWidth={3}
              strokeLinejoin="round"
            />
            <circle cx={0} cy={0} r={5} fill={hex.c} />
          </g>
        );
      })}
    </g>
  );
};

/* ============================================================================
   ۳. محیط بزرگراه توربوی فیروزه‌ای (صحنه ۳: پارکینگ خالی ۰ تا ۸۰٪)
   ============================================================================ */
export const TurboHighwayEnvironment: React.FC<{
  reached80: boolean;
}> = ({ reached80 }) => {
  const frame = useCurrentFrame();

  return (
    <g>
      {/* فلش‌های سرعت بالارونده در دو طرف پارکینگ */}
      {[-1, 1].map((side) =>
        [0, 1, 2, 3].map((row) => {
          const cycle = ((frame * (reached80 ? 1.5 : 4.2) + row * 95) % 380) / 380;
          const x = side === -1 ? 128 : 904;
          const y = lerp(1180, 560, cycle);
          const op = Math.sin(cycle * Math.PI) * 0.52;
          return (
            <path
              key={`${side}-${row}`}
              d={`M ${x - 18} ${y + 14} L ${x} ${y - 6} L ${x + 18} ${y + 14}`}
              fill="none"
              stroke={
                reached80
                  ? KURZGESAGT_BATTERY_COLORS.mint
                  : KURZGESAGT_BATTERY_COLORS.cyan
              }
              strokeWidth={6}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={op}
            />
          );
        })
      )}

      {/* حلقه انرژی جشن رسیدن به ۸۰ درصد */}
      {reached80 ? (
        <circle
          cx={516}
          cy={885}
          r={380 + Math.sin(frame * 0.2) * 14}
          fill="none"
          stroke={KURZGESAGT_BATTERY_COLORS.mint}
          strokeWidth={5}
          strokeDasharray="18 14"
          opacity={0.45}
        />
      ) : null}
    </g>
  );
};

/* ============================================================================
   ۴. محیط رادار جستجوی کهربایی (صحنه ۴: پارکینگ شلوغ ۸۰ تا ۱۰۰٪)
   ============================================================================ */
export const AmberRadarEnvironment: React.FC<{
  reached100: boolean;
}> = ({ reached100 }) => {
  const frame = useCurrentFrame();
  const sweepDeg = (frame * 1.45) % 360;

  return (
    <g transform="translate(516 885)">
      {/* حلقه‌های رادار جستجو */}
      <circle
        cx={0}
        cy={0}
        r={420}
        fill="none"
        stroke={
          reached100
            ? KURZGESAGT_BATTERY_COLORS.mint
            : KURZGESAGT_BATTERY_COLORS.amber
        }
        strokeWidth={2.5}
        strokeDasharray="10 14"
        opacity={0.32}
      />
      <circle
        cx={0}
        cy={0}
        r={355}
        fill="none"
        stroke={KURZGESAGT_BATTERY_COLORS.gold}
        strokeWidth={2}
        opacity={0.22}
      />
      {/* پرتو چرخان اسکن رادار */}
      {!reached100 ? (
        <g transform={`rotate(${sweepDeg.toFixed(1)})`} opacity={0.18}>
          <path
            d="M 0 0 L 0 -415 A 415 415 0 0 1 240 -338 Z"
            fill={KURZGESAGT_BATTERY_COLORS.amber}
          />
        </g>
      ) : null}
    </g>
  );
};

/* ============================================================================
   ۵. محیط محفظه حرارتی و گذار به شفق خنک ایمن (صحنه ۵)
   ============================================================================ */
export const ThermalChamberEnvironment: React.FC<{
  heatLevel: number;
  safeProgress: number;
}> = ({ heatLevel, safeProgress }) => {
  const frame = useCurrentFrame();
  const dangerAlpha = clamp(1 - safeProgress, 0, 1);

  return (
    <g>
      {/* امواج حرارتی بالارونده در حالت خطر */}
      {dangerAlpha > 0.02 ? (
        <g opacity={dangerAlpha * (0.25 + heatLevel * 0.45)}>
          {[0, 1, 2, 3, 4].map((idx) => {
            const bx = 165 + idx * 175;
            const wavePhase = frame * 0.16 + idx * 1.3;
            const d = `M ${bx} 1180 Q ${bx + Math.sin(wavePhase) * 26} 1020 ${bx} 860 T ${bx} 540`;
            return (
              <path
                key={idx}
                d={d}
                fill="none"
                stroke={
                  idx % 2 === 0
                    ? KURZGESAGT_BATTERY_COLORS.heatRed
                    : KURZGESAGT_BATTERY_COLORS.amber
                }
                strokeWidth={5}
                strokeLinecap="round"
              />
            );
          })}
        </g>
      ) : null}

      {/* هاله‌های خنک زمردی هنگام فعال شدن محافظ هوشمند */}
      {safeProgress > 0.02 ? (
        <g opacity={safeProgress * 0.5}>
          {[0, 1, 2].map((i) => (
            <circle
              key={i}
              cx={516}
              cy={1060}
              r={210 + i * 95 + Math.sin(frame * 0.09 + i) * 10}
              fill="none"
              stroke={
                i === 1
                  ? KURZGESAGT_BATTERY_COLORS.gold
                  : KURZGESAGT_BATTERY_COLORS.mint
              }
              strokeWidth={3.5}
              strokeDasharray="14 14"
            />
          ))}
        </g>
      ) : null}
    </g>
  );
};

/* ============================================================================
   ۶. محیط کیهانی قانون طلایی ۸۰٪ (صحنه ۶: فینال)
   ============================================================================ */
export const GoldenSanctuaryEnvironment: React.FC = () => {
  const frame = useCurrentFrame();
  const rayRot = (frame * 0.25) % 360;

  return (
    <g transform="translate(516 835)">
      {/* پرتوهای خورشیدی فلت چرخان پشت باتری ۸۰٪ */}
      <g transform={`rotate(${rayRot.toFixed(1)})`} opacity={0.14}>
        {Array.from({ length: 12 }, (_, i) => {
          const deg = i * 30;
          return (
            <polygon
              key={i}
              points="0,0 -28,-460 28,-460"
              fill={
                i % 2 === 0
                  ? KURZGESAGT_BATTERY_COLORS.gold
                  : KURZGESAGT_BATTERY_COLORS.mint
              }
              transform={`rotate(${deg})`}
            />
          );
        })}
      </g>
    </g>
  );
};
