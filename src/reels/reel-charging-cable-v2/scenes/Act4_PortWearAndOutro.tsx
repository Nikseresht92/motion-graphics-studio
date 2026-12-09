import React from 'react';
import { Easing, interpolate, interpolateColors, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_FONT_FAMILY, DEFAULT_MONO_FAMILY, clamp, seededRandom } from '../../../engine';
import { HybridPlateLayer, PopBurst, clampOpts, overlaySvgStyle } from '../shared';
import { CUES, PLATES } from '../timings';

const S13_DUR = CUES.s14Start - CUES.s13Start; // 210f
const S14_DUR = CUES.s15Start - CUES.s14Start; // 210f
const S15_DUR = CUES.end - CUES.s15Start; // 150f

const PORT_SPARKS = Array.from({ length: 12 }, (_, i) => ({
  ang: -Math.PI * 0.9 + (i / 11) * Math.PI * 1.8,
  len: 36 + seededRandom(1409 + i * 17) * 76,
}));

const CHEAP_HEAT_WAVES = Array.from({ length: 7 }, (_, i) => ({
  x: 155 + i * 44,
  speed: 2.2 + seededRandom(1511 + i * 13) * 1.5,
  phase: seededRandom(1549 + i * 17) * 95,
}));

const CTA_STARS = Array.from({ length: 16 }, (_, i) => ({
  x: 80 + seededRandom(1601 + i * 23) * 920,
  y: 120 + seededRandom(1657 + i * 19) * 1020,
  r: 4 + seededRandom(1709 + i * 11) * 6.5,
  phase: seededRandom(1747 + i * 17) * Math.PI * 2,
}));

/**
 * World 6 — Scene 13 (1620..1830f, local 0..210f) on cc_hero_usb_port_1796809153940.jpg:
 * Exact calibrated smartphone USB-C port cavity center: (588, 835), phone bottom bevel tilted +17.5°!
 * A perspective-matched, gradient-shaded cheap USB-C plug plugs directly into the real open port and visibly wobbles loose!
 */
