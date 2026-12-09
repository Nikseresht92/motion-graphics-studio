import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { DEFAULT_FONT_FAMILY, clamp } from '../../engine';
import { CUES, SCENES } from './timings';

export const clampOpts = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

export const overlaySvgStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  pointerEvents: 'none',
};

const fullBleedImgStyle: React.CSSProperties = {
  width: '100%',
  height: '100%',
  objectFit: 'cover',
  display: 'block',
};

/**
 * Full-bleed Hero Kurzgesagt World wrapper with calibrated camera zoom/pan & atmospheric lighting
 */
export const HybridPlateLayer: React.FC<{
  src: string;
  scale?: number;
  translateX?: number;
  translateY?: number;
  rotate?: number;
  origin?: string;
  vignetteOpacity?: number;
  tintColor?: string;
  tintOpacity?: number;
  children?: React.ReactNode;
}> = ({
  src,
  scale = 1.03,
  translateX = 0,
  translateY = 0,
  rotate = 0,
  origin = '540px 960px',
  vignetteOpacity = 0.2,
  tintColor,
  tintOpacity = 0,
  children,
}) => {
  return (
    <AbsoluteFill style={{ overflow: 'hidden', backgroundColor: '#0A0826' }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translate(${translateX}px, ${translateY}px) rotate(${rotate}deg) scale(${scale})`,
          transformOrigin: origin,
        }}
      >
        <Img src={src} style={fullBleedImgStyle} />
        {tintColor && tintOpacity > 0 ? (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: tintColor,
              opacity: tintOpacity,
              pointerEvents: 'none',
            }}
          />
        ) : null}
        {vignetteOpacity > 0 ? (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `radial-gradient(circle at 50% 48%, rgba(8, 6, 30, 0) 46%, rgba(8, 6, 30, ${vignetteOpacity}) 100%)`,
              pointerEvents: 'none',
            }}
          />
        ) : null}
        {children}
      </div>
    </AbsoluteFill>
  );
};

/**
 * Crisp geometric Kurzgesagt starburst rays for impacts, confirmations & follows
 */
export const PopBurst: React.FC<{
  x: number;
  y: number;
  localFrame: number;
  color?: string;
  secondary?: string;
  radius?: number;
  rays?: number;
}> = ({
  x,
  y,
  localFrame,
  color = '#FACC15',
  secondary = '#38BDF8',
  radius = 115,
  rays = 10,
}) => {
  if (localFrame < 0 || localFrame > 22) {
    return null;
  }
  const prog = interpolate(localFrame, [0, 22], [0, 1], {
    ...clampOpts,
    easing: Easing.out(Easing.cubic),
  });
  const fade = interpolate(localFrame, [0, 4, 14, 22], [0, 1, 0.92, 0], clampOpts);
  const r1 = radius * (0.24 + prog * 0.62);
  const r2 = radius * (0.5 + prog * 0.56);

  return (
    <g transform={`translate(${x}, ${y})`} opacity={fade}>
      {Array.from({ length: rays }, (_, i) => {
        const a = (i / rays) * Math.PI * 2 + 0.18;
        return (
          <line
            key={`pb-${i}`}
            x1={Math.cos(a) * r1}
            y1={Math.sin(a) * r1}
            x2={Math.cos(a) * r2}
            y2={Math.sin(a) * r2}
            stroke={i % 2 === 0 ? color : secondary}
            strokeWidth={Math.max(2.5, 7 * (1 - prog * 0.58))}
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
};

/**
 * Story-matched Kurzgesagt geometric iris wipes across our 6 hero worlds
 */
export const HybridTransitionOverlay: React.FC<{ frame: number }> = ({ frame }) => {
  const cuts = [
    { at: CUES.s3Start, primary: '#0B102E', secondary: '#38BDF8', accent: '#FACC15' },
    { at: CUES.s5Start, primary: '#0D0B28', secondary: '#F59E0B', accent: '#38BDF8' },
    { at: CUES.s8Start, primary: '#0D1338', secondary: '#38BDF8', accent: '#FACC15' },
    { at: CUES.s10Start, primary: '#064E3B', secondary: '#10B981', accent: '#FACC15' },
    { at: CUES.s13Start, primary: '#3B0A1A', secondary: '#F43F5E', accent: '#FB923C' },
    { at: CUES.s14Start, primary: '#121338', secondary: '#FACC15', accent: '#38BDF8' },
  ];

  const active = cuts.find((c) => frame >= c.at - 9 && frame <= c.at + 11);
  if (!active) {
    return null;
  }

  const local = frame - (active.at - 9);
  const prog = interpolate(local, [0, 20], [0, 1], {
    ...clampOpts,
    easing: Easing.inOut(Easing.cubic),
  });
  const outerR = interpolate(prog, [0, 0.45, 1], [0, 1340, 1520], clampOpts);
  const holeR = interpolate(prog, [0.38, 1], [0, 1480], clampOpts);
  const bandW = Math.max(0, outerR - holeR);

  return (
    <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, zIndex: 24 }}>
      {bandW > 2 ? (
        <circle
          cx={540}
          cy={960}
          r={holeR + bandW * 0.5}
          fill="none"
          stroke={active.primary}
          strokeWidth={bandW}
        />
      ) : null}
      {bandW > 22 ? (
        <circle
          cx={540}
          cy={960}
          r={holeR + bandW * 0.24}
          fill="none"
          stroke={active.secondary}
          strokeWidth={Math.min(92, bandW * 0.34)}
        />
      ) : null}
      <circle
        cx={540}
        cy={960}
        r={interpolate(prog, [0.1, 0.72], [0, 1360], clampOpts)}
        fill="none"
        stroke={active.accent}
        strokeWidth={15}
        strokeDasharray="46 32"
        opacity={interpolate(prog, [0.1, 0.45, 0.78], [0, 0.85, 0], clampOpts)}
      />
    </svg>
  );
};

const grainStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  pointerEvents: 'none',
  mixBlendMode: 'overlay',
  opacity: 0.055,
  zIndex: 25,
};

/**
 * Tactile static paper grain unifying illustrated artworks & live Remotion overlays
 */
export const StaticGrainOverlay: React.FC = () => (
  <svg viewBox="0 0 1080 1920" style={grainStyle} preserveAspectRatio="none">
    <defs>
      <filter id="cc2KurzgesagtGrain">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.72"
          numOctaves="3"
          seed="29"
          stitchTiles="stitch"
        />
        <feColorMatrix type="saturate" values="0" />
      </filter>
    </defs>
    <rect x={0} y={0} width={1080} height={1920} filter="url(#cc2KurzgesagtGrain)" />
  </svg>
);

const captionWrapStyle: React.CSSProperties = {
  position: 'absolute',
  bottom: 0,
  left: 0,
  right: 0,
  height: 440,
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'center',
  paddingTop: 102,
  paddingLeft: 66,
  paddingRight: 66,
  background:
    'linear-gradient(to top, rgba(9, 7, 32, 0.86) 0%, rgba(9, 7, 32, 0.42) 56%, rgba(9, 7, 32, 0) 100%)',
  direction: 'rtl',
  fontFamily: DEFAULT_FONT_FAMILY,
  pointerEvents: 'none',
  zIndex: 30,
};

const captionTextStyle: React.CSSProperties = {
  margin: 0,
  maxWidth: 940,
  textAlign: 'center',
  fontSize: 43,
  lineHeight: 1.44,
  fontWeight: 900,
  color: '#FFFFFF',
  letterSpacing: -0.25,
  textShadow: '0 5px 0 rgba(11, 7, 38, 0.94), 0 2px 0 rgba(11, 7, 38, 0.88)',
  wordBreak: 'keep-all',
  textWrap: 'balance',
};

/**
 * Clean pure-white Persian captions — zero colored underlines, hides on final Follow CTA
 */
export const CleanCaptionOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const active = SCENES.find((s) => frame >= s.start && frame < s.end);
  if (!active || active.hideCaption) {
    return null;
  }

  const local = Math.max(0, frame - active.start);
  const enter = spring({ frame: local, fps, config: { damping: 14, stiffness: 205 } });
  const exit = interpolate(frame, [active.end - 7, active.end], [1, 0], clampOpts);

  return (
    <div style={{ ...captionWrapStyle, opacity: exit }}>
      <p
        style={{
          ...captionTextStyle,
          opacity: clamp(enter * exit, 0, 1),
          transform: `translateY(${interpolate(enter, [0, 1], [20, 0])}px)`,
        }}
      >
        {active.caption}
      </p>
    </div>
  );
};
