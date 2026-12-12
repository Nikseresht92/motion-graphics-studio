import React from 'react';
import { Easing, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_FONT_FAMILY, DEFAULT_MONO_FAMILY } from '../../../engine';
import { computeCabinInterference } from '../math';
import { KurzgesagtPhone, KurzgesagtPilot } from '../props/Characters';
import {
  AirplaneWorldStage,
  KurzgesagtAirDefs,
  PopBurst,
  clampOpts,
  overlaySvgStyle,
} from '../props/World';
import { CUES } from '../timings';

/**
 * Scene 2 (00:12 - 00:21): Retro-Modern Car Dashboard -> Dynamic Push-In -> GSM Buzz Eruption.
 */
const Scene2CarSpeaker: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const buzzStart = CUES.s2Buzz - CUES.s2Start; // 210f
  const isBuzzing = frame >= buzzStart;
  const buzzLocal = Math.max(0, frame - buzzStart);

  // Two-gear dynamic pacing across the 7s setup (establishing -> dolly zoom-in onto phone + speaker!)
  const dollyT = interpolate(frame, [95, 165], [0, 1], {
    ...clampOpts,
    easing: Easing.inOut(Easing.cubic),
  });
  const cameraScale = isBuzzing
    ? 1.15 + Math.sin(buzzLocal * 0.4) * 0.014
    : interpolate(dollyT, [0, 1], [1.0, 1.13], clampOpts);
  const cameraY = interpolate(dollyT, [0, 1], [0, 44], clampOpts);

  const phoneEnter = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 15, stiffness: 155 } });
  const phoneX = interpolate(phoneEnter, [0, 1], [-120, 325], clampOpts);

  const speakerPulse = isBuzzing
    ? Math.sin(frame * 2.1) * 14
    : Math.sin(frame * 0.35) * (2.5 + dollyT * 3.5);
  const shake = isBuzzing ? 6.2 : dollyT * 1.2;

  return (
    <AirplaneWorldStage
      motif="dashboardDusk"
      frame={frame}
      cameraScale={cameraScale}
      cameraY={cameraY}
      shake={shake}
      haloY={640}
    >
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        <KurzgesagtAirDefs prefix="airS2" />

        {/* Sculpted Car Interior Windshield + Dusk Highway Horizon */}
        <g>
          {/* Warm sunset twilight glow behind distant mountain silhouette */}
          <ellipse cx={540} cy={765} rx={340} ry={175} fill="#FB923C" opacity={0.22} />
          <ellipse cx={540} cy={765} rx={210} ry={115} fill="#FDE047" opacity={0.18} />
          <path
            d="M -40 765 Q 180 680 390 740 T 820 710 T 1120 755 L 1120 885 L -40 885 Z"
            fill="#2B144A"
          />
          <path
            d="M -40 788 Q 290 735 560 778 T 1120 760 L 1120 890 L -40 890 Z"
            fill="#1D0E38"
          />
          {/* Perspective dusk highway vanishing smoothly to horizon */}
          <polygon points="486,770 594,770 810,930 270,930" fill="#170C30" />
          <line x1={486} y1={770} x2={270} y2={930} stroke="#6D28D9" strokeWidth={4} opacity={0.45} />
          <line x1={594} y1={770} x2={810} y2={930} stroke="#6D28D9" strokeWidth={4} opacity={0.45} />
          <line
            x1={540}
            y1={776}
            x2={540}
            y2={920}
            stroke="#FDE047"
            strokeWidth={5.5}
            strokeDasharray="18 18"
            strokeDashoffset={-frame * 5.5}
            opacity={0.85}
          />

          {/* Passing warm roadside streetlights on right */}
          {[0, 1, 2].map((l) => {
            const p = ((frame * 0.035 + l * 0.33) % 1 + 1) % 1;
            const lx = 610 + p * 310;
            const ly = 758 + p * 85;
            return (
              <g key={`sl-${l}`} opacity={Math.sin(p * Math.PI) * 0.78}>
                <circle cx={lx} cy={ly} r={6 + p * 12} fill="#FDE047" opacity={0.32} />
                <circle cx={lx} cy={ly} r={3 + p * 4} fill="#FEF9C3" />
              </g>
            );
          })}

          {/* Car Windshield A-Pillars & Overhead Rearview Mirror (clears 1·2·3 notch at every zoom) */}
          <path d="M -80 -180 L 1160 -180 L 1160 278 Q 540 248 -80 278 Z" fill="#120B2B" />
          <polygon points="-80,248 102,248 28,890 -80,890" fill="#120B2B" />
          <polygon points="1160,248 978,248 1052,890 1160,890" fill="#120B2B" />
          <rect x={530} y={258} width={20} height={82} fill="#0B071F" />
          <rect x={445} y={332} width={190} height={46} rx={18} fill="#1E1547" stroke="#0B071F" strokeWidth={8} />
          <rect x={460} y={344} width={160} height={22} rx={9} fill="#3B1D63" opacity={0.65} />
        </g>

        {/* Sculpted Full-Bleed Car Dashboard extending cleanly all the way past bottom of frame */}
        <g>
          {/* Upper curved dashboard cowl */}
          <path d="M -40 895 Q 540 822 1120 895 L 1120 2020 L -40 2020 Z" fill="#211442" />
          <path d="M -40 895 Q 540 822 1120 895 L 1120 928 Q 540 855 -40 928 Z" fill="#4C2D82" opacity={0.72} />

          {/* Subtle Driver Steering Wheel Rim peeking on far left for instant car recognition */}
          <g opacity={0.85}>
            <circle cx={62} cy={1045} r={168} fill="none" stroke="#110A29" strokeWidth={28} />
            <circle cx={62} cy={1045} r={168} fill="none" stroke="#312061" strokeWidth={6} opacity={0.6} />
          </g>

          {/* Center Dashboard Fascia Panel */}
          <rect x={68} y={962} width={944} height={420} rx={36} fill="#150C32" />
          <rect x={68} y={962} width={944} height={16} rx={8} fill="#312061" opacity={0.65} />
          {/* Lower console trim shelf extending behind captions */}
          <rect x={140} y={1402} width={800} height={580} rx={32} fill="#11092A" opacity={0.7} />

          {/* Left Car Stereo Deck */}
          <g transform="translate(104, 1022)">
            <rect x={0} y={0} width={442} height={275} rx={24} fill="#1E1547" />
            <rect x={26} y={26} width={390} height={74} rx={12} fill="#0C0A24" />
            <text
              x={221}
              y={74}
              textAnchor="middle"
              fill={isBuzzing ? '#FB7185' : '#FACC15'}
              fontSize={36}
              fontWeight={800}
              fontFamily={DEFAULT_MONO_FAMILY}
              direction="ltr"
            >
              {isBuzzing ? '!! STATIC !!' : 'FM  98.4 MHz'}
            </text>
            <circle cx={86} cy={190} r={44} fill="#110B2E" stroke="#6366F1" strokeWidth={5} />
            <circle cx={86} cy={190} r={24} fill="#312E81" />
            <line x1={86} y1={190} x2={104} y2={174} stroke="#FACC15" strokeWidth={5} strokeLinecap="round" />

            <circle cx={356} cy={190} r={44} fill="#110B2E" stroke="#6366F1" strokeWidth={5} />
            <circle cx={356} cy={190} r={24} fill="#312E81" />
            <line x1={356} y1={190} x2={338} y2={172} stroke="#38BDF8" strokeWidth={5} strokeLinecap="round" />

            {[0, 1, 2, 3, 4, 5].map((bar) => {
              const h = isBuzzing
                ? 28 + Math.abs(Math.sin(frame * 1.6 + bar * 1.3)) * 72
                : 18 + Math.abs(Math.sin(frame * 0.16 + bar * 0.9)) * 44;
              return (
                <rect
                  key={`eq-${bar}`}
                  x={152 + bar * 24}
                  y={230 - h}
                  width={16}
                  height={h}
                  rx={5}
                  fill={isBuzzing ? '#FB7185' : '#38BDF8'}
                />
              );
            })}
          </g>

          {/* Right Sculpted Car Speaker Woofer Cone */}
          <g transform={`translate(768, 1158) scale(${1 + speakerPulse * 0.01})`}>
            <circle cx={0} cy={0} r={168} fill="#100A2B" />
            <circle cx={0} cy={0} r={154} fill="#251A54" stroke="#4F46E5" strokeWidth={6} />
            <circle cx={0} cy={0} r={126} fill="#18103D" stroke="#312E81" strokeWidth={10} />
            <circle cx={0} cy={0} r={86} fill="#2E2269" />
            <circle cx={0} cy={0} r={44 + speakerPulse * 0.55} fill={isBuzzing ? '#F43F5E' : '#38BDF8'} />
            <circle cx={-12} cy={-12} r={12} fill="#FFFFFF" opacity={0.35} />
            {[45, 135, 225, 315].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              return <circle key={`sb-${deg}`} cx={Math.cos(rad) * 142} cy={Math.sin(rad) * 142} r={7} fill="#94A3B8" />;
            })}
          </g>
        </g>

        {/* Grounded Dashboard Phone Mount Stand holding the cartoon phone securely */}
        <g transform={`translate(${phoneX}, 872)`}>
          {/* Suction/mount base pad resting firmly on dashboard curve */}
          <ellipse cx={0} cy={30} rx={118} ry={22} fill="#0C0720" opacity={0.65} />
          <rect x={-48} y={-24} width={96} height={50} rx={14} fill="#160E38" />
          <rect x={-124} y={-14} width={248} height={30} rx={14} fill="#2A1D5E" stroke="#4F46E5" strokeWidth={4} />
        </g>

        {/* Cartoon Phone docked firmly in dashboard cradle beside car speaker */}
        <KurzgesagtPhone
          x={phoneX}
          y={672}
          scale={0.78}
          rotate={isBuzzing ? Math.sin(frame * 2.4) * 4.5 : -2 + dollyT * 1.5}
          frame={frame}
          mood={isBuzzing ? 'dizzy' : dollyT > 0.5 ? 'focused' : 'curious'}
          airplaneModeOn={false}
          antennaGlow
          antennaColor={isBuzzing ? '#F43F5E' : '#FB923C'}
          showFloorShadow={false}
          stipplePrefix="airS2"
        />

        {/* Foreground Cradle Grip Lip overlapping bottom bezel of phone */}
        <g transform={`translate(${phoneX}, 868)`}>
          <rect x={-114} y={-8} width={228} height={24} rx={12} fill="#38287A" />
          <rect x={-56} y={-2} width={112} height={8} rx={4} fill="#6366F1" opacity={0.65} />
        </g>

        {/* GSM RF Pulse Bolts jumping from Phone Antenna into Car Speaker */}
        <g opacity={interpolate(frame, [28, 46], [0, 1], clampOpts)}>
          {[0, 1, 2, 3].map((idx) => {
            const t = ((frame * (isBuzzing ? 0.095 : 0.045) + idx * 0.25) % 1 + 1) % 1;
            const px = interpolate(t, [0, 1], [385, 720], clampOpts);
            const py = interpolate(t, [0, 1], [590, 1015], clampOpts) - Math.sin(t * Math.PI) * 125;
            return (
              <g key={`gsm-${idx}`} transform={`translate(${px}, ${py})`} opacity={Math.sin(t * Math.PI)}>
                <circle cx={0} cy={0} r={18} fill={isBuzzing ? '#F43F5E' : '#FACC15'} opacity={0.38} />
                <path
                  d="M -14 -8 L 2 -2 L -4 6 L 14 12"
                  fill="none"
                  stroke="#FEF08A"
                  strokeWidth={5.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            );
          })}
        </g>

        {/* Beat 4: Full-Blast Acoustic Buzz Shockwaves erupting directly FROM the Car Speaker Cone! */}
        {isBuzzing ? (
          <g>
            <PopBurst
              x={768}
              y={1158}
              localFrame={buzzLocal}
              color="#FB7185"
              secondary="#FACC15"
              radius={210}
            />
            {/* Expanding radial acoustic shockwave arcs blasting straight out of woofer (768, 1158) */}
            <g transform="translate(768, 1158)">
              {[0, 1, 2].map((w) => {
                const prog = ((buzzLocal * 0.085 + w * 0.33) % 1 + 1) % 1;
                const r = 165 + prog * 230;
                const op = (1 - prog) * 0.92;
                const jitter = Math.sin(frame * 2.4 + w * 2) * 8;
                return (
                  <g key={`bz-${w}`} opacity={op}>
                    {/* Upper-left & upper-right jagged sound burst arcs originating from speaker */}
                    <path
                      d={`M ${-r * 0.72} ${-r * 0.68} L ${-r * 0.42} ${-r * 0.94 + jitter} L ${-r * 0.14} ${-r * 0.88 - jitter} L ${r * 0.14} ${-r * 1.02 + jitter} L ${r * 0.45} ${-r * 0.85 - jitter} L ${r * 0.7} ${-r * 0.65}`}
                      fill="none"
                      stroke={w % 2 === 0 ? '#FB7185' : '#FACC15'}
                      strokeWidth={9 * (1 - prog * 0.35)}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <circle
                      cx={0}
                      cy={0}
                      r={148 + prog * 70}
                      fill="none"
                      stroke="#FB7185"
                      strokeWidth={5 * (1 - prog)}
                      opacity={0.55}
                    />
                  </g>
                );
              })}
            </g>
            {/* Dynamic onomatopoeia popping right above the vibrating speaker */}
            <text
              x={785}
              y={758 + Math.sin(frame * 1.6) * 11}
              textAnchor="middle"
              fill="#FDE047"
              fontSize={74}
              fontWeight={900}
              fontFamily={DEFAULT_FONT_FAMILY}
              transform="rotate(6 785 758)"
              style={{ filter: 'drop-shadow(0 6px 0 rgba(22, 13, 51, 0.94))' }}
            >
              تق‌تق!
            </text>
            <text
              x={745}
              y={860 + Math.cos(frame * 1.8) * 10}
              textAnchor="middle"
              fill="#FB7185"
              fontSize={62}
              fontWeight={900}
              fontFamily={DEFAULT_FONT_FAMILY}
              transform="rotate(-5 745 860)"
              style={{ filter: 'drop-shadow(0 6px 0 rgba(22, 13, 51, 0.94))' }}
            >
              وززز!
            </text>
          </g>
        ) : null}
      </svg>
    </AirplaneWorldStage>
  );
};

