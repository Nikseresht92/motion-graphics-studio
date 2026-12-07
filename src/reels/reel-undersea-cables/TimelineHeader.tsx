import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_FONT_FAMILY, clamp, withAlpha } from '../../engine';
import {
  LAYOUT_ZONES,
  TIMELINE_NODES,
  getActiveBeat,
} from './timings';

const headerContainerStyle: React.CSSProperties = {
  position: 'absolute',
  top: 0,
  left: 0,
  right: 0,
  height: LAYOUT_ZONES.topHeight,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'flex-end',
  paddingTop: 120,
  paddingBottom: 22,
  paddingLeft: 56,
  paddingRight: 56,
  direction: 'rtl',
  fontFamily: DEFAULT_FONT_FAMILY,
  pointerEvents: 'none',
  zIndex: 30,
};

const barCardStyle: React.CSSProperties = {
  width: '100%',
  maxWidth: 960,
  padding: '22px 30px 18px',
  borderRadius: 28,
  backgroundColor: 'rgba(6, 13, 28, 0.56)',
  border: '2px solid rgba(255, 255, 255, 0.14)',
  boxShadow: '0 14px 36px rgba(2, 6, 23, 0.35)',
};

const nodesRowStyle: React.CSSProperties = {
  position: 'relative',
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  width: '100%',
};

const trackBackdropStyle: React.CSSProperties = {
  position: 'absolute',
  top: 17,
  right: 34,
  left: 34,
  height: 8,
  borderRadius: 999,
  backgroundColor: 'rgba(255, 255, 255, 0.16)',
  overflow: 'hidden',
};

