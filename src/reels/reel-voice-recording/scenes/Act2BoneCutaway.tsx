import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_FONT_FAMILY, DEFAULT_MONO_FAMILY } from '../../../engine';
import {
  DualSpectrumAnalyzer,
  LuminousResonanceRings,
} from '../props/AcousticProps';
import { AcousticDocStage, VOICE_PALETTE, clampOpts, overlaySvgStyle } from '../props/VoiceStage';
import { CUES } from '../timings';

/**
 * Scene 3 (00:16 – 00:27): Unified painted anatomical medical cross-section + world-locked golden
 * Bone Conduction energy VFX + calibrated Dual-Curve Acoustic Spectrum in lower obsidian space.
 * Coordinates locked to painted plate:
 *   - Golden Cochlea: (458, 594)
 *   - Golden Vocal Cords / Larynx: (564, 916)
 *   - Upper Skull Vault: (540, 345)
 */
export const Scene3BonePath: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = CUES.s4Start - CUES.s3Start;
  const glowLocal = CUES.s3SkullGlow - CUES.s3Start;
  const specLocal = CUES.s3Spectrum - CUES.s3Start;

  const boneIntensity = interpolate(frame, [6, glowLocal + 20], [0.3, 1], {
    ...clampOpts,
    easing: Easing.out(Easing.quad),
  });
  const spectrumSpring = spring({
    frame: Math.max(0, frame - specLocal),
    fps,
    config: { damping: 17, stiffness: 165 },
  });
  const spectrumOp = interpolate(frame, [specLocal - 6, specLocal + 14], [0, 1], clampOpts);

  const camScale = interpolate(frame, [0, dur], [1.0, 1.045], clampOpts);
  const camY = interpolate(spectrumSpring, [0, 1], [18, -28]);

  const worldVfx = (
    <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
      <g style={{ mixBlendMode: 'screen' }} opacity={boneIntensity}>
        {/* Primary golden bone-conduction stream: painted larynx -> jawbone -> painted cochlea */}
        <path
          d="M 556 902 C 538 824, 520 742, 488 666 C 476 636, 466 614, 460 598"
          fill="none"
          stroke={VOICE_PALETTE.boneAmber}
          strokeWidth={14}
          strokeLinecap="round"
          opacity={0.28}
        />
        <path
          d="M 556 902 C 538 824, 520 742, 488 666 C 476 636, 466 614, 460 598"
          fill="none"
          stroke={VOICE_PALETTE.boneAmberLight}
          strokeWidth={5}
          strokeDasharray="14 12"
          strokeDashoffset={-frame * 4.5}
          strokeLinecap="round"
        />

        {/* Secondary warm cranial resonance loop traveling along painted ivory skull vault */}
        <path
          d="M 458 586 C 322 528, 304 338, 468 272 C 626 226, 756 356, 742 520"
          fill="none"
          stroke={VOICE_PALETTE.boneAmber}
          strokeWidth={12}
          strokeLinecap="round"
          opacity={0.22}
        />
        <path
          d="M 458 586 C 322 528, 304 338, 468 272 C 626 226, 756 356, 742 520"
          fill="none"
          stroke={VOICE_PALETTE.boneAmberLight}
          strokeWidth={3.8}
          strokeDasharray="10 14"
          strokeDashoffset={-frame * 3.1}
          strokeLinecap="round"
          opacity={0.85}
        />

        {/* Expanding resonance rings radiating from painted golden cochlea */}
        <LuminousResonanceRings
          x={458}
          y={594}
          frame={frame}
          color={VOICE_PALETTE.boneAmberLight}
          maxRadius={112}
          count={3}
          speed={0.04}
          opacity={boneIntensity}
        />

        {/* Vibrational throat pulse at painted larynx */}
        <LuminousResonanceRings
          x={556}
          y={906}
          frame={frame}
          color={VOICE_PALETTE.boneAmber}
          maxRadius={76}
          count={2}
          speed={0.048}
          opacity={0.85}
        />
      </g>
    </svg>
  );

  return (
    <AcousticDocStage
      plate="scene3Bone"
      frame={frame}
      cameraScale={camScale}
      cameraY={camY}
      topScrim={0.24}
      bottomScrim={0.35}
      worldOverlay={worldVfx}
    >
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        {/* Callout 1 (Left): Cochlea receiving Air + Bone Mix */}
        <g opacity={interpolate(frame, [18, 36], [0, 1], clampOpts)}>
          <line
            x1={420}
            y1={594 + camY}
            x2={212}
            y2={428}
            stroke={VOICE_PALETTE.boneAmberLight}
            strokeWidth={2}
            strokeDasharray="6 5"
          />
          <circle cx={420} cy={594 + camY} r={5.5} fill={VOICE_PALETTE.boneAmberLight} />
          <rect
            x={64}
            y={352}
            width={276}
            height={76}
            rx={12}
            fill="rgba(7, 11, 20, 0.9)"
            stroke={VOICE_PALETTE.boneAmber}
            strokeWidth={1.6}
          />
          <text
            x={202}
            y={384}
            textAnchor="middle"
            fill={VOICE_PALETTE.boneAmberLight}
            fontSize={22}
            fontWeight={800}
            fontFamily={DEFAULT_FONT_FAMILY}
          >
            حلزون گوش داخلی
          </text>
          <text
            x={202}
            y={413}
            textAnchor="middle"
            fill="#94A3B8"
            fontSize={16}
            fontWeight={700}
            fontFamily={DEFAULT_MONO_FAMILY}
            direction="ltr"
          >
            AIR + BONE MIX
          </text>
        </g>

        {/* Callout 2 (Right Upper): Cranial Resonance */}
        <g opacity={interpolate(frame, [glowLocal - 10, glowLocal + 12], [0, 1], clampOpts)}>
          <line
            x1={734}
            y1={426 + camY}
            x2={838}
            y2={342}
            stroke={VOICE_PALETTE.boneAmber}
            strokeWidth={2}
            strokeDasharray="6 5"
          />
          <circle cx={734} cy={426 + camY} r={5.5} fill={VOICE_PALETTE.boneAmberLight} />
          <rect
            x={716}
            y={266}
            width={296}
            height={76}
            rx={12}
            fill="rgba(7, 11, 20, 0.9)"
            stroke={VOICE_PALETTE.boneAmber}
            strokeWidth={1.6}
          />
          <text
            x={864}
            y={298}
            textAnchor="middle"
            fill={VOICE_PALETTE.boneAmberLight}
            fontSize={22}
            fontWeight={800}
            fontFamily={DEFAULT_FONT_FAMILY}
          >
            رزونانس استخوان جمجمه
          </text>
          <text
            x={864}
            y={327}
            textAnchor="middle"
            fill="#CBD5E1"
            fontSize={16}
            fontWeight={700}
            fontFamily={DEFAULT_FONT_FAMILY}
          >
            تقویت طبیعی صدای بم
          </text>
        </g>

        {/* Callout 3 (Right Lower): Vibrating Vocal Cords */}
        <g opacity={interpolate(frame, [8, 24], [0, 1], clampOpts)}>
          <line
            x1={604}
            y1={906 + camY}
            x2={758}
            y2={894}
            stroke={VOICE_PALETTE.boneAmber}
            strokeWidth={2}
            strokeDasharray="6 5"
          />
          <circle cx={604} cy={906 + camY} r={5.5} fill={VOICE_PALETTE.boneAmberLight} />
          <rect
            x={758}
            y={854}
            width={244}
            height={74}
            rx={12}
            fill="rgba(7, 11, 20, 0.9)"
            stroke="rgba(245, 158, 11, 0.55)"
            strokeWidth={1.5}
          />
          <text
            x={880}
            y={886}
            textAnchor="middle"
            fill={VOICE_PALETTE.ivory}
            fontSize={22}
            fontWeight={800}
            fontFamily={DEFAULT_FONT_FAMILY}
          >
            تارهای صوتی
          </text>
          <text
            x={880}
            y={913}
            textAnchor="middle"
            fill={VOICE_PALETTE.boneAmberLight}
            fontSize={15}
            fontWeight={700}
            fontFamily={DEFAULT_MONO_FAMILY}
            direction="ltr"
          >
            100 – 300 Hz
          </text>
        </g>

        {/* Live Calibrated Dual-Curve Spectrum anchored cleanly in lower obsidian space */}
        <g
          transform={`translate(0, ${interpolate(spectrumSpring, [0, 1], [85, 0])})`}
          opacity={spectrumOp}
        >
          <DualSpectrumAnalyzer
            x={110}
            y={1082}
            width={860}
            height={298}
            boneMix={boneIntensity}
            frame={frame}
            showDropAlert={false}
          />
        </g>
      </svg>
    </AcousticDocStage>
  );
};
