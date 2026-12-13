import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { LtrSpan } from '../components/LtrSpan';
import { SineWave } from '../components/SineWave';
import {
  ANC_STUDIO_MEDIA,
  CinematicBackdrop,
  CutFlashOverlay,
  SafeStage,
  getCameraShake,
  getViralCutStyle,
} from '../components/ViralStage';
import { ANC_THEME, KEY_FRAMES, TIMELINE } from '../cues';
import { formatMicrosecondCounter } from '../math';

const SPEED_MULTIPLIER_STEPS = ['5,000×', '10,000×', '15,000×', '20,000×'] as const;

/**
 * Scene 3 (Speed — 15 Microseconds): Global frames 390..690 (local 0..300)
 * - 3A [390..540]: Clean 5mm acoustic tunnel ruler + colossal 122px tabular timer slamming
 *   onto `0.000015 s` at frame 480.
 * - 3B [540..600]: Full-bleed split screen — Top: photorealistic human eye blinking once;
 *   Bottom: rapid 4-cycle wave cancellation displaying true 20,000x speed scale (no misleading 1x..4x).
 * - 3C [600..690]: Pure cinematic rim-lit earbud + holographic mint acoustic barrier shattering
 *   incoming red waves before the silicone ear tip (zero cartoon clip-art icons!).
 */