const badgeSlotStyle: React.CSSProperties = {
  height: 76,
  marginTop: 18,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

/**
 * Persistent Top 22% Timeline Header with 5 animated milestone nodes
 * (ثانیه ۱ -> دقیقه ۱ -> ساعت ۱ -> روز ۱ -> هفته ۱) + contextual Pill Badges
 */
export const TimelineHeader: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerEnter = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 120, mass: 0.9 },
  });

  // Determine the latest reached node index (-1 during Hook before 210f)
  let activeIndex = -1;
  for (let i = 0; i < TIMELINE_NODES.length; i++) {
    if (frame >= TIMELINE_NODES[i].triggerFrame) {
      activeIndex = i;
    }
  }

  // Smooth spring-driven fill progress across the 4 track segments
  let progressFraction = 0;
  if (activeIndex >= 0) {
    const segCount = TIMELINE_NODES.length - 1;
    const baseSegment = activeIndex / segCount;

    if (activeIndex === 0) {
      // First node activation gently pulses the start cap
      const firstPop = spring({
        frame: Math.max(0, frame - TIMELINE_NODES[0].triggerFrame),
        fps,
        config: { damping: 14, stiffness: 150, mass: 0.8 },
      });
      progressFraction = 0.04 * firstPop;
    } else {
      const prevFrac = (activeIndex - 1) / segCount;
      const transitionPop = spring({
        frame: Math.max(0, frame - TIMELINE_NODES[activeIndex].triggerFrame),
        fps,
        config: { damping: 14, stiffness: 130, mass: 0.9 },
      });
      progressFraction = prevFrac + (baseSegment - prevFrac) * transitionPop;
    }
  }

  const activeAccent =
    activeIndex >= 0 ? TIMELINE_NODES[activeIndex].accentColor : '#38BDF8';

  const activeBeat = getActiveBeat(frame);
  const badge = activeBeat?.pillBadge;

  const badgeLocalFrame = activeBeat ? Math.max(0, frame - activeBeat.start) : 0;
  const badgeEnter = spring({
    frame: badgeLocalFrame,
    fps,
    config: { damping: 12, stiffness: 190, mass: 0.75 },
  });

  const badgeExit =
    activeBeat && activeBeat.duration > 18
      ? interpolate(
          frame,
          [activeBeat.end - 10, activeBeat.end],
          [1, 0],
          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
        )
      : 1;

  const headerOpacity = clamp(headerEnter, 0, 1);
  const headerTranslateY = interpolate(headerEnter, [0, 1], [-44, 0]);

  return (
    <div
      style={{
        ...headerContainerStyle,
        opacity: headerOpacity,
        transform: `translateY(${headerTranslateY}px)`,
      }}
    >
      <div style={barCardStyle}>
        <div style={nodesRowStyle}>
          {/* Track background + glowing animated fill (RTL: grows from right to left) */}
          <div style={trackBackdropStyle}>
            <div
              style={{
                position: 'absolute',
                top: 0,
                right: 0,
                bottom: 0,
                width: `${clamp(progressFraction, 0, 1) * 100}%`,
                borderRadius: 999,
                background: `linear-gradient(270deg, #38BDF8 0%, ${activeAccent} 100%)`,
                boxShadow: `0 0 18px ${withAlpha(activeAccent, 0.75)}`,
              }}
            />
          </div>

          {TIMELINE_NODES.map((node, index) => {
            const isReached = frame >= node.triggerFrame;
            const isCurrent = index === activeIndex;
            const sinceTrigger = Math.max(0, frame - node.triggerFrame);

            const pop = isReached
              ? spring({
                  frame: sinceTrigger,
                  fps,
                  config: { damping: 12, stiffness: 210, mass: 0.7 },
                })
              : 0;

            const pulseRing = isCurrent
              ? 1 + 0.16 * Math.sin(sinceTrigger * 0.18)
              : 1;

            const dotScale = isCurrent
              ? interpolate(pop, [0, 1], [0.7, 1.24])
              : isReached
                ? interpolate(pop, [0, 1], [0.75, 1.04])
                : 0.92;

            return (
              <div
                key={node.id}
                style={{
                  position: 'relative',
                  zIndex: 2,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  width: 112,
                }}
              >
                {/* Node Circle */}
                <div
                  style={{
                    position: 'relative',
                    width: 42,
                    height: 42,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {isCurrent ? (
                    <div
                      style={{
                        position: 'absolute',
                        inset: -6,
                        borderRadius: '50%',
                        backgroundColor: withAlpha(node.accentColor, 0.28),
                        transform: `scale(${pulseRing})`,
                      }}
                    />
                  ) : null}

                  <div
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: '50%',
                      backgroundColor: isReached
                        ? node.accentColor
                        : 'rgba(15, 23, 42, 0.92)',
                      border: `4px solid ${
                        isCurrent
                          ? '#FFFFFF'
                          : isReached
                            ? withAlpha(node.accentColor, 0.9)
                            : 'rgba(255, 255, 255, 0.34)'
                      }`,
                      boxShadow: isCurrent
                        ? `0 0 22px ${withAlpha(node.accentColor, 0.9)}`
                        : 'none',
                      transform: `scale(${dotScale})`,
                    }}
                  />
                </div>

                {/* Node Label */}
                <span
                  style={{
                    marginTop: 10,
                    fontSize: isCurrent ? 25 : 22,
                    fontWeight: isCurrent ? 900 : 700,
                    color: isCurrent
                      ? '#FFFFFF'
                      : isReached
                        ? 'rgba(241, 245, 249, 0.9)'
                        : 'rgba(226, 232, 240, 0.45)',
                    textShadow: isCurrent
                      ? `0 2px 12px ${withAlpha(node.accentColor, 0.8)}`
                      : '0 2px 6px rgba(0, 0, 0, 0.45)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {node.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Contextual Pill Badge Slot */}
      <div style={badgeSlotStyle}>
        {badge ? (
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 12,
              padding: '12px 30px',
              borderRadius: 999,
              backgroundColor: badge.accentColor,
              color: badge.textColor ?? '#FFFFFF',
              fontSize: 30,
              fontWeight: 900,
              letterSpacing: -0.3,
              boxShadow: `0 10px 28px ${withAlpha(badge.accentColor, 0.45)}, 0 4px 12px rgba(2, 6, 23, 0.45)`,
              transform: `scale(${interpolate(badgeEnter, [0, 1], [0.65, 1])}) translateY(${interpolate(badgeEnter, [0, 1], [18, 0])}px)`,
              opacity: clamp(badgeEnter * badgeExit, 0, 1),
            }}
          >
            <span
              style={{
                width: 12,
                height: 12,
                borderRadius: '50%',
                backgroundColor: badge.textColor ?? '#FFFFFF',
                opacity: 0.9,
              }}
            />
            <span>{badge.text}</span>
          </div>
        ) : null}
      </div>
    </div>
  );
};
