import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import scene1HookPlate from '../../../assets/images/vrec2_scene1_hook_1797152756186.jpg';
import scene2AirPlate from '../../../assets/images/vrec2_scene2_air_1797152757934.jpg';
import scene3BonePlate from '../../../assets/images/vrec2_scene3_bone_1797152757528.jpg';
import scene4ShockPlate from '../../../assets/images/vrec2_scene4_shock_1797152760712.jpg';
import scene5FinalePlate from '../../../assets/images/vrec2_scene5_finale_1797152760872.jpg';
import {
  DEFAULT_FONT_FAMILY,
  DEFAULT_MONO_FAMILY,
  clamp,
  toPersianDigits,
} from '../../../engine';
import { getActiveAcousticStage, splitCaptionHighlight } from '../math';
import { CAPTION_BEATS, CUES } from '../timings';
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

export const VOICE_PLATES = {
  scene1Hook: scene1HookPlate,
  scene2Air: scene2AirPlate,
  scene3Bone: scene3BonePlate,
  scene4Shock: scene4ShockPlate,
  scene5Finale: scene5FinalePlate,
} as const;

export type VoicePlateKey = keyof typeof VOICE_PLATES;

/**
 * Calibrated 60-30-10 Acoustic Documentary Palette
 */
export const VOICE_PALETTE = {
  obsidian: '#070B14',
  panel: 'rgba(9, 15, 28, 0.86)',
  panelSolid: '#0D1526',
  hairline: 'rgba(226, 232, 240, 0.24)',
  ivory: '#F8FAFC',
  muted: '#CBD5E1',
  airCyan: '#38BDF8',
  airCyanDeep: '#0284C7',
  airCyanLight: '#BAE6FD',
  boneAmber: '#F59E0B',
  boneAmberLight: '#FCD34D',
  crimson: '#EF4444',
  crimsonLight: '#FCA5A5',
  emerald: '#10B981',
  emeraldLight: '#6EE7B7',
} as const;

/**
 * Unified Cinema 2D Documentary Stage:
 * - World-locked Camera Container: holds the painted 2D scene plate AND `worldOverlay`
 *   (glowing acoustic waves, resonance pulses, cranial highlights) under the EXACT same
 *   camera transform so motion-graphic VFX stay locked pixel-perfectly to the painted anatomy!
 * - Screen-locked HUD Container (`children`): holds clean frosted glass charts, telemetry,
 *   and annotations above calibrated dark contrast scrims.
 */