const World6UsbPortWear: React.FC<{ localFrame: number; fps: number }> = ({ localFrame, fps }) => {
  const camScale = interpolate(localFrame, [0, S13_DUR], [1.01, 1.1], {
    ...clampOpts,
    easing: Easing.inOut(Easing.quad),
  });

  // Plug glides smoothly up into the real open port cavity in first 22 frames, then wobbles loose continuously!
  const insertSpring = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 140 } });
  const insertOffset = interpolate(insertSpring, [0, 1], [230, 0]);
  const wobbleActive = interpolate(localFrame, [20, 36], [0, 1], clampOpts);

  // Perpendicular axis to the +17.5° angled phone edge is ~+17.5° downward-left; wobble oscillates around it!
  const baseTiltDeg = 17.5;
  const wobbleDeg = Math.sin(localFrame * 0.25) * 7.8 * wobbleActive;
  const wobbleShiftX = Math.sin(localFrame * 0.25) * 9 * wobbleActive;

  // Spark burst right at the loose wobble extremes
  const sparkIntensity = Math.pow(Math.abs(Math.sin(localFrame * 0.25)), 5) * wobbleActive;
  const wearProg = interpolate(localFrame, [22, 195], [0, 1], clampOpts);
  const heatColor = interpolateColors(wearProg, [0, 0.5, 1], ['#FB923C', '#F43F5E', '#EF4444']);

  return (
    <HybridPlateLayer
      src={PLATES.usbPort}
      scale={camScale}
      origin="588px 835px"
      vignetteOpacity={0.2}
    >
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        <defs>
          <radialGradient id="cc2a4PortThermal" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={heatColor} stopOpacity="0.82" />
            <stop offset="55%" stopColor="#F43F5E" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#F43F5E" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="cc2a4PlugMetal" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#64748B" />
            <stop offset="32%" stopColor="#E2E8F0" />
            <stop offset="68%" stopColor="#94A3B8" />
            <stop offset="100%" stopColor="#334155" />
          </linearGradient>
          <linearGradient id="cc2a4PlugBody" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1E293B" />
            <stop offset="28%" stopColor="#475569" />
            <stop offset="72%" stopColor="#334155" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
          <linearGradient id="cc2a4CordGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="45%" stopColor="#64748B" />
            <stop offset="100%" stopColor="#1E293B" />
          </linearGradient>
        </defs>

        {/* Intensifying Warm Thermal Glow Radiating Out of the Real Illustrated USB-C Port Rim */}
        <ellipse
          cx={588}
          cy={835}
          rx={245}
          ry={140}
          fill="url(#cc2a4PortThermal)"
          opacity={0.35 + wearProg * 0.6}
          style={{ mixBlendMode: 'screen' }}
        />

        {/* Perspective-Matched Shaded Cheap USB-C Plug Seated Inside the Real Port at (588, 835) */}
        <g
          transform={`translate(${588 + wobbleShiftX}, ${835 + insertOffset}) rotate(${baseTiltDeg + wobbleDeg})`}
        >
          {/* Soft Cast Ambient Shadow inside/below the port mouth */}
          <ellipse cx={0} cy={42} rx={96} ry={24} fill="#090416" opacity={0.55} />

          {/* Slightly Undersized Metallic USB-C Tongue Entering the Port Cavity */}
          <rect
            x={-58}
            y={-30}
            width={116}
            height={78}
            rx={18}
            fill="url(#cc2a4PlugMetal)"
            stroke="#334155"
            strokeWidth={3}
          />
          <rect x={-34} y={-10} width={18} height={36} rx={5} fill="#475569" opacity={0.65} />
          <rect x={16} y={-10} width={18} height={36} rx={5} fill="#475569" opacity={0.65} />

          {/* Shaded Cheap Plastic Grip Housing (matches phone's top-left directional lighting!) */}
          <rect
            x={-88}
            y={38}
            width={176}
            height={224}
            rx={32}
            fill="url(#cc2a4PlugBody)"
            stroke="#64748B"
            strokeWidth={4}
          />
          {/* Top-Rim Warm Heat Reflection caught from the glowing USB-C port */}
          <path
            d="M -78 44 Q 0 32 78 44"
            fill="none"
            stroke="#FB923C"
            strokeWidth={7}
            strokeLinecap="round"
            opacity={0.45 + wearProg * 0.5}
            style={{ mixBlendMode: 'screen' }}
          />
          {/* Subtle Specular Vertical Bevel Highlight */}
          <rect x={-56} y={66} width={22} height={164} rx={11} fill="#FFFFFF" opacity={0.14} />

          {/* Ribbed Cheap Strain Relief Boot */}
          <rect x={-48} y={260} width={96} height={74} rx={16} fill="url(#cc2a4PlugBody)" />
          <line x1={-36} y1={282} x2={36} y2={282} stroke="#0F172A" strokeWidth={5} strokeLinecap="round" />
          <line x1={-36} y1={302} x2={36} y2={302} stroke="#0F172A" strokeWidth={5} strokeLinecap="round" />
          <line x1={-32} y1={322} x2={32} y2={322} stroke="#0F172A" strokeWidth={5} strokeLinecap="round" />

          {/* Cheap Gray Cord Flowing Smoothly Downward Off Frame */}
          <path
            d="M 0 332 C 8 465, -28 595, -44 760"
            fill="none"
            stroke="url(#cc2a4CordGrad)"
            strokeWidth={48}
            strokeLinecap="round"
          />
        </g>

        {/* Crisp Screen-Blended Golden-Coral Micro-Sparks Bursting Directly From the Loose Port Contacts */}
        {sparkIntensity > 0.16 ? (
          <g transform={`translate(${588 + wobbleShiftX * 1.8}, 848)`} opacity={sparkIntensity} style={{ mixBlendMode: 'screen' }}>
            {PORT_SPARKS.map((sp, i) => (
              <line
                key={`pspk-${i}`}
                x1={Math.cos(sp.ang) * 24}
                y1={Math.sin(sp.ang) * 24}
                x2={Math.cos(sp.ang) * sp.len}
                y2={Math.sin(sp.ang) * sp.len}
                stroke={i % 2 === 0 ? '#FEF08A' : '#FB923C'}
                strokeWidth={6}
                strokeLinecap="round"
              />
            ))}
            <circle cx={0} cy={0} r={22} fill="#FEF08A" />
          </g>
        ) : null}

        {/* Translucent Wavy Thermal Shimmer Rising Upward Over the Heated Phone Edge */}
        {[-120, -20, 80, 175].map((dx, idx) => {
          const cycle = ((localFrame * 2.8 + idx * 24) % 95);
          const op = interpolate(cycle, [0, 28, 95], [0, 0.7, 0], clampOpts) * (0.45 + wearProg * 0.55);
          return (
            <path
              key={`phw-${idx}`}
              d={`M ${588 + dx} ${820 - cycle} Q ${588 + dx - 18} ${778 - cycle} ${588 + dx} ${736 - cycle} T ${588 + dx} ${656 - cycle}`}
              fill="none"
              stroke="#FB923C"
              strokeWidth={6}
              strokeLinecap="round"
              opacity={op}
              style={{ mixBlendMode: 'screen' }}
            />
          );
        })}

        {/* Subtle Curved Wobble Motion Arrows Flanking the Loose Plug */}
        <g opacity={wobbleActive * 0.72}>
          <path d="M 385 1110 Q 355 1068 380 1025" fill="none" stroke="#FACC15" strokeWidth={6} strokeLinecap="round" />
          <path d="M 695 1025 Q 722 1068 698 1110" fill="none" stroke="#FACC15" strokeWidth={6} strokeLinecap="round" />
        </g>
      </svg>
    </HybridPlateLayer>
  );
};

