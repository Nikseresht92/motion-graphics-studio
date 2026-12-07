import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_FONT_FAMILY, clamp } from '../../engine';
import { LAYOUT_ZONES, getActiveBeat } from './timings';

const subtitleContainerStyle: React.CSSProperties = {
  position: 'absolute',
  bottom: 0,
  left: 0,
  right: 0,
  height: LAYOUT_ZONES.bottomHeight + 70,
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'center',
  paddingTop: 108,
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

const subtitlePlateStyle: React.CSSProperties = {
  maxWidth: 948,
  padding: '8px 18px',
  textAlign: 'center',
};

const subtitleTextStyle: React.CSSProperties = {
  margin: 0,
  fontSize: 47,
  lineHeight: 1.46,
  fontWeight: 900,
  color: '#FFFFFF',
  letterSpacing: -0.3,
  textShadow:
    '0 6px 24px rgba(2, 6, 23, 0.98), 0 3px 8px rgba(2, 6, 23, 0.95), 0 0 2px rgba(2, 6, 23, 0.95)',
  wordBreak: 'keep-all',
};

/**
 * Persistent Bottom 22% Kurzgesagt-style floating bold Persian Subtitles
 * over a seamless atmospheric gradient scrim (zero boxed card border)
 */
export const SubtitleOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const beat = getActiveBeat(frame);
  if (!beat) {
    return null;
  }

  const localFrame = Math.max(0, frame - beat.start);
  const enter = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 185, mass: 0.78 },
  });

  const exitOpacity = interpolate(
    frame,
    [beat.end - 8, beat.end],
    [1, 0],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );

  const opacity = clamp(enter * exitOpacity, 0, 1);
  const translateY = interpolate(enter, [0, 1], [24, 0]);
  const scale = interpolate(enter, [0, 1], [0.95, 1]);

  return (
    <div style={subtitleContainerStyle}>
      <div
        key={beat.id}
        style={{
          ...subtitlePlateStyle,
          opacity,
          transform: `translateY(${translateY}px) scale(${scale})`,
        }}
      >
        <p style={subtitleTextStyle}>{beat.subtitle}</p>
      </div>
    </div>
  );
};
