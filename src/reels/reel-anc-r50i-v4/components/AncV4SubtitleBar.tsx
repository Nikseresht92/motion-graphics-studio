import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  ANC_THEME,
  NARRATION_CAPTION_BEATS,
  NARRATION_SYNC_OFFSET_FRAMES,
  TIMELINE,
  V4_PALETTE,
  V4_SAFE_ZONE,
} from '../timings';
import { isV4LightBackdrop } from '../layoutMath';

/**
 * Unboxed High-Legibility Persian Kinetic Subtitle Bar for ReelAncR50iV4:
 * - Strictly honors asymmetric Instagram Reels right safe-zone (right: 152px, width: 864px)
 * - Auto-hides cleanly during Scene 6B (1410..1500) so CTA stays completely uncluttered
 * - Dynamically adapts ink & subtle shadow between Obsidian Dark Studio and Sunlit Travertine Studio
 * - Zero backdrop-filter over WebGL canvas
 */
export const AncV4SubtitleBar: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Hide subtitles cleanly in Scene 6B (CTA)
  if (frame >= TIMELINE.s6B.from) {
    return null;
  }

  const shiftedFrame = frame - NARRATION_SYNC_OFFSET_FRAMES;
  const beat = NARRATION_CAPTION_BEATS.find(
    (b) => shiftedFrame >= b.start && shiftedFrame < b.end
  );
  if (!beat) return null;

  const localFrame = shiftedFrame - beat.start;
  const remaining = beat.end - shiftedFrame;

  const enter = spring({
    frame: localFrame,
    fps,
    config: { damping: 18, stiffness: 260, mass: 0.7 },
  });
  const fadeOut = interpolate(remaining, [0, 5], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const opacity = Math.min(1, enter) * fadeOut;
  const translateY = (1 - Math.min(1, enter)) * 14;

  const isLight = isV4LightBackdrop(frame);

  const accentColor =
    beat.accent === 'red'
      ? isLight
        ? '#C83242'
        : V4_PALETTE.crimsonGlow
      : beat.accent === 'yellow'
        ? isLight
          ? '#B45309'
          : V4_PALETTE.amber
        : isLight
          ? V4_PALETTE.emeraldDeep
          : V4_PALETTE.emerald;

  const baseColor = isLight ? V4_PALETTE.inkDark : V4_PALETTE.inkLight;
  const textShadow = isLight
    ? '0 2px 14px rgba(255, 255, 255, 0.9), 0 1px 4px rgba(255, 255, 255, 0.78)'
    : '0 2px 16px rgba(0, 0, 0, 0.85), 0 1px 3px rgba(0, 0, 0, 0.92)';

  const renderText = () => {
    if (!beat.highlight || !beat.text.includes(beat.highlight)) {
      return beat.text;
    }
    const idx = beat.text.indexOf(beat.highlight);
    const before = beat.text.slice(0, idx);
    const after = beat.text.slice(idx + beat.highlight.length);
    return (
      <>
        {before}
        <span style={{ color: accentColor, fontWeight: 900 }}>{beat.highlight}</span>
        {after}
      </>
    );
  };

  return (
    <div
      style={{
        position: 'absolute',
        top: V4_SAFE_ZONE.subtitleTop,
        left: V4_SAFE_ZONE.left,
        width: V4_SAFE_ZONE.width,
        minHeight: V4_SAFE_ZONE.subtitleHeight,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        direction: 'rtl',
        pointerEvents: 'none',
        opacity,
        transform: `translateY(${translateY}px)`,
      }}
    >
      <div
        style={{
          fontFamily: ANC_THEME.fontFamily,
          fontSize: 40,
          fontWeight: 900,
          lineHeight: 1.36,
          color: baseColor,
          textShadow,
          padding: '0 10px',
        }}
      >
        {renderText()}
      </div>
    </div>
  );
};
