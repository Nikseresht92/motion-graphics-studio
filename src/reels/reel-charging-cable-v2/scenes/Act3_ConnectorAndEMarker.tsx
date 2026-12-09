import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_MONO_FAMILY, clamp } from '../../../engine';
import { HybridPlateLayer, PopBurst, clampOpts, overlaySvgStyle } from '../shared';
import { CUES, PLATES } from '../timings';

const S8_DUR = CUES.s9Start - CUES.s8Start; // 120f
const S9_DUR = CUES.s10Start - CUES.s9Start; // 240f
const WORLD4_DUR = S8_DUR + S9_DUR; // 360f

const S10_DUR = CUES.s11Start - CUES.s10Start; // 240f
const S11_DUR = CUES.s12Start - CUES.s11Start; // 60f
const S12_DUR = CUES.s13Start - CUES.s12Start; // 90f

/**
 * Exact pixel-calibrated braided cable centerline in cc_hero_charger_phone_1796809152552.jpg:
 * Starts at Wall Adapter USB-C plug (485, 868) -> right bend (582, 912) -> vertical drop (582, 1255)
 * -> U-turn bottom (678, 1362) -> up into Smartphone USB-C plug (772, 1140)
 */
const CABLE_WAYPOINTS = [
  { x: 485, y: 868 },
  { x: 545, y: 874 },
  { x: 582, y: 916 },
  { x: 582, y: 1252 },
  { x: 598, y: 1322 },
  { x: 678, y: 1362 },
  { x: 756, y: 1322 },
  { x: 772, y: 1245 },
  { x: 772, y: 1142 },
];

const sampleCablePath = (t: number): { x: number; y: number } => {
  const u = clamp(t, 0, 1);
  const segCount = CABLE_WAYPOINTS.length - 1;
  const scaled = u * segCount;
  const idx = Math.min(segCount - 1, Math.floor(scaled));
  const localT = scaled - idx;
  const a = CABLE_WAYPOINTS[idx];
  const b = CABLE_WAYPOINTS[idx + 1];
  return {
    x: a.x + (b.x - a.x) * localT,
    y: a.y + (b.y - a.y) * localT,
  };
};

const CABLE_SVG_D =
  'M 485 868 Q 582 868 582 930 L 582 1255 C 582 1392 772 1392 772 1255 L 772 1142';

/**
 * World 4 (Scenes 8 & 9, local 0..360f): Continuous Camera Pull-Out on cc_hero_charger_phone!
 * - S8 (0..120f): Zoomed deep onto the real illustrated USB-C connector head at (772, 1188) with sleek cyan X-ray chip glow
 * - S9 (120..360f): Smooth zoom-out revealing full Adapter + Cable + Smartphone with glowing data packets racing along the REAL cable!
 */
