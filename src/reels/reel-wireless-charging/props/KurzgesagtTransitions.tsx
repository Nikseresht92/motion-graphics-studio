import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { clamp, lerp, smoothstep } from '../../../engine';
import { KURZGESAGT_COLORS } from '../kurzgesagtTheme';

export type KurzgesagtTransitionKind =
  | 'iris'
  | 'zoom-in'
  | 'ripple-morph'
  | 'laser-wipe'
  | 'diagonal-slash'
  | 'thermal-pulse'
  | 'starburst';

export interface KurzgesagtBeatTransitionProps {
  /** فریم شروع ترنزیشن در تایم‌لاین کلی */
  triggerFrame: number;
  /** مدت ترنزیشن (پیش‌فرض ۱۶ فریم) */
  durationInFrames?: number;
  /** نوع ترنزیشن خلاقانه Kurzgesagt */
  kind: KurzgesagtTransitionKind;
  /** رنگ اصلی پرده یا حلقه ترنزیشن */
  color: string;
  /** رنگ دوم برای عمق دوپله Kurzgesagt */
  secondaryColor?: string;
}

const fullOverlayStyle: React.CSSProperties = {
  pointerEvents: 'none',
  zIndex: 85,
  overflow: 'hidden',
};

const svgStyle: React.CSSProperties = {
  width: '100%',
  height: '100%',
  display: 'block',
};

/**
 * لایه ترنزیشن‌های خلاقانه سبک Kurzgesagt بین ۱۴ پلان:
 * - iris: پرده دایره‌ای دوپله رنگی که از مرکز باز و بسته می‌شود
 * - zoom-in: حلقه‌های سرعت و زوم عمیق به داخل سوژه
 * - ripple-morph: امواج هم‌مرکز رنگی برای تبدیل میدان به آب
 * - laser-wipe: جاروب لیزری درخشان عمودی X-Ray
 * - diagonal-slash: برش مورب دو رنگه پرانرژی
 * - thermal-pulse: پالس حرارتی برای ورود به اتاقک گرما
 * - starburst: ستاره چندپر کیهانی برای فینال
 */
export const KurzgesagtBeatTransition: React.FC<
  KurzgesagtBeatTransitionProps
> = ({
  triggerFrame,
  durationInFrames = 16,
  kind,
  color,
  secondaryColor = KURZGESAGT_COLORS.gold,
}) => {
  const frame = useCurrentFrame();
  const local = frame - triggerFrame;

  if (local < 0 || local > durationInFrames) {
    return null;
  }

  const rawT = clamp(local / durationInFrames, 0, 1);
  // منحنی زنگوله‌ای نرم (اوج در میانه ترنزیشن)
  const bell = Math.sin(rawT * Math.PI);
  const eased = smoothstep(0, 1, rawT);

  return (
    <AbsoluteFill style={fullOverlayStyle}>
      <svg viewBox="0 0 1080 1920" style={svgStyle}>
        {kind === 'iris' ? (
          <g>
            <circle
              cx={540}
              cy={930}
              r={lerp(20, 1380, eased)}
              fill="none"
              stroke={color}
              strokeWidth={lerp(240, 24, eased)}
              opacity={bell * 0.92}
            />
            <circle
              cx={540}
              cy={930}
              r={lerp(10, 1180, eased)}
              fill="none"
              stroke={secondaryColor}
              strokeWidth={lerp(90, 10, eased)}
              opacity={bell * 0.72}
            />
          </g>
        ) : null}

        {kind === 'zoom-in' ? (
          <g transform="translate(540 930)">
            {[0, 1, 2].map((idx) => {
              const r = lerp(80 + idx * 95, 1320 + idx * 140, eased);
              return (
                <circle
                  key={idx}
                  cx={0}
                  cy={0}
                  r={r}
                  fill="none"
                  stroke={idx === 1 ? secondaryColor : color}
                  strokeWidth={lerp(36, 6, eased)}
                  opacity={bell * (0.8 - idx * 0.18)}
                />
              );
            })}
            {/* خطوط سرعت شعاعی (Speed Lines) */}
            {Array.from({ length: 12 }, (_, i) => {
              const ang = (i / 12) * Math.PI * 2;
              const r1 = lerp(160, 520, eased);
              const r2 = lerp(360, 1060, eased);
              return (
                <line
                  key={i}
                  x1={Math.cos(ang) * r1}
                  y1={Math.sin(ang) * r1}
                  x2={Math.cos(ang) * r2}
                  y2={Math.sin(ang) * r2}
                  stroke={i % 2 === 0 ? color : secondaryColor}
                  strokeWidth={8}
                  strokeLinecap="round"
                  opacity={bell * 0.65}
                />
              );
            })}
          </g>
        ) : null}

        {kind === 'ripple-morph' ? (
          <g transform="translate(540 960)">
            {[0, 1, 2, 3].map((i) => {
              const p = clamp(rawT * 1.3 - i * 0.12, 0, 1);
              return (
                <ellipse
                  key={i}
                  cx={0}
                  cy={0}
                  rx={lerp(50, 980, p)}
                  ry={lerp(24, 460, p)}
                  fill="none"
                  stroke={i % 2 === 0 ? color : secondaryColor}
                  strokeWidth={lerp(48, 8, p)}
                  opacity={Math.sin(p * Math.PI) * 0.88}
                />
              );
            })}
          </g>
        ) : null}

        {kind === 'laser-wipe' ? (
          <g>
            <rect
              x={0}
              y={lerp(-180, 1920, eased)}
              width={1080}
              height={160}
              fill={color}
              opacity={0.28 * bell}
            />
            <line
              x1={0}
              y1={lerp(-20, 1940, eased)}
              x2={1080}
              y2={lerp(-20, 1940, eased)}
              stroke={secondaryColor}
              strokeWidth={16}
              opacity={bell * 0.95}
            />
          </g>
        ) : null}

        {kind === 'diagonal-slash' ? (
          <g opacity={bell * 0.9}>
            <polygon
              points={`${lerp(-600, 1280, eased)},0 ${lerp(-240, 1640, eased)},0 ${lerp(-680, 1200, eased)},1920 ${lerp(-1040, 840, eased)},1920`}
              fill={color}
            />
            <polygon
              points={`${lerp(-240, 1640, eased)},0 ${lerp(-140, 1740, eased)},0 ${lerp(-580, 1300, eased)},1920 ${lerp(-680, 1200, eased)},1920`}
              fill={secondaryColor}
            />
          </g>
        ) : null}

        {kind === 'thermal-pulse' ? (
          <g>
            <rect
              x={0}
              y={0}
              width={1080}
              height={1920}
              fill={color}
              opacity={bell * 0.32}
            />
            <circle
              cx={540}
              cy={930}
              r={lerp(60, 1180, eased)}
              fill="none"
              stroke={secondaryColor}
              strokeWidth={lerp(80, 14, eased)}
              opacity={bell * 0.82}
            />
          </g>
        ) : null}

        {kind === 'starburst' ? (
          <g
            transform={`translate(540 840) rotate(${lerp(0, 45, eased).toFixed(1)}) scale(${lerp(0.2, 2.2, eased).toFixed(3)})`}
            opacity={bell * 0.85}
          >
            <path
              d="M 0 -420 Q 25 -25 420 0 Q 25 25 0 420 Q -25 25 -420 0 Q -25 -25 0 -420 Z"
              fill={color}
            />
            <path
              d="M 0 -270 Q 18 -18 270 0 Q 18 18 0 270 Q -18 18 -270 0 Q -18 -18 0 -270 Z"
              fill={secondaryColor}
            />
          </g>
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};
