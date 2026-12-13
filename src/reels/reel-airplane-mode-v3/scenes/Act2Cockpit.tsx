import React from 'react';
import { Easing, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_FONT_FAMILY, DEFAULT_MONO_FAMILY } from '../../../engine';
import { computeCabinInterference } from '../math';
import { DOC, DocumentaryStage, clampOpts, overlaySvgStyle } from '../props/DocStage';
import { RealisticPilot, RealisticSmartphone } from '../props/RealisticProps';
import { CUES } from '../timings';

/**
 * Scene 2 (00:12 - 00:21): Realistic Golden-Hour Car Windshield + Brushed-Aluminum Car Stereo & GSM Buzz!
 */
const Scene2RealisticCarStatic: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const buzzStart = CUES.s2Buzz - CUES.s2Start; // 210f
  const isBuzzing = frame >= buzzStart;
  const buzzLocal = Math.max(0, frame - buzzStart);

  const dollyT = interpolate(frame, [90, 165], [0, 1], {
    ...clampOpts,
    easing: Easing.inOut(Easing.cubic),
  });
  const cameraScale = isBuzzing
    ? 1.07 + Math.sin(buzzLocal * 0.45) * 0.012
    : interpolate(dollyT, [0, 1], [1.0, 1.06], clampOpts);

  const phoneSpring = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 16, stiffness: 150 } });
  const phoneX = interpolate(phoneSpring, [0, 1], [-80, 308], clampOpts);
  const speakerVib = isBuzzing ? Math.sin(frame * 2.5) * 7 : Math.sin(frame * 0.35) * 1.5;

  return (
    <DocumentaryStage
      backdrop="carHighway"
      frame={frame}
      cameraScale={cameraScale}
      shake={isBuzzing ? 4.4 : dollyT * 0.6}
      bgDim={0.18}
    >
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        <defs>
          <linearGradient id="v3CarBezel" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#262F3F" />
            <stop offset="50%" stopColor="#141B27" />
            <stop offset="100%" stopColor="#090D16" />
          </linearGradient>
          <linearGradient id="v3SpeakerRim" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#64748B" />
            <stop offset="50%" stopColor="#1E293B" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
          <radialGradient id="v3Cone" cx="42%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="70%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#020617" />
          </radialGradient>
        </defs>

        {/* Realistic Matte Magnetic Dash Mount resting on Painted Car Dashboard Shelf */}
        <g transform={`translate(${phoneX}, 1032)`}>
          <ellipse cx={0} cy={14} rx={84} ry={16} fill="rgba(0,0,0,0.58)" />
          <path d="M -32 10 L -20 -44 L 20 -44 L 32 10 Z" fill="#1E293B" stroke="#475569" strokeWidth={1.5} />
          <rect x={-72} y={-8} width={144} height={18} rx={6} fill="#0F172A" stroke="#475569" strokeWidth={1.5} />
        </g>

        {/* Realistic Titanium Smartphone Mounted on Dashboard */}
        <RealisticSmartphone
          x={phoneX}
          y={848}
          scale={0.78}
          rotate={isBuzzing ? Math.sin(frame * 2.4) * 2.2 : -1.5}
          frame={frame}
          prefix="v3S2Ph"
          airplaneModeOn={false}
          rfEmitColor={isBuzzing ? DOC.crimson : DOC.amber}
          rfEmitIntensity={0.95}
        />

        {/* Realistic Modern Brushed-Aluminum Car Infotainment Stereo & Speaker Console */}
        <g transform="translate(86, 1052)">
          <rect x={6} y={10} width={908} height={316} rx={22} fill="rgba(0,0,0,0.62)" />
          <rect
            x={0}
            y={0}
            width={908}
            height={316}
            rx={22}
            fill="url(#v3CarBezel)"
            stroke="rgba(148, 163, 184, 0.35)"
            strokeWidth={2}
          />
          {/* Top metallic trim strip */}
          <line x1={28} y1={14} x2={880} y2={14} stroke="rgba(226, 232, 240, 0.25)" strokeWidth={1.5} />

          {/* Left: High-Contrast OLED Car Stereo Display & Audio Spectrum */}
          <g transform="translate(30, 34)">
            <rect
              x={0}
              y={0}
              width={488}
              height={248}
              rx={14}
              fill="#060A14"
              stroke="rgba(148, 163, 184, 0.28)"
              strokeWidth={1.6}
            />
            <text
              x={24}
              y={34}
              fill="#64748B"
              fontSize={16}
              fontWeight={700}
              fontFamily={DEFAULT_MONO_FAMILY}
              direction="ltr"
            >
              CAR AUDIO · AUX / FM RECEIVER
            </text>
            <text
              x={244}
              y={96}
              textAnchor="middle"
              fill={isBuzzing ? '#FF7875' : DOC.amberLight}
              fontSize={44}
              fontWeight={900}
              fontFamily={DEFAULT_MONO_FAMILY}
              direction="ltr"
            >
              {isBuzzing ? '!! STATIC !!' : 'FM 98.4 MHz'}
            </text>

            {/* Live Calibrated 14-Band Real-Time Audio Spectrum Bars */}
            {Array.from({ length: 14 }, (_, bar) => {
              const h = isBuzzing
                ? 24 + Math.abs(Math.sin(frame * 1.9 + bar * 1.4)) * 78
                : 12 + Math.abs(Math.sin(frame * 0.18 + bar * 0.7)) * 34;
              return (
                <rect
                  key={`v3eq-${bar}`}
                  x={32 + bar * 31}
                  y={222 - h}
                  width={20}
                  height={h}
                  rx={3}
                  fill={isBuzzing ? (bar % 3 === 0 ? DOC.amber : DOC.crimson) : DOC.sky}
                  opacity={0.9}
                />
              );
            })}
          </g>

          {/* Right: Realistic Acoustic Woofer Speaker Cone with Metallic Bezel */}
          <g transform={`translate(716, 158) scale(${1 + speakerVib * 0.009})`}>
            <circle cx={0} cy={0} r={126} fill="url(#v3SpeakerRim)" stroke="#475569" strokeWidth={2.5} />
            <circle cx={0} cy={0} r={108} fill="url(#v3Cone)" stroke="#1E293B" strokeWidth={2} />
            {/* Realistic speaker suspension ridges */}
            <circle cx={0} cy={0} r={86} fill="none" stroke="rgba(148,163,184,0.22)" strokeWidth={2} />
            <circle cx={0} cy={0} r={62} fill="none" stroke="rgba(148,163,184,0.18)" strokeWidth={1.6} />
            {/* Center dust cap with specular sheen */}
            <circle
              cx={0}
              cy={0}
              r={32 + speakerVib * 0.45}
              fill={isBuzzing ? '#7F1D1D' : '#1E293B'}
              stroke={isBuzzing ? DOC.crimson : '#64748B'}
              strokeWidth={2.5}
            />
            <ellipse cx={-10} cy={-10} rx={10} ry={6} fill="#FFFFFF" opacity={0.22} transform="rotate(-32 -10 -10)" />
          </g>
        </g>

        {/* Realistic Electromagnetic GSM Burst Arcs propagating from Phone Antenna to Speaker */}
        <g opacity={interpolate(frame, [26, 46], [0, 1], clampOpts)}>
          <path
            d="M 380 730 Q 610 660 778 1085"
            fill="none"
            stroke={isBuzzing ? DOC.crimson : DOC.amber}
            strokeWidth={2.5}
            strokeDasharray="10 10"
            strokeDashoffset={-frame * (isBuzzing ? 9 : 4.5)}
            opacity={0.75}
          />
          {[0, 1, 2].map((idx) => {
            const t = ((frame * (isBuzzing ? 0.085 : 0.04) + idx * 0.33) % 1 + 1) % 1;
            const px = (1 - t) * (1 - t) * 380 + 2 * (1 - t) * t * 610 + t * t * 778;
            const py = (1 - t) * (1 - t) * 730 + 2 * (1 - t) * t * 660 + t * t * 1085;
            return (
              <g key={`v3pkt-${idx}`} transform={`translate(${px}, ${py})`} opacity={Math.sin(t * Math.PI)}>
                <circle cx={0} cy={0} r={14} fill={isBuzzing ? DOC.crimson : DOC.amber} opacity={0.28} />
                <circle cx={0} cy={0} r={5.5} fill="#FFFFFF" />
              </g>
            );
          })}
        </g>

        {/* Beat 4 (00:19 - 00:21): Acoustic Interference Shockwaves & Clean Broadcast Sound Labels */}
        {isBuzzing ? (
          <g>
            <g transform="translate(802, 1210)">
              {[0, 1, 2].map((w) => {
                const p = ((buzzLocal * 0.08 + w * 0.33) % 1 + 1) % 1;
                const r = 135 + p * 235;
                return (
                  <path
                    key={`v3ac-${w}`}
                    d={`M ${-r * 0.68} ${-r * 0.72} A ${r} ${r} 0 0 1 ${r * 0.56} ${-r * 0.78}`}
                    fill="none"
                    stroke={w % 2 === 0 ? DOC.crimson : DOC.amber}
                    strokeWidth={5.5 * (1 - p * 0.35)}
                    strokeLinecap="round"
                    opacity={(1 - p) * 0.92}
                  />
                );
              })}
            </g>

            {/* Clean Glass Broadcast Audio-Buzz Callout */}
            <g transform={`translate(765, ${826 + Math.sin(frame * 1.4) * 6})`}>
              <rect
                x={-136}
                y={-52}
                width={272}
                height={104}
                rx={14}
                fill="rgba(8, 13, 23, 0.86)"
                stroke={DOC.crimson}
                strokeWidth={2.2}
              />
              <text
                x={0}
                y={-8}
                textAnchor="middle"
                fill={DOC.amberLight}
                fontSize={38}
                fontWeight={900}
                fontFamily={DEFAULT_FONT_FAMILY}
              >
                تق‌تق و وزوز!
              </text>
              <text
                x={0}
                y={30}
                textAnchor="middle"
                fill="#FCA5A5"
                fontSize={16}
                fontWeight={700}
                fontFamily={DEFAULT_MONO_FAMILY}
                direction="ltr"
              >
                217 Hz TDMA GSM BUZZ
              </text>
            </g>
          </g>
        ) : null}
      </svg>
    </DocumentaryStage>
  );
};

