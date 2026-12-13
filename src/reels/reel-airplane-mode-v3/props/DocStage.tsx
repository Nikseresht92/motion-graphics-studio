import React from 'react';
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { DEFAULT_FONT_FAMILY, DEFAULT_MONO_FAMILY, clamp, toPersianDigits } from '../../../engine';
import {
  computeBatteryDrainState,
  computeCabinInterference,
  computeTakeoffClimbState,
  computeTowerHandoffState,
  getActiveTroubleStage,
  getSceneIndexAtFrame,
  splitCaptionHighlight,
} from '../math';
import { CAPTION_BEATS, CUES } from '../timings';
import type { DocCaptionAccent } from '../timings';

export const clampOpts = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

export const overlaySvgStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  pointerEvents: 'none',
};

/**
 * V3 3D Aerospace Documentary Palette (zero raster backdrops, solid/translucent rgba HUDs only — NO backdrop-filter).
 */
export const DOC = {
  obsidian: '#080D17',
  panel: 'rgba(8, 13, 23, 0.84)',
  panelSolid: '#0D1526',
  hairline: 'rgba(226, 232, 240, 0.24)',
  ivory: '#F8FAFC',
  muted: '#CBD5E1',
  amber: '#F59E0B',
  amberLight: '#FCD34D',
  crimson: '#EF4444',
  crimsonLight: '#FCA5A5',
  sky: '#38BDF8',
  skyLight: '#BAE6FD',
  emerald: '#10B981',
  emeraldLight: '#6EE7B7',
} as const;

const SCENE_CUTS = [
  CUES.s2Start,
  CUES.s3Start,
  CUES.s4Start,
  CUES.s5Start,
  CUES.s6Start,
  CUES.s7Start,
  CUES.s8Start,
] as const;

/**
 * Clean Cinematic Optical Cross-Dip Transition between the 8 3D documentary scenes.
 */
export const CinematicTransition: React.FC<{ frame: number }> = ({ frame }) => {
  const activeCut = SCENE_CUTS.find((at) => frame >= at - 6 && frame <= at + 6);
  if (activeCut === undefined) {
    return null;
  }
  const dist = Math.abs(frame - activeCut);
  const darkDip = interpolate(dist, [0, 6], [0.64, 0], {
    ...clampOpts,
    easing: Easing.out(Easing.quad),
  });

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: `rgba(5, 8, 17, ${darkDip})`,
        pointerEvents: 'none',
        zIndex: 26,
      }}
    />
  );
};

const CHAPTERS = [
  { step: 1, label: 'کابین', cx: 650, color: DOC.crimson },
  { step: 2, label: 'دکل‌ها', cx: 540, color: DOC.amber },
  { step: 3, label: 'باتری', cx: 430, color: DOC.sky },
] as const;

/**
 * Sleek Aerospace Broadcast Progress Indicator (۱ — ۲ — ۳) strictly inside top safe zone.
 */
