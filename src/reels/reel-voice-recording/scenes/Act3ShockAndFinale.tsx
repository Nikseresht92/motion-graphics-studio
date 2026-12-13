import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_FONT_FAMILY, DEFAULT_MONO_FAMILY, toPersianDigits } from '../../../engine';
import {
  DualSpectrumAnalyzer,
  LuminousWaveArcs,
} from '../props/AcousticProps';
import { AcousticDocStage, VOICE_PALETTE, clampOpts, overlaySvgStyle } from '../props/VoiceStage';
import { CUES } from '../timings';
import { computeChannelMixAtScene4 } from '../math';

const buildWavePolyline = (
  x0: number,
  yCenter: number,
  width: number,
  amplitude: number,
  cycles: number,
  phase: number,
  samples = 36
): string => {
  const pts: string[] = [];
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const px = x0 + t * width;
    const envelope = Math.sin(t * Math.PI);
    const py = yCenter + Math.sin(t * Math.PI * 2 * cycles - phase) * amplitude * envelope;
    pts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
  }
  return pts.join(' ');
};

/**
 * Scene 4 (00:27 – 00:36): Unified twilight startled listener plate framed between crisp
 * Air vs. Bone Channel Mixer Deck (top navy band) and collapsing Dual-Curve Spectrum (lower band).
 */
