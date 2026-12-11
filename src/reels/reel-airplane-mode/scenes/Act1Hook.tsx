import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_FONT_FAMILY, toPersianDigits } from '../../../engine';
import { computeHookJetPitch } from '../math';
import { KurzgesagtJet, KurzgesagtPhone } from '../props/Characters';
import {
  AirplaneWorldStage,
  KurzgesagtAirDefs,
  PopBurst,
  clampOpts,
  overlaySvgStyle,
} from '../props/World';
import { CUES } from '../timings';

const TROUBLE_ICONS = [
  { id: 'cockpit', num: '۱', title: 'کابین خلبان', accent: '#FB7185', x: 752, y: 1035, delay: 20 },
  { id: 'towers', num: '۲', title: 'دکل‌های زمین', accent: '#FACC15', x: 500, y: 1122, delay: 38 },
  { id: 'battery', num: '۳', title: 'باتری گوشی', accent: '#38BDF8', x: 248, y: 1035, delay: 56 },
] as const;

const TroubleMiniIcon: React.FC<{ id: 'cockpit' | 'towers' | 'battery'; frame: number }> = ({
  id,
  frame,
}) => {
  if (id === 'cockpit') {
    const jitter = Math.sin(frame * 2.1) * 2.5;
    return (
      <g transform={`translate(${jitter}, 4)`}>
        {/* Headband arch */}
        <path
          d="M -38 8 C -40 -42 40 -42 38 8"
          fill="none"
          stroke="#CBD5E1"
          strokeWidth={9}
          strokeLinecap="round"
        />
        {/* Earcups */}
        <rect x={-48} y={-2} width={20} height={36} rx={10} fill="#F43F5E" />
        <rect x={28} y={-2} width={20} height={36} rx={10} fill="#F43F5E" />
        {/* Boom mic */}
        <path d="M -38 30 Q -18 46 4 40" fill="none" stroke="#94A3B8" strokeWidth={5} strokeLinecap="round" />
        <circle cx={8} cy={39} r={6} fill="#0F173D" />
        {/* Crackling yellow static zigzag */}
        <path
          d="M -18 4 L -6 -10 L 4 8 L 18 -8"
          fill="none"
          stroke="#FDE047"
          strokeWidth={5.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    );
  }

  if (id === 'towers') {
    const prog = ((frame * 0.055) % 1 + 1) % 1;
    return (
      <g transform="translate(0, 8)">
        {/* Pulsing overload signal ring */}
        <circle
          cx={0}
          cy={-34}
          r={14 + prog * 36}
          fill="none"
          stroke="#FB7185"
          strokeWidth={4.5 * (1 - prog * 0.5)}
          opacity={1 - prog}
        />
        {/* Lattice steel tower */}
        <line x1={-22} y1={34} x2={-5} y2={-26} stroke="#E2E8F0" strokeWidth={5.5} strokeLinecap="round" />
        <line x1={22} y1={34} x2={5} y2={-26} stroke="#CBD5E1" strokeWidth={5.5} strokeLinecap="round" />
        <line x1={-15} y1={12} x2={15} y2={12} stroke="#94A3B8" strokeWidth={4} />
        <line x1={-10} y1={-6} x2={10} y2={-6} stroke="#94A3B8" strokeWidth={4} />
        <line x1={-15} y1={12} x2={10} y2={-6} stroke="#94A3B8" strokeWidth={3} />
        <line x1={15} y1={12} x2={-10} y2={-6} stroke="#94A3B8" strokeWidth={3} />
        {/* Glowing yellow/coral beacon */}
        <circle cx={0} cy={-34} r={9} fill="#FACC15" />
      </g>
    );
  }

  // Draining battery icon with animated dropping bar
  const drainCycle = ((frame * 0.025) % 1 + 1) % 1;
  const levelH = Math.max(8, (1 - drainCycle * 0.82) * 56);
  const fillCol = levelH < 22 ? '#F43F5E' : levelH < 38 ? '#FACC15' : '#34D399';
  return (
    <g transform="translate(0, 4)">
      {/* Battery terminal cap */}
      <rect x={-13} y={-44} width={26} height={9} rx={4} fill="#94A3B8" />
      {/* Battery body */}
      <rect x={-28} y={-35} width={56} height={74} rx={11} fill="#0F173D" stroke="#38BDF8" strokeWidth={4.5} />
      {/* Sloshing draining fill */}
      <rect x={-21} y={32 - levelH} width={42} height={levelH} rx={6} fill={fillCol} />
      {/* Tiny falling droplet */}
      <circle cx={0} cy={46 + drainCycle * 10} r={4.5} fill={fillCol} opacity={1 - drainCycle} />
    </g>
  );
};

export const Act1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const flipFrame = CUES.s1Flip; // 180f
  const isTruth = frame >= flipFrame;
  const truthLocal = Math.max(0, frame - flipFrame);

  // Instant Scroll-Stop Frame 0: Jet is ALREADY hero-center and dramatically diving!
  const jetPitch = computeHookJetPitch(frame);
  const jetX = 540 + (isTruth ? 0 : Math.sin(frame * 0.16) * 8);
  const diveDropY = interpolate(jetPitch, [0, 36], [0, 175], clampOpts);
  const truthLiftY = isTruth
    ? interpolate(
        spring({ frame: truthLocal, fps, config: { damping: 14, stiffness: 165 } }),
        [0, 1],
        [0, -145],
        clampOpts
      )
    : 0;
  const jetY = 730 + diveDropY + truthLiftY + Math.sin(frame * 0.09) * 8;

  // Loupe cutaway phone is ALREADY visible at Frame 0 with punchy micro-pop
  const loupeBounce = 1 + Math.sin(Math.min(frame, 18) * (Math.PI / 18)) * 0.06;
  const loupeExit = isTruth ? interpolate(truthLocal, [0, 12], [1, 0], clampOpts) : 1;
  const loupeScale = loupeBounce * loupeExit;

  // Myth panic red dashed curve visible immediately at Frame 0 and pulsing downward
  const mythArcOp = isTruth ? interpolate(truthLocal, [0, 10], [1, 0], clampOpts) : 1;

  // Snappy mid-hook camera push-in at 00:02.5 (75f) for two-gear retention rhythm
  const midPush = !isTruth
    ? interpolate(frame, [65, 115], [1.0, 1.1], { ...clampOpts, easing: Easing.out(Easing.cubic) })
    : interpolate(truthLocal, [0, 22], [1.08, 1.0], clampOpts);

  const shake = !isTruth
    ? 3.2 + interpolate(frame, [65, 160], [0, 3.6], clampOpts)
    : 0;

  const noPop = isTruth
    ? spring({ frame: truthLocal, fps, config: { damping: 12, stiffness: 240 } })
    : 0;

  return (
    <AirplaneWorldStage
      motif="twilightSky"
      frame={frame}
      cameraScale={midPush}
      shake={shake}
      haloY={isTruth ? 610 : 790}
      cloudDriftSpeed={isTruth ? 1.4 : 3.4}
    >
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        <KurzgesagtAirDefs prefix="airS1" />

        {/* Diagonal comedic storm/dive wind streaks (Beat 1) */}
        {!isTruth ? (
          <g opacity={0.34}>
            {[0, 1, 2, 3, 4].map((i) => {
              const p = ((frame * 0.06 + i * 0.21) % 1 + 1) % 1;
              const x0 = 1080 - p * 1240;
              const y0 = 280 + i * 195 + p * 380;
              return (
                <line
                  key={`ws-${i}`}
                  x1={x0}
                  y1={y0}
                  x2={x0 - 150}
                  y2={y0 + 75}
                  stroke="#BAE6FD"
                  strokeWidth={4.5}
                  strokeLinecap="round"
                />
              );
            })}
          </g>
        ) : null}

        {/* Distant stepped mountain / cloud bank floor */}
        <g opacity={0.36}>
          <ellipse cx={210} cy={1490} rx={420} ry={160} fill="#1E3A8A" />
          <ellipse cx={820} cy={1510} rx={480} ry={185} fill="#0F295C" />
          <ellipse cx={520} cy={1560} rx={520} ry={170} fill="#172554" />
        </g>

        {/* Comedic panic puff-clouds trailing from wing/engine during exaggerated dive */}
        {!isTruth ? (
          <g>
            {[0, 1, 2].map((i) => {
              const p = ((frame * 0.055 + i * 0.33) % 1 + 1) % 1;
              const px = jetX - 180 - p * 240;
              const py = jetY - 95 - p * 150;
              return (
                <circle
                  key={`puff-${i}`}
                  cx={px}
                  cy={py}
                  r={18 + p * 26}
                  fill="#E0F2FE"
                  opacity={(1 - p) * 0.45}
                />
              );
            })}
          </g>
        ) : null}

        {/* Myth panic red dashed dive arrow right from Frame 0 */}
        {mythArcOp > 0.01 ? (
          <g opacity={mythArcOp}>
            <path
              d="M 738 1020 Q 802 1110 838 1254"
              fill="none"
              stroke="#FB7185"
              strokeWidth={11}
              strokeDasharray="24 18"
              strokeDashoffset={-frame * 4}
              strokeLinecap="round"
            />
            <polygon points="840,1274 814,1228 864,1232" fill="#FB7185" />
            {/* Bold scroll-stop Persian question mark pulsing inside Instagram safe zone */}
            <text
              x={812}
              y={612 + Math.sin(frame * 0.18) * 12}
              textAnchor="middle"
              fill="#FDE047"
              fontSize={164}
              fontWeight={900}
              fontFamily={DEFAULT_FONT_FAMILY}
              transform={`rotate(${Math.sin(frame * 0.14) * 6} 812 612)`}
              style={{ filter: 'drop-shadow(0 9px 0 rgba(13, 27, 76, 0.92))' }}
            >
              ؟
            </text>
          </g>
        ) : null}

        {/* Hero Cel-Shaded Jetliner */}
        <KurzgesagtJet
          x={jetX}
          y={jetY}
          scale={1.24}
          rotate={jetPitch}
          frame={frame}
          stipplePrefix="airS1"
          showFace
          mood={isTruth ? 'proud' : 'panicked'}
        />

        {/* Animated panic sweat droplets flying off the diving jetliner */}
        {!isTruth ? (
          <g>
            {[0, 1].map((s) => {
              const p = ((frame * 0.07 + s * 0.5) % 1 + 1) % 1;
              const sx = jetX + 195 + p * 55;
              const sy = jetY + 55 - p * 85;
              return (
                <path
                  key={`jsw-${s}`}
                  d={`M ${sx} ${sy - 14} Q ${sx + 10} ${sy + 4} ${sx} ${sy + 12} Q ${sx - 10} ${sy + 4} ${sx} ${sy - 14} Z`}
                  fill="#7DD3FC"
                  opacity={Math.sin(p * Math.PI) * 0.9}
                />
              );
            })}
          </g>
        ) : null}

        {/* Scroll-Stop Cabin X-Ray Phone Loupe LIVE from Frame 0 (Airplane Mode OFF!) */}
        {loupeScale > 0.02 ? (
          <g opacity={loupeExit}>
            <line
              x1={jetX - 24}
              y1={jetY - 12}
              x2={394}
              y2={495}
              stroke="#FEF08A"
              strokeWidth={4}
              strokeDasharray="10 10"
              opacity={0.82}
            />
            <circle cx={jetX - 24} cy={jetY - 12} r={10} fill="#FEF08A" />

            <g transform={`translate(285, 405) scale(${loupeScale})`}>
              <circle cx={0} cy={0} r={150} fill="#0B143A" />
              <circle cx={0} cy={0} r={138} fill="#172A63" stroke="#FB7185" strokeWidth={8} />

              {/* Pulsing orange RF rings beaming out of phone */}
              {[0, 1, 2].map((i) => {
                const prog = ((frame * 0.055 + i * 0.33) % 1 + 1) % 1;
                return (
                  <circle
                    key={`lrf-${i}`}
                    cx={0}
                    cy={-16}
                    r={45 + prog * 90}
                    fill="none"
                    stroke="#FB923C"
                    strokeWidth={5 * (1 - prog)}
                    opacity={(1 - prog) * 0.88}
                  />
                );
              })}

              <KurzgesagtPhone
                x={0}
                y={8}
                scale={0.4}
                frame={frame}
                mood="panicked"
                airplaneModeOn={false}
                antennaGlow
                antennaColor="#F43F5E"
                showFloorShadow={false}
                stipplePrefix="airS1"
              />

              {/* Crisp icon-only OFF indicator below bezel */}
              <g transform="translate(-14, 184)">
                <circle cx={0} cy={0} r={22} fill="#E11D48" />
                <line x1={-8} y1={-8} x2={8} y2={8} stroke="#FFFFFF" strokeWidth={5.5} strokeLinecap="round" />
                <line x1={8} y1={-8} x2={-8} y2={8} stroke="#FFFFFF" strokeWidth={5.5} strokeLinecap="round" />
              </g>
            </g>
          </g>
        ) : null}

        {/* Beat 2: Explosive Level-Out Truth + 3 Animated Kurzgesagt Trouble Medallions in Arc */}
        {isTruth ? (
          <g>
            <PopBurst
              x={540}
              y={590}
              localFrame={truthLocal}
              color="#34D399"
              secondary="#FACC15"
              radius={190}
            />

            {/* Punchy 1-word graphic impact */}
            <g
              transform={`translate(540, 355) scale(${interpolate(noPop, [0, 1], [0.45, 1], clampOpts)})`}
              opacity={interpolate(truthLocal, [0, 6], [0, 1], clampOpts)}
            >
              <text
                x={0}
                y={0}
                textAnchor="middle"
                fill="#34D399"
                fontSize={128}
                fontWeight={900}
                fontFamily={DEFAULT_FONT_FAMILY}
                style={{ filter: 'drop-shadow(0 8px 0 rgba(8, 22, 58, 0.92))' }}
              >
                نه!
              </text>
            </g>

            {/* Subtle connecting curved arc linking the 3 animated trouble icons */}
            <path
              d="M 248 1035 Q 500 1165 752 1035"
              fill="none"
              stroke="#60A5FA"
              strokeWidth={4.5}
              strokeDasharray="14 12"
              opacity={interpolate(truthLocal, [20, 44], [0, 0.45], clampOpts)}
            />

            {/* 3 Animated Floating Kurzgesagt Medallions (Headset, Cell Tower, Draining Battery) */}
            {TROUBLE_ICONS.map((item, idx) => {
              const stepSpring = spring({
                frame: Math.max(0, truthLocal - item.delay),
                fps,
                config: { damping: 13, stiffness: 195 },
              });
              const popScale = interpolate(stepSpring, [0, 1], [0.2, 1], clampOpts);
              const floatY = Math.sin(frame * 0.08 + idx * 2.1) * 7;
              const op = interpolate(truthLocal, [item.delay, item.delay + 6], [0, 1], clampOpts);

              return (
                <g
                  key={item.id}
                  opacity={op}
                  transform={`translate(${item.x}, ${item.y + floatY}) scale(${popScale})`}
                >
                  {/* Soft stepped circular medallion shadow + body */}
                  <circle cx={6} cy={12} r={96} fill="#081236" opacity={0.48} />
                  <circle cx={0} cy={0} r={96} fill="#102257" stroke={item.accent} strokeWidth={7} />
                  <circle cx={0} cy={0} r={80} fill="#183278" opacity={0.75} />

                  {/* Animated Kurzgesagt icon */}
                  <TroubleMiniIcon id={item.id} frame={frame} />

                  {/* Crisp top-right Persian step badge */}
                  <g transform="translate(68, -68)">
                    <circle cx={0} cy={0} r={24} fill={item.accent} />
                    <text
                      x={0}
                      y={9}
                      textAnchor="middle"
                      fill="#09102E"
                      fontSize={28}
                      fontWeight={900}
                      fontFamily={DEFAULT_FONT_FAMILY}
                    >
                      {toPersianDigits(item.num)}
                    </text>
                  </g>

                  {/* Short 2-word punch label cleanly beneath medallion */}
                  <text
                    x={0}
                    y={144}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize={34}
                    fontWeight={900}
                    fontFamily={DEFAULT_FONT_FAMILY}
                    direction="rtl"
                    style={{ filter: 'drop-shadow(0 4px 0 rgba(10, 18, 52, 0.9))' }}
                  >
                    {item.title}
                  </text>

                  <PopBurst
                    x={0}
                    y={0}
                    localFrame={truthLocal - item.delay}
                    color={item.accent}
                    secondary="#FFFFFF"
                    radius={124}
                  />
                </g>
              );
            })}
          </g>
        ) : null}
      </svg>
    </AirplaneWorldStage>
  );
};