export const DocChapterRibbon: React.FC<{ frame: number }> = ({ frame }) => {
  const stage = getActiveTroubleStage(frame);
  if (stage === 0) {
    return null;
  }

  const fadeIn = interpolate(frame, [CUES.s2Start, CUES.s2Start + 14], [0, 1], clampOpts);
  const fadeOut = interpolate(frame, [CUES.s7Start - 12, CUES.s7Start], [1, 0], clampOpts);
  const opacity = clamp(Math.min(fadeIn, fadeOut), 0, 1);

  return (
    <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, zIndex: 28 }} opacity={opacity}>
      <rect
        x={354}
        y={136}
        width={372}
        height={64}
        rx={12}
        fill="rgba(8, 13, 23, 0.82)"
        stroke="rgba(226, 232, 240, 0.28)"
        strokeWidth={1.5}
      />

      <line x1={624} y1={168} x2={566} y2={168} stroke="rgba(248, 250, 252, 0.34)" strokeWidth={2} />
      <line x1={514} y1={168} x2={456} y2={168} stroke="rgba(248, 250, 252, 0.34)" strokeWidth={2} />
      {stage >= 2 ? <line x1={624} y1={168} x2={566} y2={168} stroke={DOC.amber} strokeWidth={2.5} /> : null}
      {stage >= 3 ? <line x1={514} y1={168} x2={456} y2={168} stroke={DOC.sky} strokeWidth={2.5} /> : null}

      {CHAPTERS.map((ch) => {
        const isActive = stage === ch.step;
        const isDone = stage > ch.step;
        const r = isActive ? 20 : 14;
        return (
          <g key={`v3ch-${ch.step}`} transform={`translate(${ch.cx}, 168)`}>
            {isActive ? (
              <circle cx={0} cy={0} r={25} fill="none" stroke={ch.color} strokeWidth={1.6} opacity={0.6} />
            ) : null}
            <circle
              cx={0}
              cy={0}
              r={r}
              fill={isActive ? ch.color : isDone ? 'rgba(248,250,252,0.92)' : 'rgba(15,23,42,0.9)'}
              stroke={isActive ? '#FFFFFF' : 'rgba(226,232,240,0.48)'}
              strokeWidth={1.8}
            />
            <text
              x={0}
              y={isActive ? 7 : 5}
              textAnchor="middle"
              fill={isActive ? (ch.step === 2 ? '#0A0F1A' : '#FFFFFF') : isDone ? '#0A0F1A' : '#CBD5E1'}
              fontSize={isActive ? 22 : 16}
              fontWeight={900}
              fontFamily={DEFAULT_FONT_FAMILY}
            >
              {toPersianDigits(String(ch.step))}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

/**
 * Minimalist Aerospace Telemetry HUD Overlay synced to the 3D scenes.
 * Strictly avoids backdrop-filter over WebGL and leaves >85% of the 3D scene unobstructed.
 */
export const Scene3DHudOverlay: React.FC<{ frame: number }> = ({ frame }) => {
  const { fps } = useVideoConfig();
  const sceneIdx = getSceneIndexAtFrame(frame);

  let badgeLabel = '';
  let metricTitle = '';
  let metricValue = '';
  let accent: string = DOC.sky;

  if (sceneIdx === 1) {
    const isFlipped = frame >= CUES.s1Flip;
    badgeLabel = isFlipped ? 'سقوط نمی‌کنه — ولی ۳ دردسر داره' : 'حالت پرواز: خاموش';
    metricTitle = isFlipped ? 'FLIGHT STATUS' : 'CABIN RF TX';
    metricValue = isFlipped ? 'STABLE' : '+23 dBm';
    accent = isFlipped ? DOC.emerald : DOC.crimson;
  } else if (sceneIdx === 2) {
    const isBuzz = frame >= CUES.s2Buzz;
    badgeLabel = 'دردسر اول • پارازیت صوتی';
    metricTitle = 'GSM BURST';
    metricValue = isBuzz ? '217 Hz BUZZ' : 'TX ACTIVE';
    accent = isBuzz ? DOC.crimson : DOC.amber;
  } else if (sceneIdx === 3) {
    const local = frame - CUES.s3Start;
    const { staticLevel } = computeCabinInterference(local, 6);
    const isLanding = frame >= CUES.s3Landing;
    badgeLabel = isLanding ? 'فرود اضطراری • برج مراقبت' : 'هدفون خلبان • پارازیت';
    metricTitle = 'ATC COM1';
    metricValue = `STATIC ${Math.round(staticLevel * 100)}%`;
    accent = DOC.crimson;
  } else if (sceneIdx === 4) {
    const local = frame - CUES.s4Start;
    const climb = computeTakeoffClimbState(local);
    badgeLabel = 'دردسر دوم • تیک‌آف و آنتن';
    metricTitle = 'PHONE TX POWER';
    metricValue = `+${Math.round(14 + climb.txBoostRatio * 9)} dBm`;
    accent = DOC.amber;
  } else if (sceneIdx === 5) {
    const local = frame - CUES.s5Start;
    const handoff = computeTowerHandoffState(local, CUES.s6Start - CUES.s5Start);
    badgeLabel = handoff.congested ? 'شلوغی هم‌زمان شبکه مخابراتی' : 'ارتفاع پایین • سرعت بالا';
    metricTitle = 'ACTIVE TOWERS';
    metricValue = `${handoff.activeTowerIds.length}x HANDOFF`;
    accent = handoff.congested ? DOC.crimson : DOC.amber;
  } else if (sceneIdx === 6) {
    const local = frame - CUES.s6Start;
    const batt = computeBatteryDrainState(local);
    badgeLabel = 'دردسر سوم • ارتفاع ۱۰ کیلومتر';
    metricTitle = 'BATTERY • NO SIGNAL';
    metricValue = `${batt.percent}%`;
    accent = batt.percent <= 20 ? DOC.crimson : DOC.sky;
  } else if (sceneIdx === 7) {
    if (frame < CUES.s7Pilot) {
      badgeLabel = 'پرواز ایمن و بدون سقوط';
      metricTitle = 'SAFETY';
      metricValue = 'OK • CRUISE';
      accent = DOC.emerald;
    } else if (frame < CUES.s7Phone) {
      badgeLabel = 'پارازیت روی اعصاب خلبان';
      metricTitle = 'COCKPIT COM';
      metricValue = 'INTERFERENCE';
      accent = DOC.crimson;
    } else {
      badgeLabel = 'گوشی خاموش وسط مسیر';
      metricTitle = 'BATTERY';
      metricValue = '0% DEAD';
      accent = DOC.sky;
    }
  } else {
    badgeLabel = 'سرگرمی جدید کل پرواز!';
    metricTitle = 'AIRPLANE MODE';
    metricValue = 'ON = SAFE';
    accent = DOC.amber;
  }

  // Subtle spring on scene transitions (frame 0 starts immediately at scale 1, opacity 1)
  const sceneStarts = [
    CUES.s1Start,
    CUES.s2Start,
    CUES.s3Start,
    CUES.s4Start,
    CUES.s5Start,
    CUES.s6Start,
    CUES.s7Start,
    CUES.s8Start,
  ];
  const localSceneFrame = Math.max(0, frame - (sceneStarts[sceneIdx - 1] ?? 0));
  const pop =
    frame < 4
      ? 1
      : spring({ frame: localSceneFrame, fps, config: { damping: 20, stiffness: 260 } });

  const topY = getActiveTroubleStage(frame) > 0 ? 222 : 142;

  return (
    <div
      style={{
        position: 'absolute',
        top: topY,
        left: 64,
        right: 148,
        display: 'flex',
        flexDirection: 'row-reverse',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 16,
        pointerEvents: 'none',
        zIndex: 27,
        opacity: clamp(pop, 0, 1),
        transform: `translateY(${interpolate(pop, [0, 1], [-8, 0])}px)`,
      }}
    >
      {/* Clean Persian Scene Context Tag (RTL) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '12px 20px',
          borderRadius: 12,
          backgroundColor: DOC.panel,
          border: `1.5px solid ${DOC.hairline}`,
          borderRight: `4px solid ${accent}`,
          direction: 'rtl',
          fontFamily: DEFAULT_FONT_FAMILY,
        }}
      >
        <span
          style={{
            color: DOC.ivory,
            fontSize: 25,
            fontWeight: 800,
            letterSpacing: 0,
            whiteSpace: 'nowrap',
          }}
        >
          {badgeLabel}
        </span>
      </div>

      {/* Precision Aerospace Telemetry Readout (LTR mono) */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          padding: '9px 18px',
          borderRadius: 12,
          backgroundColor: DOC.panel,
          border: `1.5px solid ${DOC.hairline}`,
          borderLeft: `4px solid ${accent}`,
          direction: 'ltr',
          fontFamily: DEFAULT_MONO_FAMILY,
        }}
      >
        <span style={{ color: '#94A3B8', fontSize: 13, fontWeight: 700, letterSpacing: '0.06em' }}>
          {metricTitle}
        </span>
        <span style={{ color: accent, fontSize: 24, fontWeight: 900, lineHeight: 1.2 }}>
          {metricValue}
        </span>
      </div>
    </div>
  );
};

const SUBTITLE_ACCENT_COLORS: Record<DocCaptionAccent, string> = {
  crimson: '#FF7875',
  amber: '#FCD34D',
  sky: '#7DD3FC',
  emerald: '#6EE7B7',
};

/**
 * Broadcast Documentary Persian Subtitle Bar (solid cinema gradient scrim, crisp Vazirmatn).
 */
export const DocSubtitleBar: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const active = CAPTION_BEATS.find((b) => frame >= b.start && frame < b.end);
  if (!active || active.hideCaption) {
    return null;
  }

  const local = Math.max(0, frame - active.start);
  const isFirstFrameHook = active.start === 0 && frame < 4;
  const enter = isFirstFrameHook
    ? 1
    : spring({ frame: local, fps, config: { damping: 18, stiffness: 320 } });
  const fadeIn = isFirstFrameHook ? 1 : interpolate(local, [0, 3], [0, 1], clampOpts);
  const fadeOut = interpolate(frame, [active.end - 2, active.end], [1, 0], clampOpts);
  const parts = splitCaptionHighlight(active.caption, active.highlight);
  const accentColor = SUBTITLE_ACCENT_COLORS[active.accent ?? 'amber'];

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 490,
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        paddingTop: 88,
        paddingLeft: 80,
        paddingRight: 152,
        background:
          'linear-gradient(to top, rgba(4, 8, 16, 0.94) 0%, rgba(4, 8, 16, 0.78) 46%, rgba(4, 8, 16, 0.34) 76%, rgba(4, 8, 16, 0) 100%)',
        direction: 'rtl',
        fontFamily: DEFAULT_FONT_FAMILY,
        pointerEvents: 'none',
        zIndex: 30,
      }}
    >
      <p
        style={{
          margin: 0,
          maxWidth: 840,
          textAlign: 'center',
          fontSize: 45,
          lineHeight: 1.52,
          fontWeight: 800,
          color: DOC.ivory,
          textShadow: '0 3px 16px rgba(0, 0, 0, 0.92), 0 1px 3px rgba(0, 0, 0, 0.95)',
          wordBreak: 'keep-all',
          textWrap: 'balance',
          opacity: clamp(Math.min(fadeIn, fadeOut), 0, 1),
          transform: `translateY(${interpolate(enter, [0, 1], [10, 0])}px)`,
        }}
      >
        {parts.match ? (
          <>
            {parts.before}
            <span
              style={{
                color: accentColor,
                borderBottom: `3.5px solid ${accentColor}`,
                paddingBottom: 3,
              }}
            >
              {parts.match}
            </span>
            {parts.after}
          </>
        ) : (
          active.caption
        )}
      </p>
    </div>
  );
};