export const AcousticDocStage: React.FC<{
  plate: VoicePlateKey;
  frame: number;
  cameraScale?: number;
  cameraX?: number;
  cameraY?: number;
  shake?: number;
  topScrim?: number;
  bottomScrim?: number;
  plateFilter?: string;
  worldOverlay?: React.ReactNode;
  children?: React.ReactNode;
}> = ({
  plate,
  frame,
  cameraScale = 1,
  cameraX = 0,
  cameraY = 0,
  shake = 0,
  topScrim = 0.42,
  bottomScrim = 0.65,
  plateFilter,
  worldOverlay,
  children,
}) => {
  const breatheX = Math.sin(frame * 0.02) * 2.5;
  const breatheY = Math.cos(frame * 0.024) * 2;
  const shakeX = shake > 0 ? Math.sin(frame * 3.8) * shake : 0;
  const shakeY = shake > 0 ? Math.cos(frame * 4.2) * shake * 0.65 : 0;

  const totalX = cameraX + breatheX + shakeX;
  const totalY = cameraY + breatheY + shakeY;

  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: VOICE_PALETTE.obsidian }}>
      {/* WORLD-LOCKED LAYER: Painted 2D Scene Plate + Locked Luminous VFX Overlays */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translate(${totalX}px, ${totalY}px) scale(${cameraScale})`,
          transformOrigin: '540px 840px',
        }}
      >
        <Img
          src={VOICE_PLATES[plate]}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            filter: plateFilter,
          }}
        />
        {worldOverlay}
      </div>

      {/* Measured Edge Contrast Scrims (preserve bright painted center, frame HUD cleanly) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `linear-gradient(180deg, rgba(6, 10, 20, ${topScrim}) 0%, rgba(6, 10, 20, 0.04) 24%, rgba(6, 10, 20, 0.06) 62%, rgba(6, 10, 20, ${bottomScrim}) 100%)`,
          pointerEvents: 'none',
          zIndex: 10,
        }}
      />

      {/* SCREEN-LOCKED HUD LAYER: Charts, Telemetry, Leader Callouts */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 15,
          pointerEvents: 'none',
        }}
      >
        {children}
      </div>

      {/* Subtle Cinema Optical Vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse 88% 82% at 50% 46%, rgba(0,0,0,0) 58%, rgba(4,8,18,0.44) 100%)',
          pointerEvents: 'none',
          zIndex: 20,
        }}
      />
    </AbsoluteFill>
  );
};

const SCENE_CUTS = [
  CUES.s2Start,
  CUES.s3Start,
  CUES.s4Start,
  CUES.s5Start,
] as const;

export const VoiceSceneTransition: React.FC<{ frame: number }> = ({ frame }) => {
  const activeCut = SCENE_CUTS.find((at) => frame >= at - 6 && frame <= at + 6);
  if (activeCut === undefined) {
    return null;
  }
  const dist = Math.abs(frame - activeCut);
  const darkDip = interpolate(dist, [0, 6], [0.58, 0], {
    ...clampOpts,
    easing: Easing.out(Easing.quad),
  });
  const sweepX = interpolate(frame - (activeCut - 6), [0, 12], [1340, -340], clampOpts);

  return (
    <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, zIndex: 26 }}>
      <defs>
        <linearGradient id="vrecOptSweep" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="50%" stopColor="#FDE68A" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={1080} height={1920} fill="#050811" opacity={darkDip} />
      <rect
        x={sweepX}
        y={-200}
        width={320}
        height={2320}
        fill="url(#vrecOptSweep)"
        transform="rotate(8 540 960)"
      />
    </svg>
  );
};

const filmGrainStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  pointerEvents: 'none',
  mixBlendMode: 'overlay',
  opacity: 0.045,
  zIndex: 25,
};

export const VoiceFilmGrain: React.FC = () => (
  <svg viewBox="0 0 1080 1920" style={filmGrainStyle} preserveAspectRatio="none">
    <defs>
      <filter id="vrecFilmGrain">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.88"
          numOctaves="2"
          seed="29"
          stitchTiles="stitch"
        />
        <feColorMatrix type="saturate" values="0" />
      </filter>
    </defs>
    <rect x={0} y={0} width={1080} height={1920} filter="url(#vrecFilmGrain)" />
  </svg>
);

const ACOUSTIC_CHAPTERS = [
  { step: 1, label: 'مسیر هوا', cx: 700, color: VOICE_PALETTE.airCyan },
  { step: 2, label: 'مسیر استخوان', cx: 540, color: VOICE_PALETTE.boneAmber },
  { step: 3, label: 'حذف لایه بم', cx: 380, color: VOICE_PALETTE.crimson },
] as const;

export const AcousticProgressRibbon: React.FC<{ frame: number }> = ({ frame }) => {
  const stage = getActiveAcousticStage(frame);
  if (stage === 0) {
    return null;
  }

  const fadeIn = interpolate(frame, [CUES.s2Start, CUES.s2Start + 12], [0, 1], clampOpts);
  const fadeOut = interpolate(frame, [CUES.s5Start - 10, CUES.s5Start], [1, 0], clampOpts);
  const opacity = clamp(Math.min(fadeIn, fadeOut), 0, 1);
  const activeMeta = ACOUSTIC_CHAPTERS.find((c) => c.step === stage);

  return (
    <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, zIndex: 28 }} opacity={opacity}>
      <rect
        x={276}
        y={128}
        width={528}
        height={86}
        rx={14}
        fill="rgba(7, 11, 20, 0.84)"
        stroke="rgba(226, 232, 240, 0.24)"
        strokeWidth={1.5}
      />

      <line x1={676} y1={160} x2={564} y2={160} stroke="rgba(248, 250, 252, 0.28)" strokeWidth={2} />
      <line x1={516} y1={160} x2={404} y2={160} stroke="rgba(248, 250, 252, 0.28)" strokeWidth={2} />
      {stage >= 2 ? (
        <line x1={676} y1={160} x2={564} y2={160} stroke={VOICE_PALETTE.boneAmber} strokeWidth={2.5} />
      ) : null}
      {stage >= 3 ? (
        <line x1={516} y1={160} x2={404} y2={160} stroke={VOICE_PALETTE.crimson} strokeWidth={2.5} />
      ) : null}

      {ACOUSTIC_CHAPTERS.map((ch) => {
        const isActive = stage === ch.step;
        const isDone = stage > ch.step;
        const r = isActive ? 19 : 13;
        return (
          <g key={`vrec-ch-${ch.step}`} transform={`translate(${ch.cx}, 160)`}>
            {isActive ? (
              <circle
                cx={0}
                cy={0}
                r={24}
                fill="none"
                stroke={ch.color}
                strokeWidth={1.6}
                opacity={0.6}
              />
            ) : null}
            <circle
              cx={0}
              cy={0}
              r={r}
              fill={
                isActive
                  ? ch.color
                  : isDone
                    ? 'rgba(248, 250, 252, 0.92)'
                    : 'rgba(15, 23, 42, 0.9)'
              }
              stroke={isActive ? '#FFFFFF' : 'rgba(226, 232, 240, 0.45)'}
              strokeWidth={1.6}
            />
            <text
              x={0}
              y={isActive ? 7 : 5}
              textAnchor="middle"
              fill={
                isActive
                  ? ch.step === 2
                    ? '#0A0F1A'
                    : '#FFFFFF'
                  : isDone
                    ? '#0A0F1A'
                    : '#CBD5E1'
              }
              fontSize={isActive ? 21 : 15}
              fontWeight={900}
              fontFamily={DEFAULT_FONT_FAMILY}
            >
              {toPersianDigits(String(ch.step))}
            </text>
          </g>
        );
      })}

      {activeMeta ? (
        <text
          x={540}
          y={203}
          textAnchor="middle"
          fill={activeMeta.color}
          fontSize={20}
          fontWeight={800}
          fontFamily={DEFAULT_FONT_FAMILY}
        >
          {activeMeta.label}
        </text>
      ) : null}
    </svg>
  );
};

export const AcousticTelemetryBox: React.FC<{
  x: number;
  y: number;
  label: string;
  value: string;
  unit?: string;
  accent?: string;
  width?: number;
  opacity?: number;
}> = ({
  x,
  y,
  label,
  value,
  unit = '',
  accent = VOICE_PALETTE.airCyan,
  width = 276,
  opacity = 1,
}) => (
  <g transform={`translate(${x}, ${y})`} opacity={opacity}>
    <rect
      x={0}
      y={0}
      width={width}
      height={88}
      rx={12}
      fill="rgba(7, 11, 20, 0.86)"
      stroke="rgba(226, 232, 240, 0.24)"
      strokeWidth={1.5}
    />
    <text
      x={width / 2}
      y={29}
      textAnchor="middle"
      fill="#94A3B8"
      fontSize={16}
      fontWeight={700}
      fontFamily={DEFAULT_FONT_FAMILY}
    >
      {label}
    </text>
    <text
      x={width / 2}
      y={69}
      textAnchor="middle"
      fill={accent}
      fontSize={30}
      fontWeight={800}
      fontFamily={DEFAULT_MONO_FAMILY}
      direction="ltr"
    >
      {value}
      {unit ? (
        <tspan fill="#94A3B8" fontSize={18} fontWeight={600} dx={6}>
          {unit}
        </tspan>
      ) : null}
    </text>
  </g>
);

const SUBTITLE_ACCENT_COLORS: Record<VoiceCaptionAccent, string> = {
  crimson: '#FF7875',
  amber: '#FCD34D',
  sky: '#7DD3FC',
  emerald: '#6EE7B7',
};

export const VoiceSubtitleBar: React.FC = () => {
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
        height: 470,
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        paddingTop: 78,
        paddingLeft: 80,
        paddingRight: 152,
        background:
          'linear-gradient(to top, rgba(4, 8, 16, 0.96) 0%, rgba(4, 8, 16, 0.82) 48%, rgba(4, 8, 16, 0.34) 78%, rgba(4, 8, 16, 0) 100%)',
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
          color: VOICE_PALETTE.ivory,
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
