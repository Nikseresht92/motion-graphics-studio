import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { LtrSpan } from '../../reel-anc-r50i/components/LtrSpan';
import { SineWave } from '../../reel-anc-r50i/components/SineWave';
import { ANC_THEME, KEY_FRAMES, TIMELINE } from '../../reel-anc-r50i/cues';
import { V2_PALETTE } from '../timings';
import {
  CutFlashV2,
  SafeStageV2,
  ShockwaveV2,
  getCutV2,
  getShakeV2,
} from '../components/PureMotionKit';
import { SculptedEarbudSvg } from '../components/VectorHardware';

/**
 * Scene 4 V2 (690..930) — Volumetric Studio & Tactile 3D Physics:
 *  - 4A (690..810): Acoustic blast cone & amber spark burst from megaphone at f=725, towering
 *    upward golden shout spike, Signature Shockwave #2, and a crisp reaction-lag caliper bracket
 *    visually illustrating the 8-frame gap between the leaking golden peak and chasing mint wave.
 *  - 4B (810..930): 3D-tilting close-up sculpted earbud stem reacting physically to fingertip tap
 *    at f=860, sweeping metallic specular highlight, golden touch ripples, floating ambient air
 *    motes, warm golden waves, and frosted Transparency switch.
 */
export const Scene4SuddenV2: React.FC = () => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const globalFrame = TIMELINE.scene4.from + localFrame;

  const is4A = globalFrame < TIMELINE.s4B.from;
  const cut = getCutV2(localFrame, TIMELINE.scene4.durationInFrames, { entry: 'slideLeft' });
  const spikeShake = getShakeV2(globalFrame, KEY_FRAMES.s4SpikeJump, 12, 13);

  // ---- 4A: Sudden Spike & 8-Frame Delayed Anti-Noise ----
  const spikeDt = globalFrame - KEY_FRAMES.s4SpikeJump;
  const spikePop =
    spikeDt >= 0
      ? spring({
          frame: spikeDt,
          fps,
          config: { damping: 10, stiffness: 250, mass: 0.65 },
        })
      : 0;
  const spikeDecay = interpolate(spikeDt, [0, 26, 78], [1, 0.92, 0.42], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const spikeAmp = spikePop * spikeDecay * 185;

  const mintChaseDt = globalFrame - (KEY_FRAMES.s4SpikeJump + KEY_FRAMES.s4MintDelayFrames);
  const mintChasePop =
    mintChaseDt >= 0
      ? spring({
          frame: mintChaseDt,
          fps,
          config: { damping: 14, stiffness: 210, mass: 0.7 },
        })
      : 0;
  const mintCancelProgress = interpolate(mintChaseDt, [0, 32, 62], [0, 0.42, 0.76], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const leakPointerOp = interpolate(spikeDt, [6, 16, 70, 82], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const title4AOp = interpolate(localFrame, [0, 10, 108, 118], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // ---- 4B: Close-Up 3D Stem Touch + Transparency Mode ----
  const local4B = Math.max(0, globalFrame - TIMELINE.s4B.from);
  const enter4B = spring({
    frame: local4B,
    fps,
    config: { damping: 16, stiffness: 150, mass: 0.85 },
  });

  const tapDt = globalFrame - KEY_FRAMES.s4TouchRipple;
  const fingerReach = interpolate(
    globalFrame,
    [
      TIMELINE.s4B.from + 14,
      KEY_FRAMES.s4TouchRipple - 3,
      KEY_FRAMES.s4TouchRipple + 4,
      KEY_FRAMES.s4TouchRipple + 26,
    ],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const fingerPress = interpolate(tapDt, [-3, 0, 4, 10], [0, 1, 0.85, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Tactile physical micro-recoil tilt on earbud when finger presses sensor strip
  const tactileTiltY = interpolate(tapDt, [-2, 1, 9, 22], [0, -9, 3, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const tactileTiltX = interpolate(tapDt, [-2, 1, 10, 22], [0, 4, -1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const touchGlow = interpolate(tapDt, [-4, 0, 14, 52], [0, 1, 0.85, 0.48], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const toggleProgress =
    tapDt >= 0
      ? spring({
          frame: tapDt,
          fps,
          config: { damping: 14, stiffness: 220, mass: 0.65 },
        })
      : 0;

  const ambientWaveOp = interpolate(tapDt, [2, 20], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const stemFloatY = Math.sin(local4B * 0.08) * 6;

  return (
    <AbsoluteFill
      style={{
        opacity: cut.opacity,
        transform: `translate(${cut.tx + spikeShake.x}px, ${cut.ty + spikeShake.y}px) scale(${cut.scale}) rotate(${spikeShake.rotate}deg)`,
      }}
    >
      {is4A ? (
        <>
          {/* Full-bleed edge-to-edge acoustic spike waves */}
          <div
            style={{
              position: 'absolute',
              top: 560,
              left: 0,
              width: 1080,
              height: 540,
              pointerEvents: 'none',
            }}
          >
            <SineWave
              width={1080}
              height={540}
              amplitude={spikeDt < 0 ? 3 : 6}
              frequency={2.4}
              phase={localFrame * 0.14}
              color={V2_PALETTE.antiMint}
              strokeWidth={4}
              glowStrength={10}
              opacity={spikeDt < 0 ? 0.95 : 0.4}
              style={{ position: 'absolute', inset: 0 }}
            />

            {/* Sudden towering upward golden-amber jagged voice spike */}
            {spikeAmp > 1 ? (
              <SineWave
                width={1080}
                height={540}
                amplitude={10}
                frequency={3.2}
                phase={localFrame * 0.24}
                jaggedness={0.78}
                spikeCenterRatio={0.56}
                spikeWidthRatio={0.13}
                spikeAmplitude={-spikeAmp}
                cancelProgress={mintCancelProgress * 0.45}
                color={V2_PALETTE.spikeAmber}
                strokeWidth={7}
                glowStrength={14}
                opacity={0.98}
                samples={160}
                doubleRibbon
                style={{ position: 'absolute', inset: 0 }}
              />
            ) : null}

            {/* 8-frame delayed mint anti-noise wave chasing behind */}
            {mintChasePop > 0.02 ? (
              <SineWave
                width={1080}
                height={540}
                amplitude={8 * mintChasePop}
                frequency={3.2}
                phase={localFrame * 0.24}
                jaggedness={0.55}
                invertPhase
                spikeCenterRatio={0.56 + 0.075 * (1 - mintChasePop * 0.45)}
                spikeWidthRatio={0.13}
                spikeAmplitude={-spikeAmp * 0.68 * mintChasePop}
                cancelProgress={mintCancelProgress * 0.55}
                color={V2_PALETTE.antiMint}
                strokeWidth={5.5}
                glowStrength={12}
                opacity={0.9 * mintChasePop}
                samples={150}
                style={{ position: 'absolute', inset: 0 }}
              />
            ) : null}
          </div>

          {/* Vector shout megaphone + blast cone + reaction-lag bracket overlay */}
          <svg
            width={1080}
            height={680}
            viewBox="0 0 1080 680"
            style={{
              position: 'absolute',
              top: 470,
              left: 0,
              overflow: 'visible',
              pointerEvents: 'none',
            }}
          >
            <defs>
              <linearGradient id="v2BlastCone" x1="0%" y1="50%" x2="100%" y2="50%">
                <stop offset="0%" stopColor={V2_PALETTE.spikeAmber} stopOpacity="0.34" />
                <stop offset="100%" stopColor={V2_PALETTE.spikeAmber} stopOpacity="0" />
              </linearGradient>
            </defs>

            <line
              x1={0}
              y1={360}
              x2={1080}
              y2={360}
              stroke="rgba(29,242,168,0.22)"
              strokeWidth={2}
              strokeDasharray="6 10"
            />

            {/* Directional Acoustic Pressure Blast Cone from Megaphone */}
            {spikeDt >= 0 ? (
              <path
                d="M 184 322 L 560 190 L 560 530 L 184 398 Z"
                fill="url(#v2BlastCone)"
                opacity={spikeDecay * 0.55}
              />
            ) : null}

            {/* Animated vector shout megaphone + burst arcs + kinetic fragments on left */}
            <g
              transform={`translate(152 360) scale(${0.86 + spikePop * 0.24})`}
              opacity={0.55 + spikePop * 0.45}
            >
              {[0, 1, 2].map((idx) => {
                const ringP = spikeDt >= 0 ? ((spikeDt + idx * 9) % 28) / 28 : 0;
                return (
                  <path
                    key={idx}
                    d={`M ${48 + ringP * 54} ${-34 - ringP * 32} A ${46 + ringP * 48} ${46 + ringP * 48} 0 0 1 ${48 + ringP * 54} ${34 + ringP * 32}`}
                    fill="none"
                    stroke={V2_PALETTE.spikeAmber}
                    strokeWidth={3.8 * (1 - ringP * 0.65)}
                    strokeLinecap="round"
                    opacity={spikeDt >= 0 ? (1 - ringP) * 0.9 : 0}
                  />
                );
              })}

              {/* Bursting amber acoustic micro-sparks */}
              {spikeDt >= 0 && spikeDt < 34
                ? [-56, -24, 18, 48].map((dy, idx) => {
                    const p = spikeDt / 34;
                    return (
                      <circle
                        key={idx}
                        cx={52 + p * (120 + idx * 18)}
                        cy={dy * (0.6 + p * 1.4)}
                        r={Math.max(1.5, 4.5 * (1 - p))}
                        fill={idx % 2 === 0 ? '#FEF3C7' : V2_PALETTE.spikeAmber}
                        opacity={(1 - p) * 0.9}
                      />
                    );
                  })
                : null}

              <path
                d="M -46 -18 L 24 -44 L 24 44 L -46 18 Z"
                fill="#1E293B"
                stroke={V2_PALETTE.spikeAmber}
                strokeWidth={3}
                strokeLinejoin="round"
              />
              <rect
                x={-60}
                y={-14}
                width={18}
                height={28}
                rx={6}
                fill={V2_PALETTE.spikeAmber}
              />
              <path
                d="M -30 16 L -22 44 L -8 44 L -14 20"
                fill="#0F172A"
                stroke="rgba(255,255,255,0.4)"
                strokeWidth={2}
                strokeLinejoin="round"
              />
              <ellipse
                cx={24}
                cy={0}
                rx={8}
                ry={44}
                fill="#0B0F17"
                stroke={V2_PALETTE.spikeAmber}
                strokeWidth={2.5}
              />
            </g>

            {/* Clean dotted pointer leader straight to the leaking golden crest */}
            {leakPointerOp > 0.02 ? (
              <g opacity={leakPointerOp}>
                <circle
                  cx={605}
                  cy={246}
                  r={8.5}
                  fill={V2_PALETTE.spikeAmber}
                  style={{ filter: `drop-shadow(0 0 12px ${V2_PALETTE.spikeAmber})` }}
                />
                <path
                  d="M 605 236 L 605 138 L 656 138"
                  fill="none"
                  stroke={V2_PALETTE.spikeAmber}
                  strokeWidth={2.5}
                  strokeDasharray="5 5"
                  strokeLinecap="round"
                />

                {/* Precision Reaction-Lag Bracket underneath wave (8-frame gap between peak & mint) */}
                <path
                  d="M 605 498 L 605 524 L 664 524 L 664 498"
                  fill="none"
                  stroke={V2_PALETTE.antiMint}
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  opacity={mintChasePop * 0.85}
                />
              </g>
            ) : null}
          </svg>

          <SafeStageV2 style={{ justifyContent: 'space-between', paddingTop: 26, paddingBottom: 40 }}>
            <div
              style={{
                opacity: title4AOp,
                transform: `translateY(${(1 - title4AOp) * 18}px)`,
                textAlign: 'center',
              }}
            >
              <div
                style={{
                  fontSize: 64,
                  fontWeight: 900,
                  color: V2_PALETTE.textPrimary,
                  letterSpacing: '-0.02em',
                  textShadow: `0 6px 28px rgba(0,0,0,0.85), 0 0 24px ${V2_PALETTE.spikeAmberGlow}`,
                }}
              >
                صداهای <span style={{ color: V2_PALETTE.spikeAmber }}>یهویی</span>
              </div>
            </div>

            <div
              style={{
                position: 'absolute',
                top: 304,
                left: 590,
                opacity: leakPointerOp,
                transform: `translateY(${(1 - leakPointerOp) * 10}px)`,
                padding: '8px 18px',
                borderRadius: 12,
                backgroundColor: 'rgba(11,15,23,0.9)',
                border: `1.5px solid ${V2_PALETTE.spikeAmber}`,
                boxShadow: `0 8px 28px rgba(255,184,48,0.28)`,
                fontSize: 28,
                fontWeight: 900,
                color: V2_PALETTE.spikeAmber,
                whiteSpace: 'nowrap',
              }}
            >
              عبور قله اول
            </div>

            {/* Precision Lag Callout centered under the caliper bracket */}
            <div
              style={{
                position: 'absolute',
                top: 748,
                left: 500,
                opacity: leakPointerOp * mintChasePop,
                fontSize: 22,
                fontWeight: 800,
                color: V2_PALETTE.antiMint,
                letterSpacing: '0.02em',
              }}
            >
              <LtrSpan style={{ fontFamily: ANC_THEME.monoFamily }}>Δt</LtrSpan> فاصله واکنش
            </div>

            <div
              style={{
                opacity: leakPointerOp,
                display: 'flex',
                alignItems: 'center',
                gap: 28,
                fontSize: 26,
                fontWeight: 700,
                color: V2_PALETTE.textMuted,
              }}
            >
              <span style={{ color: V2_PALETTE.spikeAmber }}>صدا ناگهانی</span>
              <span style={{ opacity: 0.35 }}>•</span>
              <span style={{ color: V2_PALETTE.antiMint }}>تأخیر ضدصدا</span>
            </div>
          </SafeStageV2>

          {/* SIGNATURE SHOCKWAVE #2 */}
          <ShockwaveV2
            frame={globalFrame}
            triggerFrame={KEY_FRAMES.s4SpikeJump}
            color={V2_PALETTE.spikeAmber}
            centerX={605}
            centerY={830}
            maxRadius={640}
          />
        </>
      ) : (
        <>
          {/* 4B: Warm Golden Ambient Waves + Floating Ambient Bokeh Air Motes */}
          {ambientWaveOp > 0.01 ? (
            <div
              style={{
                position: 'absolute',
                top: 640,
                left: 0,
                width: 1080,
                height: 420,
                opacity: ambientWaveOp,
                pointerEvents: 'none',
              }}
            >
              <SineWave
                width={1080}
                height={260}
                amplitude={28 * toggleProgress}
                frequency={2.1}
                phase={local4B * 0.1}
                color={V2_PALETTE.spikeAmber}
                strokeWidth={4.5}
                glowStrength={12}
                opacity={0.76}
                doubleRibbon
                style={{ position: 'absolute', top: 0, left: 0 }}
              />
              <SineWave
                width={1080}
                height={260}
                amplitude={18 * toggleProgress}
                frequency={3.1}
                phase={local4B * 0.13 + 1.4}
                color="#FDE68A"
                strokeWidth={3}
                glowStrength={10}
                opacity={0.5}
                style={{ position: 'absolute', top: 102, left: 0 }}
              />
              {/* Floating warm golden ambient air motes drifting smoothly */}
              <svg width={1080} height={420} viewBox="0 0 1080 420" style={{ position: 'absolute', inset: 0 }}>
                {[120, 260, 410, 680, 820, 950].map((mx, idx) => (
                  <circle
                    key={idx}
                    cx={mx + Math.sin(local4B * 0.05 + idx) * 18}
                    cy={160 + Math.cos(local4B * 0.06 + idx * 1.4) * 55}
                    r={3.5 + (idx % 3) * 1.8}
                    fill={idx % 2 === 0 ? '#FEF3C7' : V2_PALETTE.spikeAmber}
                    opacity={0.35 + toggleProgress * 0.4}
                  />
                ))}
              </svg>
            </div>
          ) : null}

          <SafeStageV2
            style={{
              justifyContent: 'space-between',
              paddingTop: 28,
              paddingBottom: 56,
              opacity: enter4B,
              transform: `scale(${0.94 + enter4B * 0.06})`,
            }}
          >
            {/* Close-up 3D Sculpted Earbud Stem + Tactile Tilt + Touch Ripple + Animated Vector Fingertip */}
            <div
              style={{
                position: 'relative',
                width: 640,
                height: 680,
                perspective: 1000,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: `translateY(${stemFloatY}px)`,
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  width: 510,
                  height: 510,
                  borderRadius: '50%',
                  background: `radial-gradient(circle, rgba(255,184,48,${0.08 + toggleProgress * 0.28}) 0%, transparent 70%)`,
                }}
              />

              {/* Close-up 3D-Tilting Sculpted Vector Earbud reacting physically to tap */}
              <div
                style={{
                  transform: `rotate(-8deg) rotateY(${tactileTiltY + Math.sin(local4B * 0.05) * 4}deg) rotateX(${tactileTiltX}deg)`,
                }}
              >
                <SculptedEarbudSvg
                  width={430}
                  height={580}
                  rimLeftColor={toggleProgress > 0.35 ? V2_PALETTE.spikeAmber : '#64748B'}
                  rimRightColor={toggleProgress > 0.35 ? '#FDE68A' : V2_PALETTE.antiMint}
                  highlightTouch={touchGlow}
                  specularPhase={(local4B * 0.012 + 0.15) % 1}
                />
              </div>

              {/* Concentric golden touch ripples + minimalist fingertip */}
              <svg
                width={640}
                height={680}
                viewBox="0 0 640 680"
                style={{
                  position: 'absolute',
                  inset: 0,
                  overflow: 'visible',
                  pointerEvents: 'none',
                }}
              >
                {[0, 1, 2].map((idx) => {
                  const rDt = tapDt - idx * 6;
                  if (rDt < 0 || rDt > 36) {
                    return null;
                  }
                  const p = interpolate(rDt, [0, 36], [0, 1], {
                    extrapolateLeft: 'clamp',
                    extrapolateRight: 'clamp',
                  });
                  return (
                    <circle
                      key={idx}
                      cx={302}
                      cy={410}
                      r={24 + p * 182}
                      fill="none"
                      stroke={V2_PALETTE.spikeAmber}
                      strokeWidth={Math.max(1.5, 4.5 * (1 - p))}
                      opacity={(1 - p) * 0.92}
                    />
                  );
                })}

                {fingerReach > 0.01 ? (
                  <g
                    transform={`translate(${318 + (1 - fingerReach) * 195 - fingerPress * 10} ${416 + (1 - fingerReach) * 120 - fingerPress * 6}) rotate(-28)`}
                    opacity={Math.min(1, fingerReach * 1.4)}
                  >
                    <defs>
                      <linearGradient id="v2FingerGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#F8FAFC" stopOpacity="0.94" />
                        <stop offset="55%" stopColor="#CBD5E1" stopOpacity="0.54" />
                        <stop offset="100%" stopColor="#94A3B8" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <rect
                      x={0}
                      y={-26}
                      width={210}
                      height={52}
                      rx={26}
                      fill="url(#v2FingerGrad)"
                      stroke="rgba(255,255,255,0.7)"
                      strokeWidth={2}
                    />
                    <circle
                      cx={20}
                      cy={0}
                      r={14 + fingerPress * 8}
                      fill={V2_PALETTE.spikeAmber}
                      opacity={0.35 + fingerPress * 0.58}
                    />
                  </g>
                ) : null}
              </svg>
            </div>

            {/* Sleek floating frosted-glass Transparency toggle switch */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                width: 680,
                padding: '26px 36px',
                borderRadius: 32,
                backgroundColor: 'rgba(17,24,39,0.86)',
                border: `2px solid ${toggleProgress > 0.4 ? 'rgba(255,184,48,0.68)' : 'rgba(255,255,255,0.12)'}`,
                boxShadow:
                  toggleProgress > 0.4
                    ? '0 18px 54px rgba(255,184,48,0.26)'
                    : '0 18px 44px rgba(0,0,0,0.45)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                <svg width={52} height={52} viewBox="0 0 52 52" style={{ flexShrink: 0 }}>
                  <circle
                    cx={26}
                    cy={26}
                    r={24}
                    fill={toggleProgress > 0.4 ? 'rgba(255,184,48,0.18)' : 'rgba(255,255,255,0.08)'}
                  />
                  <path
                    d="M 13 28 C 13 18 19 13 26 13 C 33 13 39 18 39 28"
                    fill="none"
                    stroke={toggleProgress > 0.4 ? V2_PALETTE.spikeAmber : '#94A3B8'}
                    strokeWidth={3}
                    strokeLinecap="round"
                    opacity={0.55}
                  />
                  <path
                    d="M 18 29 C 18 23 21 19 26 19 C 31 19 34 23 34 29"
                    fill="none"
                    stroke={toggleProgress > 0.4 ? V2_PALETTE.spikeAmber : '#94A3B8'}
                    strokeWidth={3.2}
                    strokeLinecap="round"
                  />
                  <circle
                    cx={26}
                    cy={31}
                    r={4.5}
                    fill={toggleProgress > 0.4 ? V2_PALETTE.spikeAmber : '#94A3B8'}
                  />
                </svg>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <span
                    style={{
                      fontSize: 38,
                      fontWeight: 900,
                      color: V2_PALETTE.textPrimary,
                      fontFamily: ANC_THEME.fontFamily,
                    }}
                  >
                    حالت صدای محیط
                  </span>
                  <span
                    style={{
                      fontSize: 22,
                      fontWeight: 700,
                      color: toggleProgress > 0.4 ? V2_PALETTE.spikeAmber : V2_PALETTE.textMuted,
                    }}
                  >
                    {toggleProgress > 0.4 ? 'روشن · شفاف و طبیعی' : 'خاموش · حذف نویز فعال'}
                  </span>
                </div>
              </div>

              <div
                style={{
                  position: 'relative',
                  width: 112,
                  height: 62,
                  borderRadius: 99,
                  backgroundColor:
                    toggleProgress > 0.4 ? V2_PALETTE.spikeAmber : 'rgba(255,255,255,0.16)',
                  boxShadow:
                    toggleProgress > 0.4 ? `0 0 24px ${V2_PALETTE.spikeAmberGlow}` : 'none',
                  padding: 6,
                  direction: 'ltr',
                }}
              >
                <div
                  style={{
                    width: 50,
                    height: 50,
                    borderRadius: '50%',
                    backgroundColor: '#FFFFFF',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.35)',
                    transform: `translateX(${toggleProgress * 50}px)`,
                  }}
                />
              </div>
            </div>
          </SafeStageV2>
        </>
      )}

      <CutFlashV2 opacity={cut.flash} color={V2_PALETTE.spikeAmber} />
    </AbsoluteFill>
  );
};
