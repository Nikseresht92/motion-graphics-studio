import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { LtrSpan } from '../../reel-anc-r50i/components/LtrSpan';
import { SineWave } from '../../reel-anc-r50i/components/SineWave';
import { ANC_THEME, KEY_FRAMES, TIMELINE } from '../../reel-anc-r50i/cues';
import {
  CutFlashV2,
  SafeStageV2,
  getCutV2,
  getShakeV2,
} from '../components/PureMotionKit';
import { V2_PALETTE } from '../timings';

/**
 * V2 Scene 2 (Mechanism): Global frames 150..390 (local 0..240) — Zack D. Films Precision X-Ray Cutaway
 * Layered Left-to-Right Animated Vector Cutaway:
 *  - Translucent polycarbonate shell with glass edge highlights + internal PCB micro-traces & golden vias
 *  - Traveling glowing signal packets racing from Outer Mic -> Pulsing Emerald DSP -> Copper Voice Coil
 *  - 2B [270..300]: Camera punch-zoom onto DSP core + animated +180° phase-mirror ring & vertical wave flip
 *  - 2C [300..390]: Flexing acoustic diaphragm emitting visible pressure wavefronts + full cancellation by f=375
 */
export const Scene2MechanismV2: React.FC = () => {
  const localFrame = useCurrentFrame(); // 0..240
  const globalFrame = TIMELINE.scene2.from + localFrame;
  const { fps } = useVideoConfig();

  const is2B = globalFrame >= TIMELINE.s2B.from && globalFrame < TIMELINE.s2C.from;
  const is2C = globalFrame >= TIMELINE.s2C.from;

  const cut = getCutV2(localFrame, TIMELINE.scene2.durationInFrames, { entry: 'zoom' });
  const shakeDsp = getShakeV2(globalFrame, KEY_FRAMES.s2DspPulse, 10, 9);

  const morphReveal = spring({
    frame: localFrame,
    fps,
    config: { damping: 16, stiffness: 150 },
  });

  const zoomToDsp = spring({
    frame: Math.max(0, globalFrame - TIMELINE.s2B.from),
    fps,
    config: { damping: 14, stiffness: 220 },
  });
  const glideToDriver = spring({
    frame: Math.max(0, globalFrame - TIMELINE.s2C.from),
    fps,
    config: { damping: 18, stiffness: 130 },
  });

  const rigScale = 0.96 + morphReveal * 0.06 + zoomToDsp * 0.46 - glideToDriver * 0.4;
  const rigTx = zoomToDsp * 42 - glideToDriver * 70;

  // 2B exact 12-frame vertical flip (273..285)
  const flipProgress = interpolate(
    globalFrame,
    [KEY_FRAMES.s2DspPulse, KEY_FRAMES.s2FlipEnd],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const flipScaleY = interpolate(flipProgress, [0, 1], [1, -1]);
  const isFlippedMint = flipProgress >= 0.5;
  const dspPulse = interpolate(
    globalFrame,
    [KEY_FRAMES.s2DspPulse, KEY_FRAMES.s2DspPulse + 4, KEY_FRAMES.s2FlipEnd + 8],
    [0, 1, 0.28],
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

  const fanRotation = localFrame * 14;
  const wavePhase = globalFrame * 0.27;
  const driverVibeX = is2C ? Math.sin(globalFrame * 1.1) * 5 * (1 - cancelProgress) : 0;

  // Deterministic glowing signal data packets racing along mic -> DSP -> driver buses
  const busInProgress = (localFrame * 0.045) % 1;
  const busOutProgress = ((localFrame * 0.055) + 0.35) % 1;

  return (
    <AbsoluteFill
      style={{
        opacity: cut.opacity,
        transform: `translate(${shakeDsp.x + cut.tx}px, ${shakeDsp.y + cut.ty}px) scale(${cut.scale})`,
      }}
    >
      <CutFlashV2 opacity={cut.flash} color={V2_PALETTE.noiseRed} />

      {/* Center Stage: Pure Procedural Left-to-Right Layered X-Ray Vector Earbud Cutaway */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 470,
          width: 1080,
          height: 560,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
        }}
      >
        <svg
          width={1080}
          height={560}
          viewBox="0 0 1080 560"
          style={{
            overflow: 'visible',
            transform: `translateX(${rigTx}px) scale(${rigScale})`,
          }}
        >
          <defs>
            <linearGradient id="v2CutShell" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#344056" />
              <stop offset="32%" stopColor="#1B2434" />
              <stop offset="76%" stopColor="#0E1420" />
              <stop offset="100%" stopColor="#070A10" />
            </linearGradient>
            <linearGradient id="v2GlassRim" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(255,255,255,0.08)" />
              <stop offset="45%" stopColor="rgba(255,255,255,0.42)" />
              <stop offset="100%" stopColor="rgba(29,242,168,0.22)" />
            </linearGradient>
            <linearGradient id="v2Copper" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FBBF24" />
              <stop offset="45%" stopColor="#D97706" />
              <stop offset="100%" stopColor="#78350F" />
            </linearGradient>
            <radialGradient id="v2DspGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={V2_PALETTE.antiMint} stopOpacity={0.72 * (0.3 + dspPulse)} />
              <stop offset="60%" stopColor={V2_PALETTE.antiMint} stopOpacity={0.18 * (0.3 + dspPulse)} />
              <stop offset="100%" stopColor={V2_PALETTE.antiMint} stopOpacity="0" />
            </radialGradient>
            <filter id="v2CutDrop" x="-15%" y="-15%" width="130%" height="135%">
              <feDropShadow dx="0" dy="22" stdDeviation="20" floodColor="#000000" floodOpacity="0.65" />
            </filter>
          </defs>

          {/* Animated External Noise Sources on FAR LEFT (2A only) */}
          {!is2B && !is2C ? (
            <g opacity={morphReveal}>
              {/* Spinning AC Fan Rotor (top-left) */}
              <g transform="translate(110 155)">
                <circle
                  cx={0}
                  cy={0}
                  r={46}
                  fill="rgba(255,59,92,0.08)"
                  stroke="rgba(255,59,92,0.5)"
                  strokeWidth={2}
                />
                <g transform={`rotate(${fanRotation})`}>
                  {[0, 90, 180, 270].map((deg) => (
                    <path
                      key={deg}
                      d="M 0 0 C 12 -14 28 -18 34 -4 C 38 6 20 14 0 0 Z"
                      fill={V2_PALETTE.noiseRed}
                      opacity={0.85}
                      transform={`rotate(${deg})`}
                    />
                  ))}
                  <circle cx={0} cy={0} r={8} fill="#FFFFFF" />
                </g>
                <text
                  x={0}
                  y={72}
                  textAnchor="middle"
                  fill="#CBD5E1"
                  fontSize={22}
                  fontWeight={800}
                  fontFamily={ANC_THEME.fontFamily}
                >
                  کولر
                </text>
              </g>

              {/* Pulsing City Traffic Sound Rings (bottom-left) */}
              <g transform="translate(110 385)">
                <circle
                  cx={0}
                  cy={0}
                  r={44}
                  fill="rgba(255,59,92,0.08)"
                  stroke="rgba(255,59,92,0.5)"
                  strokeWidth={2}
                />
                <path
                  d="M -22 6 L -16 -8 L 12 -8 L 22 6 L 26 6 L 26 16 L -26 16 L -26 6 Z"
                  fill={V2_PALETTE.noiseRed}
                  opacity={0.88}
                />
                <circle cx={-13} cy={17} r={5} fill="#060911" stroke="#FFFFFF" strokeWidth={2} />
                <circle cx={13} cy={17} r={5} fill="#060911" stroke="#FFFFFF" strokeWidth={2} />
                {[0, 1].map((idx) => {
                  const r = 14 + ((localFrame * 1.6 + idx * 14) % 28);
                  return (
                    <path
                      key={idx}
                      d={`M ${28 + r * 0.5} ${-14 - r * 0.35} Q ${38 + r * 0.7} 0 ${28 + r * 0.5} ${14 + r * 0.35}`}
                      fill="none"
                      stroke={V2_PALETTE.noiseRed}
                      strokeWidth={2.5}
                      strokeLinecap="round"
                      opacity={1 - r / 42}
                    />
                  );
                })}
                <text
                  x={0}
                  y={72}
                  textAnchor="middle"
                  fill="#CBD5E1"
                  fontSize={22}
                  fontWeight={800}
                  fontFamily={ANC_THEME.fontFamily}
                >
                  خیابون
                </text>
              </g>
            </g>
          ) : null}

          {/* MAIN ANATOMICALLY ACCURATE EARBUD X-RAY HOUSING (Left -> Right) */}
          <g
            filter="url(#v2CutDrop)"
            transform={`scale(1 ${morphReveal})`}
            style={{ transformOrigin: '540px 280px' }}
          >
            {/* Outer Translucent Polycarbonate Cutaway Shell */}
            <path
              d="M 250 150 C 250 105 320 82 470 86 L 690 96 C 770 102 820 156 820 280 C 820 404 770 458 690 464 L 470 474 C 320 478 250 455 250 410 Z"
              fill="url(#v2CutShell)"
              stroke="rgba(255,255,255,0.24)"
              strokeWidth={3}
            />
            {/* Top Translucent Glass Specular Rim Highlight */}
            <path
              d="M 294 106 C 352 94 420 92 472 94 L 688 104 C 736 108 770 128 790 162"
              fill="none"
              stroke="url(#v2GlassRim)"
              strokeWidth={3}
              strokeLinecap="round"
            />

            {/* Inner Engineered Acoustic & PCB Chamber */}
            <path
              d="M 278 170 C 278 134 338 114 470 118 L 680 126 C 742 132 786 176 786 280 C 786 384 742 428 680 434 L 470 442 C 338 446 278 426 278 390 Z"
              fill="#060A12"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth={1.8}
            />

            {/* Internal PCB Micro-Traces + Golden Solder Vias (Zack D. Hardware Realism) */}
            <g opacity={0.42}>
              <path
                d="M 296 226 L 348 226 L 372 250 L 424 250"
                fill="none"
                stroke="#475569"
                strokeWidth={2}
              />
              <path
                d="M 296 334 L 348 334 L 372 310 L 424 310"
                fill="none"
                stroke="#475569"
                strokeWidth={2}
              />
              <path
                d="M 546 246 L 598 246 L 622 222 L 664 222"
                fill="none"
                stroke="#475569"
                strokeWidth={2}
              />
              <path
                d="M 546 314 L 598 314 L 622 338 L 664 338"
                fill="none"
                stroke="#475569"
                strokeWidth={2}
              />
              {[
                [348, 226],
                [348, 334],
                [598, 246],
                [598, 314],
                [664, 222],
                [664, 338],
              ].map(([vx, vy], idx) => (
                <circle
                  key={idx}
                  cx={vx}
                  cy={vy}
                  r={4.2}
                  fill="#060A12"
                  stroke="#F59E0B"
                  strokeWidth={2}
                />
              ))}
            </g>

            {/* 1. FAR LEFT: OUTER NOISE-CANCELING MICROPHONE GRILLE */}
            <g>
              <rect
                x={236}
                y={214}
                width={38}
                height={132}
                rx={16}
                fill="#1E293B"
                stroke={is2B || is2C ? 'rgba(255,255,255,0.38)' : V2_PALETTE.noiseRed}
                strokeWidth={3}
              />
              {[234, 252, 270, 288, 306, 324].map((my) => (
                <line
                  key={my}
                  x1={245}
                  y1={my}
                  x2={265}
                  y2={my}
                  stroke={is2B || is2C ? '#94A3B8' : V2_PALETTE.noiseRed}
                  strokeWidth={2.5}
                  strokeLinecap="round"
                />
              ))}
              {!is2B && !is2C ? (
                <circle
                  cx={246}
                  cy={280}
                  r={18 + ((localFrame * 1.8) % 34)}
                  fill="none"
                  stroke={V2_PALETTE.noiseRed}
                  strokeWidth={2.5}
                  opacity={1 - ((localFrame * 1.8) % 34) / 34}
                />
              ) : null}
            </g>

            {/* Primary Signal Bus + Traveling Glowing Data Packets */}
            <path
              d="M 274 280 L 420 280"
              stroke={is2B || is2C ? V2_PALETTE.antiMint : V2_PALETTE.noiseRed}
              strokeWidth={3.5}
              strokeDasharray="8 6"
              strokeDashoffset={-localFrame * 3}
              opacity={0.78}
            />
            <circle
              cx={280 + busInProgress * 136}
              cy={280}
              r={6.5}
              fill="#FFFFFF"
              style={{
                filter: `drop-shadow(0 0 12px ${is2B || is2C ? V2_PALETTE.antiMint : V2_PALETTE.noiseRed})`,
              }}
            />

            <path
              d="M 550 280 L 670 280"
              stroke={V2_PALETTE.antiMint}
              strokeWidth={3.5}
              strokeDasharray="8 6"
              strokeDashoffset={-localFrame * 3.5}
              opacity={is2B || is2C ? 0.96 : 0.34}
            />
            {is2B || is2C ? (
              <circle
                cx={554 + busOutProgress * 112}
                cy={280}
                r={6.5}
                fill="#FFFFFF"
                style={{ filter: `drop-shadow(0 0 12px ${V2_PALETTE.antiMint})` }}
              />
            ) : null}

            {/* 2. CENTER: INTERNAL EMERALD DSP PROCESSOR CHIP */}
            <g transform="translate(485 280)">
              <circle cx={0} cy={0} r={126} fill="url(#v2DspGlow)" />

              {/* 2B Phase-Mirror Rotating Ring around DSP silicon die */}
              {is2B ? (
                <g transform={`rotate(${flipProgress * 180})`}>
                  <circle
                    cx={0}
                    cy={0}
                    r={96}
                    fill="none"
                    stroke={isFlippedMint ? V2_PALETTE.antiMint : V2_PALETTE.noiseRed}
                    strokeWidth={3}
                    strokeDasharray="24 14"
                    opacity={0.85}
                  />
                  <circle cx={96} cy={0} r={6} fill="#FFFFFF" />
                  <circle cx={-96} cy={0} r={6} fill={V2_PALETTE.antiMint} />
                </g>
              ) : null}

              {/* Top & Bottom Metallic IC Pins */}
              {[-42, -21, 0, 21, 42].map((p) => (
                <g key={p}>
                  <line
                    x1={p}
                    y1={-74}
                    x2={p}
                    y2={-56}
                    stroke={is2B ? V2_PALETTE.antiMint : '#64748B'}
                    strokeWidth={4}
                    strokeLinecap="round"
                  />
                  <line
                    x1={p}
                    y1={56}
                    x2={p}
                    y2={74}
                    stroke={is2B ? V2_PALETTE.antiMint : '#64748B'}
                    strokeWidth={4}
                    strokeLinecap="round"
                  />
                </g>
              ))}
              {/* Silicon Die Package */}
              <rect
                x={-60}
                y={-60}
                width={120}
                height={120}
                rx={20}
                fill="#0D1624"
                stroke={is2B || is2C ? V2_PALETTE.antiMint : 'rgba(29,242,168,0.45)'}
                strokeWidth={is2B ? 4 : 2.5}
                style={
                  is2B
                    ? { filter: `drop-shadow(0 0 28px ${V2_PALETTE.antiMint})` }
                    : undefined
                }
              />
              <rect
                x={-42}
                y={-42}
                width={84}
                height={84}
                rx={12}
                fill={is2B ? 'rgba(29,242,168,0.24)' : 'rgba(29,242,168,0.08)'}
                stroke={V2_PALETTE.antiMint}
                strokeWidth={1.8}
              />
              <text
                x={0}
                y={10}
                textAnchor="middle"
                direction="ltr"
                unicodeBidi="isolate"
                fill="#FFFFFF"
                fontSize={30}
                fontWeight={900}
                fontFamily={ANC_THEME.monoFamily}
              >
                DSP
              </text>
            </g>

            {/* 3. CENTER-RIGHT: COPPER ACOUSTIC VOICE COIL & FLEXING DIAPHRAGM */}
            <g transform={`translate(${706 + driverVibeX} 280)`}>
              {/* Electromagnetic Flux Halo around Copper Coil when active in 2C */}
              {is2C ? (
                <ellipse
                  cx={-21}
                  cy={0}
                  rx={30 + Math.sin(localFrame * 0.4) * 5}
                  ry={102}
                  fill="none"
                  stroke={V2_PALETTE.antiMint}
                  strokeWidth={2}
                  strokeDasharray="6 6"
                  opacity={0.52 * (1 - cancelProgress * 0.5)}
                />
              ) : null}

              {/* Copper Voice Coil Housing */}
              <rect
                x={-36}
                y={-86}
                width={30}
                height={172}
                rx={10}
                fill="url(#v2Copper)"
                stroke="#FDE68A"
                strokeWidth={1.5}
              />
              {[-64, -44, -24, -4, 16, 36, 56].map((cy) => (
                <line
                  key={cy}
                  x1={-34}
                  y1={cy}
                  x2={-8}
                  y2={cy}
                  stroke="#FEF3C7"
                  strokeWidth={2}
                  opacity={0.5}
                />
              ))}
              {/* Acoustic Diaphragm Dome facing RIGHT */}
              <path
                d={`M -6 -98 C ${44 + driverVibeX * 0.6} -76 ${58 + driverVibeX} -36 ${58 + driverVibeX} 0 C ${58 + driverVibeX} 36 ${44 + driverVibeX * 0.6} 76 -6 98 Z`}
                fill="#1E293B"
                stroke={is2C ? V2_PALETTE.antiMint : 'rgba(255,255,255,0.34)'}
                strokeWidth={2.5}
              />

              {/* Curved Acoustic Pressure Wavefronts Emitting Outward Through Nozzle in 2C */}
              {is2C
                ? [0, 1, 2].map((idx) => {
                    const p = ((localFrame * 2.2 + idx * 24) % 72) / 72;
                    const xArc = 76 + p * 155;
                    const halfH = 34 + p * 44;
                    return (
                      <path
                        key={idx}
                        d={`M ${xArc} ${-halfH} Q ${xArc + 24} 0 ${xArc} ${halfH}`}
                        fill="none"
                        stroke={V2_PALETTE.antiMint}
                        strokeWidth={3.2 * (1 - p * 0.55)}
                        strokeLinecap="round"
                        opacity={(1 - p) * (0.9 - cancelProgress * 0.55)}
                      />
                    );
                  })
                : null}
            </g>

            {/* 4. FAR RIGHT: SOFT SILICONE EAR TIP POINTING TOWARD EAR */}
            <path
              d="M 816 176 C 884 146 954 184 958 280 C 954 376 884 414 816 384 Z"
              fill="#18202E"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth={2.5}
            />
            <ellipse
              cx={942}
              cy={280}
              rx={16}
              ry={58}
              fill="#05080F"
              stroke="rgba(29,242,168,0.4)"
              strokeWidth={2}
            />
          </g>
        </svg>
      </div>

      {/* 2A: Red Noise Waves Flowing from Left Sources into Outer Mic */}
      {!is2B && !is2C ? (
        <div style={{ position: 'absolute', left: 0, top: 640, width: 1080, height: 220 }}>
          <SineWave
            width={1080}
            height={220}
            amplitude={48}
            frequency={4.2}
            phase={wavePhase}
            color={V2_PALETTE.noiseRed}
            strokeWidth={6}
            jaggedness={0.44}
            startRatio={0.04}
            endRatio={0.25}
            glowStrength={11}
            doubleRibbon
          />
        </div>
      ) : null}

      {/* 2B (FAST 30f): Full-Width 12-Frame Vertical Wave Flip (1 -> -1) */}
      {is2B ? (
        <div style={{ position: 'absolute', left: 0, top: 1015, width: 1080, height: 220 }}>
          <SineWave
            width={1080}
            height={220}
            amplitude={72}
            frequency={3.2}
            phase={wavePhase}
            color={isFlippedMint ? V2_PALETTE.antiMint : V2_PALETTE.noiseRed}
            strokeWidth={7.5}
            jaggedness={0.34}
            scaleY={flipScaleY}
            glowStrength={14}
            doubleRibbon
          />
        </div>
      ) : null}

      {/* 2C: Full-Width Destructive Interference Cancellation to 0 by frame 375 */}
      {is2C ? (
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 1015,
            width: 1080,
            height: 220,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 109,
              height: 3,
              background: `linear-gradient(90deg, transparent 0%, ${V2_PALETTE.antiMint} 25%, #FFFFFF 50%, ${V2_PALETTE.antiMint} 75%, transparent 100%)`,
              opacity: 0.2 + cancelProgress * 0.8,
              boxShadow: `0 0 ${34 * cancelProgress}px ${V2_PALETTE.antiMint}`,
            }}
          />
          <SineWave
            width={1080}
            height={220}
            amplitude={68}
            frequency={3.4}
            phase={wavePhase}
            color={V2_PALETTE.noiseRed}
            strokeWidth={6.5}
            jaggedness={0.34}
            cancelProgress={cancelProgress}
            opacity={1 - cancelProgress * 0.92}
            glowStrength={11}
            style={{ position: 'absolute', top: 0, left: 0 }}
          />
          <SineWave
            width={1080}
            height={220}
            amplitude={68}
            frequency={3.4}
            phase={wavePhase}
            color={V2_PALETTE.antiMint}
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

      {/* Minimalist Top Spatial Anchor */}
      <SafeStageV2 style={{ justifyContent: 'flex-start', paddingTop: 34 }}>
        <div
          style={{
            fontSize: is2B ? 78 : 66,
            fontWeight: 900,
            color: is2B ? V2_PALETTE.antiMint : '#FFFFFF',
            lineHeight: 1.18,
            textAlign: 'center',
            transform: is2B ? `scale(${0.86 + stamp2B * 0.14})` : undefined,
            textShadow: is2B
              ? `0 0 40px rgba(29,242,168,0.7), 0 6px 24px rgba(0,0,0,0.95)`
              : '0 6px 28px rgba(0,0,0,0.96)',
          }}
        >
          {is2B ? (
            <>
              تراشه <LtrSpan>DSP</LtrSpan> · ۱۸۰° برعکس
            </>
          ) : is2C ? (
            <>
              <span style={{ color: V2_PALETTE.antiMint }}>تداخل</span> و حذف کامل
            </>
          ) : (
            <>
              دریافت <span style={{ color: V2_PALETTE.noiseRed }}>موج مزاحم</span>
            </>
          )}
        </div>
      </SafeStageV2>
    </AbsoluteFill>
  );
};