const CABIN_PASSENGERS = [
  { x: 165, y: 1180, shirt: '#38BDF8', hair: '#1E1B4B', style: 'swoop', glasses: false, phase: 0.4 },
  { x: 330, y: 1172, shirt: '#34D399', hair: '#78350F', style: 'bob', glasses: true, phase: 1.7 },
  { x: 495, y: 1186, shirt: '#A855F7', hair: '#0F172A', style: 'cap', glasses: false, phase: 2.9 },
  { x: 660, y: 1172, shirt: '#FACC15', hair: '#9A3412', style: 'bun', glasses: true, phase: 0.9 },
  { x: 825, y: 1180, shirt: '#FB923C', hair: '#312E81', style: 'curly', glasses: false, phase: 3.6 },
  { x: 245, y: 1295, shirt: '#F472B6', hair: '#1E1B4B', style: 'bob', glasses: false, phase: 2.1 },
  { x: 412, y: 1288, shirt: '#60A5FA', hair: '#78350F', style: 'swoop', glasses: true, phase: 4.2 },
  { x: 578, y: 1288, shirt: '#2DD4BF', hair: '#0F172A', style: 'curly', glasses: false, phase: 1.2 },
  { x: 745, y: 1295, shirt: '#FBBF24', hair: '#9A3412', style: 'cap', glasses: false, phase: 5.0 },
] as const;

