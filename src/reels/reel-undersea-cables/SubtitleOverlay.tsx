import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_FONT_FAMILY, clamp } from '../../engine';
import { LAYOUT_ZONES, getActiveBeat } from './timings';

const subtitleContainerStyle: React.CSSProperties = {
  position: 'absolute',
  bottom: 0,
  left: 0,
  right: 0,
  height: LAYOUT_ZONES.bottomHeight,
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'center',
  paddingTop: 34,
  paddingLeft: 64,
  paddingRight: 64,
  paddingBottom: 120,
  direction: 'rtl',
  fontFamily: DEFAULT_FONT_FAMILY,
  pointerEvents: 'none',
  zIndex: 30,
};

const subtitlePlateStyle: React.CSSProperties = {
  maxWidth: 940,
  padding: '22px 36px',
  borderRadius: 28,
  backgroundColor: 'rgba(6, 11, 24, 0.52)',
  border: '2px solid rgba(255, 255, 255, 0.14)',
  boxShadow: '0 16px 38px rgba(2, 6, 23, 0.48)',
  textAlign: 'center',
};

const subtitleTextStyle: React.CSSProperties = {
  margin: 0,
  fontSize: 44,
  lineHeight: 1.48,
  fontWeight: 900,
  color: '#FFFFFF',
  textShadow:
    '0 4px 18px rgba(2, 6, 23, 0.95), 0 2px 4px rgba(0, 0, 0, 0.9)',
  wordBreak: 'keep-all',
};

/**
 * Persistent Bottom 22% bold Persian Subtitle Overlay synced to all 20 beats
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
  const translateY = interpolate(enter, [0, 1], [28, 0]);
  const scale = interpolate(enter, [0, 1], [0.94, 1]);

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
