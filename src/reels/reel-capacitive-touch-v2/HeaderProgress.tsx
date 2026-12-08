import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_FONT_FAMILY, clamp } from '../../engine';
import { CUES, LAYOUT_ZONES, PROGRESS_NODES, getActiveScene } from './timings';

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

// Authentic flat Kurzgesagt stepped track (zero glassmorphism, zero neon blur!)
const barCardStyle: React.CSSProperties = {
  width: '100%',
  maxWidth: 940,
  padding: '15px 32px',
  borderRadius: 999,
  backgroundColor: '#191147',
  border: 'none',
  boxShadow: '0 7px 0 #0C0728',
};

const nodesRowStyle: React.CSSProperties = {
  position: 'relative',
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  width: '100%',
};

const trackBackdropStyle: React.CSSProperties = {
  position: 'absolute',
  top: '50%',
  transform: 'translateY(-50%)',
  right: 21,
  left: 21,
  height: 10,
  borderRadius: 999,
  backgroundColor: '#2C216B',
  overflow: 'hidden',
};

const badgeSlotStyle: React.CSSProperties = {
  height: 76,
  marginTop: 20,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

/**
 * Editorial Flat Kurzgesagt Top Progress Ribbon (5 geometric dot nodes)
 * + flat stepped chapter tag (zero translucent glass UI or neon glow)
 */
export const HeaderProgress: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerEnter = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 120, mass: 0.9 },
  });

  let activeIndex = 0;
  for (let i = 0; i < PROGRESS_NODES.length; i++) {
    if (frame >= PROGRESS_NODES[i].triggerFrame) {
      activeIndex = i;
    }
  }

  const segCount = PROGRESS_NODES.length - 1;
  const baseSegment = activeIndex / segCount;
  let progressFraction = 0;

  if (activeIndex === 0) {
    const firstPop = spring({
      frame,
      fps,
      config: { damping: 14, stiffness: 150, mass: 0.8 },
    });
    progressFraction = 0.04 * firstPop;
  } else {
    const prevFrac = (activeIndex - 1) / segCount;
    const transitionPop = spring({
      frame: Math.max(0, frame - PROGRESS_NODES[activeIndex].triggerFrame),
      fps,
      config: { damping: 14, stiffness: 130, mass: 0.9 },
    });
    progressFraction = prevFrac + (baseSegment - prevFrac) * transitionPop;
  }

  const activeAccent = PROGRESS_NODES[activeIndex]?.accentColor ?? '#38BDF8';
  const activeScene = getActiveScene(frame);
  const isCtaPhase = frame >= CUES.ctaReveal;
  const badge = isCtaPhase
    ? {
        text: 'نظرسنجی · ویدیوی بعدی',
        accentColor: '#FACC15',
        textColor: '#1E103C',
      }
    : activeScene?.pillBadge;

  const badgeOrigin = isCtaPhase ? CUES.ctaReveal : activeScene?.start ?? 0;
  const badgeLocalFrame = Math.max(0, frame - badgeOrigin);
  const badgeEnter = spring({
    frame: badgeLocalFrame,
    fps,
    config: { damping: 12, stiffness: 190, mass: 0.75 },
  });

  const badgeExit =
    activeScene && activeScene.duration > 18
      ? interpolate(
          frame,
          [activeScene.end - 10, activeScene.end],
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
          <div style={trackBackdropStyle}>
            <div
              style={{
                position: 'absolute',
                top: 0,
                right: 0,
                bottom: 0,
                width: `${clamp(progressFraction, 0, 1) * 100}%`,
                borderRadius: 999,
                backgroundColor: activeAccent,
              }}
            />
          </div>

          {PROGRESS_NODES.map((node, index) => {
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
              ? 1 + 0.14 * Math.sin(sinceTrigger * 0.18)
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
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 42,
                  height: 42,
                }}
              >
                {isCurrent ? (
                  <div
                    style={{
                      position: 'absolute',
                      inset: -6,
                      borderRadius: '50%',
                      border: `3.5px solid ${node.accentColor}`,
                      opacity: 0.55,
                      transform: `scale(${pulseRing})`,
                    }}
                  />
                ) : null}

                <div
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: '50%',
                    backgroundColor: isReached ? node.accentColor : '#2C216B',
                    border: `4px solid ${
                      isCurrent
                        ? '#FFFFFF'
                        : isReached
                          ? '#191147'
                          : '#4C3B9E'
                    }`,
                    transform: `scale(${dotScale})`,
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Crisp Flat Stepped Kurzgesagt Editorial Chapter Tag */}
      <div style={badgeSlotStyle}>
        {badge ? (
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 12,
              justifyContent: 'center',
              padding: '10px 30px',
              borderRadius: 18,
              backgroundColor: badge.accentColor,
              color: badge.textColor ?? '#FFFFFF',
              fontSize: 28,
              fontWeight: 900,
              letterSpacing: -0.2,
              boxShadow: '0 6px 0 #0D072B',
              transform: `scale(${interpolate(badgeEnter, [0, 1], [0.72, 1])}) translateY(${interpolate(badgeEnter, [0, 1], [16, 0])}px)`,
              opacity: clamp(badgeEnter * badgeExit, 0, 1),
            }}
          >
            <span
              style={{
                width: 11,
                height: 11,
                borderRadius: '50%',
                backgroundColor: badge.textColor ?? '#FFFFFF',
                opacity: 0.85,
              }}
            />
            <span>{badge.text}</span>
          </div>
        ) : null}
      </div>
    </div>
  );
};
