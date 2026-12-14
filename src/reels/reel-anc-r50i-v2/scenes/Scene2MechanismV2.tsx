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
import { V2_PALETTE, V2_SAFE_ZONE } from '../timings';

/**
 * Generates an inline SVG sine path centered at (startX..endX, centerY) for direct through-DSP routing.
 */
function buildInlineWavePath(
  startX: number,
  endX: number,
  centerY: number,
  amplitude: number,
  cycles: number,
  phase: number,
  scaleY = 1
): string {
  const steps = 48;
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = startX + (endX - startX) * t;
    // Taper gently at both endpoints so wave connects seamlessly into the DSP silicon pins
    const envelope = Math.sin(t * Math.PI);
    const y = centerY + Math.sin(t * cycles * Math.PI * 2 - phase) * amplitude * envelope * scaleY;
    pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

/**
 * V2 Scene 2 (Mechanism): Global frames 150..390 (local 0..240)
 * Upgrades:
 *  - Replaces simple cartoon fan/car icons in 2A with sleek Apple/Zack D. industrial acoustic
 *    telemetry emitters (120 Hz HVAC hum spectrum + 380 Hz urban rumble bars).
 *  - Unifies the viewer's focal point during the rapid 1-second 2B beat: incoming red noise wave
 *    feeds directly INTO the glowing DSP die, flips 180° inside the silicon core, and exits out
 *    the right side as an inverted emerald anti-noise wave (no split top-vs-bottom attention!).
 */
export const Scene2MechanismV2: React.FC = () => {
  const localFrame = useCurrentFrame(); // 0..240
  const globalFrame = TIMELINE.scene2.from + localFrame;
  const { fps } = useVideoConfig();

  const is2B = globalFrame >= TIMELINE.s2B.from && globalFrame < TIMELINE.s2C.from;
  const is2C = globalFrame >= TIMELINE.s2C.from;

  const cut = getCutV2(localFrame, TIMELINE.scene2.durationInFrames, { entry: 'xrayMorph' });
  const shakeDsp = getShakeV2(globalFrame, KEY_FRAMES.s2DspPulse, 9, 9);

  const morphReveal = spring({
    frame: localFrame,
    fps,
    config: { damping: 16, stiffness: 150 },
  });

  const zoomToDsp = spring({
    frame: Math.max(0, globalFrame - TIMELINE.s2B.from),
    fps,
    config: { damping: 15, stiffness: 220 },
  });
  const glideToDriver = spring({
    frame: Math.max(0, globalFrame - TIMELINE.s2C.from),
    fps,
    config: { damping: 18, stiffness: 135 },
  });

  // Focused punch-in right onto the DSP core during 2B (no bottom wave to dodge!)
  const rigScale = 0.94 + morphReveal * 0.06 + zoomToDsp * 0.36 - glideToDriver * 0.34;
  const rigTx = zoomToDsp * 34 - glideToDriver * 54;
  const rigTy = zoomToDsp * 24 - glideToDriver * 18;

  // 2B exact 12-frame phase inversion (273..285)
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
    [0, 1, 0.3],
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

  const wavePhase = globalFrame * 0.27;
  const driverVibeX = is2C ? Math.sin(globalFrame * 1.1) * 5 * (1 - cancelProgress) : 0;
  const busInProgress = (localFrame * 0.045) % 1;
  const busOutProgress = (localFrame * 0.055 + 0.35) % 1;

  const shellScale = 0.82 + morphReveal * 0.18;
  const shellPivotX = 520;
  const shellPivotY = 250;

  // Direct through-DSP live wave paths for unified 2B focal point
  const dspInputWave = buildInlineWavePath(270, 412, 248, 34, 2.2, wavePhase, 1);
  const dspCoreWave = buildInlineWavePath(-42, 42, 0, 26, 1.5, wavePhase, flipScaleY);
  const dspOutputWave = buildInlineWavePath(
    524,
    662,
    248,
    34 * Math.min(1, flipProgress * 1.35 + 0.25),
    2.2,
    wavePhase,
    flipScaleY
  );

  return (
    <AbsoluteFill
      style={{
        opacity: cut.opacity,
        transform: `translate(${shakeDsp.x + cut.tx}px, ${shakeDsp.y + cut.ty}px) scale(${cut.scale})`,
      }}
    >
      <CutFlashV2 opacity={cut.flash} color={V2_PALETTE.antiMint} />

      {/* Center Stage: Stemmed R50i NC Translucent X-Ray Cutaway strictly within X: 64..928 */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 440,
          width: 1080,
          height: 580,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
        }}
      >
        <svg
          width={1080}
          height={580}
          viewBox="0 0 1080 580"
          style={{
            overflow: 'visible',
            transform: `translate(${rigTx}px, ${rigTy}px) scale(${rigScale})`,
          }}
        >
          <defs>
            <linearGradient id="v2CutShell" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#3B4861" />
              <stop offset="34%" stopColor="#1D2638" />
              <stop offset="76%" stopColor="#0E1522" />
              <stop offset="100%" stopColor="#070A10" />
            </linearGradient>
            <linearGradient id="v2CutStem" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#2A354A" />
              <stop offset="100%" stopColor="#0A0F18" />
            </linearGradient>
            <linearGradient id="v2GlassRim" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(255,255,255,0.08)" />
              <stop offset="45%" stopColor="rgba(255,255,255,0.44)" />
              <stop offset="100%" stopColor="rgba(16,232,154,0.24)" />
            </linearGradient>
            <linearGradient id="v2Copper" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FBBF24" />
              <stop offset="45%" stopColor="#D97706" />
              <stop offset="100%" stopColor="#78350F" />
            </linearGradient>
            <radialGradient id="v2DspGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={V2_PALETTE.antiMint} stopOpacity={0.75 * (0.28 + dspPulse)} />
              <stop offset="60%" stopColor={V2_PALETTE.antiMint} stopOpacity={0.18 * (0.28 + dspPulse)} />
              <stop offset="100%" stopColor={V2_PALETTE.antiMint} stopOpacity="0" />
            </radialGradient>
            <filter id="v2CutDrop" x="-15%" y="-15%" width="130%" height="135%">
              <feDropShadow dx="0" dy="22" stdDeviation="20" floodColor="#000000" floodOpacity="0.65" />
            </filter>
          </defs>

          {/* SLEEK INDUSTRIAL ACOUSTIC TELEMETRY EMITTERS ON LEFT (Replaces simple cartoon icons!) */}
          {!is2B && !is2C ? (
            <g opacity={morphReveal}>
              {/* 1. HVAC / AC Low-Frequency Acoustic Telemetry Module */}
              <g transform="translate(122 142)">
                <rect
                  x={-54}
                  y={-52}
                  width={108}
                  height={104}
                  rx={18}
                  fill="rgba(15,23,42,0.86)"
                  stroke="rgba(255,69,87,0.44)"
                  strokeWidth={1.8}
                />
                {/* Live 5-bar low-frequency spectrum */}
                {[-28, -14, 0, 14, 28].map((bx, idx) => {
                  const h = 14 + Math.abs(Math.sin(localFrame * 0.22 + idx * 0.9)) * 28;
                  return (
                    <rect
                      key={idx}
                      x={bx - 3.5}
                      y={-10 - h / 2}
                      width={7}
                      height={h}
                      rx={3.5}
                      fill={V2_PALETTE.noiseRed}
                      opacity={0.86}
                    />
                  );
                })}
                <text
                  x={0}
                  y={32}
                  textAnchor="middle"
                  direction="ltr"
                  unicodeBidi="isolate"
                  fill="#FDA4AF"
                  fontSize={16}
                  fontWeight={800}
                  fontFamily={ANC_THEME.monoFamily}
                >
                  120 Hz
                </text>
                <text
                  x={0}
                  y={76}
                  textAnchor="middle"
                  fill="#E2E8F0"
                  fontSize={22}
                  fontWeight={900}
                  fontFamily={ANC_THEME.fontFamily}
                >
                  صدای کولر
                </text>
              </g>

              {/* 2. Urban Traffic Mid-Low Frequency Telemetry Module */}
              <g transform="translate(122 356)">
                <rect
                  x={-54}
                  y={-52}
                  width={108}
                  height={104}
                  rx={18}
                  fill="rgba(15,23,42,0.86)"
                  stroke="rgba(255,69,87,0.44)"
                  strokeWidth={1.8}
                />
                {/* Live pulsing acoustic pressure rings + rumble equalizer */}
                {[-28, -14, 0, 14, 28].map((bx, idx) => {
                  const h = 12 + Math.abs(Math.cos(localFrame * 0.3 - idx * 1.2)) * 30;
                  return (
                    <rect
                      key={idx}
                      x={bx - 3.5}
                      y={-10 - h / 2}
                      width={7}
                      height={h}
                      rx={3.5}
                      fill={idx % 2 === 0 ? V2_PALETTE.noiseRed : '#FB7185'}
                      opacity={0.88}
                    />
                  );
                })}
                <text
                  x={0}
                  y={32}
                  textAnchor="middle"
                  direction="ltr"
                  unicodeBidi="isolate"
                  fill="#FDA4AF"
                  fontSize={16}
                  fontWeight={800}
                  fontFamily={ANC_THEME.monoFamily}
                >
                  380 Hz
                </text>
                <text
                  x={0}
                  y={76}
                  textAnchor="middle"
                  fill="#E2E8F0"
                  fontSize={22}
                  fontWeight={900}
                  fontFamily={ANC_THEME.fontFamily}
                >
                  شلوغی خیابون
                </text>
              </g>
            </g>
          ) : null}

          {/* MAIN STEMMED R50i NC EARBUD X-RAY CUTAWAY */}
          <g
            filter="url(#v2CutDrop)"
            transform={`translate(${shellPivotX} ${shellPivotY}) scale(${shellScale}) translate(${-shellPivotX} ${-shellPivotY})`}
            opacity={Math.min(1, morphReveal * 1.3)}
          >
            {/* Recognizable Angled R50i NC Stem Extending Downward */}
            <path
              d="M 278 338 L 376 346 L 408 530 C 412 552 396 566 372 566 L 348 566 C 324 566 308 552 304 530 Z"
              fill="url(#v2CutStem)"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth={2.6}
            />
            <rect
              x={318}
              y={394}
              width={48}
              height={138}
              rx={14}
              fill="#0A1220"
              stroke="rgba(16,232,154,0.3)"
              strokeWidth={1.6}
              transform="rotate(-9 342 463)"
            />
            <path
              d="M 340 392 L 340 330 L 424 300"
              fill="none"
              stroke="#475569"
              strokeWidth={2.4}
              strokeDasharray="5 5"
            />
            <text
              x={348}
              y={476}
              textAnchor="middle"
              direction="ltr"
              unicodeBidi="isolate"
              fill="rgba(148,163,184,0.65)"
              fontSize={16}
              fontWeight={800}
              fontFamily={ANC_THEME.monoFamily}
              transform="rotate(-9 348 476)"
            >
              CELL
            </text>

            {/* Outer Translucent Polycarbonate Acoustic Chamber Head */}
            <path
              d="M 244 152 C 244 96 312 72 456 76 L 656 86 C 728 92 772 142 772 248 C 772 354 728 402 656 408 L 456 416 C 312 420 244 398 244 344 Z"
              fill="url(#v2CutShell)"
              stroke="rgba(255,255,255,0.24)"
              strokeWidth={2.8}
            />
            <path
              d="M 284 96 C 340 84 406 82 458 84 L 654 94 C 700 98 730 116 748 148"
              fill="none"
              stroke="url(#v2GlassRim)"
              strokeWidth={2.8}
              strokeLinecap="round"
            />

            <path
              d="M 270 168 C 270 124 328 104 456 108 L 646 116 C 704 122 742 162 742 248 C 742 334 704 374 646 380 L 456 388 C 328 392 270 372 270 328 Z"
              fill="#060A12"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth={1.6}
            />

            {/* Internal PCB Micro-Traces + Golden Solder Vias */}
            <g opacity={is2B ? 0.22 : 0.42}>
              <path d="M 288 198 L 336 198 L 358 220 L 412 220" fill="none" stroke="#475569" strokeWidth={2} />
              <path d="M 288 298 L 336 298 L 358 276 L 412 276" fill="none" stroke="#475569" strokeWidth={2} />
              <path d="M 526 218 L 574 218 L 596 196 L 634 196" fill="none" stroke="#475569" strokeWidth={2} />
              <path d="M 526 278 L 574 278 L 596 300 L 634 300" fill="none" stroke="#475569" strokeWidth={2} />
              {[
                [336, 198],
                [336, 298],
                [574, 218],
                [574, 278],
                [634, 196],
                [634, 300],
              ].map(([vx, vy], idx) => (
                <circle
                  key={idx}
                  cx={vx}
                  cy={vy}
                  r={3.8}
                  fill="#060A12"
                  stroke="#F59E0B"
                  strokeWidth={1.8}
                />
              ))}
            </g>

            {/* 1. OUTER FEEDFORWARD MICROPHONE GRILLE */}
            <g>
              <rect
                x={230}
                y={186}
                width={36}
                height={124}
                rx={15}
                fill="#1E293B"
                stroke={is2B || is2C ? 'rgba(255,255,255,0.36)' : V2_PALETTE.noiseRed}
                strokeWidth={2.8}
              />
              {[206, 222, 238, 254, 270, 286].map((my) => (
                <line
                  key={my}
                  x1={239}
                  y1={my}
                  x2={257}
                  y2={my}
                  stroke={is2B || is2C ? '#94A3B8' : V2_PALETTE.noiseRed}
                  strokeWidth={2.4}
                  strokeLinecap="round"
                />
              ))}
              {!is2B && !is2C ? (
                <circle
                  cx={242}
                  cy={248}
                  r={16 + ((localFrame * 1.8) % 32)}
                  fill="none"
                  stroke={V2_PALETTE.noiseRed}
                  strokeWidth={2.4}
                  opacity={1 - ((localFrame * 1.8) % 32) / 32}
                />
              ) : null}
            </g>

            {/* Signal Buses OR Live Through-DSP Phase Inversion Waves during 2B */}
            {is2B ? (
              <g>
                {/* Live RED noise wave entering LEFT of DSP */}
                <path
                  d={dspInputWave}
                  fill="none"
                  stroke={V2_PALETTE.noiseRed}
                  strokeWidth={5.5}
                  strokeLinecap="round"
                  style={{ filter: `drop-shadow(0 0 12px ${V2_PALETTE.noiseRed})` }}
                />
                {/* Live INVERTED EMERALD anti-noise wave shooting RIGHT out of DSP */}
                <path
                  d={dspOutputWave}
                  fill="none"
                  stroke={isFlippedMint ? V2_PALETTE.antiMint : V2_PALETTE.noiseRed}
                  strokeWidth={6}
                  strokeLinecap="round"
                  style={{
                    filter: `drop-shadow(0 0 14px ${isFlippedMint ? V2_PALETTE.antiMint : V2_PALETTE.noiseRed})`,
                  }}
                />
              </g>
            ) : (
              <>
                <path
                  d="M 266 248 L 410 248"
                  stroke={is2C ? V2_PALETTE.antiMint : V2_PALETTE.noiseRed}
                  strokeWidth={3.2}
                  strokeDasharray="8 6"
                  strokeDashoffset={-localFrame * 3}
                  opacity={0.78}
                />
                <circle
                  cx={272 + busInProgress * 134}
                  cy={248}
                  r={6}
                  fill="#FFFFFF"
                  style={{
                    filter: `drop-shadow(0 0 11px ${is2C ? V2_PALETTE.antiMint : V2_PALETTE.noiseRed})`,
                  }}
                />

                <path
                  d="M 526 248 L 638 248"
                  stroke={V2_PALETTE.antiMint}
                  strokeWidth={3.2}
                  strokeDasharray="8 6"
                  strokeDashoffset={-localFrame * 3.5}
                  opacity={is2C ? 0.96 : 0.34}
                />
                {is2C ? (
                  <circle
                    cx={530 + busOutProgress * 104}
                    cy={248}
                    r={6}
                    fill="#FFFFFF"
                    style={{ filter: `drop-shadow(0 0 11px ${V2_PALETTE.antiMint})` }}
                  />
                ) : null}
              </>
            )}

            {/* 2. CENTER: EMERALD DSP PROCESSOR CHIP (Unified Single Focal Point in 2B!) */}
            <g transform="translate(468 248)">
              <circle cx={0} cy={0} r={124} fill="url(#v2DspGlow)" />

              {is2B ? (
                <g transform={`rotate(${flipProgress * 180})`}>
                  <circle
                    cx={0}
                    cy={0}
                    r={92}
                    fill="none"
                    stroke={isFlippedMint ? V2_PALETTE.antiMint : V2_PALETTE.noiseRed}
                    strokeWidth={3.2}
                    strokeDasharray="24 12"
                    opacity={0.92}
                  />
                  <circle cx={92} cy={0} r={6} fill="#FFFFFF" />
                  <circle cx={-92} cy={0} r={6} fill={V2_PALETTE.antiMint} />
                </g>
              ) : null}

              {[-38, -19, 0, 19, 38].map((p) => (
                <g key={p}>
                  <line
                    x1={p}
                    y1={-70}
                    x2={p}
                    y2={-54}
                    stroke={is2B ? V2_PALETTE.antiMint : '#64748B'}
                    strokeWidth={3.6}
                    strokeLinecap="round"
                  />
                  <line
                    x1={p}
                    y1={54}
                    x2={p}
                    y2={70}
                    stroke={is2B ? V2_PALETTE.antiMint : '#64748B'}
                    strokeWidth={3.6}
                    strokeLinecap="round"
                  />
                </g>
              ))}
              <rect
                x={-56}
                y={-56}
                width={112}
                height={112}
                rx={18}
                fill="#0A1220"
                stroke={is2B || is2C ? V2_PALETTE.antiMint : 'rgba(16,232,154,0.45)'}
                strokeWidth={is2B ? 4 : 2.4}
                style={
                  is2B
                    ? { filter: `drop-shadow(0 0 26px ${V2_PALETTE.antiMint})` }
                    : undefined
                }
              />
              <rect
                x={-40}
                y={-40}
                width={80}
                height={80}
                rx={11}
                fill={is2B ? 'rgba(16,232,154,0.2)' : 'rgba(16,232,154,0.08)'}
                stroke={V2_PALETTE.antiMint}
                strokeWidth={1.6}
              />

              {/* Inside 2B: Live phase-flipping mini waveform right across the silicon core + 180° stamp */}
              {is2B ? (
                <>
                  <line
                    x1={-36}
                    y1={0}
                    x2={36}
                    y2={0}
                    stroke="rgba(255,255,255,0.2)"
                    strokeWidth={1.2}
                    strokeDasharray="3 3"
                  />
                  <path
                    d={dspCoreWave}
                    fill="none"
                    stroke={isFlippedMint ? V2_PALETTE.antiMint : V2_PALETTE.noiseRed}
                    strokeWidth={4.5}
                    strokeLinecap="round"
                    style={{
                      filter: `drop-shadow(0 0 10px ${isFlippedMint ? V2_PALETTE.antiMint : V2_PALETTE.noiseRed})`,
                    }}
                  />
                  <text
                    x={0}
                    y={-18}
                    textAnchor="middle"
                    direction="ltr"
                    unicodeBidi="isolate"
                    fill="#FFFFFF"
                    fontSize={16}
                    fontWeight={900}
                    fontFamily={ANC_THEME.monoFamily}
                  >
                    {isFlippedMint ? '180° INV' : 'PHASE'}
                  </text>
                </>
              ) : (
                <text
                  x={0}
                  y={9}
                  textAnchor="middle"
                  direction="ltr"
                  unicodeBidi="isolate"
                  fill="#FFFFFF"
                  fontSize={28}
                  fontWeight={900}
                  fontFamily={ANC_THEME.monoFamily}
                >
                  DSP
                </text>
              )}
            </g>

            {/* 3. CENTER-RIGHT: COPPER ACOUSTIC VOICE COIL & FLEXING DIAPHRAGM */}
            <g transform={`translate(${672 + driverVibeX} 248)`}>
              {is2C ? (
                <ellipse
                  cx={-18}
                  cy={0}
                  rx={26 + Math.sin(localFrame * 0.4) * 4}
                  ry={92}
                  fill="none"
                  stroke={V2_PALETTE.antiMint}
                  strokeWidth={2}
                  strokeDasharray="6 6"
                  opacity={0.52 * (1 - cancelProgress * 0.5)}
                />
              ) : null}

              <rect
                x={-32}
                y={-76}
                width={26}
                height={152}
                rx={9}
                fill="url(#v2Copper)"
                stroke="#FDE68A"
                strokeWidth={1.4}
              />
              {[-56, -38, -20, -2, 16, 34, 52].map((cy) => (
                <line
                  key={cy}
                  x1={-30}
                  y1={cy}
                  x2={-8}
                  y2={cy}
                  stroke="#FEF3C7"
                  strokeWidth={1.8}
                  opacity={0.5}
                />
              ))}
              <path
                d={`M -6 -88 C ${38 + driverVibeX * 0.6} -68 ${50 + driverVibeX} -32 ${50 + driverVibeX} 0 C ${50 + driverVibeX} 32 ${38 + driverVibeX * 0.6} 68 -6 88 Z`}
                fill="#1E293B"
                stroke={is2C ? V2_PALETTE.antiMint : 'rgba(255,255,255,0.34)'}
                strokeWidth={2.4}
              />

              {is2C
                ? [0, 1, 2].map((idx) => {
                    const p = ((localFrame * 2.2 + idx * 24) % 72) / 72;
                    const xArc = 68 + p * 124;
                    const halfH = 30 + p * 38;
                    return (
                      <path
                        key={idx}
                        d={`M ${xArc} ${-halfH} Q ${xArc + 20} 0 ${xArc} ${halfH}`}
                        fill="none"
                        stroke={V2_PALETTE.antiMint}
                        strokeWidth={3 * (1 - p * 0.55)}
                        strokeLinecap="round"
                        opacity={(1 - p) * (0.9 - cancelProgress * 0.55)}
                      />
                    );
                  })
                : null}
            </g>

            {/* 4. FAR RIGHT: SOFT SILICONE EAR TIP */}
            <path
              d="M 768 158 C 826 132 886 164 890 248 C 886 332 826 364 768 338 Z"
              fill="#18202E"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth={2.4}
            />
            <ellipse
              cx={876}
              cy={248}
              rx={14}
              ry={50}
              fill="#05080F"
              stroke="rgba(16,232,154,0.42)"
              strokeWidth={1.8}
            />
          </g>
        </svg>
      </div>

      {/* 2A: Red Noise Waves Flowing from Telemetry Emitters into Outer Mic */}
      {!is2B && !is2C ? (
        <div style={{ position: 'absolute', left: 0, top: 576, width: 1080, height: 220 }}>
          <SineWave
            width={1080}
            height={220}
            amplitude={42}
            frequency={4.2}
            phase={wavePhase}
            color={V2_PALETTE.noiseRed}
            strokeWidth={5.5}
            jaggedness={0.44}
            startRatio={0.14}
            endRatio={0.24}
            glowStrength={10}
            doubleRibbon
          />
        </div>
      ) : null}

      {/* 2C: Destructive Interference Cancellation to 0 by frame 375 */}
      {is2C ? (
        <div
          style={{
            position: 'absolute',
            left: V2_SAFE_ZONE.left,
            top: 1064,
            width: V2_SAFE_ZONE.width,
            height: 200,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 99,
              height: 3,
              background: `linear-gradient(90deg, transparent 0%, ${V2_PALETTE.antiMint} 25%, #FFFFFF 50%, ${V2_PALETTE.antiMint} 75%, transparent 100%)`,
              opacity: 0.2 + cancelProgress * 0.8,
              boxShadow: `0 0 ${28 * cancelProgress}px ${V2_PALETTE.antiMint}`,
            }}
          />
          <SineWave
            width={V2_SAFE_ZONE.width}
            height={200}
            amplitude={60}
            frequency={3.2}
            phase={wavePhase}
            color={V2_PALETTE.noiseRed}
            strokeWidth={6}
            jaggedness={0.32}
            cancelProgress={cancelProgress}
            opacity={1 - cancelProgress * 0.92}
            glowStrength={10}
            style={{ position: 'absolute', top: 0, left: 0 }}
          />
          <SineWave
            width={V2_SAFE_ZONE.width}
            height={200}
            amplitude={60}
            frequency={3.2}
            phase={wavePhase}
            color={V2_PALETTE.antiMint}
            strokeWidth={6}
            jaggedness={0.32}
            invertPhase
            cancelProgress={cancelProgress}
            glowStrength={11}
            doubleRibbon
            style={{ position: 'absolute', top: 0, left: 0 }}
          />
        </div>
      ) : null}

      {/* Minimalist Top Spatial Anchor */}
      <SafeStageV2 style={{ justifyContent: 'flex-start', paddingTop: 32 }}>
        <div
          style={{
            fontSize: is2B ? 72 : 62,
            fontWeight: 900,
            color: is2B ? V2_PALETTE.antiMint : '#FFFFFF',
            lineHeight: 1.18,
            textAlign: 'center',
            transform: is2B ? `scale(${0.88 + stamp2B * 0.12})` : undefined,
            textShadow: is2B
              ? '0 0 36px rgba(16,232,154,0.65), 0 6px 24px rgba(0,0,0,0.95)'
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