export const Scene4VoiceShock: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = CUES.s5Start - CUES.s4Start;
  const cutLocal = CUES.s4CutOff - CUES.s4Start;

  const mix = computeChannelMixAtScene4(frame, cutLocal);
  const cutShake =
    frame >= cutLocal && frame < cutLocal + 14
      ? interpolate(frame, [cutLocal, cutLocal + 14], [5.5, 0], clampOpts)
      : 0;
  const camScale = interpolate(frame, [0, dur], [1.01, 1.05], clampOpts);

  const airWavePts = buildWavePolyline(590, 412, 340, 26, 4.5, frame * 0.28);
  const boneWavePts = buildWavePolyline(148, 412, 340, 32 * mix.boneLevel, 2.2, frame * 0.19);
  const bonePercent = toPersianDigits(String(Math.round(mix.boneLevel * 100)));

  // World-locked luminous cyan acoustic pulse from painted smartphone + smooth letterbox feathering
  const worldVfx = (
    <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
      <defs>
        <linearGradient id="vrecS4TopFeather" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0C1324" stopOpacity="1" />
          <stop offset="100%" stopColor="#0C1324" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="vrecS4BotFeather" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0C1324" stopOpacity="0" />
          <stop offset="100%" stopColor="#0C1324" stopOpacity="1" />
        </linearGradient>
      </defs>

      {/* Soft cyan audio ripples lifting from the painted smartphone screen */}
      <LuminousWaveArcs
        x={444}
        y={1084}
        frame={frame}
        angleDeg={-52}
        color={VOICE_PALETTE.airCyan}
        count={3}
        maxRadius={140}
        speed={0.044}
        opacity={0.9}
      />

      {/* Seamless cinema feathering across the top & bottom of the middle illustration band */}
      <rect x={0} y={625} width={1080} height={85} fill="url(#vrecS4TopFeather)" />
      <rect x={0} y={1185} width={1080} height={95} fill="url(#vrecS4BotFeather)" />
    </svg>
  );

  return (
    <AcousticDocStage
      plate="scene4Shock"
      frame={frame}
      cameraScale={camScale}
      shake={cutShake}
      topScrim={0.28}
      bottomScrim={0.48}
      worldOverlay={worldVfx}
    >
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        {/* Subtle hairline frame framing the middle cinema band */}
        <line x1={88} y1={632} x2={992} y2={632} stroke="rgba(148, 163, 184, 0.22)" strokeWidth={1.2} />

        {/* TOP CHANNEL MIXER DECK in uncluttered upper navy band */}
        {/* Right Card: Air Channel */}
        <g>
          <rect
            x={558}
            y={264}
            width={408}
            height={224}
            rx={16}
            fill="rgba(7, 11, 20, 0.88)"
            stroke={VOICE_PALETTE.airCyan}
            strokeWidth={1.8}
          />
          <text
            x={762}
            y={306}
            textAnchor="middle"
            fill={VOICE_PALETTE.airCyanLight}
            fontSize={24}
            fontWeight={800}
            fontFamily={DEFAULT_FONT_FAMILY}
          >
            کانال هوا · AIR
          </text>
          <text
            x={762}
            y={340}
            textAnchor="middle"
            fill={VOICE_PALETTE.emeraldLight}
            fontSize={19}
            fontWeight={700}
            fontFamily={DEFAULT_FONT_FAMILY}
          >
            فعال در ویس — {toPersianDigits('۱۰۰٪')}
          </text>
          <line
            x1={586}
            y1={412}
            x2={934}
            y2={412}
            stroke="rgba(148, 163, 184, 0.2)"
            strokeWidth={1}
          />
          <polyline
            points={airWavePts}
            fill="none"
            stroke={VOICE_PALETTE.airCyan}
            strokeWidth={4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text
            x={762}
            y={470}
            textAnchor="middle"
            fill="#94A3B8"
            fontSize={16}
            fontWeight={700}
            fontFamily={DEFAULT_FONT_FAMILY}
          >
            فرکانس‌های میانی و زیر
          </text>
        </g>

        {/* Left Card: Bone Channel dropping dramatically to 0% */}
        <g>
          <rect
            x={114}
            y={264}
            width={408}
            height={224}
            rx={16}
            fill={mix.isBoneCut ? 'rgba(32, 10, 16, 0.92)' : 'rgba(7, 11, 20, 0.88)'}
            stroke={mix.isBoneCut ? VOICE_PALETTE.crimson : VOICE_PALETTE.boneAmber}
            strokeWidth={2}
          />
          <text
            x={318}
            y={306}
            textAnchor="middle"
            fill={mix.isBoneCut ? VOICE_PALETTE.crimsonLight : VOICE_PALETTE.boneAmberLight}
            fontSize={24}
            fontWeight={800}
            fontFamily={DEFAULT_FONT_FAMILY}
          >
            کانال استخوان · BONE
          </text>
          <text
            x={318}
            y={340}
            textAnchor="middle"
            fill={mix.isBoneCut ? VOICE_PALETTE.crimson : VOICE_PALETTE.boneAmberLight}
            fontSize={19}
            fontWeight={800}
            fontFamily={DEFAULT_FONT_FAMILY}
          >
            {mix.isBoneCut ? `حذف‌شده در ویس — ${bonePercent}٪` : `فعال در سر — ${bonePercent}٪`}
          </text>
          <line
            x1={144}
            y1={412}
            x2={492}
            y2={412}
            stroke={mix.isBoneCut ? 'rgba(239, 68, 68, 0.45)' : 'rgba(148, 163, 184, 0.2)'}
            strokeWidth={mix.isBoneCut ? 2 : 1}
          />
          <polyline
            points={boneWavePts}
            fill="none"
            stroke={mix.isBoneCut ? VOICE_PALETTE.crimson : VOICE_PALETTE.boneAmberLight}
            strokeWidth={4.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={Math.max(0.35, mix.boneLevel)}
          />
          <text
            x={318}
            y={470}
            textAnchor="middle"
            fill={mix.isBoneCut ? VOICE_PALETTE.crimsonLight : '#94A3B8'}
            fontSize={16}
            fontWeight={700}
            fontFamily={DEFAULT_FONT_FAMILY}
          >
            {mix.isBoneCut ? 'لایه بم جمجمه دیگر پخش نمی‌شود' : 'گرمی و عمق صدای بم'}
          </text>
        </g>

        {/* Live Spectrum cleanly anchored in lower navy band below the illustrated scene */}
        <DualSpectrumAnalyzer
          x={110}
          y={1140}
          width={860}
          height={286}
          boneMix={mix.boneLevel}
          frame={frame}
          showDropAlert={mix.isBoneCut}
        />
      </svg>
    </AcousticDocStage>
  );
};

/**
 * Scene 5 (00:36 – 00:45): Unified golden sunlit cafe conversation + luminous conversational waves
 * + clean two-column documentary perspective cards over the shaded wooden table foreground.
 */
export const Scene5SocialFinale: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = CUES.s5Hold - CUES.s5Start + 84;
  const compareLocal = CUES.s5Compare - CUES.s5Start;
  const holdLocal = CUES.s5Hold - CUES.s5Start;

  const headerEnter = spring({ frame: frame + 6, fps, config: { damping: 18, stiffness: 180 } });
  const cardsEnter = spring({
    frame: Math.max(0, frame - compareLocal),
    fps,
    config: { damping: 16, stiffness: 175 },
  });
  const ctaEnter = spring({
    frame: Math.max(0, frame - holdLocal),
    fps,
    config: { damping: 18, stiffness: 200 },
  });

  const camScale = interpolate(frame, [0, dur], [1.01, 1.055], clampOpts);

  // World-locked warm emerald/gold conversational sound waves drifting between the two painted friends
  const worldVfx = (
    <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
      <LuminousWaveArcs
        x={420}
        y={942}
        frame={frame}
        angleDeg={4}
        color={VOICE_PALETTE.emeraldLight}
        count={3}
        maxRadius={165}
        speed={0.03}
        opacity={0.78}
      />
    </svg>
  );

  return (
    <AcousticDocStage
      plate="scene5Finale"
      frame={frame}
      cameraScale={camScale}
      topScrim={0.42}
      bottomScrim={0.76}
      worldOverlay={worldVfx}
    >
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        {/* Top Warm Resolution Header */}
        <g opacity={headerEnter}>
          <rect
            x={190}
            y={146}
            width={700}
            height={92}
            rx={16}
            fill="rgba(7, 11, 20, 0.84)"
            stroke="rgba(16, 185, 129, 0.55)"
            strokeWidth={1.6}
          />
          <text
            x={540}
            y={184}
            textAnchor="middle"
            fill={VOICE_PALETTE.emeraldLight}
            fontSize={20}
            fontWeight={800}
            fontFamily={DEFAULT_FONT_FAMILY}
          >
            خبر خوب و آرامش‌بخش
          </text>
          <text
            x={540}
            y={222}
            textAnchor="middle"
            fill={VOICE_PALETTE.ivory}
            fontSize={30}
            fontWeight={900}
            fontFamily={DEFAULT_FONT_FAMILY}
          >
            صدای تو برای بقیه همیشه کاملاً طبیعی بوده!
          </text>
        </g>

        {/* Clean Two-Column Perspective Comparison Cards sitting cleanly on the lower wooden table */}
        <g
          transform={`translate(0, ${interpolate(cardsEnter, [0, 1], [32, 0])})`}
          opacity={cardsEnter}
        >
          {/* Right Card: Your Brain */}
          <rect
            x={556}
            y={1142}
            width={412}
            height={176}
            rx={16}
            fill="rgba(7, 11, 20, 0.88)"
            stroke="rgba(245, 158, 11, 0.52)"
            strokeWidth={1.6}
          />
          <text
            x={762}
            y={1178}
            textAnchor="middle"
            fill="#94A3B8"
            fontSize={19}
            fontWeight={700}
            fontFamily={DEFAULT_FONT_FAMILY}
          >
            برای مغز خودت
          </text>
          <text
            x={762}
            y={1226}
            textAnchor="middle"
            fill={VOICE_PALETTE.boneAmberLight}
            fontSize={30}
            fontWeight={900}
            fontFamily={DEFAULT_FONT_FAMILY}
          >
            فقط ناآشناست
          </text>
          <text
            x={762}
            y={1268}
            textAnchor="middle"
            fill="#CBD5E1"
            fontSize={19}
            fontWeight={700}
            fontFamily={DEFAULT_FONT_FAMILY}
          >
            اولین بار بدون رزونانس جمجمه
          </text>
          <text
            x={762}
            y={1298}
            textAnchor="middle"
            fill="#94A3B8"
            fontSize={15}
            fontWeight={700}
            fontFamily={DEFAULT_MONO_FAMILY}
            direction="ltr"
          >
            NO BONE BASS
          </text>

          {/* Left Card: Everyone Else */}
          <rect
            x={112}
            y={1142}
            width={412}
            height={176}
            rx={16}
            fill="rgba(7, 11, 20, 0.88)"
            stroke="rgba(16, 185, 129, 0.65)"
            strokeWidth={1.8}
          />
          <text
            x={318}
            y={1178}
            textAnchor="middle"
            fill="#94A3B8"
            fontSize={19}
            fontWeight={700}
            fontFamily={DEFAULT_FONT_FAMILY}
          >
            برای بقیه آدما
          </text>
          <text
            x={318}
            y={1226}
            textAnchor="middle"
            fill={VOICE_PALETTE.emeraldLight}
            fontSize={30}
            fontWeight={900}
            fontFamily={DEFAULT_FONT_FAMILY}
          >
            کاملاً طبیعی و واقعی
          </text>
          <text
            x={318}
            y={1268}
            textAnchor="middle"
            fill="#CBD5E1"
            fontSize={19}
            fontWeight={700}
            fontFamily={DEFAULT_FONT_FAMILY}
          >
            از روز اول همین‌طوری شنیدنت
          </text>
          <text
            x={318}
            y={1298}
            textAnchor="middle"
            fill={VOICE_PALETTE.emeraldLight}
            fontSize={15}
            fontWeight={700}
            fontFamily={DEFAULT_MONO_FAMILY}
            direction="ltr"
          >
            100% NATURAL
          </text>
        </g>

        {/* Subtle Closing Share Cue */}
        <g
          transform={`translate(0, ${interpolate(ctaEnter, [0, 1], [16, 0])})`}
          opacity={ctaEnter}
        >
          <rect
            x={190}
            y={1344}
            width={700}
            height={64}
            rx={14}
            fill="rgba(7, 11, 20, 0.86)"
            stroke="rgba(226, 232, 240, 0.26)"
            strokeWidth={1.5}
          />
          <text
            x={540}
            y={1384}
            textAnchor="middle"
            fill={VOICE_PALETTE.ivory}
            fontSize={23}
            fontWeight={800}
            fontFamily={DEFAULT_FONT_FAMILY}
          >
            بفرست برای اونی که از ویس خودش فراریه
          </text>
        </g>
      </svg>
    </AcousticDocStage>
  );
};