const CABIN_SEATS_X = [170, 318, 466, 614, 762, 910] as const;

/**
 * Scene 3 (00:21 - 00:33): Realistic Night Cockpit Landing Approach + Captain Headset Interference!
 * Uses the breathtaking painted night runway/cockpit plate + animated Captain portrait,
 * live VHF 118.40 MHz oscilloscope interference, ATC clash callout, and 6 cabin passenger RF emitters.
 */
const Scene3RealisticCockpit: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const landingStart = CUES.s3Landing - CUES.s3Start; // 210f
  const isLanding = frame >= landingStart;
  const landingLocal = Math.max(0, frame - landingStart);

  const { bursts, staticLevel } = computeCabinInterference(frame, 6);
  const landingT = isLanding
    ? interpolate(landingLocal, [0, 26], [0, 1], { ...clampOpts, easing: Easing.out(Easing.cubic) })
    : 0;

  const cameraScale = interpolate(frame, [0, 360], [1.0, 1.07], clampOpts);
  const bubbleSpring = isLanding
    ? spring({ frame: Math.max(0, landingLocal - 8), fps, config: { damping: 15, stiffness: 190 } })
    : 0;

  // Build real-time VHF radio waveform points (clean emerald ATC wave corrupted by crimson RF static spikes!)
  const wavePoints = Array.from({ length: 34 }, (_, idx) => {
    const wx = idx * 14;
    const baseAtc = Math.sin(frame * 0.35 + idx * 0.65) * 14;
    const spikeNoise =
      isLanding || staticLevel > 0.35
        ? Math.sin(frame * 2.7 + idx * 2.1) * (staticLevel * 32)
        : 0;
    return `${wx},${(baseAtc + spikeNoise).toFixed(1)}`;
  }).join(' ');

  return (
    <DocumentaryStage
      backdrop="cockpitRunway"
      frame={frame}
      cameraScale={cameraScale}
      shake={staticLevel * 3.2}
      bgDim={0.14}
    >
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        {/* Animated Emerald ATC Tower Signal Rings radiating directly from painted ATC tower (upper right) */}
        {isLanding ? (
          <g>
            {[0, 1, 2].map((arc) => {
              const p = ((frame * 0.055 + arc * 0.33) % 1 + 1) % 1;
              const r = 42 + p * 195;
              return (
                <path
                  key={`v3atc-${arc}`}
                  d={`M ${835 - r * 0.84} ${415 - r * 0.45} A ${r} ${r} 0 0 0 ${835 - r * 0.84} ${415 + r * 0.45}`}
                  fill="none"
                  stroke={DOC.emerald}
                  strokeWidth={4.5 * (1 - p * 0.4)}
                  strokeLinecap="round"
                  opacity={(1 - p * 0.78) * 0.9}
                />
              );
            })}

            {/* ATC Tower Label cleanly above painted tower roof */}
            <g transform="translate(838, 224)" opacity={landingT}>
              <rect
                x={-114}
                y={-24}
                width={228}
                height={44}
                rx={10}
                fill="rgba(8, 13, 23, 0.84)"
                stroke={DOC.emerald}
                strokeWidth={1.6}
              />
              <text
                x={0}
                y={7}
                textAnchor="middle"
                fill={DOC.emeraldLight}
                fontSize={24}
                fontWeight={900}
                fontFamily={DEFAULT_FONT_FAMILY}
              >
                برج مراقبت · ATC
              </text>
            </g>

            <g
              transform={`translate(455, ${432 + Math.sin(frame * 0.2) * 4}) scale(${bubbleSpring})`}
              opacity={landingT}
            >
              <path
                d="M -215 -46 C -215 -56 -206 -64 -196 -64 L 196 -64 C 206 -64 215 -56 215 -46 L 215 -14 L 248 -2 L 215 12 L 215 44 C 215 54 206 62 196 62 L -196 62 C -206 62 -215 54 -215 44 Z"
                fill="rgba(8, 13, 23, 0.9)"
                stroke={DOC.emerald}
                strokeWidth={2.2}
              />
              <text
                x={0}
                y={-14}
                textAnchor="middle"
                fill="#94A3B8"
                fontSize={15}
                fontWeight={700}
                fontFamily={DEFAULT_MONO_FAMILY}
                direction="ltr"
              >
                VHF 118.40 MHz · APPROACH CLEARANCE
              </text>
              <text
                x={0}
                y={30}
                textAnchor="middle"
                fontSize={32}
                fontWeight={900}
                fontFamily={DEFAULT_FONT_FAMILY}
                direction="rtl"
              >
                <tspan fill={DOC.emeraldLight}>بـ…ـند ۲۹… </tspan>
                <tspan fill="#FF7875">خششش!</tspan>
              </text>
            </g>
          </g>
        ) : null}

        {/* Realistic Captain Portrait Module + Live VHF Interference Oscilloscope */}
        <g transform="translate(88, 636)">
          {/* Frosted Glass Captain Frame */}
          <rect
            x={0}
            y={0}
            width={344}
            height={386}
            rx={18}
            fill="rgba(8, 13, 23, 0.84)"
            stroke={isLanding ? DOC.crimson : 'rgba(226, 232, 240, 0.25)'}
            strokeWidth={2}
          />
          <defs>
            <clipPath id="v3S3PilotClip">
              <rect x={8} y={8} width={328} height={370} rx={12} />
            </clipPath>
          </defs>
          <g clipPath="url(#v3S3PilotClip)">
            <rect x={8} y={8} width={328} height={370} fill="rgba(15, 23, 42, 0.65)" />
            <RealisticPilot
              x={172}
              y={238}
              scale={1.16}
              frame={frame}
              prefix="v3S3Cap"
              mood={isLanding ? 'stressed' : staticLevel > 0.35 ? 'strained' : 'focused'}
              shake={staticLevel * 3.4}
            />
          </g>
          {/* Captain status strip */}
          <rect x={18} y={18} width={156} height={32} rx={6} fill="rgba(8, 13, 23, 0.82)" />
          <text
            x={96}
            y={40}
            textAnchor="middle"
            fill={isLanding ? '#FF7875' : DOC.amberLight}
            fontSize={16}
            fontWeight={800}
            fontFamily={DEFAULT_MONO_FAMILY}
            direction="ltr"
          >
            {isLanding ? 'STATIC ALERT' : 'HEADSET · RX'}
          </text>
        </g>

        {/* Right Side: Live VHF Headset Audio Interference Oscilloscope */}
        <g transform="translate(454, 796)">
          <rect
            x={0}
            y={0}
            width={514}
            height={162}
            rx={16}
            fill="rgba(8, 13, 23, 0.86)"
            stroke={isLanding ? DOC.crimson : 'rgba(226, 232, 240, 0.25)'}
            strokeWidth={1.8}
          />
          <text
            x={22}
            y={32}
            fill="#94A3B8"
            fontSize={15}
            fontWeight={700}
            fontFamily={DEFAULT_MONO_FAMILY}
            direction="ltr"
          >
            HEADSET AUDIO · SNR
          </text>
          <text
            x={426}
            y={33}
            textAnchor="middle"
            fill={isLanding ? '#FF7875' : DOC.amberLight}
            fontSize={22}
            fontWeight={900}
            fontFamily={DEFAULT_FONT_FAMILY}
          >
            {isLanding ? 'پارازیت شدید!' : 'نویز رادیویی'}
          </text>

          {/* Center zero line + animated waveform */}
          <line x1={22} y1={98} x2={492} y2={98} stroke="rgba(148,163,184,0.22)" strokeWidth={1.5} />
          <g transform="translate(24, 98)">
            <polyline
              points={wavePoints}
              fill="none"
              stroke={isLanding ? DOC.crimson : DOC.amber}
              strokeWidth={3.5}
              strokeLinejoin="round"
            />
          </g>
        </g>

        {/* Bottom Translucent Cabin Cross-Section Strip: 6 Active Passenger Phones Emitting RF Pulses */}
        <g transform="translate(0, 0)">
          <rect
            x={76}
            y={1138}
            width={928}
            height={216}
            rx={18}
            fill="rgba(8, 13, 23, 0.84)"
            stroke="rgba(226, 232, 240, 0.22)"
            strokeWidth={1.6}
          />
          <text
            x={104}
            y={1172}
            fill="#94A3B8"
            fontSize={16}
            fontWeight={700}
            fontFamily={DEFAULT_MONO_FAMILY}
            direction="ltr"
          >
            PASSENGER CABIN · ACTIVE CELLULAR DEVICES
          </text>
          <text
            x={878}
            y={1172}
            textAnchor="middle"
            fill={DOC.amberLight}
            fontSize={22}
            fontWeight={800}
            fontFamily={DEFAULT_FONT_FAMILY}
          >
            ده‌ها گوشی روشن
          </text>

          {CABIN_SEATS_X.map((px, idx) => {
            const pulse = ((frame * 0.06 + idx * 0.19) % 1 + 1) % 1;
            return (
              <g key={`v3seat-${idx}`} transform={`translate(${px}, 1272)`}>
                {/* Realistic dark cabin seat silhouette */}
                <path
                  d="M -42 -48 C -42 -62 -26 -68 0 -68 C 26 -68 42 -62 42 -48 L 46 54 L -46 54 Z"
                  fill="#1E293B"
                  stroke="#334155"
                  strokeWidth={1.5}
                />
                <rect x={-26} y={-62} width={52} height={18} rx={4} fill="#334155" />
                {/* Realistic human passenger silhouette holding glowing phone */}
                <circle cx={-6} cy={-26} r={16} fill="#0F172A" stroke="#475569" strokeWidth={1.5} />
                <path d="M -32 48 C -30 4 18 4 22 48 Z" fill="#0F172A" stroke="#334155" strokeWidth={1.5} />
                {/* Bright glowing smartphone screen held up */}
                <rect x={14} y={-12} width={18} height={30} rx={3.5} fill="#020617" stroke="#94A3B8" strokeWidth={1.5} />
                <rect x={16.5} y={-9} width={13} height={24} rx={2} fill={DOC.sky} opacity={0.85} />
                {/* Expanding RF pulse arc */}
                <circle
                  cx={23}
                  cy={-16}
                  r={8 + pulse * 30}
                  fill="none"
                  stroke={DOC.crimson}
                  strokeWidth={2.2 * (1 - pulse)}
                  opacity={(1 - pulse) * 0.85}
                />
              </g>
            );
          })}
        </g>

        {/* Upward RF Static Energy Packets surging from Cabin Phones toward Captain's Headset */}
        {bursts.map((b) => {
          const tx = 260 + (b.id % 2 === 0 ? -52 : 52);
          const x = interpolate(b.progress, [0, 1], [b.sourceX, tx], clampOpts);
          const y = interpolate(b.progress, [0, 1], [1220, 860], clampOpts);
          const op = Math.sin(b.progress * Math.PI) * b.intensity;
          return (
            <g key={`v3rfu-${b.id}`} transform={`translate(${x}, ${y})`} opacity={op}>
              <circle cx={0} cy={0} r={12} fill={DOC.crimson} opacity={0.32} />
              <circle cx={0} cy={0} r={4.5} fill="#FCA5A5" />
            </g>
          );
        })}
      </svg>
    </DocumentaryStage>
  );
};

export const Act2Cockpit: React.FC = () => {
  const s2Dur = CUES.s3Start - CUES.s2Start;
  const s3Dur = CUES.s4Start - CUES.s3Start;

  return (
    <>
      <Sequence durationInFrames={s2Dur} name="V3-Scene2-RealisticCarStatic">
        <Scene2RealisticCarStatic />
      </Sequence>
      <Sequence from={s2Dur} durationInFrames={s3Dur} name="V3-Scene3-RealisticCockpit">
        <Scene3RealisticCockpit />
      </Sequence>
    </>
  );
};
