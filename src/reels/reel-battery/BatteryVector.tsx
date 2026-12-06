import React, { useId } from 'react';
import { useCurrentFrame, interpolateColors, interpolate } from 'remotion';
import { PALETTE, TYPOGRAPHY } from './constants';

export type BatteryMode = 'auto' | 'fast' | 'slow' | 'overheat';

interface BatteryVectorProps {
  /** درصد شارژ فعلی بین ۰ تا ۱۰۰ */
  percentage: number;
  /** عرض نمایشی کامپوننت به پیکسل */
  width?: number;
  /** حالت رنگ‌بندی (در حالت auto بعد از ۸۰٪ خودکار نارنجی می‌شود) */
  mode?: BatteryMode;
  /** نمایش خط راهنمای ۸۰ درصد کنار باتری */
  showThresholdLine?: boolean;
  /** نمایش آیکون رعد و برق شارژ */
  showLightning?: boolean;
  /** نمایش عدد درصد به فارسی وسط باتری */
  showPercentageText?: boolean;
  /** شدت لرزش بدنه (برای لحظه ترمز روی ۸۰٪ یا داغ شدن) */
  shakeIntensity?: number;
}

/** تبدیل اعداد انگلیسی به فارسی */
const toPersianDigits = (value: number | string): string => {
  const persianMap = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return String(value).replace(/\d/g, (d) => persianMap[Number(d)]);
};

