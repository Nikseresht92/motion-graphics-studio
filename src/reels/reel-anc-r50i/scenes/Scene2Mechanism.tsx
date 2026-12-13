import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { LtrSpan } from '../components/LtrSpan';
import { SineWave } from '../components/SineWave';
import {
  ANC_STUDIO_MEDIA,
  CutFlashOverlay,
  SafeStage,
  getCameraShake,
  getViralCutStyle,
} from '../components/ViralStage';
import { ANC_THEME, KEY_FRAMES, TIMELINE } from '../cues';

/**
 * Scene 2 (Mechanism): Global frames 150..390 (local 0..240)
 * Anatomically exact left-to-right 3D earbud cutaway:
 *   [Far Left: Outer Metallic Mic Grille] -> [Center-Left: Emerald DSP Chip]
 *   -> [Center-Right: Copper Speaker Driver] -> [Far Right: Silicone Ear Tip]
 * - 2A [150..270]: Red noise enters from left directly into the outer mic grille.
 * - 2B [270..300] (FAST 30f): Camera punches onto the center-left DSP chip at f=273;
 *   12-frame vertical flip (scaleY 1 -> -1) turns crimson wave blazing mint ("۱۸۰° برعکس").
 * - 2C [300..390]: Camera glides to copper driver & silicone tip as waves cancel to 0 by f=375.
 */
