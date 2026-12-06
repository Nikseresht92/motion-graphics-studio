import React from 'react';
import {
  useCurrentFrame,
  useVideoConfig,
  spring,
  interpolate,
  interpolateColors,
} from 'remotion';
import { PALETTE } from './constants';

interface ClockVectorProps {
  size?: number;
  speed?: number;
  accentColor?: string;
}

export const ClockVector: React.FC<ClockVectorProps> = ({
  size = 180,
  speed = 2.2,
  accentColor = PALETTE.chargeSlow,
}) => {
  const frame = useCurrentFrame();

  const minuteDeg = (frame * 6 * speed) % 360;
  const hourDeg = (frame * 0.5 * speed) % 360;
  const tickWobble = Math.sin(frame * 0.45) * 1.5;

  return (
    <div
      style={{
        width: size,
        height: size,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        transform: `rotate(${tickWobble}deg)`,
        direction: 'ltr',
      }}
    >
      <svg width={size} height={size} viewBox="0 0 200 200" fill="none">
        <circle cx="108" cy="116" r="76" fill={PALETTE.shadowHard} />

        <rect
          x="84"
          y="12"
          width="32"
          height="20"
          rx="6"
          fill={accentColor}
          stroke={PALETTE.ink}
          strokeWidth="6"
        />
        <line
          x1="100"
          y1="32"
          x2="100"
          y2="42"
          stroke={PALETTE.ink}
          strokeWidth="6"
        />

        <rect
          x="148"
          y="34"
          width="18"
          height="16"
          rx="4"
          transform="rotate(38 148 34)"
          fill={PALETTE.accentGold}
          stroke={PALETTE.ink}
          strokeWidth="5"
        />

        <circle
          cx="100"
          cy="110"
          r="74"
          fill={PALETTE.cardBg}
          stroke={PALETTE.ink}
          strokeWidth="7"
        />

        <circle
          cx="100"
          cy="110"
          r="60"
          fill="none"
          stroke={accentColor}
          strokeWidth="4"
          strokeDasharray="10 8"
          opacity="0.7"
        />

        {[0, 90, 180, 270].map((angle) => (
          <line
            key={angle}
            x1="100"
            y1="50"
            x2="100"
            y2="62"
            stroke={PALETTE.ink}
            strokeWidth="5"
            strokeLinecap="round"
            transform={`rotate(${angle} 100 110)`}
          />
        ))}

        <line
          x1="100"
          y1="110"
          x2="100"
          y2="78"
          stroke={PALETTE.ink}
          strokeWidth="7"
          strokeLinecap="round"
          transform={`rotate(${hourDeg} 100 110)`}
        />

        <line
          x1="100"
          y1="110"
          x2="100"
          y2="60"
          stroke={PALETTE.accentRed}
          strokeWidth="5.5"
          strokeLinecap="round"
          transform={`rotate(${minuteDeg} 100 110)`}
        />

        <circle
          cx="100"
          cy="110"
          r="8"
          fill={PALETTE.accentGold}
          stroke={PALETTE.ink}
          strokeWidth="4"
        />
      </svg>
    </div>
  );
};

interface ThermometerVectorProps {
  level: number;
  size?: number;
}

export const ThermometerVector: React.FC<ThermometerVectorProps> = ({
  level,
  size = 170,
}) => {
  const frame = useCurrentFrame();
  const clamped = Math.max(0.1, Math.min(1, level));

  const mercuryColor = interpolateColors(
    clamped,
    [0.15, 0.55, 0.9],
    [PALETTE.chargeFast, PALETTE.chargeSlow, PALETTE.accentRed]
  );

  const tubeBottom = 132;
  const maxTubeHeight = 92;
  const currentHeight = clamped * maxTubeHeight;
  const topY = tubeBottom - currentHeight;

  const isHot = clamped > 0.72;
  const hotPulse = isHot ? 1 + Math.sin(frame * 0.35) * 0.05 : 1;

  return (
    <div
      style={{
        width: size,
        height: size,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        transform: `scale(${hotPulse})`,
        direction: 'ltr',
      }}
    >
      <svg width={size} height={size} viewBox="0 0 180 200" fill="none">
        {isHot && (
          <circle
            cx="90"
            cy="148"
            r={34 + Math.sin(frame * 0.3) * 6}
            fill={PALETTE.accentRed}
            opacity="0.22"
          />
        )}

        <path
          d="M80 26 C80 16 112 16 112 26 V126 A30 30 0 1 1 80 126 Z"
          fill={PALETTE.shadowHard}
        />

        <path
          d="M72 20 C72 10 104 10 104 20 V120 A30 30 0 1 1 72 120 Z"
          fill={PALETTE.cardBg}
          stroke={PALETTE.ink}
          strokeWidth="6.5"
          strokeLinejoin="round"
        />

        <rect x="81" y="34" width="14" height="98" rx="7" fill="#E5DFD2" />

        <rect
          x="81"
          y={topY}
          width="14"
          height={currentHeight + 8}
          rx="7"
          fill={mercuryColor}
        />

        <circle
          cx="88"
          cy="146"
          r="20"
          fill={mercuryColor}
          stroke={PALETTE.ink}
          strokeWidth="4.5"
        />
        <circle cx="81" cy="140" r="5" fill="#FFFFFF" opacity="0.45" />

        {[46, 66, 86, 106].map((yPos) => (
          <line
            key={yPos}
            x1="114"
            y1={yPos}
            x2="132"
            y2={yPos}
            stroke={PALETTE.ink}
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        ))}
      </svg>
    </div>
  );
};

