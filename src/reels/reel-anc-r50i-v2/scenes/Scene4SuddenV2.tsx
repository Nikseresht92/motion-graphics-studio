import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { LtrSpan } from '../../reel-anc-r50i/components/LtrSpan';
import { SineWave } from '../../reel-anc-r50i/components/SineWave';
import { ANC_THEME, KEY_FRAMES, TIMELINE } from '../../reel-anc-r50i/cues';
import { V2_PALETTE, V2_SAFE_ZONE } from '../timings';
import {
  CutFlashV2,
  SafeStageV2,
  ShockwaveV2,
  getCutV2,
  getShakeV2,
} from '../components/PureMotionKit';
import { SculptedEarbudSvg } from '../components/VectorHardware';

/**
 * Scene 4 V2 (690..930) — Sonic Impact Epicenter & Apple-Keynote Tactile Touch Target:
 *  - 4A (690..810): Replaces cliché megaphone with a sleek industrial Sonic Impact Epicenter
 *    (concentric amber acoustic shock-chevrons + 95 dB transient peak gauge) launching the golden spike.
 *  - 4B (810..930): Replaces drawn vector fingertip with an Apple-Keynote Capacitive Tactile Touch
 *    Target (frosted concentric press reticle + optical press compression + physical 3D stem recoil).
 */
