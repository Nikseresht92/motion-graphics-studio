import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_FONT_FAMILY, clamp } from '../../engine';
import { CaptionHighlightSpec, LAYOUT_ZONES, getActiveScene } from './timings';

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
  // Hue-shifted deep cosmic indigo fade instead of neutral dark black vignette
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

// Crisp flat Kurzgesagt editorial typography with hard hue-shifted offset drop shadow (zero muddy glow)
const headlineStyle: React.CSSProperties = {
  margin: 0,
  fontSize: 44,
  lineHeight: 1.46,
  fontWeight: 900,
  color: '#FFFFFF',
  letterSpacing: -0.3,
  textShadow: '0 5px 0 rgba(14, 8, 46, 0.92), 0 2px 0 rgba(14, 8, 46, 0.85)',
  wordBreak: 'keep-all',
  textWrap: 'balance',
};

const subCaptionStyle: React.CSSProperties = {
  margin: '12px 0 0',
  fontSize: 28,
  lineHeight: 1.38,
  fontWeight: 700,
  color: '#E0F2FE',
  textShadow: '0 3px 0 rgba(14, 8, 46, 0.88)',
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

const escapeRegex = (s: string): string =>
  s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const renderHighlightedHeadline = (
  text: string,
  highlights?: readonly CaptionHighlightSpec[]
): React.ReactNode => {
  if (!highlights || highlights.length === 0) {
    return renderBidiSafeText(text);
  }
  const colorMap = new Map<string, string>();
  for (const h of highlights) {
    colorMap.set(h.text, h.color);
  }
  const pattern = new RegExp(
    `(${highlights.map((h) => escapeRegex(h.text)).join('|')})`,
    'g'
  );
  const segments = text.split(pattern);

  return segments.map((seg, idx) => {
    const col = colorMap.get(seg);
    if (!col) {
      return <React.Fragment key={idx}>{renderBidiSafeText(seg)}</React.Fragment>;
    }
    const isLtrToken = /^\([A-Za-z0-9,\s:+−-]+\)$/.test(seg);
    return (
      <span
        key={idx}
        dir={isLtrToken ? 'ltr' : undefined}
        style={{
          color: col,
          borderBottom: `5px solid ${col}`,
          paddingBottom: 2,
          unicodeBidi: isLtrToken ? 'isolate' : undefined,
          display: isLtrToken ? 'inline-block' : 'inline',
        }}
      >
        {seg}
      </span>
    );
  });
};

/**
 * Editorial Kurzgesagt Persian Caption Overlay (crisp flat hard-offset shadow, hue-shifted base,
 * accent keyword highlighting for maximum visual hierarchy).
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
        <p style={headlineStyle}>
          {renderHighlightedHeadline(scene.caption, scene.highlightWords)}
        </p>
        {scene.subCaption ? (
          <p style={subCaptionStyle}>{renderBidiSafeText(scene.subCaption)}</p>
        ) : null}
      </div>
    </div>
  );
};
