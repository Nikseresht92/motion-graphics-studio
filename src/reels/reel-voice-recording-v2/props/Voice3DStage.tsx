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
  computeBoneResonance3DState,
  computeChannelMixAtScene4,
  getActiveAcousticStage,
  getSceneIndexAtFrame,
  splitCaptionHighlight,
} from '../math';
import { CAPTION_BEATS, CUES, TOTAL_DURATION_FRAMES } from '../timings';
import type { VoiceCaptionAccent } from '../timings';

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
 * High-Contrast Instagram Reels 3D Documentary Palette (solid/translucent rgba only — ZERO backdrop-filter).
 */
export const VOICE_V2_PALETTE = {
  obsidian: '#060A14',
  panel: 'rgba(8, 13, 24, 0.88)',
  panelSolid: '#0D1526',
  hairline: 'rgba(226, 232, 240, 0.26)',
  ivory: '#F8FAFC',
  muted: '#CBD5E1',
  airCyan: '#38BDF8',
  airCyanLight: '#BAE6FD',
  boneAmber: '#F59E0B',
  boneAmberLight: '#FCD34D',
  crimson: '#EF4444',
  crimsonLight: '#FCA5A5',
  emerald: '#10B981',
  emeraldLight: '#6EE7B7',
} as const;

const SCENE_CUTS = [
  { at: CUES.s2Start, color: 'rgba(56, 189, 248, 0.34)' },
  { at: CUES.s3Start, color: 'rgba(245, 158, 11, 0.36)' },
  { at: CUES.s4Start, color: 'rgba(239, 68, 68, 0.4)' },
  { at: CUES.s5Start, color: 'rgba(16, 185, 129, 0.36)' },
] as const;

/**
 * Ultra-thin Top Retention Progress Bar across the full 45s Reel.
 */
export const ReelsProgressRail: React.FC<{ frame: number }> = ({ frame }) => {
  const pct = clamp((frame / Math.max(1, TOTAL_DURATION_FRAMES - 1)) * 100, 0, 100);
  const sceneIdx = getSceneIndexAtFrame(frame);
  const color =
    sceneIdx === 3
      ? VOICE_V2_PALETTE.boneAmber
      : sceneIdx === 4
        ? VOICE_V2_PALETTE.crimson
        : sceneIdx === 5
          ? VOICE_V2_PALETTE.emerald
          : VOICE_V2_PALETTE.airCyan;

  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 6,
        backgroundColor: 'rgba(15, 23, 42, 0.72)',
        direction: 'ltr',
        zIndex: 40,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          width: `${pct}%`,
          height: '100%',
          backgroundColor: color,
          boxShadow: `0 0 14px ${color}`,
        }}
      />
    </div>
  );
};

/**
 * Snappy Instagram Reels Energy Cut Flash + Impact Pulse on s1Wince & s4CutOff.
 */
export const Voice3DTransition: React.FC<{ frame: number }> = ({ frame }) => {
  // Shock impact pulse on s4CutOff (bass slam) or s1Wince
  const cutShockDist = frame >= CUES.s4CutOff && frame <= CUES.s4CutOff + 14 ? frame - CUES.s4CutOff : -1;
  const winceShockDist = frame >= CUES.s1Wince && frame <= CUES.s1Wince + 10 ? frame - CUES.s1Wince : -1;

  const activeCut = SCENE_CUTS.find((c) => frame >= c.at - 4 && frame <= c.at + 5);

  return (
    <>
      {activeCut ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `radial-gradient(circle at 50% 45%, ${activeCut.color} 0%, rgba(5, 8, 17, 0.72) 100%)`,
            opacity: interpolate(Math.abs(frame - activeCut.at), [0, 5], [0.85, 0], {
              ...clampOpts,
              easing: Easing.out(Easing.cubic),
            }),
            pointerEvents: 'none',
            zIndex: 26,
          }}
        />
      ) : null}

      {cutShockDist >= 0 ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(ellipse 75% 70% at 50% 50%, rgba(239, 68, 68, 0) 45%, rgba(239, 68, 68, 0.55) 100%)',
            opacity: interpolate(cutShockDist, [0, 14], [1, 0], {
              ...clampOpts,
              easing: Easing.out(Easing.quad),
            }),
            pointerEvents: 'none',
            zIndex: 25,
          }}
        />
      ) : null}

      {winceShockDist >= 0 ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(ellipse 80% 75% at 50% 48%, rgba(239, 68, 68, 0) 55%, rgba(239, 68, 68, 0.36) 100%)',
            opacity: interpolate(winceShockDist, [0, 10], [1, 0], clampOpts),
            pointerEvents: 'none',
            zIndex: 25,
          }}
        />
      ) : null}
    </>
  );
};

