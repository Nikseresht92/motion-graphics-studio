import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_FONT_FAMILY, clamp } from '../../engine';
import { LAYOUT_ZONES, getActiveScene } from './timings';

const containerStyle: React.CSSProperties = {
  position: 'absolute',
  bottom: 0,
  left: 0,
  right: 0,
  height: LAYOUT_ZONES.bottomHeight + 54,
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'center',
  paddingTop: 94,
  paddingLeft: 66,
  paddingRight: 66,
  paddingBottom: 120,
  background:
    'linear-gradient(to top, rgba(16, 10, 48, 0.82) 0%, rgba(16, 10, 48, 0.42) 52%, rgba(16, 10, 48, 0) 100%)',
  direction: 'rtl',
  fontFamily: DEFAULT_FONT_FAMILY,
  pointerEvents: 'none',
  zIndex: 30,
};

const textWrapStyle: React.CSSProperties = {
  maxWidth: 960,
  padding: '4px 12px',
  textAlign: 'center',
};

// Clean pure-white Kurzgesagt editorial typography with hard hue-shifted drop shadow (zero colored underlines)
const headlineStyle: React.CSSProperties = {
  margin: 0,
  fontSize: 43,
  lineHeight: 1.42,
  fontWeight: 900,
  color: '#FFFFFF',
  letterSpacing: -0.3,
  textShadow: '0 5px 0 rgba(14, 8, 46, 0.92), 0 2px 0 rgba(14, 8, 46, 0.85)',
  wordBreak: 'keep-all',
  textWrap: 'balance',
};

const subCaptionStyle: React.CSSProperties = {
  margin: '10px 0 0',
  fontSize: 28,
  lineHeight: 1.38,
  fontWeight: 700,
  color: '#E0F2FE',
  textShadow: '0 3px 0 rgba(14, 8, 46, 0.88)',
  wordBreak: 'keep-all',
  textWrap: 'balance',
};

const LTR_TOKEN_REGEX = /(GPS|SIM|\([A-Za-z0-9,\s:+−-]+\))/g;

const renderBidiSafeText = (text: string): React.ReactNode => {
  const parts = text.split(LTR_TOKEN_REGEX);
  if (parts.length === 1) {
    return text;
  }
  return parts.map((part, idx) =>
    idx % 2 === 1 ? (
      <span
        key={idx}
        dir="ltr"
        style={{ unicodeBidi: 'isolate', display: 'inline-block' }}
      >
        {part}
      </span>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
};

/**
 * Clean pure-white Persian editorial CaptionOverlay for ReelGPSV2
 * Automatically hides cleanly during Scene 20 CTA card.
 */
export const CaptionOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scene = getActiveScene(frame);
  if (!scene || scene.hideCaption || !scene.caption) {
    return null;
  }

  const localFrame = Math.max(0, frame - scene.start);
  const enter = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 195, mass: 0.74 },
  });

  const exitOpacity = interpolate(
    frame,
    [scene.end - 8, scene.end],
    [1, 0],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );

  if (exitOpacity <= 0.01) {
    return null;
  }

  const opacity = clamp(enter * exitOpacity, 0, 1);
  const translateY = interpolate(enter, [0, 1], [22, 0]);
  const scale = interpolate(enter, [0, 1], [0.95, 1]);

  return (
    <div style={{ ...containerStyle, opacity: exitOpacity }}>
      <div
        key={scene.id}
        style={{
          ...textWrapStyle,
          opacity,
          transform: `translateY(${translateY}px) scale(${scale})`,
        }}
      >
        <p style={headlineStyle}>{renderBidiSafeText(scene.caption)}</p>
        {scene.subCaption ? (
          <p style={subCaptionStyle}>{renderBidiSafeText(scene.subCaption)}</p>
        ) : null}
      </div>
    </div>
  );
};
