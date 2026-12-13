import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_FONT_FAMILY, DEFAULT_MONO_FAMILY, toPersianDigits } from '../../../engine';
import {
  FloatingVoiceNoteHud,
  LuminousResonanceRings,
  LuminousWaveArcs,
} from '../props/AcousticProps';
import {
  AcousticDocStage,
  AcousticTelemetryBox,
  VOICE_PALETTE,
  clampOpts,
  overlaySvgStyle,
} from '../props/VoiceStage';
import { CUES } from '../timings';

const clampVal = (n: number) => Math.max(0, Math.min(1, n));

/**
 * Scene 1 (00:00 – 00:08): Unified golden-hour painted scene with voice-note HUD & cranial pulse reveal.
 */
export const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = CUES.s2Start - CUES.s1Start;

  const isTwist = frame >= CUES.s1Twist;
  const winceShake =
    frame >= CUES.s1Wince && frame < CUES.s1Wince + 14
      ? interpolate(frame, [CUES.s1Wince, CUES.s1Wince + 14], [4.5, 0], clampOpts)
      : 0;

  const skullPulseOp = interpolate(frame, [CUES.s1Twist, CUES.s1Twist + 22], [0, 1], {
    ...clampOpts,
    easing: Easing.out(Easing.cubic),
  });
  const camScale = interpolate(frame, [0, CUES.s1Twist, dur], [1.02, 1.055, 1.1], clampOpts);
  const camY = interpolate(frame, [0, dur], [0, -16], clampOpts);

  const titlePop = isTwist
    ? spring({ frame: frame - CUES.s1Twist, fps, config: { damping: 18, stiffness: 240 } })
    : 1;

  // World-locked luminous VFX aligned directly onto the painted smartphone & listener's ear/skull
  const worldVfx = (
    <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
      {/* Soft cyan acoustic waves coming out of the painted smartphone speaker near his ear */}
      <LuminousWaveArcs
        x={448}
        y={848}
        frame={frame}
        angleDeg={-22}
        color={VOICE_PALETTE.airCyanLight}
        count={3}
        maxRadius={128}
        speed={0.04}
        opacity={frame >= CUES.s1Play ? 0.85 : 0}
      />

      {/* Golden cranial resonance reveal pulsing over his temple/jawbone at s1Twist */}
      <LuminousResonanceRings
        x={538}
        y={792}
        frame={frame}
        color={VOICE_PALETTE.boneAmberLight}
        maxRadius={148}
        count={3}
        speed={0.036}
        opacity={skullPulseOp}
      />

      {/* Subtle golden wireframe target arc framing skull culprit on twist */}
      {skullPulseOp > 0.05 ? (
        <g opacity={skullPulseOp * 0.85} style={{ mixBlendMode: 'screen' }}>
          <circle
            cx={538}
            cy={792}
            r={126}
            fill="none"
            stroke={VOICE_PALETTE.boneAmberLight}
            strokeWidth={2}
            strokeDasharray="10 8"
          />
          <line
            x1={648}
            y1={722}
            x2={748}
            y2={644}
            stroke={VOICE_PALETTE.boneAmberLight}
            strokeWidth={2}
          />
          <circle cx={648} cy={722} r={5} fill={VOICE_PALETTE.boneAmberLight} />
        </g>
      ) : null}
    </svg>
  );

  return (
    <AcousticDocStage
      plate="scene1Hook"
      frame={frame}
      cameraScale={camScale}
      cameraY={camY}
      shake={winceShake}
      topScrim={0.46}
      bottomScrim={0.74}
      worldOverlay={worldVfx}
    >
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        {/* Clean Documentary Title Banner (visible immediately on frame 0) */}
        <g
          transform={`translate(540, ${188 + interpolate(titlePop, [0, 1], [-10, 0])})`}
          opacity={clampVal(titlePop)}
        >
          <rect
            x={-370}
            y={-52}
            width={740}
            height={104}
            rx={16}
            fill="rgba(7, 11, 20, 0.82)"
            stroke={isTwist ? VOICE_PALETTE.boneAmber : 'rgba(226, 232, 240, 0.28)'}
            strokeWidth={1.6}
          />
          <text
            x={0}
            y={-12}
            textAnchor="middle"
            fill="#94A3B8"
            fontSize={18}
            fontWeight={700}
            fontFamily={DEFAULT_FONT_FAMILY}
          >
            {isTwist ? 'پشت‌پرده علمی' : 'پدیده آکوستیک روزمره'}
          </text>
          <text
            x={0}
            y={30}
            textAnchor="middle"
            fill={isTwist ? VOICE_PALETTE.boneAmberLight : VOICE_PALETTE.ivory}
            fontSize={34}
            fontWeight={900}
            fontFamily={DEFAULT_FONT_FAMILY}
          >
            {isTwist ? 'مقصر اصلی: استخوان‌های جمجمه' : 'چرا صدای خودت در ویس عجیبه؟'}
          </text>
        </g>

        {/* Clean skull callout badge on twist */}
        {skullPulseOp > 0.05 ? (
          <g opacity={skullPulseOp}>
            <rect
              x={692}
              y={568}
              width={266}
              height={72}
              rx={12}
              fill="rgba(7, 11, 20, 0.88)"
              stroke={VOICE_PALETTE.boneAmber}
              strokeWidth={1.6}
            />
            <text
              x={825}
              y={598}
              textAnchor="middle"
              fill={VOICE_PALETTE.boneAmberLight}
              fontSize={22}
              fontWeight={800}
              fontFamily={DEFAULT_FONT_FAMILY}
            >
              رزونانس جمجمه
            </text>
            <text
              x={825}
              y={626}
              textAnchor="middle"
              fill="#CBD5E1"
              fontSize={15}
              fontWeight={700}
              fontFamily={DEFAULT_MONO_FAMILY}
              direction="ltr"
            >
              BONE CONDUCTION
            </text>
          </g>
        ) : null}

        {/* Sleek Floating Glass Voice-Note Player HUD over dark table area */}
        <FloatingVoiceNoteHud
          x={210}
          y={1272}
          width={660}
          localFrame={Math.max(0, frame - CUES.s1Play)}
          durationFrames={dur}
          isPlaying={frame >= CUES.s1Play}
          accent={isTwist ? VOICE_PALETTE.boneAmber : VOICE_PALETTE.airCyan}
          label="ویس ارسالی تو"
        />
      </svg>
    </AcousticDocStage>
  );
};

