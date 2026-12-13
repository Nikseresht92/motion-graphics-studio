import React from 'react';
import { Easing, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_FONT_FAMILY, DEFAULT_MONO_FAMILY } from '../../../engine';
import { computeCabinInterference } from '../math';
import { PosterPhone, PosterPilot } from '../props/Characters';
import {
  ComicBurst,
  PRINT,
  PosterStage,
  PrintDefs,
  clampOpts,
  overlaySvgStyle,
} from '../props/Stage';
import { CUES } from '../timings';

/**
 * Scene 2 (00:12 - 00:21): Warm Retro 1980s Car Interior in Ligne-Claire Sunset Print!
 * Analog FM dial radio + slatted car speaker grille + cartoon phone in dash mount.
 */
const Scene2RetroCarRadio: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const buzzStart = CUES.s2Buzz - CUES.s2Start; // 210f
  const isBuzzing = frame >= buzzStart;
  const buzzLocal = Math.max(0, frame - buzzStart);

  const dollyT = interpolate(frame, [95, 165], [0, 1], {
    ...clampOpts,
    easing: Easing.inOut(Easing.cubic),
  });
  const cameraScale = isBuzzing
    ? 1.14 + Math.sin(buzzLocal * 0.42) * 0.015
    : interpolate(dollyT, [0, 1], [1.0, 1.12], clampOpts);
  // Subtle downward pan so 1·2·3 boarding strip stays cleanly inside dark car roof headliner above mirror!
  const cameraY = interpolate(dollyT, [0, 1], [0, 42], clampOpts);

  const phoneEnter = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 14, stiffness: 160 } });
  const phoneX = interpolate(phoneEnter, [0, 1], [-120, 316], clampOpts);
  const speakerPulse = isBuzzing ? Math.sin(frame * 2.2) * 12 : Math.sin(frame * 0.35) * 3;

  return (
    <PosterStage
      motif="sunsetPaper"
      frame={frame}
      cameraScale={cameraScale}
      cameraY={cameraY}
      shake={isBuzzing ? 5.8 : dollyT * 1.1}
    >
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        <PrintDefs prefix="airV2S2" />

        {/* Warm Vintage Sunset Sky + Sun Disc + Coastal Silhouette Hills + Perspective Highway */}
        <g>
          {/* Retro striped risograph setting sun */}
          <circle cx={540} cy={695} r={148} fill={PRINT.amber} stroke={PRINT.ink} strokeWidth={4.5} />
          <rect x={392} y={718} width={296} height={12} fill={PRINT.duskPeach} />
          <rect x={410} y={744} width={260} height={14} fill={PRINT.duskPeach} />
          <rect x={440} y={770} width={200} height={16} fill={PRINT.duskPeach} />

          {/* Inked silhouetted dusk hills */}
          <path
            d="M -40 770 Q 190 675 410 742 T 850 706 T 1120 755 L 1120 895 L -40 895 Z"
            fill={PRINT.cobalt}
            stroke={PRINT.ink}
            strokeWidth={4.5}
          />
          <path
            d="M -40 795 Q 300 742 580 784 T 1120 768 L 1120 895 L -40 895 Z"
            fill={PRINT.inkSoft}
            stroke={PRINT.ink}
            strokeWidth={4.5}
          />

          {/* Perspective desert-dusk highway */}
          <polygon points="486,772 594,772 820,925 260,925" fill={PRINT.ink} />
          <line x1={486} y1={772} x2={260} y2={925} stroke={PRINT.cream} strokeWidth={4} />
          <line x1={594} y1={772} x2={820} y2={925} stroke={PRINT.cream} strokeWidth={4} />
          <line
            x1={540}
            y1={778}
            x2={540}
            y2={918}
            stroke={PRINT.amber}
            strokeWidth={6}
            strokeDasharray="18 18"
            strokeDashoffset={-frame * 5.5}
          />

          {/* Vintage Tan Vinyl Car Headliner (gives 100% contrast for 1·2·3 light boarding strip!), A-Pillars & Rearview Mirror */}
          <path d="M -80 -180 L 1160 -180 L 1160 272 Q 540 242 -80 272 Z" fill="#DFCEB4" />
          <path d="M -80 258 Q 540 228 1160 258 L 1160 278 Q 540 248 -80 278 Z" fill={PRINT.ink} />
          <polygon points="-80,248 98,248 24,895 -80,895" fill={PRINT.ink} />
          <polygon points="1160,248 982,248 1056,895 1160,895" fill={PRINT.ink} />
          <rect x={530} y={258} width={20} height={80} fill={PRINT.ink} />
          <rect x={442} y={332} width={196} height={48} rx={16} fill={PRINT.paper} stroke={PRINT.ink} strokeWidth={6} />
          <rect x={458} y={344} width={164} height={24} rx={8} fill={PRINT.skyMid} stroke={PRINT.ink} strokeWidth={3} />
        </g>

        {/* Retro Mid-Century Tan & Charcoal Car Dashboard (Full-bleed past bottom of viewport) */}
        <g>
          <path
            d="M -40 894 Q 540 822 1120 894 L 1120 2020 L -40 2020 Z"
            fill={PRINT.paper}
            stroke={PRINT.ink}
            strokeWidth={6}
          />
          <path
            d="M -40 894 Q 540 822 1120 894 L 1120 936 Q 540 864 -40 936 Z"
            fill={PRINT.coralDusk}
            stroke={PRINT.ink}
            strokeWidth={4.5}
          />

          {/* Driver Steering Wheel Rim peeking left */}
          <circle cx={58} cy={1048} r={168} fill="none" stroke={PRINT.ink} strokeWidth={28} />
          <circle cx={58} cy={1048} r={168} fill="none" stroke={PRINT.amber} strokeWidth={6} />

          {/* Main Vintage Dashboard Console Bezel (clean clearance above bottom caption) */}
          <rect x={76} y={952} width={928} height={382} rx={28} fill={PRINT.ink} transform="translate(8, 8)" />
          <rect x={68} y={944} width={928} height={382} rx={28} fill={PRINT.cream} stroke={PRINT.ink} strokeWidth={6} />

          {/* Left Analog Chrome-Trimmed FM Stereo & Cassette Deck */}
          <g transform="translate(102, 980)">
            <rect x={0} y={0} width={452} height={314} rx={20} fill={PRINT.inkSoft} stroke={PRINT.ink} strokeWidth={5.5} />
            {/* Glowing Analog Frequency Dial Window */}
            <rect x={24} y={24} width={404} height={82} rx={12} fill={PRINT.nightDeep} stroke={PRINT.ink} strokeWidth={4.5} />
            <text
              x={226}
              y={78}
              textAnchor="middle"
              fill={isBuzzing ? '#FF7B73' : PRINT.amber}
              fontSize={36}
              fontWeight={800}
              fontFamily={DEFAULT_MONO_FAMILY}
              direction="ltr"
            >
              {isBuzzing ? '!! STATIC !!' : 'FM  98.4 MHz'}
            </text>

            {/* Analog Cassette Slot + EQ Bars */}
            <rect x={148} y={132} width={156} height={54} rx={8} fill={PRINT.ink} stroke={PRINT.paper} strokeWidth={3} />
            {[0, 1, 2, 3, 4, 5].map((bar) => {
              const h = isBuzzing
                ? 22 + Math.abs(Math.sin(frame * 1.6 + bar * 1.3)) * 56
                : 14 + Math.abs(Math.sin(frame * 0.16 + bar * 0.9)) * 34;
              return (
                <rect
                  key={`v2eq-${bar}`}
                  x={152 + bar * 25}
                  y={282 - h}
                  width={17}
                  height={h}
                  rx={4}
                  fill={isBuzzing ? PRINT.vermilion : PRINT.mint}
                  stroke={PRINT.ink}
                  strokeWidth={2.5}
                />
              );
            })}

            {/* Two tactile chrome rotary knobs */}
            <circle cx={78} cy={220} r={42} fill={PRINT.paper} stroke={PRINT.ink} strokeWidth={5} />
            <circle cx={78} cy={220} r={24} fill={PRINT.amber} stroke={PRINT.ink} strokeWidth={3.5} />
            <line x1={78} y1={220} x2={94} y2={204} stroke={PRINT.ink} strokeWidth={5} strokeLinecap="round" />

            <circle cx={374} cy={220} r={42} fill={PRINT.paper} stroke={PRINT.ink} strokeWidth={5} />
            <circle cx={374} cy={220} r={24} fill={PRINT.cobaltLight} stroke={PRINT.ink} strokeWidth={3.5} />
            <line x1={374} y1={220} x2={358} y2={204} stroke={PRINT.ink} strokeWidth={5} strokeLinecap="round" />
          </g>

          {/* Right Retro Inked Car Speaker Woofer */}
          <g transform={`translate(766, 1136) scale(${1 + speakerPulse * 0.011})`}>
            <circle cx={0} cy={0} r={162} fill={PRINT.ink} />
            <circle cx={0} cy={0} r={148} fill={PRINT.cobalt} stroke={PRINT.ink} strokeWidth={6} />
            <circle cx={0} cy={0} r={116} fill={PRINT.nightDeep} stroke={PRINT.ink} strokeWidth={5} />
            <circle cx={0} cy={0} r={82} fill={PRINT.inkSoft} stroke={PRINT.cream} strokeWidth={3.5} strokeDasharray="8 8" />
            <circle
              cx={0}
              cy={0}
              r={42 + speakerPulse * 0.55}
              fill={isBuzzing ? PRINT.vermilion : PRINT.amber}
              stroke={PRINT.ink}
              strokeWidth={5}
            />
            <circle cx={-12} cy={-12} r={11} fill="#FFFFFF" opacity={0.6} />
          </g>
        </g>

        {/* Grounded Rubberized Dashboard Phone Cradle */}
        <g transform={`translate(${phoneX}, 870)`}>
          <ellipse cx={0} cy={30} rx={116} ry={20} fill={PRINT.ink} opacity={0.35} />
          <rect x={-46} y={-22} width={92} height={48} rx={12} fill={PRINT.ink} />
          <rect x={-122} y={-14} width={244} height={30} rx={12} fill={PRINT.amber} stroke={PRINT.ink} strokeWidth={5} />
        </g>

        {/* Cartoon Phone Docked in Cradle */}
        <PosterPhone
          x={phoneX}
          y={674}
          scale={0.76}
          rotate={isBuzzing ? Math.sin(frame * 2.4) * 4.5 : -2 + dollyT * 1.5}
          frame={frame}
          mood={isBuzzing ? 'dizzy' : dollyT > 0.5 ? 'focused' : 'curious'}
          airplaneModeOn={false}
          antennaGlow
          antennaColor={isBuzzing ? PRINT.vermilion : PRINT.amber}
          showOffsetShadow={false}
          prefix="airV2S2"
        />

        {/* Foreground Cradle Grip Lip */}
        <g transform={`translate(${phoneX}, 868)`}>
          <rect x={-112} y={-8} width={224} height={24} rx={10} fill={PRINT.inkSoft} stroke={PRINT.ink} strokeWidth={4.5} />
        </g>

        {/* Inked Comic RF Bolts Leaping from Phone Antenna into Car Speaker */}
        <g opacity={interpolate(frame, [28, 46], [0, 1], clampOpts)}>
          {[0, 1, 2, 3].map((idx) => {
            const t = ((frame * (isBuzzing ? 0.095 : 0.045) + idx * 0.25) % 1 + 1) % 1;
            const px = interpolate(t, [0, 1], [376, 720], clampOpts);
            const py = interpolate(t, [0, 1], [592, 1020], clampOpts) - Math.sin(t * Math.PI) * 125;
            return (
              <g key={`v2gsm-${idx}`} transform={`translate(${px}, ${py})`} opacity={Math.sin(t * Math.PI)}>
                <circle cx={0} cy={0} r={20} fill={isBuzzing ? PRINT.vermilion : PRINT.amber} stroke={PRINT.ink} strokeWidth={3.5} />
                <path
                  d="M -10 -7 L 3 -2 L -4 4 L 10 10"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth={4.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            );
          })}
        </g>

        {/* Beat 4: Explosive Comic Soundwaves blasting DIRECTLY from Car Speaker Cone! */}
        {isBuzzing ? (
          <g>
            <ComicBurst x={766} y={1158} localFrame={buzzLocal} color={PRINT.vermilion} secondary={PRINT.amber} radius={215} />
            <g transform="translate(766, 1158)">
              {[0, 1, 2].map((w) => {
                const prog = ((buzzLocal * 0.085 + w * 0.33) % 1 + 1) % 1;
                const r = 165 + prog * 220;
                const jitter = Math.sin(frame * 2.4 + w * 2) * 8;
                return (
                  <path
                    key={`v2bz-${w}`}
                    d={`M ${-r * 0.7} ${-r * 0.68} L ${-r * 0.4} ${-r * 0.94 + jitter} L ${-r * 0.14} ${-r * 0.86 - jitter} L ${r * 0.14} ${-r * 1.02 + jitter} L ${r * 0.44} ${-r * 0.84 - jitter} L ${r * 0.7} ${-r * 0.64}`}
                    fill="none"
                    stroke={w % 2 === 0 ? PRINT.vermilion : PRINT.ink}
                    strokeWidth={8.5 * (1 - prog * 0.3)}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity={(1 - prog) * 0.94}
                  />
                );
              })}
            </g>

            {/* Bold Comic-Book Onomatopoeia Burst Stickers cleanly right of RF flight path */}
            <g transform={`translate(812, ${732 + Math.sin(frame * 1.6) * 10}) rotate(7)`}>
              <text
                x={5}
                y={5}
                textAnchor="middle"
                fill={PRINT.ink}
                fontSize={74}
                fontWeight={900}
                fontFamily={DEFAULT_FONT_FAMILY}
              >
                تق‌تق!
              </text>
              <text
                x={0}
                y={0}
                textAnchor="middle"
                fill={PRINT.amber}
                stroke={PRINT.ink}
                strokeWidth={7}
                paintOrder="stroke"
                fontSize={74}
                fontWeight={900}
                fontFamily={DEFAULT_FONT_FAMILY}
              >
                تق‌تق!
              </text>
            </g>
            <g transform={`translate(842, ${834 + Math.cos(frame * 1.8) * 9}) rotate(-6)`}>
              <text
                x={5}
                y={5}
                textAnchor="middle"
                fill={PRINT.ink}
                fontSize={62}
                fontWeight={900}
                fontFamily={DEFAULT_FONT_FAMILY}
              >
                وززز!
              </text>
              <text
                x={0}
                y={0}
                textAnchor="middle"
                fill={PRINT.vermilion}
                stroke={PRINT.ink}
                strokeWidth={6.5}
                paintOrder="stroke"
                fontSize={62}
                fontWeight={900}
                fontFamily={DEFAULT_FONT_FAMILY}
              >
                وززز!
              </text>
            </g>
          </g>
        ) : null}
      </svg>
    </PosterStage>
  );
};