interface SpeedGaugeVectorProps {
  value: number;
  width?: number;
}

export const SpeedGaugeVector: React.FC<SpeedGaugeVectorProps> = ({
  value,
  width = 210,
}) => {
  const clamped = Math.max(0, Math.min(1, value));
  const needleAngle = interpolate(clamped, [0, 1], [-72, 72]);
  const height = Math.round(width * 0.65);

  return (
    <div
      style={{
        width,
        height,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        direction: 'ltr',
      }}
    >
      <svg width={width} height={height} viewBox="0 0 220 140" fill="none">
        <path
          d="M28 124 A88 88 0 0 1 204 124 Z"
          fill={PALETTE.shadowHard}
        />

        <path
          d="M20 118 A88 88 0 0 1 196 118 Z"
          fill={PALETTE.cardBg}
          stroke={PALETTE.ink}
          strokeWidth="6.5"
          strokeLinejoin="round"
        />

        <path
          d="M36 112 A72 72 0 0 1 82 48"
          stroke={PALETTE.chargeSlow}
          strokeWidth="12"
          strokeLinecap="round"
        />

        <path
          d="M92 44 A72 72 0 0 1 124 44"
          stroke={PALETTE.accentGold}
          strokeWidth="12"
          strokeLinecap="round"
        />

        <path
          d="M134 48 A72 72 0 0 1 180 112"
          stroke={PALETTE.chargeFast}
          strokeWidth="12"
          strokeLinecap="round"
        />

        <g transform={`rotate(${needleAngle} 108 112)`}>
          <line
            x1="108"
            y1="112"
            x2="108"
            y2="46"
            stroke={PALETTE.ink}
            strokeWidth="7"
            strokeLinecap="round"
          />
        </g>

        <circle
          cx="108"
          cy="112"
          r="11"
          fill={PALETTE.accentRed}
          stroke={PALETTE.ink}
          strokeWidth="4.5"
        />
      </svg>
    </div>
  );
};

interface ShieldCheckVectorProps {
  size?: number;
  delay?: number;
}

export const ShieldCheckVector: React.FC<ShieldCheckVectorProps> = ({
  size = 150,
  delay = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping: 12, stiffness: 150 },
  });

  const checkDraw = interpolate(
    frame - delay,
    [10, 28],
    [110, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  return (
    <div
      style={{
        width: size,
        height: size,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        transform: `scale(${pop})`,
        direction: 'ltr',
      }}
    >
      <svg width={size} height={size} viewBox="0 0 180 190" fill="none">
        <path
          d="M96 22 L160 44 V96 C160 138 130 166 96 180 C62 166 32 138 32 96 V44 L96 22 Z"
          fill={PALETTE.shadowHard}
        />

        <path
          d="M88 14 L152 36 V88 C152 130 122 158 88 172 C54 158 24 130 24 88 V36 L88 14 Z"
          fill={PALETTE.chargeFast}
          stroke={PALETTE.ink}
          strokeWidth="6.5"
          strokeLinejoin="round"
        />

        <path
          d="M88 26 L36 44 V88 C36 122 60 146 88 158 V26 Z"
          fill="#FFFFFF"
          opacity="0.16"
        />

        <path
          d="M58 92 L80 114 L122 68"
          stroke={PALETTE.cardBg}
          strokeWidth="12"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="110"
          strokeDashoffset={checkDraw}
        />
      </svg>
    </div>
  );
};

interface EnergyBoltIconProps {
  size?: number;
  bgColor?: string;
}

export const EnergyBoltIcon: React.FC<EnergyBoltIconProps> = ({
  size = 130,
  bgColor = PALETTE.accentGold,
}) => {
  const frame = useCurrentFrame();
  const pulse = 1 + Math.sin(frame * 0.2) * 0.04;

  return (
    <div
      style={{
        width: size,
        height: size,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        transform: `scale(${pulse})`,
        direction: 'ltr',
      }}
    >
      <svg width={size} height={size} viewBox="0 0 150 150" fill="none">
        <circle cx="81" cy="81" r="60" fill={PALETTE.shadowHard} />
        <circle
          cx="73"
          cy="73"
          r="60"
          fill={bgColor}
          stroke={PALETTE.ink}
          strokeWidth="6.5"
        />
        <path
          d="M80 34 L48 79 H72 L64 114 L98 67 H74 L80 34 Z"
          fill={PALETTE.cardBg}
          stroke={PALETTE.ink}
          strokeWidth="5.5"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};