import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  ANC_SAFE_ZONE,
  ANC_THEME,
  NARRATION_CAPTION_BEATS,
  NARRATION_SYNC_OFFSET_FRAMES,
  type AncCaptionAccent,
} from '../cues';
import { LtrSpan } from './LtrSpan';

const ACCENT_HEX: Record<AncCaptionAccent, string> = {
  red: ANC_THEME.noiseRed,
  mint: ANC_THEME.antiMint,
  yellow: ANC_THEME.spikeYellow,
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
 * Viral Instagram Reels Kinetic Caption Layer (Safe Zone Y: 1352..1476).
 * Unboxed, bold cinema-stroked typography with pop-scale highlighted keywords —
 * zero SaaS bordered boxes or pills.
 */
export const AncSubtitleBar: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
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
    config: { damping: 14, stiffness: 280, mass: 0.65 },
  });

  const fadeOut = interpolate(
    localFrame,
    [Math.max(0, beatDuration - 5), beatDuration],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const accentHex = ACCENT_HEX[beat.accent];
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
        top: ANC_SAFE_ZONE.subtitleTop,
        left: ANC_SAFE_ZONE.left,
        width: ANC_SAFE_ZONE.width,
        height: ANC_SAFE_ZONE.subtitleHeight,
        display: 'flex',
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
          maxWidth: ANC_SAFE_ZONE.width,
          padding: '8px 20px',
          textAlign: 'center',
          opacity: Math.min(1, pop * 1.4) * fadeOut,
          transform: `translateY(${(1 - pop) * 18}px) scale(${0.92 + pop * 0.08})`,
        }}
      >
        <span
          style={{
            fontSize: 40,
            fontWeight: 900,
            lineHeight: 1.42,
            color: '#FFFFFF',
            letterSpacing: '-0.01em',
            textShadow:
              '0 5px 24px rgba(0,0,0,0.98), 0 2px 6px rgba(0,0,0,1), 0 0 12px rgba(0,0,0,0.9)',
          }}
        >
          {renderWithBidiIsolation(before, `${beat.id}-b`)}
          {highlighted ? (
            <span
              style={{
                color: accentHex,
                display: 'inline-block',
                padding: '0 6px',
                transform: `scale(${interpolate(pop, [0, 1], [0.94, 1.05])})`,
                textShadow: `0 4px 24px ${accentHex}75, 0 2px 6px rgba(0,0,0,1)`,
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