/**
 * Scene 3 (00:21 - 00:33): Expressive Cabin Phone Swarm -> Tight Pilot Headset Zoom
 * -> Landing ATC Wave vs Static Collision Gag!
 */
const Scene3PilotHeadset: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const midPushStart = 102; // 00:24.4 mid-beat camera push into pilot headset
  const landingStart = CUES.s3Landing - CUES.s3Start; // 210f
  const isLanding = frame >= landingStart;
  const landingLocal = Math.max(0, frame - landingStart);

  const { bursts, staticLevel } = computeCabinInterference(frame, 9);

  // 3-beat kinetic camera choreography (wide cabin -> headset close-up -> runway + ATC tilt-up)
  const headsetZoomT = interpolate(frame, [midPushStart, midPushStart + 30], [0, 1], {
    ...clampOpts,
    easing: Easing.inOut(Easing.cubic),
  });
  const landingT = isLanding
    ? interpolate(landingLocal, [0, 28], [0, 1], { ...clampOpts, easing: Easing.out(Easing.cubic) })
    : 0;

  const cameraScale = 1.0 + headsetZoomT * 0.14 - landingT * 0.04;
  const cameraY = headsetZoomT * 55 + landingT * 62;

  // ATC emerald wave traveling from tower toward pilot, then getting SMASHED mid-air by coral static!
  const clashCycle = ((landingLocal * 0.045) % 1 + 1) % 1;
  const atcWaveX = interpolate(clashCycle, [0, 0.65], [755, 650], clampOpts);
  const atcWaveY = interpolate(clashCycle, [0, 0.65], [472, 608], clampOpts);
  const isClashing = isLanding && clashCycle >= 0.56;
  const bubbleSpring = isLanding
    ? spring({ frame: Math.max(0, landingLocal - 10), fps, config: { damping: 13, stiffness: 200 } })
    : 0;

  return (
    <AirplaneWorldStage
      motif="cockpitNight"
      frame={frame}
      cameraScale={cameraScale}
      cameraY={cameraY}
      shake={staticLevel * 4.4}
      haloY={540}
    >
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        <KurzgesagtAirDefs prefix="airS3" />

        {/* Cockpit Panoramic Windshield Frame */}
        <g>
          <path
            d="M 44 590 C 60 320 260 245 540 245 C 820 245 1020 320 1036 590 L 1036 930 L 44 930 Z"
            fill="#142352"
          />
          <path
            d="M 86 575 C 102 365 280 296 540 296 C 800 296 978 365 994 575 L 994 670 L 86 670 Z"
            fill="#07102E"
          />

          {/* Night Runway Approach with real perspective asphalt, threshold stripes & edge glow */}
          <g opacity={0.55 + landingT * 0.45}>
            {/* Distant airfield horizon ground & faint airport skyline */}
            <rect x={86} y={562} width={908} height={110} fill="#0A1B47" />
            <line x1={86} y1={562} x2={994} y2={562} stroke="#38BDF8" strokeWidth={2.5} opacity={0.35} />
            {/* Perspective dark asphalt runway trapezoid */}
            <polygon points="494,562 586,562 778,672 302,672" fill="#1E2B52" />
            {/* Crisp white runway side boundary markings */}
            <line x1={496} y1={562} x2={318} y2={672} stroke="#94A3B8" strokeWidth={4} opacity={0.75} />
            <line x1={584} y1={562} x2={762} y2={672} stroke="#94A3B8" strokeWidth={4} opacity={0.75} />
            {/* Runway threshold piano-key markings */}
            {[-95, -62, -30, 30, 62, 95].map((tx, tIdx) => (
              <polygon
                key={`pk-${tIdx}`}
                points={`${540 + tx * 0.85},644 ${540 + tx * 0.85 + 14},644 ${540 + tx},666 ${540 + tx - 14},666`}
                fill="#E2E8F0"
                opacity={0.55}
              />
            ))}
            {[0, 1, 2, 3, 4].map((row) => {
              const p = ((row * 0.22 + frame * 0.022) % 1 + 1) % 1;
              const y = 568 + p * 98;
              const spread = 46 + p * 168;
              const r = 3 + p * 5.2;
              return (
                <g key={`rw-${row}`}>
                  <circle cx={540 - spread} cy={y} r={r * 2.1} fill="#FACC15" opacity={0.22} />
                  <circle cx={540 + spread} cy={y} r={r * 2.1} fill="#FACC15" opacity={0.22} />
                  <circle cx={540 - spread} cy={y} r={r} fill="#FEF08A" />
                  <circle cx={540 + spread} cy={y} r={r} fill="#FEF08A" />
                  <rect x={537} y={y - 2} width={6} height={9 + p * 10} rx={3} fill="#FFFFFF" opacity={0.9} />
                </g>
              );
            })}

            {/* ATC Tower positioned cleanly inside safe zone at x=790 */}
            <g transform="translate(790, 558)">
              <rect x={-16} y={-88} width={32} height={96} fill="#334E80" />
              <polygon points="-42,-88 42,-88 52,-128 -52,-128" fill="#1E3A8A" />
              <polygon points="-38,-96 38,-96 45,-120 -45,-120" fill="#34D399" opacity={0.88} />
              <rect x={-56} y={-136} width={112} height={10} rx={5} fill="#94A3B8" />
              <line x1={0} y1={-136} x2={0} y2={-162} stroke="#CBD5E1" strokeWidth={4} />
              <circle cx={0} cy={-164} r={6} fill="#34D399" />

              {isLanding
                ? [0, 1, 2].map((arcIdx) => {
                    const prog = ((frame * 0.06 + arcIdx * 0.33) % 1 + 1) % 1;
                    const r = 34 + prog * 185;
                    return (
                      <path
                        key={`atc-${arcIdx}`}
                        d={`M ${-r * 0.85} ${-108 - r * 0.45} A ${r} ${r} 0 0 0 ${-r * 0.85} ${-108 + r * 0.45}`}
                        fill="none"
                        stroke="#34D399"
                        strokeWidth={7.5 * (1 - prog * 0.4)}
                        strokeLinecap="round"
                        opacity={(1 - prog * 0.78) * 0.96}
                      />
                    );
                  })
                : null}
            </g>

            {isLanding ? (
              <text
                x={790}
                y={374}
                textAnchor="middle"
                fill="#6EE7B7"
                fontSize={32}
                fontWeight={900}
                fontFamily={DEFAULT_FONT_FAMILY}
                opacity={landingT}
              >
                برج مراقبت
              </text>
            ) : null}
          </g>

          <rect x={532} y={294} width={16} height={378} fill="#1E316B" />
        </g>

        {/* Hero Stylized Kurzgesagt Pilot with Aviation Headset */}
        <KurzgesagtPilot
          x={472}
          y={758}
          scale={1.08}
          frame={frame}
          mood={isLanding ? 'panicked' : staticLevel > 0.3 ? 'annoyed' : 'focused'}
          staticShake={staticLevel * 5.8}
          stipplePrefix="airS3"
        />

        {/* Rich Kurzgesagt Glass-Cockpit Glare Shield & Avionics Deck (Full-bleed symmetric!) */}
        <g>
          {/* Sculpted glare-shield hood with soft rim highlight */}
          <path d="M -40 916 Q 540 878 1120 916 L 1120 1024 L -40 1024 Z" fill="#0B1438" />
          <path d="M -40 916 Q 540 878 1120 916 L 1120 928 Q 540 890 -40 928 Z" fill="#233B7D" opacity={0.75} />

          {/* 1. Left Primary Flight Display (PFD) Screen */}
          <g transform="translate(86, 932)">
            <rect x={0} y={0} width={156} height={78} rx={12} fill="#142352" stroke="#334E88" strokeWidth={3.5} />
            <clipPath id="airS3PfdClip">
              <rect x={8} y={8} width={140} height={62} rx={7} />
            </clipPath>
            <g clipPath="url(#airS3PfdClip)">
              <rect x={8} y={8} width={140} height={31} fill="#0284C7" />
              <rect x={8} y={39} width={140} height={31} fill="#92400E" />
              <line x1={14} y1={39} x2={142} y2={39} stroke="#FFFFFF" strokeWidth={2.5} opacity={0.85} />
              <path d="M 52 39 L 68 39 L 74 45 L 82 45 L 88 39 L 104 39" fill="none" stroke="#FACC15" strokeWidth={4} strokeLinecap="round" />
            </g>
          </g>

          {/* 2. Center-Left Navigation Radar Screen */}
          <g transform="translate(268, 932)">
            <rect x={0} y={0} width={144} height={78} rx={12} fill="#081330" stroke="#334E88" strokeWidth={3.5} />
            <path d="M 32 68 A 42 42 0 0 1 112 68" fill="none" stroke="#34D399" strokeWidth={2.2} strokeDasharray="5 5" opacity={0.65} />
            <path d="M 50 68 A 24 24 0 0 1 94 68" fill="none" stroke="#34D399" strokeWidth={2} opacity={0.5} />
            <line x1={72} y1={66} x2={72} y2={16} stroke="#38BDF8" strokeWidth={2.5} strokeDasharray="6 4" opacity={0.75} />
            <polygon points="72,46 64,60 80,60" fill="#FACC15" />
          </g>

          {/* 3. Center Warning Annunciators & Dual Engine Throttle Levers */}
          <g transform="translate(468, 926)">
            <rect x={0} y={4} width={144} height={82} rx={12} fill="#0E1B44" stroke="#263E7A" strokeWidth={3} />
            {/* Master Caution / Comms Warning LEDs */}
            <rect x={14} y={14} width={22} height={11} rx={4} fill={isLanding ? '#F43F5E' : '#FACC15'} opacity={0.7 + Math.sin(frame * 0.6) * 0.3} />
            <rect x={44} y={14} width={22} height={11} rx={4} fill="#34D399" opacity={0.85} />
            <rect x={78} y={14} width={22} height={11} rx={4} fill="#38BDF8" opacity={0.8} />
            <rect x={108} y={14} width={22} height={11} rx={4} fill={staticLevel > 0.35 ? '#F43F5E' : '#64748B'} opacity={0.85} />
            {/* Dual throttle tracks + handles */}
            <rect x={44} y={34} width={10} height={42} rx={5} fill="#060B22" />
            <rect x={90} y={34} width={10} height={42} rx={5} fill="#060B22" />
            <rect x={34} y={42} width={30} height={14} rx={6} fill="#94A3B8" />
            <rect x={80} y={42} width={30} height={14} rx={6} fill="#94A3B8" />
          </g>

          {/* 4. Center-Right VHF Radio Comms Interference Monitor */}
          <g transform="translate(668, 932)">
            <rect x={0} y={0} width={144} height={78} rx={12} fill="#081330" stroke="#334E88" strokeWidth={3.5} />
            {[0, 1, 2, 3, 4, 5, 6].map((b) => {
              const bh = 12 + Math.abs(Math.sin(frame * 0.9 + b * 1.1)) * (18 + staticLevel * 34);
              return (
                <rect
                  key={`ccom-${b}`}
                  x={16 + b * 17}
                  y={66 - bh}
                  width={11}
                  height={bh}
                  rx={4}
                  fill={isLanding || staticLevel > 0.45 ? '#FB7185' : '#34D399'}
                />
              );
            })}
          </g>

          {/* 5. Far-Right Standby Altimeter & Attitude Gauge */}
          <g transform="translate(888, 971)">
            <circle cx={0} cy={0} r={37} fill="#0F172A" stroke="#475569" strokeWidth={4} />
            <circle cx={0} cy={0} r={28} fill="none" stroke="#38BDF8" strokeWidth={2.2} strokeDasharray="4 8" opacity={0.6} />
            <line x1={0} y1={0} x2={16} y2={-15} stroke="#34D399" strokeWidth={4} strokeLinecap="round" />
            <line x1={0} y1={0} x2={-12} y2={-8} stroke="#FACC15" strokeWidth={3.5} strokeLinecap="round" />
            <circle cx={0} cy={0} r={4.5} fill="#FFFFFF" />
          </g>
        </g>

        {/* Intense Surround Headset Static Waveforms */}
        <g transform="translate(290, 745)">
          <path
            d={`M -112 0 L -84 ${-30 * staticLevel} L -54 ${28 * staticLevel} L -26 ${-38 * staticLevel} L 2 ${26 * staticLevel} L 30 ${-28 * staticLevel} L 54 0`}
            fill="none"
            stroke="#FB7185"
            strokeWidth={6.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.5 + staticLevel * 0.5}
          />
          {isLanding ? (
            <text
              x={-28}
              y={-58}
              textAnchor="middle"
              fill="#FDA4AF"
              fontSize={36}
              fontWeight={900}
              fontFamily={DEFAULT_FONT_FAMILY}
            >
              پارازیت!
            </text>
          ) : null}
        </g>
        <g transform="translate(668, 745)">
          <path
            d={`M -54 0 L -28 ${-26 * staticLevel} L 0 ${30 * staticLevel} L 28 ${-34 * staticLevel} L 56 ${24 * staticLevel} L 84 ${-22 * staticLevel} L 112 0`}
            fill="none"
            stroke={isLanding ? '#FACC15' : '#FB7185'}
            strokeWidth={6.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.5 + staticLevel * 0.5}
          />
        </g>

        {/* Visual ATC Emerald Message colliding & shattering against Red Cabin Static (Beat 6) */}
        {isLanding ? (
          <g>
            {/* Incoming emerald ATC signal packet */}
            <g transform={`translate(${atcWaveX}, ${atcWaveY})`} opacity={isClashing ? 0.35 : 0.96}>
              <circle cx={0} cy={0} r={24} fill="#10B981" opacity={0.28} />
              <path
                d="M -16 0 Q -8 -14 0 0 T 16 0"
                fill="none"
                stroke="#34D399"
                strokeWidth={6}
                strokeLinecap="round"
              />
            </g>

            {/* Mid-air static smash impact star & shattering emerald/coral shards */}
            <g transform={`translate(646, 610) rotate(${Math.sin(frame * 1.4) * 12})`}>
              <polygon
                points="0,-38 11,-14 36,-18 17,2 34,24 8,14 -8,36 -12,10 -36,12 -16,-6 -28,-30 -4,-15"
                fill="#F43F5E"
                opacity={0.85 + Math.sin(frame * 0.8) * 0.15}
              />
              <polygon
                points="0,-22 7,-8 22,-10 10,2 20,15 5,8 -5,21 -7,6 -22,7 -10,-4 -17,-18 -2,-9"
                fill="#FDE047"
              />
            </g>

            {/* Garbled ATC Radio Speech Bubble showing broken runway instruction */}
            <g
              transform={`translate(545, ${490 + Math.sin(frame * 0.25) * 5}) scale(${bubbleSpring})`}
              opacity={landingT}
            >
              {/* Sculpted comic speech bubble body + pointer tail toward smash */}
              <path
                d="M -184 -46 C -184 -58 -174 -68 -162 -68 L 162 -68 C 174 -68 184 -58 184 -46 L 184 22 C 184 34 174 44 162 44 L 116 44 L 100 72 L 72 44 L -162 44 C -174 44 -184 34 -184 22 Z"
                fill="#0D2646"
                stroke="#34D399"
                strokeWidth={5}
              />
              {/* Subtle coral static wave accent behind text */}
              <path
                d="M -148 16 L -84 6 L -54 22 L 12 4 L 46 24 L 106 8 L 148 18"
                fill="none"
                stroke="#FB7185"
                strokeWidth={4}
                opacity={0.3}
                strokeLinecap="round"
              />
              <text
                x={0}
                y={-2}
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize={31}
                fontWeight={900}
                fontFamily={DEFAULT_FONT_FAMILY}
                direction="rtl"
              >
                <tspan fill="#6EE7B7">بـ…ـند ۲۹… </tspan>
                <tspan fill="#FB7185">خششش!</tspan>
              </text>
            </g>
          </g>
        ) : null}

        {/* Connected Full-Bleed Airplane Cabin Rows with Lively Kurzgesagt Passengers */}
        <g opacity={1 - landingT * 0.45}>
          {/* Full-bleed dark cabin floor extending cleanly beneath captions */}
          <rect x={-40} y={1020} width={1160} height={960} fill="#0D1942" />
          <line x1={-40} y1={1024} x2={1120} y2={1024} stroke="#38BDF8" strokeWidth={4} opacity={0.5} />

          {/* Continuous Row 1 & Row 2 airplane seat rails + armrests (real cabin rows, not floating squares!) */}
          <rect x={82} y={1144} width={826} height={54} rx={18} fill="#142357" />
          <rect x={162} y={1258} width={666} height={54} rx={18} fill="#142357" />
          <line x1={82} y1={1198} x2={908} y2={1198} stroke="#233A7E" strokeWidth={8} strokeLinecap="round" />
          <line x1={162} y1={1312} x2={828} y2={1312} stroke="#233A7E" strokeWidth={8} strokeLinecap="round" />

          {CABIN_PASSENGERS.map((p, idx) => {
            const bob = Math.sin(frame * 0.14 + p.phase) * 3.5;
            const waveProg = ((frame * 0.055 + idx * 0.17) % 1 + 1) % 1;
            return (
              <g key={`pax-${idx}`} transform={`translate(${p.x}, ${p.y + bob})`}>
                {/* Sculpted airplane seat headrest + white antimacassar cloth */}
                <path
                  d="M -42 -62 C -42 -76 -26 -82 0 -82 C 26 -82 42 -76 42 -62 L 46 14 L -46 14 Z"
                  fill="#1C3172"
                />
                <path d="M -26 -78 L 26 -78 L 22 -56 L -22 -56 Z" fill="#93C5FD" opacity={0.22} />
                {/* Seat armrests */}
                <rect x={-48} y={-8} width={10} height={24} rx={5} fill="#0F1B44" />
                <rect x={38} y={-8} width={10} height={24} rx={5} fill="#0F1B44" />
                {/* Shoulders / shirt */}
                <path d="M -31 12 C -31 -14 31 -14 31 12 Z" fill={p.shirt} />

                {/* Back hair for bob/bun */}
                {p.style === 'bob' ? (
                  <rect x={-24} y={-58} width={48} height={34} rx={16} fill={p.hair} />
                ) : p.style === 'bun' ? (
                  <circle cx={0} cy={-62} r={11} fill={p.hair} />
                ) : null}

                {/* Round Kurzgesagt cartoon head */}
                <circle cx={0} cy={-38} r={21} fill="#F7C59F" />
                {/* Soft cyan phone-screen uplight glow across right cheek */}
                <path d="M 4 -56 A 21 21 0 0 1 4 -20 Z" fill="#BAE6FD" opacity={0.28} />

                {/* Hair style silhouette */}
                {p.style === 'swoop' ? (
                  <path d="M -21 -43 C -18 -64 18 -64 21 -43 C 8 -51 -8 -51 -21 -43 Z" fill={p.hair} />
                ) : p.style === 'curly' ? (
                  <g fill={p.hair}>
                    <circle cx={-12} cy={-55} r={9} />
                    <circle cx={0} cy={-58} r={10} />
                    <circle cx={12} cy={-55} r={9} />
                  </g>
                ) : p.style === 'cap' ? (
                  <g>
                    <path d="M -21 -45 C -18 -64 18 -64 21 -45 Z" fill={p.shirt} />
                    <rect x={-22} y={-47} width={46} height={6} rx={3} fill="#0F173D" />
                  </g>
                ) : (
                  <path d="M -20 -44 C -14 -62 14 -62 20 -44 Q 0 -52 -20 -44 Z" fill={p.hair} />
                )}

                {/* Rosy cheeks + lively eyes glancing at glowing phone + tiny oblivious smile */}
                <ellipse cx={-11} cy={-32} rx={3.6} ry={2.2} fill="#F472B6" opacity={0.45} />
                <ellipse cx={11} cy={-32} rx={3.6} ry={2.2} fill="#F472B6" opacity={0.45} />
                <circle cx={-5} cy={-38} r={3.2} fill="#13103D" />
                <circle cx={8} cy={-38} r={3.2} fill="#13103D" />
                <circle cx={-6} cy={-39.2} r={1.1} fill="#FFFFFF" />
                <circle cx={7} cy={-39.2} r={1.1} fill="#FFFFFF" />
                <path d="M -4 -30 Q 1 -26 6 -30" fill="none" stroke="#13103D" strokeWidth={2.2} strokeLinecap="round" />

                {/* Optional cute round glasses */}
                {p.glasses ? (
                  <g fill="none" stroke="#1E293B" strokeWidth={2.2}>
                    <circle cx={-5.5} cy={-38} r={6} />
                    <circle cx={7.5} cy={-38} r={6} />
                    <line x1={0.5} y1={-38} x2={1.5} y2={-38} />
                  </g>
                ) : null}

                {/* Glowing phone + expanding orange RF ring */}
                <rect x={16} y={-28} width={18} height={30} rx={4} fill="#091130" stroke="#FB923C" strokeWidth={2.5} />
                <rect x={19} y={-24} width={12} height={20} rx={2} fill="#38BDF8" opacity={0.55} />
                <circle
                  cx={25}
                  cy={-34}
                  r={10 + waveProg * 36}
                  fill="none"
                  stroke="#FB923C"
                  strokeWidth={3.2 * (1 - waveProg)}
                  opacity={(1 - waveProg) * 0.85}
                />
              </g>
            );
          })}
        </g>

        {/* Dense Crackling RF Static Bolts Surging from Cabin Swarm up into Pilot Headset */}
        {bursts.map((b) => {
          const targetX = 472 + (b.id % 2 === 0 ? -82 : 82);
          const targetY = 755;
          const x = interpolate(b.progress, [0, 1], [b.sourceX, targetX], clampOpts);
          const y = interpolate(b.progress, [0, 1], [b.sourceY - 36, targetY], clampOpts);
          const op = Math.sin(b.progress * Math.PI) * b.intensity;
          return (
            <g key={`rfb-${b.id}`} transform={`translate(${x}, ${y})`} opacity={op}>
              <circle cx={0} cy={0} r={18} fill="#F43F5E" opacity={0.38} />
              <path
                d="M -10 -12 L 4 -2 L -5 4 L 9 14"
                fill="none"
                stroke="#FDE047"
                strokeWidth={4.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          );
        })}

        {isLanding ? (
          <PopBurst
            x={646}
            y={610}
            localFrame={landingLocal - 10}
            color="#FB7185"
            secondary="#34D399"
            radius={130}
          />
        ) : null}
      </svg>
    </AirplaneWorldStage>
  );
};

export const Act2Cockpit: React.FC = () => {
  const s2Dur = CUES.s3Start - CUES.s2Start;
  const s3Dur = CUES.s4Start - CUES.s3Start;

  return (
    <>
      <Sequence durationInFrames={s2Dur} name="Scene2-CarSpeakerBuzz">
        <Scene2CarSpeaker />
      </Sequence>
      <Sequence from={s2Dur} durationInFrames={s3Dur} name="Scene3-PilotHeadsetLanding">
        <Scene3PilotHeadset />
      </Sequence>
    </>
  );
};