/**
 * Scene 2 (00:08 – 00:16): Unified daylight acoustic studio plate + luminous cyan Air Conduction VFX.
 * Coordinates locked to painted plate:
 *   - Mouth: (582, 815)
 *   - Outer ear: (352, 704)
 *   - Studio Mic grille: (685, 895)
 */
export const Scene2AirPath: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = CUES.s3Start - CUES.s2Start;
  const earHitLocal = CUES.s2EarHit - CUES.s2Start;
  const micMatchLocal = CUES.s2MicMatch - CUES.s2Start;

  const earCalloutOp = interpolate(frame, [earHitLocal - 8, earHitLocal + 12], [0, 1], clampOpts);
  const micCalloutOp = interpolate(frame, [micMatchLocal - 8, micMatchLocal + 12], [0, 1], clampOpts);

  const camScale = interpolate(frame, [0, dur], [1.01, 1.06], clampOpts);
  const camX = interpolate(frame, [0, dur], [0, -14], clampOpts);

  const worldVfx = (
    <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
      {/* Forward cyan acoustic waves traveling directly from painted mouth to painted Shure studio mic */}
      <LuminousWaveArcs
        x={590}
        y={818}
        frame={frame}
        angleDeg={22}
        color={VOICE_PALETTE.airCyan}
        count={4}
        maxRadius={150}
        speed={0.042}
        opacity={0.95}
      />

      {/* Luminous Air Conduction Return Path curving through air from mouth back into painted ear */}
      <g style={{ mixBlendMode: 'screen' }}>
        <path
          d="M 594 806 C 696 710, 628 456, 466 472 C 330 486, 294 612, 344 696"
          fill="none"
          stroke={VOICE_PALETTE.airCyan}
          strokeWidth={10}
          strokeLinecap="round"
          opacity={0.2}
        />
        <path
          d="M 594 806 C 696 710, 628 456, 466 472 C 330 486, 294 612, 344 696"
          fill="none"
          stroke={VOICE_PALETTE.airCyanLight}
          strokeWidth={3.8}
          strokeDasharray="12 10"
          strokeDashoffset={-frame * 3.8}
          strokeLinecap="round"
          opacity={0.92}
        />

        {/* Travelling air pressure pulse dot entering painted ear canal */}
        <LuminousResonanceRings
          x={352}
          y={704}
          frame={frame}
          color={VOICE_PALETTE.airCyanLight}
          maxRadius={68}
          count={2}
          speed={0.036}
          opacity={0.45 + earCalloutOp * 0.55}
        />

        {/* Subtle cyan capture pulse on painted microphone grille */}
        <LuminousResonanceRings
          x={676}
          y={892}
          frame={frame}
          color={VOICE_PALETTE.airCyan}
          maxRadius={78}
          count={2}
          speed={0.04}
          opacity={0.35 + micCalloutOp * 0.65}
        />
      </g>
    </svg>
  );

  return (
    <AcousticDocStage
      plate="scene2Air"
      frame={frame}
      cameraScale={camScale}
      cameraX={camX}
      topScrim={0.45}
      bottomScrim={0.62}
      worldOverlay={worldVfx}
    >
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        {/* Callout 1: Ear Canal (upper left, clean leader line to ear) */}
        <g opacity={earCalloutOp}>
          <line
            x1={346}
            y1={666}
            x2={232}
            y2={394}
            stroke={VOICE_PALETTE.airCyanLight}
            strokeWidth={2}
            strokeDasharray="6 5"
          />
          <circle cx={346} cy={666} r={5.5} fill={VOICE_PALETTE.airCyanLight} />
          <rect
            x={78}
            y={322}
            width={308}
            height={74}
            rx={12}
            fill="rgba(7, 11, 20, 0.88)"
            stroke={VOICE_PALETTE.airCyan}
            strokeWidth={1.6}
          />
          <text
            x={232}
            y={353}
            textAnchor="middle"
            fill={VOICE_PALETTE.airCyanLight}
            fontSize={22}
            fontWeight={800}
            fontFamily={DEFAULT_FONT_FAMILY}
          >
            پرده گوش و حلزون
          </text>
          <text
            x={232}
            y={382}
            textAnchor="middle"
            fill="#94A3B8"
            fontSize={16}
            fontWeight={700}
            fontFamily={DEFAULT_MONO_FAMILY}
            direction="ltr"
          >
            AIR CONDUCTION
          </text>
        </g>

        {/* Callout 2: Microphone Match (upper right) */}
        <g opacity={micCalloutOp}>
          <line
            x1={738}
            y1={840}
            x2={804}
            y2={428}
            stroke={VOICE_PALETTE.airCyanLight}
            strokeWidth={2}
            strokeDasharray="6 5"
          />
          <circle cx={738} cy={840} r={5.5} fill={VOICE_PALETTE.airCyanLight} />
          <rect
            x={612}
            y={354}
            width={364}
            height={76}
            rx={12}
            fill="rgba(7, 11, 20, 0.88)"
            stroke={VOICE_PALETTE.airCyan}
            strokeWidth={1.6}
          />
          <text
            x={794}
            y={386}
            textAnchor="middle"
            fill={VOICE_PALETTE.ivory}
            fontSize={22}
            fontWeight={800}
            fontFamily={DEFAULT_FONT_FAMILY}
          >
            صدای ضبط‌شده در میکروفون
          </text>
          <text
            x={794}
            y={414}
            textAnchor="middle"
            fill={VOICE_PALETTE.airCyanLight}
            fontSize={16}
            fontWeight={700}
            fontFamily={DEFAULT_FONT_FAMILY}
          >
            دقیقاً همونی که بقیه می‌شنون
          </text>
        </g>

        {/* Bottom Calibrated Telemetry Strip on dark studio foreground */}
        <AcousticTelemetryBox
          x={116}
          y={1284}
          width={392}
          label="سرعت موج در هوا"
          value={toPersianDigits('۳۴۳')}
          unit="m/s"
          accent={VOICE_PALETTE.airCyan}
        />
        <AcousticTelemetryBox
          x={572}
          y={1284}
          width={392}
          label="مسیر فعال در میکروفون"
          value="AIR"
          unit="فقط هوا"
          accent={VOICE_PALETTE.airCyanLight}
        />
      </svg>
    </AcousticDocStage>
  );
};