export const Scene3Speed: React.FC = () => {
  const localFrame = useCurrentFrame(); // 0..300
  const globalFrame = TIMELINE.scene3.from + localFrame;
  const { fps } = useVideoConfig();

  const is3A = globalFrame < TIMELINE.s3B.from;
  const is3B = globalFrame >= TIMELINE.s3B.from && globalFrame < TIMELINE.s3C.from;
  const is3C = globalFrame >= TIMELINE.s3C.from;

  const cut = getViralCutStyle(localFrame, TIMELINE.scene3.durationInFrames, {
    entryDirection: 'zoom',
  });

  // 3A counter & lock shake at frame 480
  const counterText = formatMicrosecondCounter(globalFrame);
  const isCounterLocked = globalFrame >= KEY_FRAMES.s3CounterLock;
  const lockSpring = spring({
    frame: Math.max(0, globalFrame - KEY_FRAMES.s3CounterLock),
    fps,
    config: { damping: 11, stiffness: 260 },
  });
  const shakeLock = getCameraShake(globalFrame, KEY_FRAMES.s3CounterLock, 10, 10);

  const travelProgress = ((localFrame * 2.6) % 100) / 100;

  // 3B natural photorealistic eye blink (wide open iris -> crisp full blink at midpoint -> open)
  const f3B = Math.max(0, globalFrame - TIMELINE.s3B.from);
  const blinkClosed = Math.pow(Math.max(0, Math.sin((f3B / 60) * Math.PI)), 2.8);
  const eyelidCoveragePct = interpolate(blinkClosed, [0, 1], [0, 54]);

  // 3B rapid 4-cycle wave cancellation representing 20,000x faster processing (~300,000µs / 15µs)
  const cycleIndex = Math.min(3, Math.floor(f3B / 15));
  const cycleLocal = f3B % 15;
  const rapidCancel = interpolate(cycleLocal, [6, 13], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const rapidCountPop = spring({
    frame: cycleLocal,
    fps,
    config: { damping: 14, stiffness: 320 },
  });

  // 3C forcefield shield impact at frame 632 (stops strictly BEFORE the earbud!)
  const f3C = Math.max(0, globalFrame - TIMELINE.s3C.from);
  const redApproachEnd = interpolate(f3C, [0, 32], [0.06, 0.39], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const redDissolve = interpolate(f3C, [32, 62], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const shakeShield = getCameraShake(globalFrame, 632, 8, 9);

  return (
    <AbsoluteFill
      style={{
        opacity: cut.opacity,
        transform: `translate(${shakeLock.x + shakeShield.x + cut.tx}px, ${
          shakeLock.y + shakeShield.y + cut.ty
        }px) scale(${cut.scale})`,
      }}
    >
      <CutFlashOverlay opacity={cut.flashOpacity} color={ANC_THEME.antiMint} />

      {/* ===================== 3A: 15 MICROSECONDS LOCK ===================== */}
      {is3A ? (
        <>
          <CinematicBackdrop
            src={ANC_STUDIO_MEDIA.cutawayXray}
            frame={localFrame}
            durationInFrames={150}
            scaleFrom={1.15}
            scaleTo={1.48}
            opacity={0.36}
            topScrimStrength={0.85}
            bottomScrimStrength={0.95}
          />

          <SafeStage style={{ justifyContent: 'space-between', paddingTop: 46, paddingBottom: 60 }}>
            {/* Clean unboxed hairline 5mm distance laser ruler */}
            <svg width={920} height={150} viewBox="0 0 920 150" style={{ overflow: 'visible' }}>
              <defs>
                <linearGradient id="rulerGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor={ANC_THEME.noiseRed} />
                  <stop offset="50%" stopColor={ANC_THEME.antiMint} />
                  <stop offset="100%" stopColor="#FFFFFF" />
                </linearGradient>
              </defs>

              <circle cx={110} cy={88} r={10} fill={ANC_THEME.noiseRed} />
              <circle
                cx={110}
                cy={88}
                r={22}
                fill="none"
                stroke={ANC_THEME.noiseRed}
                strokeWidth={2}
                opacity={0.45}
              />
              <circle cx={810} cy={88} r={10} fill={ANC_THEME.antiMint} />
              <circle
                cx={810}
                cy={88}
                r={22}
                fill="none"
                stroke={ANC_THEME.antiMint}
                strokeWidth={2}
                opacity={0.55}
              />

              <line
                x1={134}
                y1={88}
                x2={786}
                y2={88}
                stroke="url(#rulerGrad)"
                strokeWidth={3}
                strokeDasharray="10 8"
                opacity={0.7}
              />

              <circle
                cx={134 + travelProgress * 652}
                cy={88}
                r={8}
                fill="#FFFFFF"
                style={{ filter: `drop-shadow(0 0 14px ${ANC_THEME.antiMint})` }}
              />

              <path
                d="M 110 52 L 110 34 L 810 34 L 810 52"
                fill="none"
                stroke="rgba(46,230,166,0.55)"
                strokeWidth={2}
              />
              <rect x={382} y={14} width={156} height={38} rx={8} fill="#05070C" />
              <text
                x={460}
                y={41}
                textAnchor="middle"
                direction="ltr"
                unicodeBidi="isolate"
                fill={ANC_THEME.antiMint}
                fontSize={28}
                fontWeight={900}
                fontFamily={ANC_THEME.monoFamily}
              >
                ~ 5 mm
              </text>

              <text
                x={110}
                y={138}
                textAnchor="middle"
                fill="#E2E8F0"
                fontSize={25}
                fontWeight={800}
                fontFamily={ANC_THEME.fontFamily}
              >
                میکروفون
              </text>
              <text
                x={810}
                y={138}
                textAnchor="middle"
                fill="#E2E8F0"
                fontSize={25}
                fontWeight={800}
                fontFamily={ANC_THEME.fontFamily}
              >
                پرده گوش
              </text>
            </svg>

            {/* COLOSSAL 126px Tabular Counter Slam */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 24,
                transform: `scale(${isCounterLocked ? 1 + lockSpring * 0.06 : 1})`,
              }}
            >
              <LtrSpan
                style={{
                  fontFamily: ANC_THEME.monoFamily,
                  fontSize: 122,
                  fontWeight: 900,
                  letterSpacing: '-0.03em',
                  fontVariantNumeric: 'tabular-nums',
                  color: isCounterLocked ? ANC_THEME.antiMint : '#FFFFFF',
                  textShadow: isCounterLocked
                    ? `0 0 56px rgba(46,230,166,0.85), 0 8px 30px rgba(0,0,0,0.95)`
                    : '0 8px 30px rgba(0,0,0,0.95)',
                  lineHeight: 1,
                }}
              >
                {counterText}
              </LtrSpan>

              <div
                style={{
                  fontSize: 74,
                  fontWeight: 900,
                  color: '#FFFFFF',
                  textAlign: 'center',
                  lineHeight: 1.2,
                  textShadow: '0 8px 34px rgba(0,0,0,0.98)',
                }}
              >
                <span style={{ color: ANC_THEME.antiMint }}>۱۵ میلیونمِ</span> ثانیه!
              </div>
            </div>

            <div style={{ height: 24 }} />
          </SafeStage>
        </>
      ) : null}

      {/* ===================== 3B: FULL-BLEED EYE BLINK vs 20,000x ANC ===================== */}
      {is3B ? (
        <AbsoluteFill>
          {/* TOP HALF (Y: 256..796): Edge-to-Edge Photorealistic Macro Human Eye Blink */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 256,
              width: 1080,
              height: 540,
              overflow: 'hidden',
              backgroundColor: '#05070C',
            }}
          >
            <Img
              src={ANC_STUDIO_MEDIA.humanEyeMacro}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transform: `scale(${1.02 + (f3B / 60) * 0.08})`,
                filter: `brightness(${1 - blinkClosed * 0.35}) contrast(1.1)`,
              }}
            />

            <div
              style={{
                position: 'absolute',
                top: 0,
                left: -40,
                right: -40,
                height: `${eyelidCoveragePct}%`,
                background: 'linear-gradient(180deg, #04060A 0%, #0A0D14 82%, #171B24 100%)',
                borderBottomLeftRadius: '50% 44px',
                borderBottomRightRadius: '50% 44px',
                boxShadow: '0 14px 40px rgba(0,0,0,0.92)',
              }}
            />
            <div
              style={{
                position: 'absolute',
                bottom: 0,
                left: -40,
                right: -40,
                height: `${eyelidCoveragePct}%`,
                background: 'linear-gradient(0deg, #04060A 0%, #0A0D14 82%, #171B24 100%)',
                borderTopLeftRadius: '50% 44px',
                borderTopRightRadius: '50% 44px',
                boxShadow: '0 -14px 40px rgba(0,0,0,0.92)',
              }}
            />

            <div
              style={{
                position: 'absolute',
                inset: 0,
                background:
                  'linear-gradient(180deg, rgba(5,7,12,0.84) 0%, transparent 32%, transparent 72%, rgba(5,7,12,0.75) 100%)',
              }}
            />
            <div
              style={{
                position: 'absolute',
                top: 24,
                left: 80,
                right: 80,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
              }}
            >
              <span
                style={{
                  fontSize: 38,
                  fontWeight: 900,
                  color: '#FFFFFF',
                  textShadow: '0 4px 20px rgba(0,0,0,0.95)',
                }}
              >
                ۱ پلک زدن
              </span>
              <LtrSpan
                style={{
                  fontFamily: ANC_THEME.monoFamily,
                  fontSize: 28,
                  fontWeight: 800,
                  color: '#94A3B8',
                  textShadow: '0 4px 16px rgba(0,0,0,0.95)',
                }}
              >
                0.300000 s
              </LtrSpan>
            </div>
          </div>

          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 795,
              width: 1080,
              height: 3,
              background: `linear-gradient(90deg, transparent 0%, ${ANC_THEME.antiMint} 20%, #FFFFFF 50%, ${ANC_THEME.antiMint} 80%, transparent 100%)`,
              boxShadow: `0 0 24px ${ANC_THEME.antiMint}`,
              zIndex: 10,
            }}
          />

          {/* BOTTOM HALF (Y: 798..1338): Rapid Wave Cancellation — True 20,000x Scale */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 798,
              width: 1080,
              height: 540,
              background:
                'radial-gradient(80% 70% at 50% 48%, rgba(46,230,166,0.12) 0%, #05070C 74%)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              padding: '28px 0 36px',
            }}
          >
            <div
              style={{
                padding: '0 80px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span
                style={{
                  fontSize: 36,
                  fontWeight: 900,
                  color: ANC_THEME.antiMint,
                  textShadow: `0 0 24px rgba(46,230,166,0.5)`,
                }}
              >
                سریع‌تر از پلک زدن
              </span>

              <LtrSpan
                style={{
                  fontFamily: ANC_THEME.monoFamily,
                  fontSize: 58,
                  fontWeight: 900,
                  color: '#FFFFFF',
                  fontVariantNumeric: 'tabular-nums',
                  transform: `scale(${0.88 + rapidCountPop * 0.12})`,
                  textShadow: `0 0 30px ${ANC_THEME.antiMint}`,
                }}
              >
                {SPEED_MULTIPLIER_STEPS[cycleIndex]}
              </LtrSpan>
            </div>

            <div style={{ position: 'relative', width: 1080, height: 220 }}>
              <SineWave
                width={1080}
                height={220}
                amplitude={76}
                frequency={4.6}
                phase={f3B * 0.65 + cycleIndex * 1.4}
                color={ANC_THEME.noiseRed}
                strokeWidth={6}
                cancelProgress={rapidCancel}
                opacity={1 - rapidCancel * 0.9}
                glowStrength={10}
                style={{ position: 'absolute', top: 0, left: 0 }}
              />
              <SineWave
                width={1080}
                height={220}
                amplitude={76}
                frequency={4.6}
                phase={f3B * 0.65 + cycleIndex * 1.4}
                color={ANC_THEME.antiMint}
                strokeWidth={6}
                invertPhase
                cancelProgress={rapidCancel}
                glowStrength={12}
                doubleRibbon
                style={{ position: 'absolute', top: 0, left: 0 }}
              />
            </div>

            <div
              style={{
                padding: '0 80px',
                display: 'flex',
                gap: 14,
                direction: 'ltr',
              }}
            >
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  style={{
                    flex: 1,
                    height: 6,
                    borderRadius: 99,
                    backgroundColor:
                      idx <= cycleIndex ? ANC_THEME.antiMint : 'rgba(255,255,255,0.12)',
                    boxShadow:
                      idx === cycleIndex ? `0 0 18px ${ANC_THEME.antiMint}` : 'none',
                  }}
                />
              ))}
            </div>
          </div>
        </AbsoluteFill>
      ) : null}

      {/* ===================== 3C: PURE CINEMATIC ACOUSTIC BARRIER (ZERO CLIP-ART) ===================== */}
      {is3C ? (
        <>
          <CinematicBackdrop
            src={ANC_STUDIO_MEDIA.heroEarbudMacro}
            frame={f3C}
            durationInFrames={90}
            scaleFrom={1.0}
            scaleTo={0.96}
            translateXFrom={145}
            translateXTo={130}
            topScrimStrength={0.84}
            bottomScrimStrength={0.92}
          />

          {/* Incoming crimson wave colliding cleanly in front of the barrier arc (x: 0..420) */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 760,
              width: 1080,
              height: 300,
              pointerEvents: 'none',
            }}
          >
            <SineWave
              width={1080}
              height={300}
              amplitude={74 * (1 - redDissolve * 0.85)}
              frequency={3.8}
              phase={globalFrame * 0.3}
              color={ANC_THEME.noiseRed}
              strokeWidth={7}
              jaggedness={0.44}
              startRatio={0}
              endRatio={redApproachEnd}
              opacity={1 - redDissolve * 0.92}
              glowStrength={12}
              doubleRibbon
              style={{ position: 'absolute', top: 0, left: 0 }}
            />
          </div>

          {/* Pure holographic emerald barrier curve + dissipating sparks — NO cartoon ear icon */}
          <svg
            width={1080}
            height={1920}
            viewBox="0 0 1080 1920"
            style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
          >
            <defs>
              <linearGradient id="forcefieldArc" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={ANC_THEME.antiMint} stopOpacity="0" />
                <stop offset="28%" stopColor={ANC_THEME.antiMint} stopOpacity="0.92" />
                <stop offset="50%" stopColor="#FFFFFF" stopOpacity="1" />
                <stop offset="72%" stopColor={ANC_THEME.antiMint} stopOpacity="0.92" />
                <stop offset="100%" stopColor={ANC_THEME.antiMint} stopOpacity="0" />
              </linearGradient>
              <filter id="shieldGlow" x="-40%" y="-20%" width="180%" height="140%">
                <feGaussianBlur stdDeviation="12" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <path
              d="M 480 560 Q 370 910 480 1260"
              fill="none"
              stroke={ANC_THEME.antiMint}
              strokeWidth={24}
              strokeLinecap="round"
              opacity={0.24 + (1 - redDissolve) * 0.2}
              filter="url(#shieldGlow)"
            />
            <path
              d="M 480 560 Q 370 910 480 1260"
              fill="none"
              stroke="url(#forcefieldArc)"
              strokeWidth={6}
              strokeLinecap="round"
              filter="url(#shieldGlow)"
            />

            {/* Dissipating impact sparks right on the barrier front */}
            {f3C >= 30 && f3C <= 76
              ? [-140, -82, -32, 26, 78, 134].map((dy, idx) => {
                  const dt = f3C - 30;
                  const dist = interpolate(dt, [0, 38], [0, 145 + (idx % 3) * 45], {
                    extrapolateLeft: 'clamp',
                    extrapolateRight: 'clamp',
                  });
                  const op = interpolate(dt, [0, 8, 38], [0, 1, 0], {
                    extrapolateLeft: 'clamp',
                    extrapolateRight: 'clamp',
                  });
                  return (
                    <circle
                      key={idx}
                      cx={422 - dist * 0.72}
                      cy={910 + dy * (0.4 + dt * 0.03)}
                      r={Math.max(2, 6.5 - dt * 0.12)}
                      fill={idx % 2 === 0 ? ANC_THEME.antiMint : '#FFFFFF'}
                      opacity={op}
                    />
                  );
                })
              : null}
          </svg>

          <SafeStage style={{ justifyContent: 'flex-start', paddingTop: 34 }}>
            <div
              style={{
                fontSize: 70,
                fontWeight: 900,
                color: '#FFFFFF',
                lineHeight: 1.2,
                textAlign: 'center',
                textShadow: '0 8px 34px rgba(0,0,0,0.98)',
              }}
            >
              سپر <span style={{ color: ANC_THEME.antiMint }}>ضدصدا</span>
            </div>
          </SafeStage>
        </>
      ) : null}
    </AbsoluteFill>
  );
};