export const Scene4SuddenV2: React.FC = () => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const globalFrame = TIMELINE.scene4.from + localFrame;

  const is4A = globalFrame < TIMELINE.s4B.from;
  const cut = getCutV2(localFrame, TIMELINE.scene4.durationInFrames, { entry: 'slideLeft' });
  const spikeShake = getShakeV2(globalFrame, KEY_FRAMES.s4SpikeJump, 10, 12);

  // ---- 4A: Sudden Spike & 8-Frame Delayed Anti-Noise ----
  const spikeRatio = 0.52;
  const spikeX = Math.round(1080 * spikeRatio); // 562
  const chaseBracketRightX = spikeX + 62; // 624
  const bracketMidX = (spikeX + chaseBracketRightX) / 2; // 593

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
  const spikeAmp = spikePop * spikeDecay * 182;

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

  // ---- 4B: Close-Up 3D Stem + Apple-Keynote Capacitive Touch Reticle ----
  const local4B = Math.max(0, globalFrame - TIMELINE.s4B.from);
  const enter4B = spring({
    frame: local4B,
    fps,
    config: { damping: 16, stiffness: 150, mass: 0.85 },
  });

  const tapDt = globalFrame - KEY_FRAMES.s4TouchRipple;
  const reticleReveal = interpolate(
    globalFrame,
    [
      TIMELINE.s4B.from + 14,
      KEY_FRAMES.s4TouchRipple - 6,
      KEY_FRAMES.s4TouchRipple + 18,
      KEY_FRAMES.s4TouchRipple + 38,
    ],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const touchPress = interpolate(tapDt, [-4, 0, 5, 14], [0, 1, 0.82, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const tactileTiltY = interpolate(tapDt, [-2, 1, 9, 22], [0, -9.5, 3, 0], {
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
  const peakDb = Math.round(42 + spikePop * 53);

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

            {spikeAmp > 1 ? (
              <SineWave
                width={1080}
                height={540}
                amplitude={10}
                frequency={3.2}
                phase={localFrame * 0.24}
                jaggedness={0.78}
                spikeCenterRatio={spikeRatio}
                spikeWidthRatio={0.13}
                spikeAmplitude={-spikeAmp}
                cancelProgress={mintCancelProgress * 0.45}
                color={V2_PALETTE.spikeAmber}
                strokeWidth={7}
                glowStrength={13}
                opacity={0.98}
                samples={160}
                doubleRibbon
                style={{ position: 'absolute', inset: 0 }}
              />
            ) : null}

            {mintChasePop > 0.02 ? (
              <SineWave
                width={1080}
                height={540}
                amplitude={8 * mintChasePop}
                frequency={3.2}
                phase={localFrame * 0.24}
                jaggedness={0.55}
                invertPhase
                spikeCenterRatio={spikeRatio + 0.072 * (1 - mintChasePop * 0.45)}
                spikeWidthRatio={0.13}
                spikeAmplitude={-spikeAmp * 0.68 * mintChasePop}
                cancelProgress={mintCancelProgress * 0.55}
                color={V2_PALETTE.antiMint}
                strokeWidth={5.5}
                glowStrength={11}
                opacity={0.9 * mintChasePop}
                samples={150}
                style={{ position: 'absolute', inset: 0 }}
              />
            ) : null}
          </div>

          {/* Sleek Sonic Impact Epicenter + Blast Cone + Aligned Lag Caliper */}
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
                <stop offset="0%" stopColor={V2_PALETTE.spikeAmber} stopOpacity="0.3" />
                <stop offset="100%" stopColor={V2_PALETTE.spikeAmber} stopOpacity="0" />
              </linearGradient>
              <radialGradient id="v2ImpactCore" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FEF3C7" stopOpacity="0.95" />
                <stop offset="48%" stopColor={V2_PALETTE.spikeAmber} stopOpacity="0.52" />
                <stop offset="100%" stopColor={V2_PALETTE.spikeAmber} stopOpacity="0" />
              </radialGradient>
            </defs>

            <line
              x1={V2_SAFE_ZONE.left}
              y1={360}
              x2={V2_SAFE_ZONE.left + V2_SAFE_ZONE.width}
              y2={360}
              stroke="rgba(16,232,154,0.22)"
              strokeWidth={2}
              strokeDasharray="6 10"
            />

            {spikeDt >= 0 ? (
              <path
                d={`M 164 326 L ${spikeX - 28} 196 L ${spikeX - 28} 524 L 164 394 Z`}
                fill="url(#v2BlastCone)"
                opacity={spikeDecay * 0.52}
              />
            ) : null}

            {/* MODERN SONIC IMPACT EPICENTER (Replaces cliché handheld megaphone) */}
            <g transform="translate(148 360)">
              {/* Outer telemetry acoustic ring */}
              <circle
                cx={0}
                cy={0}
                r={54}
                fill="rgba(15,23,42,0.82)"
                stroke={spikeDt >= 0 ? V2_PALETTE.spikeAmber : 'rgba(255,255,255,0.2)'}
                strokeWidth={2.2}
              />
              <circle
                cx={0}
                cy={0}
                r={36 + spikePop * 20}
                fill="url(#v2ImpactCore)"
                opacity={0.35 + spikePop * 0.65}
              />
              {/* Directional propagating shock-wave arcs */}
              {[0, 1, 2].map((idx) => {
                const ringP = spikeDt >= 0 ? ((spikeDt + idx * 9) % 28) / 28 : 0;
                return (
                  <path
                    key={idx}
                    d={`M ${56 + ringP * 58} ${-38 - ringP * 34} A ${52 + ringP * 52} ${52 + ringP * 52} 0 0 1 ${56 + ringP * 58} ${38 + ringP * 34}`}
                    fill="none"
                    stroke={V2_PALETTE.spikeAmber}
                    strokeWidth={3.6 * (1 - ringP * 0.6)}
                    strokeLinecap="round"
                    opacity={spikeDt >= 0 ? (1 - ringP) * 0.9 : 0}
                  />
                );
              })}

              {/* Transient dB Spike Readout inside emitter core */}
              <text
                x={0}
                y={-2}
                textAnchor="middle"
                direction="ltr"
                unicodeBidi="isolate"
                fill="#FFFFFF"
                fontSize={24}
                fontWeight={900}
                fontFamily={ANC_THEME.monoFamily}
              >
                {peakDb}
              </text>
              <text
                x={0}
                y={22}
                textAnchor="middle"
                direction="ltr"
                unicodeBidi="isolate"
                fill={V2_PALETTE.spikeAmber}
                fontSize={16}
                fontWeight={800}
                fontFamily={ANC_THEME.monoFamily}
              >
                dB
              </text>
            </g>

            {/* Clean dotted pointer leader + exact caliper bracket underneath */}
            {leakPointerOp > 0.02 ? (
              <g opacity={leakPointerOp}>
                <circle
                  cx={spikeX}
                  cy={246}
                  r={8}
                  fill={V2_PALETTE.spikeAmber}
                  style={{ filter: `drop-shadow(0 0 12px ${V2_PALETTE.spikeAmber})` }}
                />
                <path
                  d={`M ${spikeX} 236 L ${spikeX} 140 L ${spikeX + 44} 140`}
                  fill="none"
                  stroke={V2_PALETTE.spikeAmber}
                  strokeWidth={2.4}
                  strokeDasharray="5 5"
                  strokeLinecap="round"
                />

                <g opacity={mintChasePop * 0.9}>
                  <path
                    d={`M ${spikeX} 494 L ${spikeX} 522 L ${chaseBracketRightX} 522 L ${chaseBracketRightX} 494`}
                    fill="none"
                    stroke={V2_PALETTE.antiMint}
                    strokeWidth={2.4}
                    strokeLinecap="round"
                  />
                  <line
                    x1={bracketMidX}
                    y1={522}
                    x2={bracketMidX}
                    y2={536}
                    stroke={V2_PALETTE.antiMint}
                    strokeWidth={2}
                  />
                </g>
              </g>
            ) : null}
          </svg>

          <SafeStageV2 style={{ justifyContent: 'space-between', paddingTop: 26, paddingBottom: 38 }}>
            <div
              style={{
                opacity: title4AOp,
                transform: `translateY(${(1 - title4AOp) * 18}px)`,
                textAlign: 'center',
              }}
            >
              <div
                style={{
                  fontSize: 62,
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
                top: 320,
                left: spikeX + 52 - V2_SAFE_ZONE.left,
                opacity: leakPointerOp,
                transform: `translateY(${(1 - leakPointerOp) * 10}px)`,
                padding: '8px 18px',
                borderRadius: 12,
                backgroundColor: 'rgba(11,15,23,0.92)',
                border: `1.5px solid ${V2_PALETTE.spikeAmber}`,
                boxShadow: '0 8px 26px rgba(245,158,11,0.28)',
                fontSize: 27,
                fontWeight: 900,
                color: V2_PALETTE.spikeAmber,
                whiteSpace: 'nowrap',
              }}
            >
              عبور قله اول
            </div>

            <div
              style={{
                position: 'absolute',
                top: 752,
                left: bracketMidX - V2_SAFE_ZONE.left,
                transform: 'translateX(-50%)',
                opacity: leakPointerOp * mintChasePop,
                fontSize: 23,
                fontWeight: 800,
                color: V2_PALETTE.antiMint,
                letterSpacing: '0.01em',
                whiteSpace: 'nowrap',
              }}
            >
              <LtrSpan style={{ fontFamily: ANC_THEME.monoFamily }}>Δt</LtrSpan> فاصله واکنش
            </div>

            <div
              style={{
                opacity: leakPointerOp,
                display: 'flex',
                alignItems: 'center',
                gap: 26,
                fontSize: 25,
                fontWeight: 700,
                color: V2_PALETTE.textMuted,
              }}
            >
              <span style={{ color: V2_PALETTE.spikeAmber }}>صدا ناگهانی</span>
              <span style={{ opacity: 0.35 }}>•</span>
              <span style={{ color: V2_PALETTE.antiMint }}>تأخیر ضدصدا</span>
            </div>
          </SafeStageV2>

          <ShockwaveV2
            frame={globalFrame}
            triggerFrame={KEY_FRAMES.s4SpikeJump}
            color={V2_PALETTE.spikeAmber}
            centerX={spikeX}
            centerY={830}
            maxRadius={610}
          />
        </>
      ) : (
        <>
          {/* 4B: Warm Golden Ambient Waves + Floating Motes */}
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
                amplitude={26 * toggleProgress}
                frequency={2.1}
                phase={local4B * 0.1}
                color={V2_PALETTE.spikeAmber}
                strokeWidth={4.2}
                glowStrength={11}
                opacity={0.72}
                doubleRibbon
                style={{ position: 'absolute', top: 0, left: 0 }}
              />
              <SineWave
                width={1080}
                height={260}
                amplitude={16 * toggleProgress}
                frequency={3.1}
                phase={local4B * 0.13 + 1.4}
                color="#FDE68A"
                strokeWidth={2.8}
                glowStrength={9}
                opacity={0.48}
                style={{ position: 'absolute', top: 102, left: 0 }}
              />
              <svg width={1080} height={420} viewBox="0 0 1080 420" style={{ position: 'absolute', inset: 0 }}>
                {[110, 240, 390, 620, 760, 880].map((mx, idx) => (
                  <circle
                    key={idx}
                    cx={mx + Math.sin(local4B * 0.05 + idx) * 16}
                    cy={160 + Math.cos(local4B * 0.06 + idx * 1.4) * 50}
                    r={3.2 + (idx % 3) * 1.6}
                    fill={idx % 2 === 0 ? '#FEF3C7' : V2_PALETTE.spikeAmber}
                    opacity={0.32 + toggleProgress * 0.38}
                  />
                ))}
              </svg>
            </div>
          ) : null}

          <SafeStageV2
            style={{
              justifyContent: 'space-between',
              paddingTop: 28,
              paddingBottom: 52,
              opacity: enter4B,
              transform: `scale(${0.94 + enter4B * 0.06})`,
            }}
          >
            {/* Close-up 3D R50i NC Stem + Apple-Keynote Capacitive Tactile Touch Target (No Drawn Finger!) */}
            <div
              style={{
                position: 'relative',
                width: 620,
                height: 670,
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
                  width: 490,
                  height: 490,
                  borderRadius: '50%',
                  background: `radial-gradient(circle, rgba(245,158,11,${0.08 + toggleProgress * 0.24}) 0%, transparent 70%)`,
                }}
              />

              <div
                style={{
                  transform: `rotate(-8deg) rotateY(${tactileTiltY + Math.sin(local4B * 0.05) * 4}deg) rotateX(${tactileTiltX}deg)`,
                }}
              >
                <SculptedEarbudSvg
                  width={420}
                  height={566}
                  rimLeftColor={toggleProgress > 0.35 ? V2_PALETTE.spikeAmber : '#64748B'}
                  rimRightColor={toggleProgress > 0.35 ? '#FDE68A' : V2_PALETTE.antiMint}
                  highlightTouch={touchGlow}
                  specularPhase={(local4B * 0.012 + 0.15) % 1}
                />
              </div>

              {/* Apple-Keynote Capacitive Tactile Reticle + Concentric Press Ripples */}
              <svg
                width={620}
                height={670}
                viewBox="0 0 620 670"
                style={{
                  position: 'absolute',
                  inset: 0,
                  overflow: 'visible',
                  pointerEvents: 'none',
                }}
              >
                <defs>
                  <radialGradient id="v2TactileOrb" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
                    <stop offset="45%" stopColor={V2_PALETTE.spikeAmber} stopOpacity="0.55" />
                    <stop offset="100%" stopColor={V2_PALETTE.spikeAmber} stopOpacity="0" />
                  </radialGradient>
                </defs>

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
                      cx={296}
                      cy={404}
                      r={24 + p * 176}
                      fill="none"
                      stroke={V2_PALETTE.spikeAmber}
                      strokeWidth={Math.max(1.5, 4.2 * (1 - p))}
                      opacity={(1 - p) * 0.9}
                    />
                  );
                })}

                {/* Sleek Translucent Capacitive Press Target directly on R50i NC stem touch pad */}
                {reticleReveal > 0.01 ? (
                  <g
                    transform={`translate(296 404) scale(${1.18 - touchPress * 0.34})`}
                    opacity={reticleReveal}
                  >
                    {/* Contracting outer optical target ring */}
                    <circle
                      cx={0}
                      cy={0}
                      r={48}
                      fill="rgba(245,158,11,0.1)"
                      stroke="rgba(255,255,255,0.72)"
                      strokeWidth={2}
                      strokeDasharray="10 8"
                    />
                    {/* Frosted glass tactile touch pad */}
                    <circle
                      cx={0}
                      cy={0}
                      r={30}
                      fill="rgba(255,255,255,0.18)"
                      stroke={touchPress > 0.2 ? V2_PALETTE.spikeAmber : '#FFFFFF'}
                      strokeWidth={2.8}
                      style={{ filter: `drop-shadow(0 0 18px ${V2_PALETTE.spikeAmber})` }}
                    />
                    {/* Glowing capacitive contact core */}
                    <circle
                      cx={0}
                      cy={0}
                      r={14 + touchPress * 10}
                      fill="url(#v2TactileOrb)"
                    />
                    <text
                      x={64}
                      y={8}
                      fill="#FEF3C7"
                      fontSize={22}
                      fontWeight={900}
                      fontFamily={ANC_THEME.fontFamily}
                      opacity={0.9}
                    >
                      لمس کوتاه
                    </text>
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
                width: 664,
                padding: '24px 34px',
                borderRadius: 30,
                backgroundColor: 'rgba(16,23,38,0.88)',
                border: `1.8px solid ${toggleProgress > 0.4 ? 'rgba(245,158,11,0.68)' : 'rgba(255,255,255,0.12)'}`,
                boxShadow:
                  toggleProgress > 0.4
                    ? '0 18px 50px rgba(245,158,11,0.24)'
                    : '0 18px 42px rgba(0,0,0,0.45)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                <svg width={50} height={50} viewBox="0 0 52 52" style={{ flexShrink: 0 }}>
                  <circle
                    cx={26}
                    cy={26}
                    r={24}
                    fill={toggleProgress > 0.4 ? 'rgba(245,158,11,0.18)' : 'rgba(255,255,255,0.08)'}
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
                      fontSize: 36,
                      fontWeight: 900,
                      color: V2_PALETTE.textPrimary,
                      fontFamily: ANC_THEME.fontFamily,
                    }}
                  >
                    حالت صدای محیط
                  </span>
                  <span
                    style={{
                      fontSize: 21,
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
                  width: 108,
                  height: 60,
                  borderRadius: 99,
                  backgroundColor:
                    toggleProgress > 0.4 ? V2_PALETTE.spikeAmber : 'rgba(255,255,255,0.16)',
                  boxShadow:
                    toggleProgress > 0.4 ? `0 0 22px ${V2_PALETTE.spikeAmberGlow}` : 'none',
                  padding: 6,
                  direction: 'ltr',
                }}
              >
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: '50%',
                    backgroundColor: '#FFFFFF',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.35)',
                    transform: `translateX(${toggleProgress * 48}px)`,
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
