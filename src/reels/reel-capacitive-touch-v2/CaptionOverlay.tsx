import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_FONT_FAMILY, clamp } from '../../engine';
import { LAYOUT_ZONES, getActiveScene } from './timings';

const containerStyle: React.CSSProperties = {
  position: 'absolute',
  bottom: 0,
  left: 0,
  right: 0,
  height: LAYOUT_ZONES.bottomHeight + 70,
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'center',
  paddingTop: 102,
  paddingLeft: 66,
  paddingRight: 66,
  paddingBottom: 120,
  background:
    'linear-gradient(to top, rgba(4, 7, 22, 0.88) 0%, rgba(4, 7, 22, 0.62) 52%, rgba(4, 7, 22, 0) 100%)',
  direction: 'rtl',
  fontFamily: DEFAULT_FONT_FAMILY,
  pointerEvents: 'none',
  zIndex: 30,
};

const textWrapStyle: React.CSSProperties = {
  maxWidth: 976,
  padding: '6px 14px',
  textAlign: 'center',
};

const headlineStyle: React.CSSProperties = {
  margin: 0,
  fontSize: 44,
  lineHeight: 1.44,
  fontWeight: 900,
  color: '#FFFFFF',
  letterSpacing: -0.3,
  textShadow:
    '0 6px 24px rgba(2, 6, 23, 0.98), 0 3px 8px rgba(2, 6, 23, 0.95), 0 0 2px rgba(2, 6, 23, 0.95)',
  wordBreak: 'keep-all',
  textWrap: 'balance',
};

const subCaptionStyle: React.CSSProperties = {
  margin: '10px 0 0',
  fontSize: 29,
  lineHeight: 1.4,
  fontWeight: 700,
  color: '#BAE6FD',
  textShadow: '0 4px 16px rgba(2, 6, 23, 0.96)',
  wordBreak: 'keep-all',
  textWrap: 'balance',
};

const LTR_PAREN_REGEX = /(\([A-Za-z0-9,\s:+−-]+\))/g;

const renderBidiSafeText = (text: string): React.ReactNode => {
  const parts = text.split(LTR_PAREN_REGEX);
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
 * Floating bold Kurzgesagt Persian Caption Overlay (zero boxed card border)
 * Automatically fades out cleanly when Scene 10 transitions into the 2-Option CTA.
 */
export const CaptionOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scene = getActiveScene(frame);
  if (!scene) {
    return null;
  }

  const localFrame = Math.max(0, frame - scene.start);
  const enter = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 185, mass: 0.78 },
  });

  const endHideFrame =
    scene.hideCaptionAfterLocalFrame !== undefined
      ? scene.start + scene.hideCaptionAfterLocalFrame
      : scene.end;

  const exitOpacity = interpolate(
    frame,
    [endHideFrame - 10, endHideFrame],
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
  const translateY = interpolate(enter, [0, 1], [24, 0]);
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
