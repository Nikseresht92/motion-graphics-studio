import React from 'react';
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { computeSceneTransition } from '../math';
import {
  COLORS,
  FONT_FAMILY,
  OVERLAP_FRAMES,
  SAFE_ZONE,
  SceneWindowSpec,
} from '../timings';

/* ============================================================================
   1. SceneFrame — Handles 0.4s (12f) Overlapping Cubic Transitions
============================================================================ */

export interface SceneFrameProps {
  scene: SceneWindowSpec;
  children: React.ReactNode;
}

export const SceneFrame: React.FC<SceneFrameProps> = ({ scene, children }) => {
  const localFrame = useCurrentFrame();
  const { opacity, enterProgress, exitProgress } = computeSceneTransition(
    localFrame,
    scene.duration,
    scene.hasFadeIn,
    scene.hasFadeOut,
    OVERLAP_FRAMES
  );

  const subtleScale =
    1 + (1 - enterProgress) * 0.025 - exitProgress * 0.02;

  return (
    <AbsoluteFill
      style={{
        opacity,
        transform: `scale(${subtleScale})`,
        transformOrigin: `${SAFE_ZONE.centerX}px 880px`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/* ============================================================================
   2. LtrToken — Isolates numbers and English tech terms inside RTL Persian
============================================================================ */

export interface LtrTokenProps {
  children: React.ReactNode;
  style?: React.CSSProperties;
}

export const LtrToken: React.FC<LtrTokenProps> = ({ children, style }) => (
  <span
    style={{
      direction: 'ltr',
      unicodeBidi: 'isolate',
      display: 'inline-block',
      ...style,
    }}
  >
    {children}
  </span>
);

/* ============================================================================
   3. TitleCallout — Punchy 2-4 word Kurzgesagt Top Persian Callout (Safe Zone)
============================================================================ */

export interface TitleCalloutProps {
  children: React.ReactNode;
  startFrame?: number;
  top?: number;
  accentColor?: string;
  fontSize?: number;
  subtitle?: React.ReactNode;
}

export const TitleCallout: React.FC<TitleCalloutProps> = ({
  children,
  startFrame = 0,
  top = 228,
  accentColor = COLORS.cyan,
  fontSize = 62,
  subtitle,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const prog = spring({
    frame: frame - startFrame,
    fps,
    config: { damping: 14, stiffness: 170, mass: 0.85 },
  });

  if (frame < startFrame) {
    return null;
  }

  return (
    <div
      style={{
        position: 'absolute',
        top,
        left: SAFE_ZONE.left,
        width: SAFE_ZONE.width,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        direction: 'rtl',
        fontFamily: FONT_FAMILY,
        opacity: Math.min(1, prog * 1.4),
        transform: `translateY(${(1 - prog) * -28}px) scale(${0.92 + prog * 0.08})`,
        pointerEvents: 'none',
        zIndex: 40,
      }}
    >
      <div
        style={{
          fontSize,
          fontWeight: 900,
          lineHeight: 1.25,
          color: COLORS.white,
          textShadow: `0 6px 0 ${COLORS.ink}, 0 0 28px ${accentColor}55`,
          letterSpacing: '-0.01em',
          padding: '0 12px',
        }}
      >
        {children}
      </div>
      <div
        style={{
          marginTop: 12,
          height: 6,
          width: `${Math.round(prog * 140)}px`,
          borderRadius: 999,
          backgroundColor: accentColor,
          border: `2px solid ${COLORS.ink}`,
          boxShadow: `0 0 18px ${accentColor}AA`,
        }}
      />
      {subtitle ? (
        <div
          style={{
            marginTop: 14,
            fontSize: 32,
            fontWeight: 700,
            color: COLORS.textSoft,
            textShadow: `0 4px 0 ${COLORS.ink}`,
          }}
        >
          {subtitle}
        </div>
      ) : null}
    </div>
  );
};

/* ============================================================================
   4. KurzgesagtPill — Thick-Outlined Vector Callout Pill
============================================================================ */

export interface KurzgesagtPillProps {
  children: React.ReactNode;
  bgColor?: string;
  borderColor?: string;
  textColor?: string;
  glowColor?: string;
  fontSize?: number;
  padding?: string;
  style?: React.CSSProperties;
}

export const KurzgesagtPill: React.FC<KurzgesagtPillProps> = ({
  children,
  bgColor = COLORS.bgCardElevated,
  borderColor = COLORS.cyan,
  textColor = COLORS.white,
  glowColor,
  fontSize = 36,
  padding = '16px 34px',
  style,
}) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 12,
      padding,
      borderRadius: 999,
      backgroundColor: bgColor,
      border: `4px solid ${COLORS.ink}`,
      boxShadow: `0 8px 0 ${COLORS.ink}, inset 0 0 0 3px ${borderColor}${glowColor ? `, 0 0 26px ${glowColor}66` : ''}`,
      color: textColor,
      fontFamily: FONT_FAMILY,
      fontSize,
      fontWeight: 800,
      direction: 'rtl',
      lineHeight: 1.2,
      whiteSpace: 'nowrap',
      ...style,
    }}
  >
    {children}
  </div>
);

/* ============================================================================
   5. PopBurst — Radiating Kurzgesagt Vector Action Ticks
============================================================================ */

export interface PopBurstProps {
  cx: number;
  cy: number;
  startFrame: number;
  color?: string;
  radius?: number;
  rays?: number;
}

export const PopBurst: React.FC<PopBurstProps> = ({
  cx,
  cy,
  startFrame,
  color = COLORS.gold,
  radius = 85,
  rays = 10,
}) => {
  const frame = useCurrentFrame();
  const elapsed = frame - startFrame;
  if (elapsed < 0 || elapsed > 20) {
    return null;
  }

  const t = elapsed / 20;
  const innerR = radius * (0.25 + t * 0.78);
  const outerR = radius * (0.45 + t * 0.92);
  const opacity = t < 0.25 ? t * 4 : Math.max(0, 1 - (t - 0.25) / 0.75);

  return (
    <g transform={`translate(${cx}, ${cy})`} opacity={opacity}>
      {Array.from({ length: rays }, (_, i) => {
        const angle = (i / rays) * Math.PI * 2;
        const x1 = Math.cos(angle) * innerR;
        const y1 = Math.sin(angle) * innerR;
        const x2 = Math.cos(angle) * outerR;
        const y2 = Math.sin(angle) * outerR;
        return (
          <line
            key={i}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={color}
            strokeWidth={5.5 * (1 - t * 0.5)}
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
};

/* ============================================================================
   6. UsbCConnectorVector — Detailed Kurzgesagt Flat-Vector USB-C Plug & Cord
============================================================================ */

export interface UsbCConnectorVectorProps {
  x: number;
  y: number;
  scale?: number;
  accentColor?: string;
  cordLength?: number;
  idPrefix: string;
  wobbleDeg?: number;
  heatRatio?: number;
}

export const UsbCConnectorVector: React.FC<UsbCConnectorVectorProps> = ({
  x,
  y,
  scale = 1,
  accentColor = COLORS.cyan,
  cordLength = 340,
  idPrefix,
  wobbleDeg = 0,
  heatRatio = 0,
}) => {
  const shellMain = heatRatio > 0.1 ? '#3B1E2E' : '#1E293B';
  const shellSide = heatRatio > 0.1 ? '#26121D' : '#111827';
  const shellHighlight = heatRatio > 0.1 ? '#642B44' : '#334155';

  return (
    <g transform={`translate(${x}, ${y}) rotate(${wobbleDeg}) scale(${scale})`}>
      <defs>
        <linearGradient
          id={`${idPrefix}-metal`}
          x1="0%"
          y1="0%"
          x2="100%"
          y2="0%"
        >
          <stop offset="0%" stopColor="#94A3B8" />
          <stop offset="32%" stopColor="#E2E8F0" />
          <stop offset="68%" stopColor="#CBD5E1" />
          <stop offset="100%" stopColor="#64748B" />
        </linearGradient>
      </defs>

      {/* Braided/Matte Cable Cord descending below strain relief */}
      <g>
        <rect
          x={-22}
          y={162}
          width={44}
          height={cordLength}
          rx={18}
          fill={shellSide}
          stroke={COLORS.ink}
          strokeWidth={6}
        />
        {/* Highlight rib on left side of cord */}
        <rect
          x={-13}
          y={168}
          width={10}
          height={Math.max(10, cordLength - 16)}
          rx={5}
          fill={shellHighlight}
          opacity={0.7}
        />
        {/* Subtle braided diagonal hatching */}
        {Array.from(
          { length: Math.floor(cordLength / 26) },
          (_, idx) => 182 + idx * 26
        ).map((cy) => (
          <line
            key={cy}
            x1={-16}
            y1={cy}
            x2={16}
            y2={cy + 10}
            stroke={COLORS.ink}
            strokeWidth={2.5}
            opacity={0.35}
          />
        ))}
      </g>

      {/* Segmented Strain-Relief Collar */}
      <path
        d="M -36 108 L 36 108 L 28 168 L -28 168 Z"
        fill={shellMain}
        stroke={COLORS.ink}
        strokeWidth={6}
        strokeLinejoin="round"
      />
      {[122, 138, 154].map((ry) => (
        <line
          key={ry}
          x1={-25}
          y1={ry}
          x2={25}
          y2={ry}
          stroke={COLORS.ink}
          strokeWidth={4.5}
          strokeLinecap="round"
        />
      ))}

      {/* Main Connector Grip Housing */}
      <rect
        x={-52}
        y={-18}
        width={104}
        height={132}
        rx={22}
        fill={shellMain}
        stroke={COLORS.ink}
        strokeWidth={6.5}
      />
      {/* Cel-shaded right shadow band on housing */}
      <path
        d="M 16 -15 L 30 -15 Q 49 -15 49 4 L 49 92 Q 49 111 30 111 L 16 111 Z"
        fill={shellSide}
      />
      {/* Specular highlight bar on left side */}
      <rect
        x={-39}
        y={-2}
        width={12}
        height={98}
        rx={6}
        fill={shellHighlight}
        opacity={0.85}
      />
      {/* Molded grip indentation + Accent stripe */}
      <rect
        x={-28}
        y={26}
        width={56}
        height={50}
        rx={12}
        fill={shellSide}
        stroke={COLORS.ink}
        strokeWidth={4}
      />
      <rect
        x={-18}
        y={46}
        width={36}
        height={10}
        rx={5}
        fill={accentColor}
        opacity={0.92}
      />
      {/* USB-C micro icon dots */}
      <circle cx={-12} cy={14} r={3.5} fill={accentColor} opacity={0.65} />
      <circle cx={0} cy={14} r={3.5} fill={accentColor} opacity={0.95} />
      <circle cx={12} cy={14} r={3.5} fill={accentColor} opacity={0.65} />

      {/* Metallic USB-C Plug Tip */}
      <rect
        x={-34}
        y={-94}
        width={68}
        height={78}
        rx={14}
        fill={`url(#${idPrefix}-metal)`}
        stroke={COLORS.ink}
        strokeWidth={6}
      />
      {/* Plug Seam & Locking Detents */}
      <rect
        x={-20}
        y={-72}
        width={40}
        height={18}
        rx={5}
        fill={COLORS.metalDark}
        stroke={COLORS.ink}
        strokeWidth={3.5}
      />
      {/* Gold Contact Pin Hints */}
      {[-12, -4, 4, 12].map((px) => (
        <rect
          key={px}
          x={px - 2}
          y={-68}
          width={4}
          height={10}
          rx={1.5}
          fill={COLORS.copperBright}
        />
      ))}
      {/* Metallic Specular Rim */}
      <rect
        x={-26}
        y={-86}
        width={8}
        height={60}
        rx={4}
        fill="#FFFFFF"
        opacity={0.55}
      />
    </g>
  );
};