/**
 * Scenes 14 & 15 (1830..2190f, local 0..360f) Bookend Seamlessly on cc_hero_two_cables!
 * - S14 (0..210f): Real left cheap cable glows red-hot with rising heat waves while a sleek golden balance tilts toward Time + Repair Cost!
 * - S15 (210..360f): Soft atmospheric indigo spotlight over the studio cables + crisp interactive @pixlod.ir Follow CTA!
 */
const World1BookendAndOutro: React.FC<{ localFrame: number; fps: number }> = ({
  localFrame,
  fps,
}) => {
  const s14Fade = interpolate(localFrame, [S14_DUR - 10, S14_DUR + 10], [1, 0], clampOpts);
  const s15Fade = interpolate(localFrame, [S14_DUR, S14_DUR + 18], [0, 1], clampOpts);

  const camScale = interpolate(localFrame, [0, S14_DUR + S15_DUR], [1.02, 1.09], clampOpts);

  // S14 Balance Beam Tilting Decisively Right (Heavy Time + Repair Cost)
  const scalePop = spring({ frame: localFrame, fps, config: { damping: 13, stiffness: 165 } });
  const tipSpring = spring({
    frame: Math.max(0, localFrame - 34),
    fps,
    config: { damping: 10, stiffness: 105 },
  });
  const beamDeg = interpolate(tipSpring, [0, 1], [-4, 15]);
  const rad = (beamDeg * Math.PI) / 180;
  const arm = 255;
  const leftX = 540 - Math.cos(rad) * arm;
  const leftY = 560 - Math.sin(rad) * arm;
  const rightX = 540 + Math.cos(rad) * arm;
  const rightY = 560 + Math.sin(rad) * arm;
  const clockDeg = localFrame * 7.5;
  const hotPulse = 0.65 + 0.35 * Math.sin(localFrame * 0.24);

  // S15 Interactive Follow CTA
  const s15Local = Math.max(0, localFrame - S14_DUR);
  const avatarPop = spring({ frame: Math.max(0, s15Local - 4), fps, config: { damping: 12, stiffness: 170 } });
  const textPop = spring({ frame: Math.max(0, s15Local - 14), fps, config: { damping: 13, stiffness: 175 } });
  const btnPop = spring({ frame: Math.max(0, s15Local - 24), fps, config: { damping: 12, stiffness: 180 } });

  const tapFrame = 60;
  const cursorP = interpolate(s15Local, [32, tapFrame], [0, 1], {
    ...clampOpts,
    easing: Easing.out(Easing.cubic),
  });
  const cursorX = interpolate(cursorP, [0, 1], [810, 565]);
  const cursorY = interpolate(cursorP, [0, 1], [1410, 1145]);
  const cursorOp = interpolate(s15Local, [30, 38, 92, 112], [0, 1, 1, 0], clampOpts);
  const followed = s15Local >= tapFrame;

  const btnPressScale =
    s15Local >= tapFrame - 3 && s15Local <= tapFrame + 10
      ? interpolate(s15Local, [tapFrame - 3, tapFrame + 1, tapFrame + 10], [1, 0.9, 1.05], clampOpts)
      : 1;
  const ringRot = s15Local * 1.1;

  return (
    <HybridPlateLayer
      src={PLATES.twoCables}
      scale={camScale}
      origin="540px 1120px"
      vignetteOpacity={0.22 + s15Fade * 0.36}
      tintColor="#090726"
      tintOpacity={s15Fade * 0.62}
    >
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        <defs>
          <radialGradient id="cc2a4CheapHot" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#EF4444" stopOpacity="0.82" />
            <stop offset="55%" stopColor="#FB923C" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#FB923C" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* SCENE 14: Overheating Glow Directly On the Real Illustrated Cheap Cable (x=285, y=1260) + Clean Balance Above */}
        {s14Fade > 0.01 ? (
          <g opacity={s14Fade}>
            {/* Real Left Cheap Cable Glows Red-Hot with Rising Heat Waves */}
            <ellipse
              cx={295}
              cy={1245}
              rx={255}
              ry={165}
              fill="url(#cc2a4CheapHot)"
              opacity={hotPulse}
              style={{ mixBlendMode: 'screen' }}
            />
            {CHEAP_HEAT_WAVES.map((hw, idx) => {
              const cycle = ((localFrame * hw.speed + hw.phase) % 95);
              const op = interpolate(cycle, [0, 26, 95], [0, 0.78, 0], clampOpts);
              return (
                <path
                  key={`chw-${idx}`}
                  d={`M ${hw.x} ${1180 - cycle * 2.4} Q ${hw.x - 16} ${1140 - cycle * 2.4} ${hw.x} ${1100 - cycle * 2.4} T ${hw.x} ${1025 - cycle * 2.4}`}
                  fill="none"
                  stroke="#FB923C"
                  strokeWidth={6}
                  strokeLinecap="round"
                  opacity={op}
                  style={{ mixBlendMode: 'screen' }}
                />
              );
            })}

            {/* Sleek Minimalist Golden Balance Beam Floating Cleanly in Upper Studio Space */}
            <g transform={`translate(540, 560) scale(${clamp(scalePop, 0, 1.04)}) translate(-540, -560)`}>
              {/* Center Fulcrum Triangle */}
              <polygon points="512,625 568,625 540,564" fill="#334155" stroke="#FACC15" strokeWidth={4} />
              {/* Tilting Brushed-Gold Beam */}
              <g transform={`translate(540, 560) rotate(${beamDeg})`}>
                <rect x={-275} y={-10} width={550} height={20} rx={10} fill="#FACC15" />
                <circle cx={-arm} cy={0} r={12} fill="#FEF08A" />
                <circle cx={arm} cy={0} r={12} fill="#FEF08A" />
              </g>
              <circle cx={540} cy={560} r={20} fill="#0F172A" stroke="#FACC15" strokeWidth={5} />

              {/* Left Light Side: Cheap Low Price ("۱×") floating high */}
              <g transform={`translate(${leftX}, ${leftY + 82})`}>
                <line x1={0} y1={-82} x2={0} y2={-44} stroke="#CBD5E1" strokeWidth={4} />
                <circle cx={0} cy={0} r={44} fill="#1E1B4B" fillOpacity={0.86} stroke="#FB923C" strokeWidth={4.5} />
                <text
                  x={0}
                  y={14}
                  textAnchor="middle"
                  fontFamily={DEFAULT_FONT_FAMILY}
                  fontSize={36}
                  fontWeight={900}
                  fill="#FDBA74"
                >
                  ارزون
                </text>
              </g>

              {/* Right Heavy Side: Spinning Clock ("وقتت") + Repair Wrench ("پول تعمیر") sinking low! */}
              <g transform={`translate(${rightX}, ${rightY + 104})`}>
                <line x1={0} y1={-104} x2={-58} y2={-48} stroke="#CBD5E1" strokeWidth={4} />
                <line x1={0} y1={-104} x2={58} y2={-48} stroke="#CBD5E1" strokeWidth={4} />

                {/* Clean Spinning Clock Emblem */}
                <g transform="translate(-58, 0)">
                  <circle cx={0} cy={0} r={54} fill="#0F172A" stroke="#38BDF8" strokeWidth={6} />
                  <line x1={0} y1={0} x2={0} y2={-26} stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" />
                  <g transform={`rotate(${clockDeg})`}>
                    <line x1={0} y1={0} x2={0} y2={-34} stroke="#FF4D6D" strokeWidth={4.5} strokeLinecap="round" />
                  </g>
                  <circle cx={0} cy={0} r={6} fill="#FACC15" />
                </g>

                {/* Clean Repair Wrench + Coin Emblem */}
                <g transform="translate(58, 0)">
                  <circle cx={0} cy={0} r={54} fill="#2A0A1B" stroke="#FF4D6D" strokeWidth={6} />
                  <g transform="rotate(-38)">
                    <rect x={-9} y={-24} width={18} height={54} rx={8} fill="#E2E8F0" />
                    <path d="M -20 -34 A 20 20 0 1 1 20 -34 L 9 -20 L -9 -20 Z" fill="#FACC15" />
                  </g>
                </g>

                <text
                  x={0}
                  y={96}
                  textAnchor="middle"
                  fontFamily={DEFAULT_FONT_FAMILY}
                  fontSize={36}
                  fontWeight={900}
                  fill="#FDA4AF"
                  style={{ filter: 'drop-shadow(0 4px 0 rgba(9, 7, 32, 0.92))' }}
                >
                  وقتت + پول تعمیر
                </text>
              </g>
            </g>

            <PopBurst x={rightX} y={rightY + 104} localFrame={localFrame - 48} color="#FF4D6D" secondary="#FACC15" radius={140} />
          </g>
        ) : null}

        {/* SCENE 15: Clean Interactive @pixlod.ir Follow CTA Finale */}
        {s15Fade > 0.01 ? (
          <g opacity={s15Fade}>
            {CTA_STARS.map((s, idx) => {
              const tw = 0.25 + 0.75 * Math.sin(s15Local * 0.14 + s.phase);
              const d = s.r * (0.75 + tw * 0.5);
              const m = d * 0.24;
              return (
                <path
                  key={`cta-st-${idx}`}
                  d={`M ${s.x} ${s.y - d} L ${s.x + m} ${s.y - m} L ${s.x + d} ${s.y} L ${s.x + m} ${s.y + m} L ${s.x} ${s.y + d} L ${s.x - m} ${s.y + m} L ${s.x - d} ${s.y} L ${s.x - m} ${s.y - m} Z`}
                  fill={idx % 3 === 0 ? '#FACC15' : '#BAE6FD'}
                  opacity={tw * 0.78}
                />
              );
            })}

            {/* Brand Orbital Emblem (@pixlod.ir) */}
            <g transform={`translate(540, 560) scale(${clamp(avatarPop, 0, 1.06)})`}>
              <g transform={`rotate(${ringRot})`}>
                <circle
                  cx={0}
                  cy={0}
                  r={132}
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth={4.5}
                  strokeDasharray="24 18"
                  opacity={0.78}
                />
              </g>
              <circle cx={0} cy={0} r={106} fill="#141446" stroke="#FACC15" strokeWidth={7} />
              <path d="M 15 -54 L -32 10 L 4 10 L -14 58 L 36 -8 L 0 -8 Z" fill="#FACC15" />
            </g>

            {/* Handle */}
            <g transform={`translate(540, 735) scale(${clamp(avatarPop, 0, 1.04)})`}>
              <text
                x={0}
                y={0}
                textAnchor="middle"
                fontFamily={DEFAULT_MONO_FAMILY}
                fontSize={38}
                fontWeight={900}
                fill="#7DD3FC"
                direction="ltr"
                unicodeBidi="isolate"
              >
                @pixlod.ir
              </text>
            </g>

            {/* Clean Pure-White Persian CTA Headlines */}
            <g
              transform={`translate(540, ${875 + (1 - textPop) * 26})`}
              opacity={clamp(textPop, 0, 1)}
            >
              <text
                x={0}
                y={0}
                textAnchor="middle"
                fontFamily={DEFAULT_FONT_FAMILY}
                fontSize={52}
                fontWeight={900}
                fill="#FFFFFF"
                style={{ filter: 'drop-shadow(0 5px 0 rgba(9, 7, 32, 0.92))' }}
              >
                احتمالاً دیگه توی اکسپلور
              </text>
              <text
                x={0}
                y={72}
                textAnchor="middle"
                fontFamily={DEFAULT_FONT_FAMILY}
                fontSize={52}
                fontWeight={900}
                fill="#FEF08A"
                style={{ filter: 'drop-shadow(0 5px 0 rgba(9, 7, 32, 0.92))' }}
              >
                همدیگه رو نبینیم!
              </text>
              <text
                x={0}
                y={154}
                textAnchor="middle"
                fontFamily={DEFAULT_FONT_FAMILY}
                fontSize={37}
                fontWeight={700}
                fill="#E0F2FE"
              >
                اگه این سبک رو دوست داری، الان فالو کن
              </text>
            </g>

            {/* Interactive Follow Button -> Emerald "دنبال شد ✓" */}
            <g transform={`translate(540, 1145) scale(${clamp(btnPop, 0, 1.06) * btnPressScale})`}>
              <rect x={-205} y={-44} width={410} height={104} rx={52} fill="#080620" opacity={0.75} />
              <rect
                x={-205}
                y={-54}
                width={410}
                height={104}
                rx={52}
                fill={followed ? '#10B981' : '#0EA5E9'}
                stroke={followed ? '#A7F3D0' : '#FACC15'}
                strokeWidth={5.5}
              />
              <text
                x={0}
                y={14}
                textAnchor="middle"
                fontFamily={DEFAULT_FONT_FAMILY}
                fontSize={44}
                fontWeight={900}
                fill="#FFFFFF"
              >
                {followed ? 'دنبال شد ✓' : 'دنبال کردن +'}
              </text>
            </g>

            {/* Animated Cursor Tapping the Follow Button */}
            {cursorOp > 0.02 ? (
              <g transform={`translate(${cursorX}, ${cursorY})`} opacity={cursorOp}>
                <polygon
                  points="0,0 0,62 18,48 34,74 48,66 32,40 54,36"
                  fill="#FFFFFF"
                  stroke="#0F172A"
                  strokeWidth={5}
                  strokeLinejoin="round"
                />
              </g>
            ) : null}

            <PopBurst x={540} y={1145} localFrame={s15Local - tapFrame} color="#34D399" secondary="#FACC15" radius={220} rays={12} />
          </g>
        ) : null}
      </svg>
    </HybridPlateLayer>
  );
};

/**
 * Act 4 (Frames 1620..2190): World 6 (Real Macro USB-C Port Wear) -> World 1 Bookend (Overheating Cheap Cable + Follow CTA)
 */
export const Act4_PortWearAndOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < S13_DUR) {
    return <World6UsbPortWear localFrame={frame} fps={fps} />;
  }
  return <World1BookendAndOutro localFrame={frame - S13_DUR} fps={fps} />;
};