const World4ChargerPhone: React.FC<{ localFrame: number; fps: number }> = ({
  localFrame,
  fps,
}) => {
  // Dramatic zoom-in on smartphone USB-C plug (772, 1188) during S8 -> smooth zoom-out to full scene at S9!
  const pullOut = interpolate(localFrame, [S8_DUR - 4, S8_DUR + 42], [0, 1], {
    ...clampOpts,
    easing: Easing.inOut(Easing.cubic),
  });
  const camScale =
    interpolate(pullOut, [0, 1], [2.25, 1.03]) +
    interpolate(localFrame, [0, S8_DUR], [0, 0.2], clampOpts) * (1 - pullOut) +
    interpolate(localFrame, [S8_DUR + 42, WORLD4_DUR], [0, 0.05], clampOpts);

  // S8 X-ray hologram inside real plug housing at (772, 1188)
  const xrayFadeIn = interpolate(localFrame, [16, 42], [0, 1], clampOpts);
  const xrayFadeOut = interpolate(localFrame, [S8_DUR - 6, S8_DUR + 14], [1, 0], clampOpts);
  const xrayOp = xrayFadeIn * xrayFadeOut;
  const reticleRot = localFrame * 1.4;
  const pulse = 0.72 + 0.28 * Math.sin(localFrame * 0.22);

  // S9 Negotiation timing (relative to S9 start = 120f)
  const s9Local = Math.max(0, localFrame - S8_DUR);
  const s9Fade = interpolate(localFrame, [S8_DUR + 16, S8_DUR + 36], [0, 1], clampOpts);
  const bubble1Pop = spring({ frame: Math.max(0, s9Local - 34), fps, config: { damping: 12, stiffness: 195 } });
  const bubble2Pop = spring({ frame: Math.max(0, s9Local - 76), fps, config: { damping: 12, stiffness: 195 } });
  const agreed = s9Local >= 110;
  const msVal = interpolate(s9Local, [22, 110], [0.0, 4.2], clampOpts).toFixed(1);

  return (
    <HybridPlateLayer
      src={PLATES.chargerPhone}
      scale={camScale}
      origin="772px 1185px"
      vignetteOpacity={0.18}
    >
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        <defs>
          <radialGradient id="cc2a3PlugXray" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.82" />
            <stop offset="55%" stopColor="#0EA5E9" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* S8: Sleek Cyan X-Ray Scan & Hidden Micro-Chip Glow directly over the real USB-C plug at (772, 1188) */}
        {xrayOp > 0.01 ? (
          <g transform="translate(772, 1188)" opacity={xrayOp}>
            <circle cx={0} cy={0} r={92} fill="url(#cc2a3PlugXray)" style={{ mixBlendMode: 'screen' }} />
            {/* Tiny Golden Microchip Hologram revealed inside the real illustrated plug */}
            <rect
              x={-16}
              y={-18}
              width={32}
              height={36}
              rx={5}
              fill="#0F172A"
              fillOpacity={0.85}
              stroke="#FACC15"
              strokeWidth={2.5}
            />
            <circle cx={0} cy={0} r={6} fill="#38BDF8" opacity={pulse} />
            {/* Crisp Optical Reticle Ring */}
            <g transform={`rotate(${reticleRot})`}>
              <circle
                cx={0}
                cy={0}
                r={56}
                fill="none"
                stroke="#7DD3FC"
                strokeWidth={2.5}
                strokeDasharray="14 10"
              />
            </g>
            <circle cx={0} cy={0} r={70} fill="none" stroke="#FACC15" strokeWidth={1.8} opacity={0.55} />
          </g>
        ) : null}

        {/* S9: Luminous Handshake Data Packets Racing Along the EXACT Real Braided Cable Curve! */}
        {s9Fade > 0.01 ? (
          <g opacity={s9Fade}>
            {/* Subtle glowing energy overlay hugging the exact braided cable */}
            <path
              d={CABLE_SVG_D}
              fill="none"
              stroke={agreed ? '#34D399' : '#38BDF8'}
              strokeWidth={14}
              strokeLinecap="round"
              opacity={0.32}
              style={{ mixBlendMode: 'screen' }}
            />
            <path
              d={CABLE_SVG_D}
              fill="none"
              stroke={agreed ? '#A7F3D0' : '#7DD3FC'}
              strokeWidth={4}
              strokeDasharray="14 18"
              strokeDashoffset={-s9Local * 5.5}
              opacity={0.85}
              style={{ mixBlendMode: 'screen' }}
            />

            {/* Bidirectional Glowing Data Packets Zipping Between Adapter & Phone */}
            <g style={{ mixBlendMode: 'screen' }}>
              {[0, 1, 2].map((pIdx) => {
                const tFwd = (s9Local * 0.024 + pIdx * 0.33) % 1;
                const fwd = sampleCablePath(tFwd);
                const tBack = 1 - ((s9Local * 0.024 + pIdx * 0.33 + 0.16) % 1);
                const back = sampleCablePath(tBack);

                return (
                  <g key={`hpkt-${pIdx}`}>
                    <circle cx={fwd.x} cy={fwd.y} r={22} fill="#38BDF8" opacity={0.35} />
                    <circle cx={fwd.x} cy={fwd.y} r={9.5} fill="#FFFFFF" />
                    <circle cx={back.x} cy={back.y} r={20} fill="#FACC15" opacity={0.38} />
                    <circle cx={back.x} cy={back.y} r={8.5} fill="#FEF08A" />
                  </g>
                );
              })}
            </g>

            {/* Clean Millisecond Counter floating in open upper navy space */}
            <g transform="translate(540, 445)">
              <text
                x={0}
                y={0}
                textAnchor="middle"
                fontFamily={DEFAULT_MONO_FAMILY}
                fontSize={58}
                fontWeight={900}
                fill={agreed ? '#6EE7B7' : '#FEF08A'}
                direction="ltr"
                unicodeBidi="isolate"
                style={{ filter: 'drop-shadow(0 4px 0 rgba(9, 10, 34, 0.9))' }}
              >
                {`${msVal} ms`}
              </text>
            </g>

            {/* Minimal Protocol Ping Above Real Wall Adapter (x=305, y=675) */}
            <g transform={`translate(305, 675) scale(${clamp(bubble1Pop, 0, 1.06)})`}>
              <rect x={-106} y={-34} width={212} height={68} rx={34} fill="#0EA5E9" fillOpacity={0.92} />
              <polygon points="-14,34 8,34 -4,48" fill="#0EA5E9" fillOpacity={0.92} />
              <text
                x={0}
                y={11}
                textAnchor="middle"
                fontFamily={DEFAULT_MONO_FAMILY}
                fontSize={30}
                fontWeight={900}
                fill="#FFFFFF"
                direction="ltr"
                unicodeBidi="isolate"
              >
                20V / 5A?
              </text>
            </g>

            {/* Minimal Protocol Reply Above Real Smartphone (x=780, y=565) */}
            <g transform={`translate(780, 565) scale(${clamp(bubble2Pop, 0, 1.06)})`}>
              <rect x={-86} y={-34} width={172} height={68} rx={34} fill="#10B981" fillOpacity={0.94} />
              <polygon points="-8,34 14,34 4,48" fill="#10B981" fillOpacity={0.94} />
              <text
                x={0}
                y={11}
                textAnchor="middle"
                fontFamily={DEFAULT_MONO_FAMILY}
                fontSize={30}
                fontWeight={900}
                fill="#FFFFFF"
                direction="ltr"
                unicodeBidi="isolate"
              >
                OK ✓
              </text>
            </g>

            {/* Subtle Glowing Lock-In Checkmark on Smartphone Screen when Negotiated */}
            {agreed ? (
              <g transform="translate(778, 888)">
                <circle cx={0} cy={0} r={46} fill="#065F46" fillOpacity={0.85} stroke="#34D399" strokeWidth={5} />
                <path
                  d="M -18 2 L -4 16 L 22 -12"
                  fill="none"
                  stroke="#FEF08A"
                  strokeWidth={8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            ) : null}

            <PopBurst x={778} y={888} localFrame={s9Local - 110} color="#34D399" secondary="#FACC15" radius={125} />
          </g>
        ) : null}
      </svg>
    </HybridPlateLayer>
  );
};

