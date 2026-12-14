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
import { V2_PALETTE, V2_SAFE_ZONE } from '../timings';

const ACCENT_HEX: Record<AncCaptionAccent, string> = {
  red: V2_PALETTE.noiseRed,
  mint: V2_PALETTE.antiMint,
  yellow: V2_PALETTE.spikeAmber,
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
 * Unboxed viral kinetic caption layer synced 1:1 to the exact 19-beat Persian script:
 * - Strictly respects the real Instagram Reels right safe zone (left: 64, width: 864, right margin: 152)
 * - Automatically hidden on final CTA beat 6B (frames 1410..1500) to avoid duplicating the CTA headline.
 */
export const AncV2SubtitleBar: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Hide captions during Scene 6B CTA so the visual CTA stays uncluttered and non-redundant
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
    config: { damping: 15, stiffness: 270, mass: 0.65 },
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
        top: V2_SAFE_ZONE.subtitleTop,
        left: V2_SAFE_ZONE.left,
        width: V2_SAFE_ZONE.width,
        height: V2_SAFE_ZONE.subtitleHeight,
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
          maxWidth: V2_SAFE_ZONE.width,
          padding: '6px 14px',
          textAlign: 'center',
          opacity: Math.min(1, pop * 1.45) * fadeOut,
          transform: `translateY(${(1 - pop) * 14}px) scale(${0.94 + pop * 0.06})`,
        }}
      >
        <span
          style={{
            fontSize: 38,
            fontWeight: 900,
            lineHeight: 1.44,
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
                transform: `scale(${interpolate(pop, [0, 1], [0.95, 1.04])})`,
                textShadow: `0 4px 22px ${accentHex}75, 0 2px 6px rgba(0,0,0,1)`,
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