const COMIC_PASSENGERS = [
  { x: 162, shirt: PRINT.skyMid, hair: PRINT.ink, style: 'swoop', glasses: false, phase: 0.4 },
  { x: 314, shirt: PRINT.mint, hair: '#78350F', style: 'bob', glasses: true, phase: 1.5 },
  { x: 466, shirt: PRINT.amber, hair: PRINT.ink, style: 'cap', glasses: false, phase: 2.6 },
  { x: 618, shirt: PRINT.vermilion, hair: '#9A3412', style: 'bun', glasses: true, phase: 0.9 },
  { x: 770, shirt: PRINT.cobaltLight, hair: PRINT.ink, style: 'curly', glasses: false, phase: 3.4 },
  { x: 920, shirt: PRINT.coralDusk, hair: '#78350F', style: 'bob', glasses: false, phase: 4.5 },
] as const;

/**
 * Scene 3 (00:21 - 00:33): High-Contrast Night Inked Graphic-Novel Split!
 * Top panel: Panoramic cockpit, illuminated perspective runway, emerald ATC clash bubble & full glass avionics.
 * Bottom panel: Crisp cream-bordered comic strip of 6 inked cabin passengers blasting RF static upward.
 */
const Scene3NightCockpit: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const midPushStart = 102;
  const landingStart = CUES.s3Landing - CUES.s3Start; // 210f
  const isLanding = frame >= landingStart;
  const landingLocal = Math.max(0, frame - landingStart);

  const { bursts, staticLevel } = computeCabinInterference(frame, 6);

  const headsetZoomT = interpolate(frame, [midPushStart, midPushStart + 30], [0, 1], {
    ...clampOpts,
    easing: Easing.inOut(Easing.cubic),
  });
  const landingT = isLanding
    ? interpolate(landingLocal, [0, 28], [0, 1], { ...clampOpts, easing: Easing.out(Easing.cubic) })
    : 0;

  const cameraScale = 1.0 + headsetZoomT * 0.12 - landingT * 0.04;
  const cameraY = headsetZoomT * 48 + landingT * 46;

  const clashCycle = ((landingLocal * 0.045) % 1 + 1) % 1;
  const atcWaveX = interpolate(clashCycle, [0, 0.65], [760, 646], clampOpts);
  const atcWaveY = interpolate(clashCycle, [0, 0.65], [470, 608], clampOpts);
  const bubbleSpring = isLanding
    ? spring({ frame: Math.max(0, landingLocal - 10), fps, config: { damping: 13, stiffness: 200 } })
    : 0;

  return (
    <PosterStage
      motif="nightCockpit"
      frame={frame}
      cameraScale={cameraScale}
      cameraY={cameraY}
      shake={staticLevel * 4.2}
    >
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        <PrintDefs prefix="airV2S3" />

        {/* Inked Panoramic Cockpit Windshield Frame */}
        <g>
          <path
            d="M 46 592 C 62 318 260 248 540 248 C 820 248 1018 318 1034 592 L 1034 926 L 46 926 Z"
            fill={PRINT.nightMid}
            stroke={PRINT.cream}
            strokeWidth={4}
            strokeOpacity={0.35}
          />
          <path
            d="M 88 576 C 104 366 280 296 540 296 C 800 296 976 366 992 576 L 992 672 L 88 672 Z"
            fill="#0B101D"
            stroke={PRINT.ink}
            strokeWidth={6}
          />

          {/* Crisp Perspective Night Runway + Threshold Piano Keys + ATC Tower */}
          <g opacity={0.55 + landingT * 0.45}>
            <rect x={88} y={562} width={904} height={110} fill="#121C36" />
            <line x1={88} y1={562} x2={992} y2={562} stroke={PRINT.skyMid} strokeWidth={2.5} opacity={0.4} />
            <polygon points="494,562 586,562 778,672 302,672" fill="#212E4D" stroke={PRINT.cream} strokeWidth={3} strokeOpacity={0.6} />
            {[-94, -60, -28, 28, 60, 94].map((tx, idx) => (
              <polygon
                key={`v2pk-${idx}`}
                points={`${540 + tx * 0.85},644 ${540 + tx * 0.85 + 14},644 ${540 + tx},666 ${540 + tx - 14},666`}
                fill={PRINT.cream}
                opacity={0.7}
              />
            ))}
            {[0, 1, 2, 3, 4].map((row) => {
              const p = ((row * 0.22 + frame * 0.022) % 1 + 1) % 1;
              const y = 568 + p * 98;
              const spread = 46 + p * 168;
              const r = 3.2 + p * 5;
              return (
                <g key={`v2rw-${row}`}>
                  <circle cx={540 - spread} cy={y} r={r * 2} fill={PRINT.amber} opacity={0.22} />
                  <circle cx={540 + spread} cy={y} r={r * 2} fill={PRINT.amber} opacity={0.22} />
                  <circle cx={540 - spread} cy={y} r={r} fill={PRINT.amberSoft} />
                  <circle cx={540 + spread} cy={y} r={r} fill={PRINT.amberSoft} />
                  <rect x={537} y={y - 2} width={6} height={9 + p * 9} rx={3} fill={PRINT.cream} />
                </g>
              );
            })}

            {/* Inked Mid-Century ATC Control Tower */}
            <g transform="translate(792, 558)">
              <rect x={-16} y={-88} width={32} height={96} fill={PRINT.paper} stroke={PRINT.ink} strokeWidth={4} />
              <polygon points="-42,-88 42,-88 54,-128 -54,-128" fill={PRINT.cobalt} stroke={PRINT.ink} strokeWidth={4.5} strokeLinejoin="round" />
              <polygon points="-38,-96 38,-96 46,-120 -46,-120" fill={PRINT.mint} />
              <rect x={-56} y={-136} width={112} height={10} rx={4} fill={PRINT.cream} stroke={PRINT.ink} strokeWidth={3.5} />
              <line x1={0} y1={-136} x2={0} y2={-162} stroke={PRINT.cream} strokeWidth={4} />
              <circle cx={0} cy={-164} r={6.5} fill={PRINT.mint} stroke={PRINT.ink} strokeWidth={3} />

              {isLanding
                ? [0, 1, 2].map((arcIdx) => {
                    const prog = ((frame * 0.06 + arcIdx * 0.33) % 1 + 1) % 1;
                    const r = 34 + prog * 180;
                    return (
                      <path
                        key={`v2atc-${arcIdx}`}
                        d={`M ${-r * 0.85} ${-108 - r * 0.45} A ${r} ${r} 0 0 0 ${-r * 0.85} ${-108 + r * 0.45}`}
                        fill="none"
                        stroke={PRINT.mint}
                        strokeWidth={7 * (1 - prog * 0.4)}
                        strokeLinecap="round"
                        opacity={(1 - prog * 0.78) * 0.96}
                      />
                    );
                  })
                : null}
            </g>

            {isLanding ? (
              <text
                x={792}
                y={374}
                textAnchor="middle"
                fill={PRINT.mintSoft}
                fontSize={32}
                fontWeight={900}
                fontFamily={DEFAULT_FONT_FAMILY}
                opacity={landingT}
              >
                برج مراقبت
              </text>
            ) : null}
          </g>

          {/* Center windshield mullion */}
          <rect x={532} y={294} width={16} height={378} fill={PRINT.inkSoft} stroke={PRINT.ink} strokeWidth={3} />
        </g>

        {/* Hero Inked Cartoon Captain */}
        <PosterPilot
          x={472}
          y={758}
          scale={1.08}
          frame={frame}
          mood={isLanding ? 'panicked' : staticLevel > 0.3 ? 'annoyed' : 'focused'}
          staticShake={staticLevel * 5.4}
        />

        {/* Rich Inked Glass-Cockpit Avionics Glare Shield */}
        <g>
          <path d="M -40 918 Q 540 882 1120 918 L 1120 1030 L -40 1030 Z" fill={PRINT.ink} />
          <path d="M -40 918 Q 540 882 1120 918 L 1120 930 Q 540 894 -40 930 Z" fill={PRINT.cobalt} />

          {/* PFD */}
          <g transform="translate(86, 934)">
            <rect x={0} y={0} width={156} height={78} rx={10} fill={PRINT.nightMid} stroke={PRINT.cream} strokeWidth={3} strokeOpacity={0.7} />
            <clipPath id="airV2S3Pfd">
              <rect x={8} y={8} width={140} height={62} rx={6} />
            </clipPath>
            <g clipPath="url(#airV2S3Pfd)">
              <rect x={8} y={8} width={140} height={31} fill={PRINT.skyDeep} />
              <rect x={8} y={39} width={140} height={31} fill="#B45309" />
              <line x1={14} y1={39} x2={142} y2={39} stroke={PRINT.cream} strokeWidth={2.5} />
              <path d="M 52 39 L 68 39 L 74 45 L 82 45 L 88 39 L 104 39" fill="none" stroke={PRINT.amber} strokeWidth={4} strokeLinecap="round" />
            </g>
          </g>

          {/* Radar */}
          <g transform="translate(268, 934)">
            <rect x={0} y={0} width={144} height={78} rx={10} fill="#09101E" stroke={PRINT.cream} strokeWidth={3} strokeOpacity={0.7} />
            <path d="M 32 68 A 42 42 0 0 1 112 68" fill="none" stroke={PRINT.mint} strokeWidth={2.2} strokeDasharray="5 5" />
            <path d="M 50 68 A 24 24 0 0 1 94 68" fill="none" stroke={PRINT.mint} strokeWidth={2} />
            <polygon points="72,46 64,60 80,60" fill={PRINT.amber} />
          </g>

          {/* Master Warning LEDs & Dual Throttle */}
          <g transform="translate(468, 928)">
            <rect x={0} y={4} width={144} height={82} rx={10} fill={PRINT.nightMid} stroke={PRINT.cream} strokeWidth={2.5} strokeOpacity={0.6} />
            <rect x={14} y={14} width={22} height={11} rx={3} fill={isLanding ? PRINT.vermilion : PRINT.amber} />
            <rect x={44} y={14} width={22} height={11} rx={3} fill={PRINT.mint} />
            <rect x={78} y={14} width={22} height={11} rx={3} fill={PRINT.skyMid} />
            <rect x={108} y={14} width={22} height={11} rx={3} fill={staticLevel > 0.35 ? PRINT.vermilion : '#475569'} />
            <rect x={44} y={34} width={10} height={42} rx={4} fill={PRINT.ink} />
            <rect x={90} y={34} width={10} height={42} rx={4} fill={PRINT.ink} />
            <rect x={34} y={42} width={30} height={14} rx={5} fill={PRINT.cream} stroke={PRINT.ink} strokeWidth={3} />
            <rect x={80} y={42} width={30} height={14} rx={5} fill={PRINT.cream} stroke={PRINT.ink} strokeWidth={3} />
          </g>

          {/* VHF Radio Interference Monitor */}
          <g transform="translate(668, 934)">
            <rect x={0} y={0} width={144} height={78} rx={10} fill="#09101E" stroke={PRINT.cream} strokeWidth={3} strokeOpacity={0.7} />
            {[0, 1, 2, 3, 4, 5, 6].map((b) => {
              const bh = 12 + Math.abs(Math.sin(frame * 0.9 + b * 1.1)) * (18 + staticLevel * 34);
              return (
                <rect
                  key={`v2ccom-${b}`}
                  x={16 + b * 17}
                  y={66 - bh}
                  width={11}
                  height={bh}
                  rx={3}
                  fill={isLanding || staticLevel > 0.45 ? PRINT.vermilion : PRINT.mint}
                />
              );
            })}
          </g>

          {/* Altimeter */}
          <g transform="translate(888, 973)">
            <circle cx={0} cy={0} r={37} fill="#09101E" stroke={PRINT.cream} strokeWidth={3.5} strokeOpacity={0.8} />
            <line x1={0} y1={0} x2={16} y2={-15} stroke={PRINT.mint} strokeWidth={4} strokeLinecap="round" />
            <line x1={0} y1={0} x2={-12} y2={-8} stroke={PRINT.amber} strokeWidth={3.5} strokeLinecap="round" />
            <circle cx={0} cy={0} r={4.5} fill={PRINT.cream} />
          </g>
        </g>

        {/* Surround Headset Static Waves */}
        <g transform="translate(290, 745)">
          <path
            d={`M -110 0 L -82 ${-28 * staticLevel} L -54 ${26 * staticLevel} L -26 ${-36 * staticLevel} L 2 ${24 * staticLevel} L 30 ${-26 * staticLevel} L 54 0`}
            fill="none"
            stroke={PRINT.vermilion}
            strokeWidth={6.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.55 + staticLevel * 0.45}
          />
          {isLanding ? (
            <text
              x={-34}
              y={-42}
              textAnchor="middle"
              fill="#FF9A94"
              stroke={PRINT.ink}
              strokeWidth={5}
              paintOrder="stroke"
              fontSize={34}
              fontWeight={900}
              fontFamily={DEFAULT_FONT_FAMILY}
            >
              پارازیت!
            </text>
          ) : null}
        </g>
        <g transform="translate(668, 745)">
          <path
            d={`M -54 0 L -28 ${-24 * staticLevel} L 0 ${28 * staticLevel} L 28 ${-32 * staticLevel} L 56 ${22 * staticLevel} L 84 ${-20 * staticLevel} L 110 0`}
            fill="none"
            stroke={isLanding ? PRINT.amber : PRINT.vermilion}
            strokeWidth={6.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.55 + staticLevel * 0.45}
          />
        </g>

        {/* Beat 6: Comic ATC Radio Speech Bubble + Mid-Air Collision Star */}
        {isLanding ? (
          <g>
            <g transform={`translate(${atcWaveX}, ${atcWaveY})`}>
              <circle cx={0} cy={0} r={22} fill={PRINT.mint} stroke={PRINT.ink} strokeWidth={4} />
              <path d="M -12 0 Q -6 -10 0 0 T 12 0" fill="none" stroke="#FFFFFF" strokeWidth={4.5} strokeLinecap="round" />
            </g>

            <g transform={`translate(646, 610) rotate(${Math.sin(frame * 1.4) * 12})`}>
              <polygon
                points="0,-38 11,-14 36,-18 17,2 34,24 8,14 -8,36 -12,10 -36,12 -16,-6 -28,-30 -4,-15"
                fill={PRINT.vermilion}
                stroke={PRINT.ink}
                strokeWidth={4}
              />
              <polygon
                points="0,-20 7,-8 20,-10 10,2 18,14 5,8 -5,19 -7,6 -20,7 -10,-4 -15,-16 -2,-9"
                fill={PRINT.amber}
              />
            </g>

            <g transform={`translate(518, ${478 + Math.sin(frame * 0.25) * 5}) scale(${bubbleSpring})`} opacity={landingT}>
              <path
                d="M -184 -46 C -184 -58 -174 -68 -162 -68 L 162 -68 C 174 -68 184 -58 184 -46 L 184 -24 L 222 -14 L 184 8 L 184 22 C 184 34 174 44 162 44 L -162 44 C -174 44 -184 34 -184 22 Z"
                fill={PRINT.cream}
                stroke={PRINT.ink}
                strokeWidth={6}
                strokeLinejoin="round"
              />
              <text
                x={0}
                y={-2}
                textAnchor="middle"
                fill={PRINT.ink}
                fontSize={31}
                fontWeight={900}
                fontFamily={DEFAULT_FONT_FAMILY}
                direction="rtl"
              >
                <tspan fill={PRINT.mint}>بـ…ـند ۲۹… </tspan>
                <tspan fill={PRINT.vermilion}>خششش!</tspan>
              </text>
            </g>
          </g>
        ) : null}

        {/* Bottom Graphic-Novel Cabin Strip Panel (6 Lively Inked Passengers in Connected Airline Seats) */}
        <g opacity={1 - landingT * 0.35}>
          <rect x={-40} y={1030} width={1160} height={940} fill="#141D33" />
          {/* Crisp cream editorial panel gutter bar */}
          <rect x={-40} y={1028} width={1160} height={8} fill={PRINT.cream} opacity={0.85} />

          {/* Continuous connected cabin seat bench rail */}
          <rect x={78} y={1204} width={924} height={64} rx={18} fill={PRINT.cobalt} stroke={PRINT.ink} strokeWidth={5} />
          <line x1={82} y1={1268} x2={998} y2={1268} stroke={PRINT.cream} strokeWidth={4} opacity={0.35} />

          {COMIC_PASSENGERS.map((p, idx) => {
            const bob = Math.sin(frame * 0.14 + p.phase) * 3;
            const wp = ((frame * 0.055 + idx * 0.18) % 1 + 1) % 1;
            return (
              <g key={`v2pax-${idx}`} transform={`translate(${p.x}, ${1232 + bob})`}>
                {/* Inked seatback + cream headrest cloth */}
                <path
                  d="M -52 -78 C -52 -94 -34 -102 0 -102 C 34 -102 52 -94 52 -78 L 56 16 L -56 16 Z"
                  fill={PRINT.cobalt}
                  stroke={PRINT.ink}
                  strokeWidth={5}
                />
                <rect x={-30} y={-96} width={60} height={24} rx={6} fill={PRINT.cream} stroke={PRINT.ink} strokeWidth={3} />
                {/* Shoulders */}
                <path d="M -36 16 C -36 -16 36 -16 36 16 Z" fill={p.shirt} stroke={PRINT.ink} strokeWidth={4.5} />
                {/* Round inked head */}
                <circle cx={0} cy={-44} r={24} fill="#F9CEAE" stroke={PRINT.ink} strokeWidth={4.5} />
                {/* Hair */}
                {p.style === 'curly' ? (
                  <g fill={p.hair} stroke={PRINT.ink} strokeWidth={3}>
                    <circle cx={-14} cy={-64} r={10} />
                    <circle cx={0} cy={-68} r={11} />
                    <circle cx={14} cy={-64} r={10} />
                  </g>
                ) : p.style === 'cap' ? (
                  <g>
                    <path d="M -24 -52 C -20 -74 20 -74 24 -52 Z" fill={PRINT.vermilion} stroke={PRINT.ink} strokeWidth={4} />
                    <rect x={-26} y={-54} width={54} height={7} rx={3.5} fill={PRINT.ink} />
                  </g>
                ) : (
                  <path d="M -24 -50 C -18 -72 18 -72 24 -50 Q 0 -60 -24 -50 Z" fill={p.hair} stroke={PRINT.ink} strokeWidth={3.5} />
                )}
                {/* Cute eyes & tiny smile */}
                <circle cx={-6} cy={-44} r={3.5} fill={PRINT.ink} />
                <circle cx={9} cy={-44} r={3.5} fill={PRINT.ink} />
                <path d="M -5 -34 Q 1 -29 7 -34" fill="none" stroke={PRINT.ink} strokeWidth={2.8} strokeLinecap="round" />
                {p.glasses ? (
                  <g fill="none" stroke={PRINT.ink} strokeWidth={2.5}>
                    <circle cx={-6} cy={-44} r={7} />
                    <circle cx={9} cy={-44} r={7} />
                  </g>
                ) : null}

                {/* Glowing phone + vermilion dashed RF ring */}
                <rect x={18} y={-30} width={22} height={36} rx={5} fill={PRINT.ink} stroke={PRINT.cream} strokeWidth={2.5} />
                <rect x={22} y={-25} width={14} height={24} rx={2} fill={PRINT.skyMid} />
                <circle
                  cx={29}
                  cy={-38}
                  r={10 + wp * 38}
                  fill="none"
                  stroke={PRINT.amber}
                  strokeWidth={3.5 * (1 - wp)}
                  strokeDasharray="6 5"
                  opacity={(1 - wp) * 0.9}
                />
              </g>
            );
          })}
        </g>

        {/* Vermilion RF Lightning Bolts surging up from passengers to pilot */}
        {bursts.map((b) => {
          const tx = 472 + (b.id % 2 === 0 ? -82 : 82);
          const x = interpolate(b.progress, [0, 1], [b.sourceX, tx], clampOpts);
          const y = interpolate(b.progress, [0, 1], [b.sourceY - 40, 755], clampOpts);
          const op = Math.sin(b.progress * Math.PI) * b.intensity;
          return (
            <g key={`v2rfb-${b.id}`} transform={`translate(${x}, ${y})`} opacity={op}>
              <circle cx={0} cy={0} r={18} fill={PRINT.vermilion} stroke={PRINT.ink} strokeWidth={3.5} />
              <path d="M -8 -10 L 4 -2 L -4 3 L 8 11" fill="none" stroke={PRINT.amberSoft} strokeWidth={4} strokeLinecap="round" />
            </g>
          );
        })}

        {isLanding ? (
          <ComicBurst x={646} y={610} localFrame={landingLocal - 10} color={PRINT.vermilion} secondary={PRINT.mint} radius={130} />
        ) : null}
      </svg>
    </PosterStage>
  );
};

export const Act2Cockpit: React.FC = () => {
  const s2Dur = CUES.s3Start - CUES.s2Start;
  const s3Dur = CUES.s4Start - CUES.s3Start;

  return (
    <>
      <Sequence durationInFrames={s2Dur} name="V2-Scene2-RetroCarRadio">
        <Scene2RetroCarRadio />
      </Sequence>
      <Sequence from={s2Dur} durationInFrames={s3Dur} name="V2-Scene3-NightCockpit">
        <Scene3NightCockpit />
      </Sequence>
    </>
  );
};