/**
 * World 5 (Scenes 10, 11, 12, local 0..390f): Continuous Story on cc_plate_pcb_emarker!
 * Exact calibrated empty square IC pin pad: center (540, 960), size ~394x394!
 */
const World5PcbEMarker: React.FC<{ localFrame: number; fps: number }> = ({
  localFrame,
  fps,
}) => {
  const s11Start = S10_DUR; // 240f
  const s12Start = S10_DUR + S11_DUR; // 300f

  const camScale = interpolate(
    localFrame,
    [0, s11Start, s12Start, s12Start + S12_DUR],
    [1.02, 1.09, 1.14, 1.07],
    clampOpts
  );

  // Scene 10: Shaded E-Marker Chip drops cleanly dead-center onto the PCB's real golden pin footprint (540, 960)
  const dropSpring = spring({
    frame: Math.max(0, localFrame - 18),
    fps,
    config: { damping: 13, stiffness: 155 },
  });
  const chipY = interpolate(dropSpring, [0, 1], [610, 960]);
  const chipScale = interpolate(dropSpring, [0, 1], [1.22, 1]);
  const seated = localFrame >= 52 && localFrame < s11Start;
  const chipOp = interpolate(localFrame, [s11Start - 8, s11Start + 6], [1, 0], clampOpts);
  const pulseRing = (Math.max(0, localFrame - 52) % 38) / 38;

  // Scene 11: Bare Empty Socket Flashing Clean Coral Dashed Outline + X
  const s11Local = Math.max(0, localFrame - s11Start);
  const s11Op =
    interpolate(localFrame, [s11Start - 2, s11Start + 8], [0, 1], clampOpts) *
    interpolate(localFrame, [s12Start - 6, s12Start + 8], [1, 0], clampOpts);
  const xPop = spring({ frame: s11Local, fps, config: { damping: 11, stiffness: 220 } });
  const xFlash = 0.62 + 0.38 * Math.sin(s11Local * 0.48);

  // Scene 12: Translucent Luminous Speedometer Arc (PCB remains visible underneath!) dropping 65W -> 10W
  const s12Local = Math.max(0, localFrame - s12Start);
  const s12Op = interpolate(localFrame, [s12Start - 2, s12Start + 12], [0, 1], clampOpts);
  const dropProg = interpolate(s12Local, [8, 48], [0, 1], {
    ...clampOpts,
    easing: Easing.out(Easing.cubic),
  });
  const watts = Math.round(interpolate(dropProg, [0, 1], [65, 10]));
  const needleDeg = interpolate(dropProg, [0, 1], [54, -92]);
  const lockPop = spring({ frame: Math.max(0, s12Local - 32), fps, config: { damping: 11, stiffness: 215 } });

  return (
    <HybridPlateLayer
      src={PLATES.pcbEmarker}
      scale={camScale}
      origin="540px 960px"
      vignetteOpacity={0.22 + s12Op * 0.32}
      tintColor={s11Op > 0.2 ? '#7F1D1D' : '#081226'}
      tintOpacity={s11Op * 0.26 + s12Op * 0.42}
    >
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        <defs>
          <linearGradient id="cc2a3SiliconBody" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1E293B" />
            <stop offset="48%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#020617" />
          </linearGradient>
        </defs>

        {/* SCENE 10: Precision-Calibrated E-Marker Silicon Chip Seated Dead-Center on the Real PCB Pins */}
        {chipOp > 0.01 ? (
          <g opacity={chipOp}>
            {/* Luminous Trace Surges Shooting Outward along Real PCB Traces when Seated */}
            {seated ? (
              <g transform="translate(540, 960)" style={{ mixBlendMode: 'screen' }}>
                <circle
                  cx={0}
                  cy={0}
                  r={195 + pulseRing * 280}
                  fill="none"
                  stroke="#34D399"
                  strokeWidth={9 * (1 - pulseRing)}
                  opacity={1 - pulseRing}
                />
                {[0, 90, 180, 270].map((deg) => (
                  <g key={`tr-${deg}`} transform={`rotate(${deg})`}>
                    <line
                      x1={212}
                      y1={0}
                      x2={495}
                      y2={0}
                      stroke="#38BDF8"
                      strokeWidth={9}
                      strokeDasharray="28 24"
                      strokeDashoffset={-localFrame * 8.5}
                      strokeLinecap="round"
                      opacity={0.85}
                    />
                  </g>
                ))}
              </g>
            ) : null}

            {/* Soft Ambient Cast Shadow onto the real PCB pad */}
            <rect
              x={540 - 196}
              y={960 - 196}
              width={392}
              height={392}
              rx={26}
              fill="#020617"
              opacity={interpolate(dropSpring, [0, 1], [0.22, 0.72], clampOpts)}
            />

            {/* Matte-Silicon + Brushed-Gold E-Marker Microchip matching the exact 392x392 PCB footprint */}
            <g transform={`translate(540, ${chipY}) scale(${chipScale})`}>
              <rect
                x={-194}
                y={-194}
                width={388}
                height={388}
                rx={24}
                fill="url(#cc2a3SiliconBody)"
                stroke={seated ? '#34D399' : '#FACC15'}
                strokeWidth={7}
              />
              {/* Inner Engraved Gold Perimeter Frame */}
              <rect
                x={-166}
                y={-166}
                width={332}
                height={332}
                rx={16}
                fill="none"
                stroke="#FACC15"
                strokeWidth={3.5}
                opacity={0.72}
              />
              {/* Pin-1 Index Dot */}
              <circle cx={-132} cy={-132} r={10} fill="#38BDF8" />
              {/* Diagonal Specular Glass Glint */}
              <polygon points="-166,-166 -78,-166 -166,-78" fill="#FFFFFF" opacity={0.12} />

              {/* Crisp Laser-Etched Chip Markings */}
              <text
                x={0}
                y={-18}
                textAnchor="middle"
                fontFamily={DEFAULT_MONO_FAMILY}
                fontSize={52}
                fontWeight={900}
                fill="#FEF08A"
                direction="ltr"
                unicodeBidi="isolate"
              >
                E-MARKER
              </text>
              <text
                x={0}
                y={46}
                textAnchor="middle"
                fontFamily={DEFAULT_MONO_FAMILY}
                fontSize={38}
                fontWeight={800}
                fill={seated ? '#34D399' : '#38BDF8'}
                direction="ltr"
                unicodeBidi="isolate"
              >
                {seated ? '100W · 5A ✓' : '100W · 5A'}
              </text>
            </g>

            <PopBurst x={540} y={960} localFrame={localFrame - 54} color="#FACC15" secondary="#34D399" radius={245} rays={12} />
          </g>
        ) : null}

        {/* SCENE 11: Real Bare Empty PCB Socket Pulsing Dashed Coral Warning Outline + X */}
        {s11Op > 0.01 ? (
          <g transform="translate(540, 960)" opacity={s11Op}>
            <rect
              x={-194}
              y={-194}
              width={388}
              height={388}
              rx={24}
              fill="none"
              stroke="#FF4D6D"
              strokeWidth={9}
              strokeDasharray="24 16"
              opacity={0.9}
            />
            <g transform={`scale(${clamp(xPop, 0, 1.12)})`} opacity={xFlash}>
              <line x1={-88} y1={-88} x2={88} y2={88} stroke="#FF4D6D" strokeWidth={26} strokeLinecap="round" />
              <line x1={88} y1={-88} x2={-88} y2={88} stroke="#FF4D6D" strokeWidth={26} strokeLinecap="round" />
            </g>
          </g>
        ) : null}

        {/* SCENE 12: Sleek Translucent Luminous Wattage Arc Over the Dimmed PCB (65W -> 10W Padlock) */}
        {s12Op > 0.01 ? (
          <g transform="translate(540, 960)" opacity={s12Op}>
            {/* Subtle Dark Radial Halo Only behind numbers for legibility */}
            <circle cx={0} cy={0} r={265} fill="#070E24" fillOpacity={0.62} />
            {/* Base Track Arc */}
            <path
              d="M -216 125 A 250 250 0 1 1 216 125"
              fill="none"
              stroke="#334155"
              strokeWidth={26}
              strokeLinecap="round"
              opacity={0.75}
            />
            {/* Fast-Charge Zone Ghosting Out */}
            <path
              d="M -70 -240 A 250 250 0 0 1 216 125"
              fill="none"
              stroke="#38BDF8"
              strokeWidth={26}
              strokeLinecap="round"
              opacity={interpolate(dropProg, [0, 1], [0.92, 0.18], clampOpts)}
            />
            {/* Safe Throttled Red/Amber Zone */}
            <path
              d="M -216 125 A 250 250 0 0 1 -190 -162"
              fill="none"
              stroke="#FF4D6D"
              strokeWidth={26}
              strokeLinecap="round"
            />
            {/* Crisp Rotating Needle */}
            <g transform={`rotate(${needleDeg})`}>
              <polygon points="-11,22 0,-206 11,22" fill="#FEF08A" />
              <circle cx={0} cy={0} r={22} fill="#FACC15" stroke="#090F26" strokeWidth={6} />
            </g>
            {/* Digital Wattage Counter */}
            <text
              x={0}
              y={128}
              textAnchor="middle"
              fontFamily={DEFAULT_MONO_FAMILY}
              fontSize={92}
              fontWeight={900}
              fill={watts <= 18 ? '#FF4D6D' : '#38BDF8'}
              direction="ltr"
              unicodeBidi="isolate"
              style={{ filter: 'drop-shadow(0 5px 0 rgba(7, 10, 28, 0.92))' }}
            >
              {`${watts}W`}
            </text>
            {/* Glowing Golden Padlock Snapping onto the Locked Fast-Charge Arc */}
            <g transform={`translate(155, -162) scale(${clamp(lockPop, 0, 1.12)})`}>
              <circle cx={0} cy={0} r={58} fill="#2A0918" fillOpacity={0.92} stroke="#FF4D6D" strokeWidth={5.5} />
              <path
                d="M -17 -6 V -20 A 17 17 0 0 1 17 -20 V -6"
                fill="none"
                stroke="#FEF08A"
                strokeWidth={8.5}
                strokeLinecap="round"
              />
              <rect x={-25} y={-6} width={50} height={38} rx={10} fill="#FACC15" />
              <circle cx={0} cy={12} r={5.5} fill="#2A0918" />
            </g>
          </g>
        ) : null}
      </svg>
    </HybridPlateLayer>
  );
};

/**
 * Act 3 (Frames 870..1620): World 4 (Real Charger-Phone X-Ray & Handshake) -> World 5 (Real PCB E-Marker & Speed Throttle)
 */
export const Act3_ConnectorAndEMarker: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < WORLD4_DUR) {
    return <World4ChargerPhone localFrame={frame} fps={fps} />;
  }
  return <World5PcbEMarker localFrame={frame - WORLD4_DUR} fps={fps} />;
};
