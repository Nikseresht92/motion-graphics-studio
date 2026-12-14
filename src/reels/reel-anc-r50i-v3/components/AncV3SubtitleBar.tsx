import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { LtrSpan } from '../../reel-anc-r50i/components/LtrSpan';
import {
  ANC_THEME,
  NARRATION_CAPTION_BEATS,
  NARRATION_SYNC_OFFSET_FRAMES,
  TIMELINE,
  type AncCaptionAccent,
} from '../../reel-anc-r50i/cues';
import { V3_PALETTE, V3_SAFE_ZONE } from '../timings';

const ACCENT_INK: Record<AncCaptionAccent, { ink: string; wash: string; underline: string }> = {
  red: {
    ink: V3_PALETTE.vermilion,
    wash: 'rgba(226, 59, 45, 0.14)',
    underline: 'rgba(226, 59, 45, 0.55)',
  },
  mint: {
    ink: V3_PALETTE.teal,
    wash: 'rgba(10, 135, 92, 0.14)',
    underline: 'rgba(10, 135, 92, 0.55)',
  },
  yellow: {
    ink: '#B45309',
    wash: 'rgba(217, 119, 6, 0.16)',
    underline: 'rgba(217, 119, 6, 0.55)',
  },
};

const LATIN_TOKEN_REGEX = /(R50i NC|Soundcore|Anker)/g;

const renderWithBidiIsolation = (segment: string, keyPrefix: string) => {
  const parts = segment.split(LATIN_TOKEN_REGEX);
  return parts.map((part, idx) => {
    if (part === 'R50i NC' || part === 'Soundcore' || part === 'Anker') {
      return (
        <LtrSpan key={`${keyPrefix}-ltr-${idx}`} style={{ fontWeight: 900 }}>
          {part}
        </LtrSpan>
      );
    }
    return <React.Fragment key={`${keyPrefix}-txt-${idx}`}>{part}</React.Fragment>;
  });
};

/**
 * Refined Swiss Daylight Editorial Subtitle Bar (V3):
 * - Crisp graphite ink over warm alabaster paper with gentle legibility halo
 * - Emphasized Persian keyword receives an animated editorial marker wash + subtle bottom rule
 * - Strictly honors V3_SAFE_ZONE and auto-hides in Scene 6B (1410..1500)
 */
export const AncV3SubtitleBar: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame >= TIMELINE.s6B.from) {
    return null;
  }

  const syncedFrame = frame - NARRATION_SYNC_OFFSET_FRAMES;
  const beat = NARRATION_CAPTION_BEATS.find(
    (entry) => syncedFrame >= entry.start && syncedFrame < entry.end
  );
  if (!beat) {
    return null;
  }

  const localFrame = syncedFrame - beat.start;
  const beatDuration = beat.end - beat.start;

  const pop = spring({
    frame: localFrame,
    fps,
    config: { damping: 16, stiffness: 270, mass: 0.65 },
  });

  const fadeOut = interpolate(
    localFrame,
    [Math.max(0, beatDuration - 5), beatDuration],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const highlightSweep = interpolate(localFrame, [2, 12], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const isDarkInterrupt = frame >= TIMELINE.s2B.from && frame < TIMELINE.s2B.end;
  const palette = ACCENT_INK[beat.accent];
  const highlightIndex = beat.highlight ? beat.text.indexOf(beat.highlight) : -1;
  const before = highlightIndex >= 0 ? beat.text.slice(0, highlightIndex) : beat.text;
  const highlighted =
    highlightIndex >= 0 && beat.highlight
      ? beat.text.slice(highlightIndex, highlightIndex + beat.highlight.length)
      : '';
  const after =
    highlightIndex >= 0 && beat.highlight
      ? beat.text.slice(highlightIndex + beat.highlight.length)
      : '';

  return (
    <div
      style={{
        position: 'absolute',
        top: V3_SAFE_ZONE.subtitleTop,
        left: V3_SAFE_ZONE.left,
        width: V3_SAFE_ZONE.width,
        height: V3_SAFE_ZONE.subtitleHeight,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'none',
        direction: 'rtl',
        fontFamily: ANC_THEME.fontFamily,
        zIndex: 60,
      }}
    >
      <div
        style={{
          width: interpolate(pop, [0, 1], [36, 92]),
          height: 2,
          backgroundColor: isDarkInterrupt ? '#34D399' : palette.underline,
          marginBottom: 10,
          borderRadius: 2,
          opacity: Math.min(1, pop * 1.2) * fadeOut,
        }}
      />
      <div
        style={{
          maxWidth: V3_SAFE_ZONE.width,
          padding: '2px 10px',
          textAlign: 'center',
          opacity: Math.min(1, pop * 1.5) * fadeOut,
          transform: `translateY(${((1 - pop) * 10).toFixed(1)}px)`,
        }}
      >
        <span
          style={{
            fontSize: 38,
            fontWeight: 900,
            lineHeight: 1.44,
            color: isDarkInterrupt ? '#F8FAFC' : V3_PALETTE.ink,
            letterSpacing: '-0.015em',
            textShadow: isDarkInterrupt
              ? '0 3px 16px rgba(0, 0, 0, 0.9)'
              : '0 2px 14px rgba(244, 240, 232, 0.98), 0 0 4px rgba(244, 240, 232, 0.9)',
          }}
        >
          {renderWithBidiIsolation(before, `${beat.id}-b`)}
          {highlighted ? (
            <span
              style={{
                position: 'relative',
                display: 'inline-block',
                color: isDarkInterrupt ? '#34D399' : palette.ink,
                padding: '0 10px 2px',
                margin: '0 2px',
                borderRadius: 8,
                background: isDarkInterrupt
                  ? `linear-gradient(to left, rgba(52, 211, 153, 0.18) ${(highlightSweep * 100).toFixed(0)}%, transparent ${(highlightSweep * 100).toFixed(0)}%)`
                  : `linear-gradient(to left, ${palette.wash} ${(highlightSweep * 100).toFixed(0)}%, transparent ${(highlightSweep * 100).toFixed(0)}%)`,
                borderBottom: `2.5px solid ${isDarkInterrupt ? '#34D399' : palette.underline}`,
              }}
            >
              {renderWithBidiIsolation(highlighted, `${beat.id}-h`)}
            </span>
          ) : null}
          {after ? renderWithBidiIsolation(after, `${beat.id}-a`) : null}
        </span>
      </div>
    </div>
  );
};