export const Scene2Mechanism: React.FC = () => {
  const localFrame = useCurrentFrame(); // 0..240
  const globalFrame = TIMELINE.scene2.from + localFrame;
  const { fps } = useVideoConfig();

  const is2B = globalFrame >= TIMELINE.s2B.from && globalFrame < TIMELINE.s2C.from;
  const is2C = globalFrame >= TIMELINE.s2C.from;

  const cut = getViralCutStyle(localFrame, TIMELINE.scene2.durationInFrames, {
    entryDirection: 'zoom',
  });

  // Left-to-right acoustic camera choreography:
  // 2A: subtle focus on FAR-LEFT outer mic (shift image slightly right -> +36px)
  // 2B: rapid punch-in onto CENTER-LEFT glowing emerald DSP chip (scale 1.56, translateX +95px)
  // 2C: smooth pull-back framing full speaker-to-ear-tip output (scale 1.04, translateX -15px)
  const zoomToDsp = spring({
    frame: Math.max(0, globalFrame - TIMELINE.s2B.from),
    fps,
    config: { damping: 14, stiffness: 220 },
  });
  const pullBack = spring({
    frame: Math.max(0, globalFrame - TIMELINE.s2C.from),
    fps,
    config: { damping: 18, stiffness: 120 },
  });

  const baseDriftScale = interpolate(localFrame, [0, 120], [1.02, 1.12], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const xrayScale = baseDriftScale + zoomToDsp * 0.44 - pullBack * 0.48;
  const xrayTranslateX =
    interpolate(localFrame, [0, 120], [18, 42], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }) +
    zoomToDsp * 58 -
    pullBack * 112;

  const shakeDsp = getCameraShake(globalFrame, KEY_FRAMES.s2DspPulse, 10, 9);

  // 2B exact 12-frame vertical flip (273..285)
  const flipProgress = interpolate(
    globalFrame,
    [KEY_FRAMES.s2DspPulse, KEY_FRAMES.s2FlipEnd],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const flipScaleY = interpolate(flipProgress, [0, 1], [1, -1]);
  const isFlippedMint = flipProgress >= 0.5;

  // DSP chip subtle electric pulse glow (clean light bloom, no repetitive shockwave ring)
  const dspBloom = interpolate(
    globalFrame,
    [KEY_FRAMES.s2DspPulse, KEY_FRAMES.s2DspPulse + 4, KEY_FRAMES.s2FlipEnd + 6],
    [0, 0.52, 0.12],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // 2C smooth destructive cancellation completing at frame 375
  const cancelProgress = interpolate(
    globalFrame,
    [TIMELINE.s2C.from + 10, KEY_FRAMES.s2CancelComplete],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const stamp2B = spring({
    frame: Math.max(0, globalFrame - KEY_FRAMES.s2DspPulse),
    fps,
    config: { damping: 12, stiffness: 280 },
  });

  const wavePhase = globalFrame * 0.26;

  return (
    <AbsoluteFill
      style={{
        opacity: cut.opacity,
        transform: `translate(${shakeDsp.x + cut.tx}px, ${shakeDsp.y + cut.ty}px) scale(${cut.scale})`,
      }}
    >
      <CutFlashOverlay opacity={cut.flashOpacity} color={ANC_THEME.noiseRed} />

      {/* Anatomically Accurate Left-to-Right 3D Cutaway Stage */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 430,
          width: 1080,
          height: 680,
          overflow: 'hidden',
          pointerEvents: 'none',
        }}
      >
        <Img
          src={ANC_STUDIO_MEDIA.cutawayXray}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: `translateX(${xrayTranslateX}px) scale(${xrayScale})`,
            filter: is2B ? 'contrast(1.12) brightness(1.08)' : 'contrast(1.06)',
          }}
        />

        {/* Seamless obsidian edge blend */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, #05070C 0%, rgba(5,7,12,0.12) 18%, rgba(5,7,12,0) 50%, rgba(5,7,12,0.18) 80%, #05070C 100%)',
          }}
        />

        {/* Focused emerald glow pulse directly on the DSP chip during 2B */}
        {is2B && dspBloom > 0.01 ? (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `radial-gradient(circle at 50% 50%, rgba(46,230,166,${dspBloom}) 0%, transparent 45%)`,
              mixBlendMode: 'screen',
            }}
          />
        ) : null}
      </div>

      {/* 2A: Red noise entering from FAR LEFT directly into the outer metallic mic grille */}
      {!is2B && !is2C ? (
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          <SineWave
            width={1080}
            height={220}
            amplitude={52}
            frequency={3.8}
            phase={wavePhase}
            color={ANC_THEME.noiseRed}
            strokeWidth={6}
            jaggedness={0.44}
            startRatio={0}
            endRatio={0.21}
            glowStrength={11}
            doubleRibbon
            style={{ position: 'absolute', left: 0, top: 660 }}
          />

          {/* Crisp architectural leader line pointing strictly to the FAR-LEFT outer mic */}
          <svg
            width={1080}
            height={1920}
            viewBox="0 0 1080 1920"
            style={{ position: 'absolute', inset: 0 }}
          >
            <circle cx={155} cy={765} r={10} fill={ANC_THEME.noiseRed} />
            <circle
              cx={155}
              cy={765}
              r={18 + ((localFrame * 1.4) % 24)}
              fill="none"
              stroke={ANC_THEME.noiseRed}
              strokeWidth={2}
              opacity={1 - ((localFrame * 1.4) % 24) / 24}
            />
            <polyline
              points="155,765 215,595 430,595"
              fill="none"
              stroke="rgba(255,77,90,0.88)"
              strokeWidth={2.5}
            />
          </svg>
          <div
            style={{
              position: 'absolute',
              top: 520,
              left: 222,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              gap: 2,
              direction: 'rtl',
              fontFamily: ANC_THEME.fontFamily,
            }}
          >
            <span
              style={{
                fontSize: 30,
                fontWeight: 900,
                color: '#FFFFFF',
                textShadow: '0 4px 18px rgba(0,0,0,0.95)',
              }}
            >
              میکروفون بیرونی
            </span>
            <span
              style={{
                fontSize: 24,
                fontWeight: 800,
                color: ANC_THEME.noiseRed,
                textShadow: '0 4px 16px rgba(0,0,0,0.95)',
              }}
            >
              ورودی نویز محیط
            </span>
          </div>
        </div>
      ) : null}

      {/* 2B (FAST 30f): Full-width wave executing exact 12-frame vertical flip */}
      {is2B ? (
        <div style={{ position: 'absolute', left: 0, top: 1000, width: 1080, height: 240 }}>
          <SineWave
            width={1080}
            height={240}
            amplitude={72}
            frequency={3.2}
            phase={wavePhase}
            color={isFlippedMint ? ANC_THEME.antiMint : ANC_THEME.noiseRed}
            strokeWidth={7.5}
            jaggedness={0.34}
            scaleY={flipScaleY}
            glowStrength={14}
            doubleRibbon
          />
        </div>
      ) : null}

      {/* 2C: Red + Mint inverted waves overlapping and cancelling smoothly to zero */}
      {is2C ? (
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 990,
            width: 1080,
            height: 240,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 119,
              height: 2.5,
              background: `linear-gradient(90deg, transparent 0%, ${ANC_THEME.antiMint} 25%, #FFFFFF 50%, ${ANC_THEME.antiMint} 75%, transparent 100%)`,
              opacity: 0.2 + cancelProgress * 0.8,
              boxShadow: `0 0 ${32 * cancelProgress}px ${ANC_THEME.antiMint}`,
            }}
          />

          <SineWave
            width={1080}
            height={240}
            amplitude={68}
            frequency={3.4}
            phase={wavePhase}
            color={ANC_THEME.noiseRed}
            strokeWidth={6.5}
            jaggedness={0.34}
            cancelProgress={cancelProgress}
            opacity={1 - cancelProgress * 0.92}
            glowStrength={11}
            style={{ position: 'absolute', top: 0, left: 0 }}
          />
          <SineWave
            width={1080}
            height={240}
            amplitude={68}
            frequency={3.4}
            phase={wavePhase}
            color={ANC_THEME.antiMint}
            strokeWidth={6.5}
            jaggedness={0.34}
            invertPhase
            cancelProgress={cancelProgress}
            glowStrength={13}
            doubleRibbon
            style={{ position: 'absolute', top: 0, left: 0 }}
          />
        </div>
      ) : null}

      {/* Minimalist Top Spatial Anchor ONLY (no kicker clutter, no redundant sentence!) */}
      <SafeStage style={{ justifyContent: 'flex-start', paddingTop: 34 }}>
        <div
          style={{
            fontSize: is2B ? 82 : 66,
            fontWeight: 900,
            color: is2B ? ANC_THEME.antiMint : '#FFFFFF',
            lineHeight: 1.18,
            textAlign: 'center',
            transform: is2B ? `scale(${0.86 + stamp2B * 0.14})` : undefined,
            textShadow: is2B
              ? `0 0 40px rgba(46,230,166,0.7), 0 6px 24px rgba(0,0,0,0.95)`
              : '0 6px 28px rgba(0,0,0,0.96)',
          }}
        >
          {is2B ? (
            <>
              تراشه <LtrSpan>DSP</LtrSpan> · ۱۸۰° برعکس
            </>
          ) : is2C ? (
            <>
              <span style={{ color: ANC_THEME.antiMint }}>تداخل</span> و حذف کامل
            </>
          ) : (
            <>
              دریافت <span style={{ color: ANC_THEME.noiseRed }}>موج مزاحم</span>
            </>
          )}
        </div>
      </SafeStage>
    </AbsoluteFill>
  );
};