/** تولید مسیر موج سینوسی نرم برای سطح شارژ داخل باتری */
const buildWavePath = (
  startX: number,
  endX: number,
  baseY: number,
  bottomY: number,
  amplitude: number,
  phase: number,
  frequency: number
): string => {
  const points: string[] = [];
  const step = 10;

  for (let x = startX; x <= endX; x += step) {
    const y = baseY + Math.sin(x * frequency + phase) * amplitude;
    points.push(`${x === startX ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }

  points.push(`L ${endX} ${bottomY}`);
  points.push(`L ${startX} ${bottomY}`);
  points.push('Z');

  return points.join(' ');
};

export const BatteryVector: React.FC<BatteryVectorProps> = ({
  percentage,
  width = 340,
  mode = 'auto',
  showThresholdLine = true,
  showLightning = true,
  showPercentageText = true,
  shakeIntensity = 0,
}) => {
  const frame = useCurrentFrame();
  const rawId = useId();
  const clipId = `bat-clip-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  const clamped = Math.max(0, Math.min(100, percentage));
  const roundedPercent = Math.round(clamped);

  const innerX = 66;
  const innerY = 80;
  const innerW = 188;
  const innerH = 418;
  const innerBottom = innerY + innerH;

  const fillHeight = (clamped / 100) * innerH;
  const fillTopY = innerBottom - fillHeight;
  const threshold80Y = innerBottom - 0.8 * innerH;
  const reached80 = clamped >= 79.5;

  let fillColor = PALETTE.chargeFast;
  if (mode === 'fast') {
    fillColor = PALETTE.chargeFast;
  } else if (mode === 'slow') {
    fillColor = PALETTE.chargeSlow;
  } else if (mode === 'overheat') {
    fillColor = PALETTE.accentRed;
  } else {
    fillColor = interpolateColors(
      clamped,
      [0, 77, 83, 100],
      [
        PALETTE.chargeFast,
        PALETTE.chargeFast,
        PALETTE.chargeSlow,
        PALETTE.chargeSlow,
      ]
    );
  }

  const isCalm = mode === 'slow' || (mode === 'auto' && reached80);
  const waveAmp =
    clamped <= 2 || clamped >= 99
      ? 0
      : isCalm
      ? 3.5
      : mode === 'overheat'
      ? 8
      : 6.5;
  const waveSpeed = isCalm ? 0.09 : mode === 'overheat' ? 0.28 : 0.18;

  const backWave = buildWavePath(
    innerX - 8,
    innerX + innerW + 8,
    fillTopY - 2,
    innerBottom + 10,
    waveAmp,
    frame * waveSpeed + 1.8,
    0.032
  );

  const frontWave = buildWavePath(
    innerX - 8,
    innerX + innerW + 8,
    fillTopY,
    innerBottom + 10,
    waveAmp,
    frame * waveSpeed,
    0.036
  );

  const shakeX =
    shakeIntensity > 0 ? Math.sin(frame * 1.9) * shakeIntensity : 0;
  const shakeRot =
    shakeIntensity > 0 ? Math.cos(frame * 1.5) * (shakeIntensity * 0.25) : 0;

  const boltPulse = 1 + Math.sin(frame * (isCalm ? 0.1 : 0.24)) * 0.06;

  const heatOpacity =
    mode === 'overheat'
      ? interpolate(Math.sin(frame * 0.2), [-1, 1], [0.45, 0.95])
      : 0;

  const aspectHeight = Math.round((width * 560) / 360);

  return (
    <div
      style={{
        width,
        height: aspectHeight,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        transform: `translateX(${shakeX}px) rotate(${shakeRot}deg)`,
        direction: 'ltr',
      }}
    >
      <svg
        width={width}
        height={aspectHeight}
        viewBox="0 0 360 560"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <clipPath id={clipId}>
            <rect
              x={innerX}
              y={innerY}
              width={innerW}
              height={innerH}
              rx="22"
            />
          </clipPath>
        </defs>

        {mode === 'overheat' && (
          <g
            stroke={PALETTE.accentRed}
            strokeWidth="5"
            strokeLinecap="round"
            opacity={heatOpacity}
          >
            <path
              d={`M 105 ${18 - (frame % 14)} Q 97 ${8 - (frame % 14)} 105 ${-2 - (frame % 14)}`}
            />
            <path
              d={`M 160 ${14 - ((frame + 5) % 14)} Q 152 ${4 - ((frame + 5) % 14)} 160 ${-6 - ((frame + 5) % 14)}`}
            />
            <path
              d={`M 215 ${18 - ((frame + 9) % 14)} Q 207 ${8 - ((frame + 9) % 14)} 215 ${-2 - ((frame + 9) % 14)}`}
            />
          </g>
        )}

        <rect
          x="128"
          y="36"
          width="90"
          height="42"
          rx="14"
          fill={PALETTE.shadowHard}
        />
        <rect
          x="64"
          y="78"
          width="220"
          height="450"
          rx="34"
          fill={PALETTE.shadowHard}
        />

        <rect
          x="115"
          y="24"
          width="90"
          height="44"
          rx="14"
          fill={PALETTE.cardBg}
          stroke={PALETTE.ink}
          strokeWidth="8"
        />
        <line
          x1="136"
          y1="42"
          x2="184"
          y2="42"
          stroke={PALETTE.ink}
          strokeWidth="4"
          strokeLinecap="round"
          opacity="0.3"
        />

        <rect
          x="50"
          y="64"
          width="220"
          height="450"
          rx="34"
          fill={PALETTE.cardBg}
          stroke={PALETTE.ink}
          strokeWidth="8"
        />

        <rect
          x={innerX}
          y={innerY}
          width={innerW}
          height={innerH}
          rx="22"
          fill="#EAE4D7"
        />

        <g clipPath={`url(#${clipId})`}>
          <path d={backWave} fill={fillColor} opacity="0.55" />
          <path d={frontWave} fill={fillColor} />

          {!isCalm && clamped > 12 && clamped < 98 && (
            <g fill="#FFFFFF" opacity="0.38">
              <circle
                cx="112"
                cy={innerBottom - ((frame * 3.2) % Math.max(20, fillHeight))}
                r="7"
              />
              <circle
                cx="196"
                cy={
                  innerBottom -
                  (((frame + 22) * 2.6) % Math.max(20, fillHeight))
                }
                r="5"
              />
              <circle
                cx="154"
                cy={
                  innerBottom -
                  (((frame + 45) * 3.8) % Math.max(20, fillHeight))
                }
                r="6"
              />
            </g>
          )}

          {[0.2, 0.4, 0.6].map((ratio) => {
            const yPos = innerBottom - ratio * innerH;
            return (
              <line
                key={ratio}
                x1={innerX + 14}
                y1={yPos}
                x2={innerX + innerW - 14}
                y2={yPos}
                stroke={PALETTE.ink}
                strokeWidth="2.5"
                strokeDasharray="6 8"
                opacity="0.16"
              />
            );
          })}

          <rect
            x={innerX + 14}
            y={innerY + 18}
            width="16"
            height={innerH - 36}
            rx="8"
            fill="#FFFFFF"
            opacity="0.28"
          />
        </g>

        <rect
          x={innerX}
          y={innerY}
          width={innerW}
          height={innerH}
          rx="22"
          stroke={PALETTE.ink}
          strokeWidth="4"
          opacity="0.25"
        />

        {showThresholdLine && (
          <g>
            <line
              x1={innerX - 10}
              y1={threshold80Y}
              x2={innerX + innerW + 26}
              y2={threshold80Y}
              stroke={reached80 ? PALETTE.accentRed : PALETTE.ink}
              strokeWidth="4.5"
              strokeDasharray="10 7"
              strokeLinecap="round"
            />
            <rect
              x="280"
              y={threshold80Y - 22}
              width="72"
              height="44"
              rx="12"
              fill={reached80 ? PALETTE.accentGold : PALETTE.cardBg}
              stroke={PALETTE.ink}
              strokeWidth="4"
            />
            <text
              x="316"
              y={threshold80Y + 8}
              textAnchor="middle"
              fill={PALETTE.ink}
              fontSize="24"
              fontWeight="900"
              fontFamily={TYPOGRAPHY.fontFamily}
            >
              ۸۰٪
            </text>
          </g>
        )}

        {showLightning && (
          <g
            transform={`translate(160, 215) scale(${boltPulse}) translate(-160, -215)`}
          >
            <path
              d="M170 165 L132 222 H160 L150 266 L190 207 H162 L170 165 Z"
              fill={PALETTE.accentGold}
              stroke={PALETTE.ink}
              strokeWidth="6"
              strokeLinejoin="round"
            />
          </g>
        )}

        {showPercentageText && (
          <g>
            <rect
              x="92"
              y="328"
              width="136"
              height="74"
              rx="18"
              fill={PALETTE.cardBg}
              stroke={PALETTE.ink}
              strokeWidth="5"
              opacity="0.96"
            />
            <text
              x="160"
              y="379"
              textAnchor="middle"
              fill={PALETTE.ink}
              fontSize="44"
              fontWeight="900"
              fontFamily={TYPOGRAPHY.fontFamily}
            >
              {toPersianDigits(roundedPercent)}٪
            </text>
          </g>
        )}
      </svg>
    </div>
  );
};