const CHAPTERS = [
  { step: 1, cx: 650, color: VOICE_V2_PALETTE.airCyan },
  { step: 2, cx: 540, color: VOICE_V2_PALETTE.boneAmber },
  { step: 3, cx: 430, color: VOICE_V2_PALETTE.crimson },
] as const;

/**
 * Top Acoustic Chapter Ribbon (۱ مسیر هوایی — ۲ مسیر استخوانی — ۳ حذف بیس در ویس).
 */
export const Acoustic3DProgressRibbon: React.FC<{ frame: number }> = ({ frame }) => {
  const stage = getActiveAcousticStage(frame);
  if (stage === 0) return null;

  const fadeIn = interpolate(frame, [CUES.s2Start, CUES.s2Start + 10], [0, 1], clampOpts);
  const fadeOut = interpolate(frame, [CUES.s5Start - 10, CUES.s5Start], [1, 0], clampOpts);
  const opacity = clamp(Math.min(fadeIn, fadeOut), 0, 1);

  return (
    <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, zIndex: 28 }} opacity={opacity}>
      <rect
        x={354}
        y={136}
        width={372}
        height={64}
        rx={12}
        fill="rgba(8, 13, 24, 0.86)"
        stroke="rgba(226, 232, 240, 0.28)"
        strokeWidth={1.5}
      />

      <line x1={624} y1={168} x2={566} y2={168} stroke="rgba(248, 250, 252, 0.32)" strokeWidth={2} />
      <line x1={514} y1={168} x2={456} y2={168} stroke="rgba(248, 250, 252, 0.32)" strokeWidth={2} />
      {stage >= 2 ? (
        <line x1={624} y1={168} x2={566} y2={168} stroke={VOICE_V2_PALETTE.boneAmber} strokeWidth={2.5} />
      ) : null}
      {stage >= 3 ? (
        <line x1={514} y1={168} x2={456} y2={168} stroke={VOICE_V2_PALETTE.crimson} strokeWidth={2.5} />
      ) : null}

      {CHAPTERS.map((ch) => {
        const isActive = stage === ch.step;
        const isDone = stage > ch.step;
        const r = isActive ? 20 : 14;
        return (
          <g key={`vrec2-ch-${ch.step}`} transform={`translate(${ch.cx}, 168)`}>
            {isActive ? (
              <circle cx={0} cy={0} r={25} fill="none" stroke={ch.color} strokeWidth={1.6} opacity={0.62} />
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
              fill={isActive ? (ch.step <= 2 ? '#0A0F1A' : '#FFFFFF') : isDone ? '#0A0F1A' : '#CBD5E1'}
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
 * Clean Minimalist Acoustic Telemetry HUD synchronized with the 5 3D scenes.
 */
export const Voice3DHudOverlay: React.FC<{ frame: number }> = ({ frame }) => {
  const { fps } = useVideoConfig();
  const sceneIdx = getSceneIndexAtFrame(frame);

  let badgeLabel = '';
  let metricTitle = '';
  let metricValue = '';
  let accent: string = VOICE_V2_PALETTE.airCyan;

  if (sceneIdx === 1) {
    if (frame >= CUES.s1Twist) {
      badgeLabel = 'مقصر اصلی: استخوان جمجمه';
      metricTitle = 'BONE RESONANCE';
      metricValue = 'ACTIVE';
      accent = VOICE_V2_PALETTE.boneAmber;
    } else if (frame >= CUES.s1Wince) {
      badgeLabel = 'میکروفون خراب نیست!';
      metricTitle = 'VOICE PLAYBACK';
      metricValue = 'AIR ONLY';
      accent = VOICE_V2_PALETTE.crimson;
    } else {
      badgeLabel = 'راز علمی صدا • ۴۵ ثانیه';
      metricTitle = 'VOICE NOTE';
      metricValue = 'PLAYING';
      accent = VOICE_V2_PALETTE.airCyan;
    }
  } else if (sceneIdx === 2) {
    badgeLabel = 'مسیر ۱ • انتقال هوایی صدا';
    metricTitle = 'AIR CONDUCTION';
    metricValue = '343 m/s';
    accent = VOICE_V2_PALETTE.airCyan;
  } else if (sceneIdx === 3) {
    const bone = computeBoneResonance3DState(frame - CUES.s3Start);
    badgeLabel = 'مسیر ۲ • انتقال استخوانی جمجمه';
    metricTitle = 'BONE BASS BOOST';
    metricValue = `+${bone.bassGainDb.toFixed(1)} dB`;
    accent = VOICE_V2_PALETTE.boneAmber;
  } else if (sceneIdx === 4) {
    const mix = computeChannelMixAtScene4(frame - CUES.s4Start, CUES.s4CutOff - CUES.s4Start);
    badgeLabel = mix.isBoneCut ? 'حذف ناگهانی لایه استخوانی!' : 'پخش ویس • مقایسه دو کانال';
    metricTitle = 'BASS CHANNEL';
    metricValue = mix.isBoneCut ? `${mix.bassLossDb.toFixed(1)} dB OFF` : '100% ON';
    accent = mix.isBoneCut ? VOICE_V2_PALETTE.crimson : VOICE_V2_PALETTE.boneAmber;
  } else {
    badgeLabel = 'صدای واقعی و کاملاً طبیعی تو';
    metricTitle = 'REAL VOICE';
    metricValue = '100% NATURAL';
    accent = VOICE_V2_PALETTE.emerald;
  }

  const sceneStarts = [CUES.s1Start, CUES.s2Start, CUES.s3Start, CUES.s4Start, CUES.s5Start];
  const localSceneFrame = Math.max(0, frame - (sceneStarts[sceneIdx - 1] ?? 0));
  const pop =
    frame < 4
      ? 1
      : spring({ frame: localSceneFrame, fps, config: { damping: 18, stiffness: 300 } });

  const topY = getActiveAcousticStage(frame) > 0 ? 216 : 138;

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
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          padding: '11px 20px',
          borderRadius: 12,
          backgroundColor: VOICE_V2_PALETTE.panel,
          border: `1.5px solid ${VOICE_V2_PALETTE.hairline}`,
          borderRight: `4px solid ${accent}`,
          direction: 'rtl',
          fontFamily: DEFAULT_FONT_FAMILY,
        }}
      >
        <span
          style={{
            color: VOICE_V2_PALETTE.ivory,
            fontSize: 25,
            fontWeight: 800,
            whiteSpace: 'nowrap',
          }}
        >
          {badgeLabel}
        </span>
      </div>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          padding: '9px 18px',
          borderRadius: 12,
          backgroundColor: VOICE_V2_PALETTE.panel,
          border: `1.5px solid ${VOICE_V2_PALETTE.hairline}`,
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

/**
 * Instagram Reels Algorithm Optimizer Layer:
 * 1) Instant Scroll-Stopping 3-Second Kinetic Hook Title (works even muted & doubles as viral cover thumbnail!)
 * 2) Timed Persian Pattern-Interrupt Kinetic Callouts every ~2.5-3.5s
 * 3) Share / Save Ending CTA Card in the final 3.2 seconds (maximizes Reels DM sends & bookmarks!)
 */
export const Voice3DReelsCallouts: React.FC<{ frame: number }> = ({ frame }) => {
  const { fps } = useVideoConfig();

  // 1) SCENE 1 VIRAL HOOK BANNER (0..236f) — 3 punchy headline swaps!
  const renderScene1HookHeadline = () => {
    if (frame >= CUES.s2Start - 4) return null;

    let lineA = 'چرا صدات تو ویس';
    let lineB = 'این‌قدر عجیبه؟!';
    let accentBg = '#EF4444';
    let accentText = '#FFFFFF';
    let triggerFrame = 0;

    if (frame >= CUES.s1Twist) {
      lineA = 'مقصر اصلی:';
      lineB = 'استخوان‌های جمجمه‌ته!';
      accentBg = '#F59E0B';
      accentText = '#0A0F1A';
      triggerFrame = CUES.s1Twist;
    } else if (frame >= CUES.s1Wince) {
      lineA = 'نه میکروفون خرابه،';
      lineB = 'نه صدات عوض شده!';
      accentBg = '#38BDF8';
      accentText = '#071022';
      triggerFrame = CUES.s1Wince;
    }

    const local = Math.max(0, frame - triggerFrame);
    const punch =
      frame < 3
        ? 1
        : spring({ frame: local, fps, config: { damping: 14, stiffness: 360 } });
    const fadeOut = interpolate(frame, [CUES.s2Start - 12, CUES.s2Start - 4], [1, 0], clampOpts);

    return (
      <div
        style={{
          position: 'absolute',
          top: 256,
          left: 64,
          right: 148,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 10,
          direction: 'rtl',
          fontFamily: DEFAULT_FONT_FAMILY,
          pointerEvents: 'none',
          zIndex: 28,
          opacity: clamp(punch * fadeOut, 0, 1),
          transform: `scale(${interpolate(punch, [0, 1], [0.86, 1])}) translateY(${interpolate(punch, [0, 1], [-14, 0])}px)`,
        }}
      >
        <span
          style={{
            color: VOICE_V2_PALETTE.ivory,
            fontSize: 42,
            fontWeight: 900,
            textShadow: '0 4px 18px rgba(0,0,0,0.85)',
            letterSpacing: '-0.01em',
          }}
        >
          {lineA}
        </span>
        <span
          style={{
            backgroundColor: accentBg,
            color: accentText,
            fontSize: 44,
            fontWeight: 900,
            padding: '6px 26px 10px',
            borderRadius: 12,
            boxShadow: `0 10px 30px ${accentBg}66`,
            lineHeight: 1.25,
          }}
        >
          {lineB}
        </span>
      </div>
    );
  };

  // 2) SCENE 2 AIR CONDUCTION FLOATING CALLOUTS (250..474f)
  const renderScene2Callouts = () => {
    if (frame < CUES.s2Start + 8 || frame >= CUES.s3Start - 4) return null;
    const isMicBeat = frame >= CUES.s2MicMatch;
    const isEarBeat = frame >= CUES.s2EarHit && !isMicBeat;

    const trigger = isMicBeat ? CUES.s2MicMatch : isEarBeat ? CUES.s2EarHit : CUES.s2Start + 8;
    const pop = spring({ frame: Math.max(0, frame - trigger), fps, config: { damping: 16, stiffness: 320 } });
    const fadeOut = interpolate(frame, [CUES.s3Start - 10, CUES.s3Start - 4], [1, 0], clampOpts);

    const title = isMicBeat
      ? 'صدایی که میکروفون و بقیه می‌شنون'
      : isEarBeat
        ? 'پرده گوش ◄ حلزون شنوایی'
        : 'موج هوایی • ۳۴۳ متر در ثانیه';
    const sub = isMicBeat ? 'فقط مسیر هوایی (بدون بیس جمجمه)' : isEarBeat ? 'مسیر بیرونی صدا' : 'مسیر اول';

    return (
      <div
        style={{
          position: 'absolute',
          top: 344,
          left: 64,
          right: 148,
          display: 'flex',
          justifyContent: 'center',
          direction: 'rtl',
          fontFamily: DEFAULT_FONT_FAMILY,
          pointerEvents: 'none',
          zIndex: 28,
          opacity: clamp(pop * fadeOut, 0, 1),
          transform: `scale(${interpolate(pop, [0, 1], [0.9, 1])})`,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 4,
            padding: '12px 24px',
            borderRadius: 12,
            backgroundColor: VOICE_V2_PALETTE.panel,
            border: '1.5px solid rgba(56, 189, 248, 0.55)',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.5)',
          }}
        >
          <span style={{ color: VOICE_V2_PALETTE.airCyanLight, fontSize: 30, fontWeight: 900 }}>
            {title}
          </span>
          <span style={{ color: '#94A3B8', fontSize: 21, fontWeight: 700 }}>{sub}</span>
        </div>
      </div>
    );
  };

  // 3) SCENE 3 BONE BASS BOOST STAMP & SPECTRUM LABEL (556..804f)
  const renderScene3Callouts = () => {
    if (frame < CUES.s3SkullGlow - 2 || frame >= CUES.s4Start - 4) return null;
    const isSpecBeat = frame >= CUES.s3Spectrum + 12;
    const trigger = isSpecBeat ? CUES.s3Spectrum + 12 : CUES.s3SkullGlow - 2;
    const pop = spring({ frame: Math.max(0, frame - trigger), fps, config: { damping: 14, stiffness: 340 } });
    const fadeOut = interpolate(frame, [CUES.s4Start - 10, CUES.s4Start - 4], [1, 0], clampOpts);

    return (
      <div
        style={{
          position: 'absolute',
          top: isSpecBeat ? 316 : 330,
          left: 64,
          right: 148,
          display: 'flex',
          justifyContent: 'center',
          direction: 'rtl',
          fontFamily: DEFAULT_FONT_FAMILY,
          pointerEvents: 'none',
          zIndex: 28,
          opacity: clamp(pop * fadeOut, 0, 1),
          transform: `scale(${interpolate(pop, [0, 1], [0.85, 1])})`,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            padding: '10px 24px',
            borderRadius: 12,
            backgroundColor: VOICE_V2_PALETTE.panel,
            border: '2px solid rgba(245, 158, 11, 0.72)',
            boxShadow: '0 10px 28px rgba(245, 158, 11, 0.24)',
          }}
        >
          <span
            style={{
              backgroundColor: VOICE_V2_PALETTE.boneAmber,
              color: '#0A0F1A',
              fontFamily: DEFAULT_MONO_FAMILY,
              fontSize: 30,
              fontWeight: 900,
              padding: '4px 14px',
              borderRadius: 8,
              direction: 'ltr',
            }}
          >
            +6.4 dB
          </span>
          <span style={{ color: VOICE_V2_PALETTE.boneAmberLight, fontSize: 29, fontWeight: 900 }}>
            {isSpecBeat ? 'تقویت شدید فرکانس‌های بم!' : 'لرزش مستقیم فک و جمجمه'}
          </span>
        </div>
      </div>
    );
  };

  // 4) SCENE 4 SHOCK CUT-OFF ALERT STAMP (894..1074f)
  const renderScene4Callouts = () => {
    if (frame < CUES.s4CutOff || frame >= CUES.s5Start - 4) return null;
    const pop = spring({ frame: Math.max(0, frame - CUES.s4CutOff), fps, config: { damping: 12, stiffness: 400 } });
    const fadeOut = interpolate(frame, [CUES.s5Start - 10, CUES.s5Start - 4], [1, 0], clampOpts);

    return (
      <div
        style={{
          position: 'absolute',
          top: 320,
          left: 64,
          right: 148,
          display: 'flex',
          justifyContent: 'center',
          direction: 'rtl',
          fontFamily: DEFAULT_FONT_FAMILY,
          pointerEvents: 'none',
          zIndex: 28,
          opacity: clamp(pop * fadeOut, 0, 1),
          transform: `scale(${interpolate(pop, [0, 1], [1.18, 1])})`,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            padding: '10px 24px',
            borderRadius: 12,
            backgroundColor: 'rgba(127, 29, 29, 0.92)',
            border: '2px solid #FCA5A5',
            boxShadow: '0 10px 30px rgba(239, 68, 68, 0.4)',
          }}
        >
          <span
            style={{
              backgroundColor: '#FFFFFF',
              color: '#B91C1C',
              fontFamily: DEFAULT_MONO_FAMILY,
              fontSize: 27,
              fontWeight: 900,
              padding: '3px 12px',
              borderRadius: 8,
              direction: 'ltr',
            }}
          >
            0% BASS
          </span>
          <span style={{ color: '#FFFFFF', fontSize: 30, fontWeight: 900 }}>
            لایه استخوانی قطع شد!
          </span>
        </div>
      </div>
    );
  };

  // 5) SCENE 5 NATURAL TRUST BADGE + VIRAL SHARE/SAVE CTA CARD (1158..1349f)
  const renderScene5OutroCta = () => {
    if (frame < CUES.s5Compare) return null;
    const showCta = frame >= CUES.s5Hold - 24; // Last ~3.5 seconds!
    const trigger = showCta ? CUES.s5Hold - 24 : CUES.s5Compare;
    const pop = spring({ frame: Math.max(0, frame - trigger), fps, config: { damping: 16, stiffness: 300 } });

    return (
      <div
        style={{
          position: 'absolute',
          top: 286,
          left: 64,
          right: 148,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 12,
          direction: 'rtl',
          fontFamily: DEFAULT_FONT_FAMILY,
          pointerEvents: 'none',
          zIndex: 28,
          opacity: clamp(pop, 0, 1),
          transform: `translateY(${interpolate(pop, [0, 1], [16, 0])}px) scale(${interpolate(pop, [0, 1], [0.92, 1])})`,
        }}
      >
        {showCta ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 10,
              padding: '18px 28px',
              borderRadius: 14,
              backgroundColor: VOICE_V2_PALETTE.panel,
              border: '2px solid rgba(52, 211, 153, 0.72)',
              boxShadow: '0 14px 36px rgba(0, 0, 0, 0.6)',
              textAlign: 'center',
            }}
          >
            <span style={{ color: VOICE_V2_PALETTE.emeraldLight, fontSize: 32, fontWeight: 900 }}>
              بفرست برای کسی که از ویس خودش بدش میاد!
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
              <span style={{ color: VOICE_V2_PALETTE.ivory, fontSize: 23, fontWeight: 800 }}>
                ارسال کن ↗
              </span>
              <span style={{ color: 'rgba(226,232,240,0.35)', fontSize: 20 }}>•</span>
              <span style={{ color: VOICE_V2_PALETTE.boneAmberLight, fontSize: 23, fontWeight: 800 }}>
                ذخیره برای بعد
              </span>
              <span style={{ color: 'rgba(226,232,240,0.35)', fontSize: 20 }}>•</span>
              <span style={{ color: VOICE_V2_PALETTE.airCyanLight, fontSize: 23, fontWeight: 800 }}>
                فالو برای رازهای بعدی
              </span>
            </div>
          </div>
        ) : (
          <div
            style={{
              padding: '12px 26px',
              borderRadius: 12,
              backgroundColor: VOICE_V2_PALETTE.panel,
              border: '2px solid rgba(52, 211, 153, 0.65)',
              boxShadow: '0 10px 26px rgba(16, 185, 129, 0.25)',
            }}
          >
            <span style={{ color: VOICE_V2_PALETTE.emeraldLight, fontSize: 31, fontWeight: 900 }}>
              صدای تو برای بقیه ۱۰۰٪ عادی و طبیعیه
            </span>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      {renderScene1HookHeadline()}
      {renderScene2Callouts()}
      {renderScene3Callouts()}
      {renderScene4Callouts()}
      {renderScene5OutroCta()}
    </>
  );
};

const SUBTITLE_ACCENT_COLORS: Record<VoiceCaptionAccent, string> = {
  crimson: '#FF7875',
  amber: '#FCD34D',
  sky: '#7DD3FC',
  emerald: '#6EE7B7',
};

export const Voice3DSubtitleBar: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const active = CAPTION_BEATS.find((b) => frame >= b.start && frame < b.end);
  if (!active || active.hideCaption) return null;

  const local = Math.max(0, frame - active.start);
  const isFirstFrameHook = active.start === 0 && frame < 4;
  const enter = isFirstFrameHook
    ? 1
    : spring({ frame: local, fps, config: { damping: 16, stiffness: 380 } });
  const fadeIn = isFirstFrameHook ? 1 : interpolate(local, [0, 2], [0, 1], clampOpts);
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
        paddingTop: 84,
        paddingLeft: 76,
        paddingRight: 152,
        background:
          'linear-gradient(to top, rgba(4, 8, 16, 0.95) 0%, rgba(4, 8, 16, 0.8) 46%, rgba(4, 8, 16, 0.34) 76%, rgba(4, 8, 16, 0) 100%)',
        direction: 'rtl',
        fontFamily: DEFAULT_FONT_FAMILY,
        pointerEvents: 'none',
        zIndex: 30,
      }}
    >
      <p
        style={{
          margin: 0,
          maxWidth: 850,
          textAlign: 'center',
          fontSize: 47,
          lineHeight: 1.5,
          fontWeight: 900,
          color: VOICE_V2_PALETTE.ivory,
          textShadow: '0 4px 18px rgba(0, 0, 0, 0.96), 0 1px 4px rgba(0, 0, 0, 0.98)',
          wordBreak: 'keep-all',
          textWrap: 'balance',
          opacity: clamp(Math.min(fadeIn, fadeOut), 0, 1),
          transform: `translateY(${interpolate(enter, [0, 1], [12, 0])}px) scale(${interpolate(enter, [0, 1], [0.95, 1])})`,
        }}
      >
        {parts.match ? (
          <>
            {parts.before}
            <span
              style={{
                color: accentColor,
                borderBottom: `4px solid ${accentColor}`,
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
