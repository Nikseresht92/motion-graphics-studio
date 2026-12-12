import React from 'react';
import { Easing, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_FONT_FAMILY } from '../../../engine';
import { computeBatteryDrainState } from '../math';
import { KurzgesagtJet, KurzgesagtPhone, KurzgesagtPilot } from '../props/Characters';
import {
  AirplaneWorldStage,
  KurzgesagtAirDefs,
  PopBurst,
  clampOpts,
  overlaySvgStyle,
} from '../props/World';
import { CUES } from '../timings';

/**
 * Scene 6 (00:49 - 01:01): 10km Stratosphere Void (2-beat camera push)
 * -> Hero Macro Liquid-Vortex Battery Drain Cutaway ("مثل آب خوردن").
 */
const Scene6StratosphereBattery: React.FC = () => {
  const frame = useCurrentFrame();

  const drainStart = CUES.s6Drain - CUES.s6Start; // 210f
  const isDrain = frame >= drainStart;
  const drainT = isDrain
    ? interpolate(frame, [drainStart, drainStart + 26], [0, 1], {
        ...clampOpts,
        easing: Easing.out(Easing.cubic),
      })
    : 0;

  // Mid-beat anticipation push-in during the 7s stratosphere beat (95..175f)
  const midPush = !isDrain
    ? interpolate(frame, [95, 175], [0, 1], {
        ...clampOpts,
        easing: Easing.inOut(Easing.cubic),
      })
    : 1;

  const battery = computeBatteryDrainState(frame);

  // Smooth zoom choreography: wide stratosphere -> anticipation push -> macro liquid cutaway
  const cameraScale = !isDrain
    ? interpolate(midPush, [0, 1], [1.0, 1.11], clampOpts)
    : interpolate(drainT, [0, 1], [1.11, 1.04], clampOpts);

  const phoneScale = !isDrain
    ? interpolate(midPush, [0, 1], [0.76, 0.88], clampOpts)
    : interpolate(drainT, [0, 1], [0.88, 1.32], clampOpts);

  const phoneX = interpolate(drainT, [0, 1], [585, 540], clampOpts);
  const phoneY = interpolate(drainT, [0, 1], [825, 815], clampOpts);

  // Subtle camera shake when battery hits critical low
  const shake = battery.phase === 'critical' ? 3.5 : 0;

  return (
    <AirplaneWorldStage
      motif="stratosphere"
      frame={frame}
      cameraScale={cameraScale}
      shake={shake}
      haloY={760}
    >
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        <KurzgesagtAirDefs prefix="airS6" />

        {/* Curved Earth Atmosphere Horizon far below (fades softly during macro battery zoom) */}
        <g opacity={interpolate(drainT, [0, 1], [1, 0.3], clampOpts)}>
          <ellipse cx={540} cy={1730} rx={890} ry={475} fill="#2563EB" opacity={0.35} />
          <ellipse cx={540} cy={1745} rx={855} ry={455} fill="#0E3B6E" />
          <ellipse cx={540} cy={1760} rx={820} ry={435} fill="#082447" />

          {/* Crisp High-Contrast Lattice Cell Towers on Earth's surface with dashed coverage caps */}
          {[310, 540, 770].map((tx, idx) => {
            const ty = 1288 + Math.abs(idx - 1) * 18;
            return (
              <g key={`et-${idx}`} transform={`translate(${tx}, ${ty})`}>
                {/* Clear dashed dome showing radio range stops WAY below 10km */}
                <path
                  d="M -68 18 A 68 50 0 0 1 68 18 Z"
                  fill="#38BDF8"
                  opacity={0.18}
                />
                <path
                  d="M -68 18 A 68 50 0 0 1 68 18"
                  fill="none"
                  stroke="#7DD3FC"
                  strokeWidth={2.5}
                  strokeDasharray="6 6"
                  opacity={0.65}
                />
                {/* Crisp silver-white steel X-truss telecom tower */}
                <line x1={-15} y1={18} x2={-4} y2={-24} stroke="#E2E8F0" strokeWidth={3.5} strokeLinecap="round" />
                <line x1={15} y1={18} x2={4} y2={-24} stroke="#CBD5E1" strokeWidth={3.5} strokeLinecap="round" />
                {/* Diagonal X-bracing so it reads as a lattice mast, not the letter A */}
                <line x1={-12} y1={12} x2={8} y2={-4} stroke="#94A3B8" strokeWidth={2.2} />
                <line x1={12} y1={12} x2={-8} y2={-4} stroke="#94A3B8" strokeWidth={2.2} />
                <line x1={-8} y1={-4} x2={5} y2={-18} stroke="#94A3B8" strokeWidth={2} />
                <line x1={8} y1={-4} x2={-5} y2={-18} stroke="#94A3B8" strokeWidth={2} />
                {/* Top antenna array crossbar + vertical spire */}
                <line x1={-11} y1={-22} x2={11} y2={-22} stroke="#F8FAFC" strokeWidth={3} strokeLinecap="round" />
                <line x1={0} y1={-22} x2={0} y2={-34} stroke="#F8FAFC" strokeWidth={3} strokeLinecap="round" />
                <circle cx={0} cy={-36} r={9} fill="#38BDF8" opacity={0.35} />
                <circle cx={0} cy={-36} r={4.5} fill="#FEF08A" />
              </g>
            );
          })}
        </g>

        {/* Clean Numeric Altitude Ruler along Left Margin — cleanly below jet contrail! */}
        <g opacity={interpolate(drainT, [0, 0.75], [1, 0], clampOpts)}>
          <line x1={134} y1={470} x2={134} y2={1265} stroke="#60A5FA" strokeWidth={3.5} opacity={0.65} />
          {[0, 1, 2, 3, 4, 5].map((tick) => {
            const ty = 470 + tick * 159;
            return (
              <line
                key={`alt-${tick}`}
                x1={120}
                y1={ty}
                x2={148}
                y2={ty}
                stroke={tick === 0 ? '#FACC15' : '#60A5FA'}
                strokeWidth={tick === 0 ? 5.5 : 3}
              />
            );
          })}
          <text
            x={226}
            y={484}
            textAnchor="middle"
            fill="#FACC15"
            fontSize={40}
            fontWeight={900}
            fontFamily={DEFAULT_FONT_FAMILY}
            direction="ltr"
            style={{ filter: 'drop-shadow(0 4px 0 rgba(7, 9, 36, 0.85))' }}
          >
            ۱۰ km
          </text>
          <text
            x={216}
            y={1276}
            textAnchor="middle"
            fill="#93C5FD"
            fontSize={30}
            fontWeight={800}
            fontFamily={DEFAULT_FONT_FAMILY}
            direction="ltr"
          >
            ۰ km
          </text>
        </g>

        {/* High-Altitude Cruising Jetliner placed cleanly above the 10km label with zero contrail clash */}
        <g opacity={interpolate(drainT, [0, 0.7], [1, 0], clampOpts)}>
          <KurzgesagtJet
            x={600 + Math.sin(frame * 0.03) * 32}
            y={372}
            scale={0.74}
            rotate={0}
            frame={frame}
            stipplePrefix="airS6"
            showContrail={false}
          />
          {/* Short crisp high-altitude contrail kept cleanly right of x=310 */}
          <g opacity={0.36}>
            <rect x={320} y={386} width={115} height={9} rx={4.5} fill="#E0F2FE" />
            <rect x={365} y={366} width={76} height={6} rx={3} fill="#BAE6FD" opacity={0.7} />
          </g>
        </g>

        {/* Frantic Search Sonar Rings shooting into Empty Stratosphere Void */}
        <g>
          {[0, 1, 2].map((i) => {
            const speed = isDrain ? 0.078 : 0.048;
            const prog = ((frame * speed + i * 0.33) % 1 + 1) % 1;
            const cy = isDrain ? phoneY - 370 : phoneY + 85;
            const r = isDrain ? 34 + prog * 290 : 65 + prog * 270;
            return (
              <circle
                key={`strf-${i}`}
                cx={phoneX}
                cy={cy}
                r={r}
                fill="none"
                stroke={battery.phase === 'critical' || battery.phase === 'dead' ? '#FB7185' : '#FACC15'}
                strokeWidth={5.5 * (1 - prog * 0.5)}
                strokeDasharray="18 14"
                opacity={(1 - prog) * battery.searchIntensity * 0.85}
              />
            );
          })}
        </g>

        {/* Fizzled "No Signal" coral X markers in the empty void (icon-only, no redundant text) */}
        <g opacity={interpolate(drainT, [0, 0.6], [1, 0], clampOpts)}>
          {[
            { x: 370, y: 1120 },
            { x: 585, y: 1168 },
            { x: 790, y: 1106 },
          ].map((pt, idx) => {
            const p = 0.5 + 0.5 * Math.sin(frame * 0.16 + idx * 1.9);
            return (
              <g key={`nx-${idx}`} transform={`translate(${pt.x}, ${pt.y})`} opacity={0.5 + p * 0.5}>
                <circle cx={0} cy={0} r={28} fill="#FB7185" opacity={0.14} />
                <line x1={-16} y1={-16} x2={16} y2={16} stroke="#FB7185" strokeWidth={6.5} strokeLinecap="round" />
                <line x1={16} y1={-16} x2={-16} y2={16} stroke="#FB7185" strokeWidth={6.5} strokeLinecap="round" />
              </g>
            );
          })}
        </g>

        {/* Hero Cartoon Phone morphing into Macro Liquid-Vortex Battery Cutaway */}
        <KurzgesagtPhone
          x={phoneX}
          y={phoneY}
          scale={phoneScale}
          rotate={battery.phase === 'critical' ? Math.sin(frame * 2.5) * 3.8 : 0}
          frame={frame}
          mood={battery.mood}
          airplaneModeOn={false}
          showBatteryCutaway={isDrain}
          batteryPercent={battery.percent}
          antennaGlow={battery.percent > 2}
          antennaColor={battery.phase === 'critical' ? '#F43F5E' : '#FACC15'}
          showFloorShadow={false}
          stipplePrefix="airS6"
        />

        {/* Animated comedic sweat drops flying off the straining phone during Beat 12 */}
        {isDrain && battery.percent > 3 ? (
          <g>
            {[0, 1, 2, 3].map((s) => {
              const prog = ((frame * 0.065 + s * 0.25) % 1 + 1) % 1;
              const side = s % 2 === 0 ? -1 : 1;
              const yOff = s < 2 ? -210 : -85;
              const sx = phoneX + side * (205 + prog * 78);
              const sy = phoneY + yOff - Math.sin(prog * Math.PI) * 52 + prog * 95;
              return (
                <path
                  key={`sw-${s}`}
                  d={`M ${sx} ${sy - 16} Q ${sx + 12} ${sy + 4} ${sx} ${sy + 14} Q ${sx - 12} ${sy + 4} ${sx} ${sy - 16} Z`}
                  fill="#7DD3FC"
                  opacity={Math.sin(prog * Math.PI) * 0.92}
                />
              );
            })}
          </g>
        ) : null}

        {/* Cascading downward drain chevrons below phone while liquid drains fast */}
        {isDrain && battery.percent > 2 ? (
          <g opacity={interpolate(drainT, [0.35, 0.9], [0, 0.9], clampOpts)}>
            {[0, 1, 2].map((c) => {
              const prog = ((frame * 0.075 + c * 0.33) % 1 + 1) % 1;
              const cy = phoneY + 372 + prog * 95;
              const col = battery.percent <= 20 ? '#FB7185' : '#FACC15';
              return (
                <path
                  key={`dch-${c}`}
                  d={`M ${phoneX - 36} ${cy} L ${phoneX} ${cy + 24} L ${phoneX + 36} ${cy}`}
                  fill="none"
                  stroke={col}
                  strokeWidth={7}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={Math.sin(prog * Math.PI)}
                />
              );
            })}
          </g>
        ) : null}
      </svg>
    </AirplaneWorldStage>
  );
};

/**
 * Scene 7 (01:01 - 01:09): Calm Golden-Hour Cruise + Dual Consequence Plinths (Pilot + Dead Phone).
 * De-cluttered: no redundant headline banner; crisp visual heroes carry the punch!
 */
const Scene7CalmRecap: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pilotStart = CUES.s7Pilot - CUES.s7Start; // 60f
  const phoneStart = CUES.s7Phone - CUES.s7Start; // 150f

  const pilotSpring = spring({
    frame: Math.max(0, frame - pilotStart),
    fps,
    config: { damping: 14, stiffness: 175 },
  });
  const phoneSpring = spring({
    frame: Math.max(0, frame - phoneStart),
    fps,
    config: { damping: 14, stiffness: 175 },
  });

  const jetY = 470 + Math.sin(frame * 0.065) * 9;
  const cameraScale = interpolate(frame, [0, 24], [1.05, 1.0], {
    ...clampOpts,
    easing: Easing.out(Easing.cubic),
  });

  return (
    <AirplaneWorldStage
      motif="goldenHorizon"
      frame={frame}
      cameraScale={cameraScale}
      haloY={520}
      cloudDriftSpeed={1.25}
    >
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        <KurzgesagtAirDefs prefix="airS7" />

        {/* Soft Layered Twilight Cloud Deck along lower horizon (clean sky depth behind captions) */}
        <g opacity={0.42}>
          <path d="M -40 1355 Q 240 1275 540 1340 T 1120 1320 L 1120 2020 L -40 2020 Z" fill="#0F2D54" />
          <path d="M -40 1445 Q 320 1380 680 1435 T 1120 1410 L 1120 2020 L -40 2020 Z" fill="#0A1D3D" />
        </g>

        {/* Peaceful Level-Cruising Smiling Jetliner */}
        <KurzgesagtJet
          x={520}
          y={jetY}
          scale={1.08}
          rotate={0}
          frame={frame}
          stipplePrefix="airS7"
          showFace
          mood="happy"
        />

        {/* Crisp Emerald Checkmark Stamp beside Jet */}
        <g
          transform={`translate(842, 428) scale(${spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 13, stiffness: 190 } })})`}
        >
          <circle cx={0} cy={0} r={48} fill="#059669" />
          <path
            d="M -18 2 L -4 16 L 20 -14"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={9}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>

        {/* Left Clipped Airplane-Window Porthole Vignette: Grumpy Pilot (Beat 14) */}
        {frame >= pilotStart ? (
          <g
            transform={`translate(300, ${interpolate(pilotSpring, [0, 1], [1165, 1020], clampOpts)}) scale(${interpolate(pilotSpring, [0, 1], [0.72, 1.0], clampOpts)})`}
            opacity={interpolate(frame, [pilotStart, pilotStart + 10], [0, 1], clampOpts)}
          >
            <defs>
              <clipPath id="airS7PilotPorthole">
                <circle cx={0} cy={0} r={146} />
              </clipPath>
            </defs>
            {/* Outer airplane-porthole ring + soft ambient rim */}
            <circle cx={0} cy={0} r={162} fill="#0B183B" opacity={0.82} />
            <circle cx={0} cy={0} r={150} fill="#12275A" stroke="#FB7185" strokeWidth={8} />
            {/* Pilot bust cleanly framed inside the circular porthole */}
            <g clipPath="url(#airS7PilotPorthole)">
              <rect x={-160} y={-160} width={320} height={190} fill="#0D1E49" />
              <KurzgesagtPilot
                x={0}
                y={18}
                scale={0.86}
                frame={frame}
                mood="annoyed"
                staticShake={3.2}
                stipplePrefix="airS7"
              />
            </g>
            {/* Crackling static spark beside headset */}
            <path
              d="M -112 -74 L -138 -94 L -122 -106 L -148 -124"
              fill="none"
              stroke="#FB7185"
              strokeWidth={7}
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            <text
              x={0}
              y={214}
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize={38}
              fontWeight={900}
              fontFamily={DEFAULT_FONT_FAMILY}
              direction="rtl"
              style={{ filter: 'drop-shadow(0 4px 0 rgba(10, 22, 54, 0.92))' }}
            >
              اعصاب خلبان
            </text>
            <PopBurst
              x={0}
              y={0}
              localFrame={frame - pilotStart}
              color="#FB7185"
              secondary="#FACC15"
              radius={178}
            />
          </g>
        ) : null}

        {/* Right Clipped Airplane-Window Porthole Vignette: Dead 0% Phone (Beat 15) */}
        {frame >= phoneStart ? (
          <g
            transform={`translate(780, ${interpolate(phoneSpring, [0, 1], [1165, 1020], clampOpts)}) scale(${interpolate(phoneSpring, [0, 1], [0.72, 1.0], clampOpts)})`}
            opacity={interpolate(frame, [phoneStart, phoneStart + 10], [0, 1], clampOpts)}
          >
            <defs>
              <clipPath id="airS7PhonePorthole">
                <circle cx={0} cy={0} r={146} />
              </clipPath>
            </defs>
            <circle cx={0} cy={0} r={162} fill="#0B183B" opacity={0.82} />
            <circle cx={0} cy={0} r={150} fill="#102552" stroke="#38BDF8" strokeWidth={8} />
            <g clipPath="url(#airS7PhonePorthole)">
              <KurzgesagtPhone
                x={0}
                y={18}
                scale={0.56}
                rotate={9}
                frame={frame}
                mood="sleeping"
                showBatteryCutaway
                batteryPercent={0}
                showFloorShadow={false}
                stipplePrefix="airS7"
              />
            </g>

            {/* Floating zZz cleanly above porthole rim */}
            <text
              x={116}
              y={-112 + Math.sin(frame * 0.14) * 8}
              textAnchor="middle"
              fill="#BAE6FD"
              fontSize={38}
              fontWeight={900}
              fontFamily={DEFAULT_FONT_FAMILY}
              direction="ltr"
            >
              zZz
            </text>

            <text
              x={0}
              y={214}
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize={38}
              fontWeight={900}
              fontFamily={DEFAULT_FONT_FAMILY}
              direction="rtl"
              style={{ filter: 'drop-shadow(0 4px 0 rgba(10, 22, 54, 0.92))' }}
            >
              گوشی خاموش
            </text>
            <PopBurst
              x={0}
              y={0}
              localFrame={frame - phoneStart}
              color="#38BDF8"
              secondary="#FB7185"
              radius={178}
            />
          </g>
        ) : null}
      </svg>
    </AirplaneWorldStage>
  );
};

/**
 * Scene 8 (01:09 - 01:16): Physically Logical First-Person Passenger POV!
 * Two Kurzgesagt cartoon hands lift the illustrated Aviation Safety Card out of the seatback pocket
 * to memorize all 4 adorable cartoon-character safety panels while the spinning clock ticks on.
 */
const Scene8SafetyCardPunchline: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const s8Dur = CUES.end - CUES.s8Start; // 210f

  // Safety card held up gently by passenger's two cartoon hands
  const cardSpring = spring({
    frame: Math.max(0, frame - 10),
    fps,
    config: { damping: 14, stiffness: 145 },
  });
  const cardY = interpolate(cardSpring, [0, 1], [320, 0], clampOpts);
  const cardRot =
    interpolate(cardSpring, [0, 1], [6, -1.8], clampOpts) + Math.sin(frame * 0.05) * 0.85;

  // Highlight cycle across the 4 cartoon safety panels as if memorizing each one
  const activePanel = Math.floor(frame / 32) % 4;

  // Subtle unboxed engagement whisper in the final ~65 frames
  const engageOpacity = interpolate(frame, [138, 158], [0, 1], clampOpts);
  // Gentle twilight loop wash over the final 16 frames to blend back into Frame 0
  const loopBlendOpacity = interpolate(frame, [s8Dur - 16, s8Dur], [0, 0.56], clampOpts);

  return (
    <AirplaneWorldStage motif="cabinSeatback" frame={frame} showHalo={false}>
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        <KurzgesagtAirDefs prefix="airS8" />

        {/* Subtle Cabin Overhead Warm Reading Spotlight Cone */}
        <polygon points="340,0 740,0 1020,1600 60,1600" fill="#FEF08A" opacity={0.055} />

        {/* Sculpted Full-Height Airplane Seatback in Front of Passenger (extends seamlessly past y=2000) */}
        <g>
          {/* Main cushioned seatback shell extending cleanly below bottom of viewport */}
          <path
            d="M 104 220 C 104 142 210 112 540 112 C 870 112 976 142 976 220 L 1010 2020 L 70 2020 Z"
            fill="#1D2B5E"
          />
          {/* Hue-shifted right side shadow bevel */}
          <path
            d="M 810 132 C 925 148 976 178 976 220 L 1010 2020 L 845 2020 Z"
            fill="#131E47"
          />
          {/* Quilted headrest fabric cover + seat row badge */}
          <path
            d="M 192 192 C 192 152 310 134 540 134 C 770 134 888 152 888 192 L 876 340 Q 540 364 204 340 Z"
            fill="#283C7A"
          />
          <path d="M 214 334 Q 540 358 866 334" fill="none" stroke="#60A5FA" strokeWidth={4} opacity={0.4} />

          {/* Folded Tray Table outline & central plastic turn-latch */}
          <rect x={166} y={380} width={748} height={590} rx={36} fill="#24356E" stroke="#131D45" strokeWidth={8} />
          <rect x={492} y={366} width={96} height={32} rx={14} fill="#0F173B" />
          <rect x={516} y={373} width={48} height={18} rx={9} fill="#94A3B8" />
        </g>

        {/* Animated Spinning Boredom Clock cleanly inside upper-right safe zone */}
        <g
          transform={`translate(812, ${282 + Math.sin(frame * 0.08) * 5}) scale(${spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 14, stiffness: 160 } })})`}
        >
          <circle cx={0} cy={0} r={54} fill="#0F173D" />
          <circle cx={0} cy={0} r={46} fill="#F8FAFC" />
          {[0, 90, 180, 270].map((deg) => (
            <line
              key={`ck-${deg}`}
              x1={0}
              y1={-38}
              x2={0}
              y2={-30}
              stroke="#64748B"
              strokeWidth={4}
              strokeLinecap="round"
              transform={`rotate(${deg})`}
            />
          ))}
          <line
            x1={0}
            y1={0}
            x2={0}
            y2={-22}
            stroke="#E11D48"
            strokeWidth={6}
            strokeLinecap="round"
            transform={`rotate(${frame * 1.4})`}
          />
          <line
            x1={0}
            y1={0}
            x2={0}
            y2={-34}
            stroke="#1E293B"
            strokeWidth={5}
            strokeLinecap="round"
            transform={`rotate(${frame * 16})`}
          />
          <circle cx={0} cy={0} r={5.5} fill="#E11D48" />
        </g>

        {/* Seatback Pocket Interior Shadow Cavity (behind the tucked-in phone!) */}
        <path d="M 166 1098 Q 540 1138 914 1098 L 914 1430 L 166 1430 Z" fill="#0C1436" />

        {/* Poor Completely Dead Cartoon Phone tucked PHYSICALLY INSIDE left corner of the seatback pocket */}
        <g transform="translate(216, 1144) rotate(-13)">
          <KurzgesagtPhone
            x={0}
            y={0}
            scale={0.44}
            frame={frame}
            mood="sleeping"
            showBatteryCutaway
            batteryPercent={0}
            showFloorShadow={false}
            stipplePrefix="airS8"
          />
          <text
            x={-68}
            y={-110 + Math.sin(frame * 0.14) * 7}
            textAnchor="middle"
            fill="#93C5FD"
            fontSize={32}
            fontWeight={900}
            fontFamily={DEFAULT_FONT_FAMILY}
            direction="ltr"
          >
            zZz
          </text>
        </g>

        {/* Translucent Woven Mesh Pocket Front + Elastic Rim layered OVER the lower half of the tucked phone! */}
        <g>
          <path d="M 166 1098 Q 540 1138 914 1098 L 914 1430 L 166 1430 Z" fill="#162354" opacity={0.78} />
          <g opacity={0.28} stroke="#93C5FD" strokeWidth={3}>
            {Array.from({ length: 12 }, (_, idx) => (
              <line key={`pm-a-${idx}`} x1={202 + idx * 64} y1={1116} x2={172 + idx * 64} y2={1418} />
            ))}
            {Array.from({ length: 12 }, (_, idx) => (
              <line key={`pm-b-${idx}`} x1={172 + idx * 64} y1={1116} x2={202 + idx * 64} y2={1418} opacity={0.55} />
            ))}
          </g>
          {/* Thick elastic top binding hugging cleanly across the phone's waist */}
          <path d="M 162 1098 Q 540 1138 918 1098" fill="none" stroke="#38BDF8" strokeWidth={13} strokeLinecap="round" opacity={0.88} />
          <path d="M 168 1106 Q 540 1146 912 1106" fill="none" stroke="#0C1436" strokeWidth={4} opacity={0.45} />
        </g>

        {/* Hero Illustrated Aviation Safety Card HELD UP by First-Person Cartoon Passenger Hands! */}
        <g transform={`translate(540, ${752 + cardY}) rotate(${cardRot})`}>
          {/* Grounded hue-shifted card shadow */}
          <rect x={-268} y={-348} width={548} height={696} rx={30} fill="#09102E" opacity={0.5} />

          {/* Crisp cream laminated cardstock */}
          <rect x={-278} y={-356} width={556} height={696} rx={30} fill="#F8FAFC" />
          {/* Top Coral-Red Aviation Safety Banner */}
          <path
            d="M -278 -326 A 30 30 0 0 1 -248 -356 L 248 -356 A 30 30 0 0 1 278 -326 L 278 -254 L -278 -254 Z"
            fill="#E11D48"
          />
          <text
            x={0}
            y={-292}
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize={44}
            fontWeight={900}
            fontFamily={DEFAULT_FONT_FAMILY}
            direction="rtl"
          >
            کارت ایمنی پرواز
          </text>

          {/* 4 Charming Kurzgesagt Cartoon-Character Safety Card Panels (2x2 Grid) */}
          {/* Panel 1 (Top-Right): Cartoon Passenger clicking Seatbelt */}
          <g transform="translate(128, -118)">
            <rect
              x={-114}
              y={-102}
              width={228}
              height={204}
              rx={18}
              fill={activePanel === 0 ? '#FEF9C3' : '#E2E8F0'}
              stroke={activePanel === 0 ? '#F59E0B' : 'none'}
              strokeWidth={5}
            />
            {/* Mini seat backrest */}
            <rect x={-52} y={-84} width={104} height={116} rx={18} fill="#CBD5E1" />
            {/* Cute cartoon passenger seated */}
            <path d="M -38 32 C -38 -10 38 -10 38 32 Z" fill="#0284C7" />
            <circle cx={0} cy={-44} r={26} fill="#F7C59F" />
            <path d="M -25 -50 C -22 -76 22 -76 25 -50 Q 0 -60 -25 -50 Z" fill="#1E1B4B" />
            <circle cx={-8} cy={-43} r={3.4} fill="#13103D" />
            <circle cx={8} cy={-43} r={3.4} fill="#13103D" />
            <path d="M -6 -32 Q 0 -26 6 -32" fill="none" stroke="#13103D" strokeWidth={2.6} strokeLinecap="round" />
            {/* Crisp navy lap seatbelt + metallic buckle clicked shut */}
            <rect x={-48} y={6} width={96} height={16} rx={5} fill="#1E3A8A" />
            <rect x={-14} y={2} width={28} height={24} rx={6} fill="#64748B" />
            <rect x={-7} y={8} width={14} height={12} rx={3} fill="#F8FAFC" />
            <text x={0} y={76} textAnchor="middle" fill="#1E293B" fontSize={26} fontWeight={800} fontFamily={DEFAULT_FONT_FAMILY}>
              کمربند ایمنی
            </text>
          </g>

          {/* Panel 2 (Top-Left): Wide-Eyed Cartoon Passenger putting on Oxygen Mask */}
          <g transform="translate(-128, -118)">
            <rect
              x={-114}
              y={-102}
              width={228}
              height={204}
              rx={18}
              fill={activePanel === 1 ? '#FEF9C3' : '#E2E8F0'}
              stroke={activePanel === 1 ? '#F59E0B' : 'none'}
              strokeWidth={5}
            />
            {/* Overhead drop tube */}
            <line x1={0} y1={-96} x2={0} y2={-28} stroke="#64748B" strokeWidth={4.5} />
            {/* Cute cartoon passenger torso & head */}
            <path d="M -36 32 C -36 -6 36 -6 36 32 Z" fill="#6366F1" />
            <circle cx={0} cy={-38} r={27} fill="#F7C59F" />
            <path d="M -26 -46 C -22 -72 22 -72 26 -46 Q 0 -56 -26 -46 Z" fill="#78350F" />
            {/* Cute wide surprised eyes */}
            <circle cx={-9} cy={-44} r={5.5} fill="#FFFFFF" />
            <circle cx={9} cy={-44} r={5.5} fill="#FFFFFF" />
            <circle cx={-9} cy={-44} r={2.8} fill="#13103D" />
            <circle cx={9} cy={-44} r={2.8} fill="#13103D" />
            {/* Elastic strap + bright yellow oxygen mask cup over nose/mouth + aqua bag */}
            <line x1={-26} y1={-28} x2={26} y2={-28} stroke="#475569" strokeWidth={3} />
            <path d="M -18 -34 L 18 -34 L 13 -12 C 6 -4 -6 -4 -13 -12 Z" fill="#FACC15" />
            <path d="M -10 -12 L -14 14 Q 0 22 14 14 L 10 -12 Z" fill="#7DD3FC" opacity={0.85} />
            <text x={0} y={76} textAnchor="middle" fill="#1E293B" fontSize={26} fontWeight={800} fontFamily={DEFAULT_FONT_FAMILY}>
              ماسک اکسیژن
            </text>
          </g>

          {/* Panel 3 (Bottom-Right): Smiling Cartoon Passenger wearing Yellow Life Vest */}
          <g transform="translate(128, 122)">
            <rect
              x={-114}
              y={-102}
              width={228}
              height={204}
              rx={18}
              fill={activePanel === 2 ? '#FEF9C3' : '#E2E8F0'}
              stroke={activePanel === 2 ? '#F59E0B' : 'none'}
              strokeWidth={5}
            />
            {/* Cute cartoon passenger head */}
            <circle cx={0} cy={-56} r={25} fill="#F7C59F" />
            <path d="M -24 -62 C -20 -86 20 -86 24 -62 Q 0 -72 -24 -62 Z" fill="#1E1B4B" />
            <circle cx={-8} cy={-56} r={3.2} fill="#13103D" />
            <circle cx={8} cy={-56} r={3.2} fill="#13103D" />
            <path d="M -6 -46 Q 0 -40 6 -46" fill="none" stroke="#13103D" strokeWidth={2.5} strokeLinecap="round" />
            {/* Proper sculpted inflatable yellow horseshoe life vest worn over shoulders */}
            <path d="M -38 34 C -38 -12 38 -12 38 34 Z" fill="#0F766E" />
            <path
              d="M -26 -30 L -10 -30 L -8 -4 L 8 -4 L 10 -30 L 26 -30 L 42 4 L 36 34 L -36 34 L -42 4 Z"
              fill="#FACC15"
            />
            <rect x={-38} y={14} width={76} height={10} rx={4} fill="#1E293B" />
            <circle cx={18} cy={0} r={6.5} fill="#E11D48" />
            <text x={0} y={76} textAnchor="middle" fill="#1E293B" fontSize={26} fontWeight={800} fontFamily={DEFAULT_FONT_FAMILY}>
              جلیقه نجات
            </text>
          </g>

          {/* Panel 4 (Bottom-Left): Cheerful Cartoon Passenger zooming down Emergency Slide */}
          <g transform="translate(-128, 122)">
            <rect
              x={-114}
              y={-102}
              width={228}
              height={204}
              rx={18}
              fill={activePanel === 3 ? '#FEF9C3' : '#E2E8F0'}
              stroke={activePanel === 3 ? '#F59E0B' : 'none'}
              strokeWidth={5}
            />
            {/* Emerald cabin exit doorway + bright orange evacuation slide */}
            <rect x={-86} y={-74} width={42} height={90} rx={8} fill="#10B981" />
            <rect x={-78} y={-62} width={26} height={24} rx={5} fill="#D1FAE5" />
            <polygon points="-44,-24 84,32 62,48 -44,6" fill="#F59E0B" />
            <line x1={-40} y1={-18} x2={76} y2={32} stroke="#FEF08A" strokeWidth={4} strokeLinecap="round" />
            {/* Cute cartoon passenger sliding joyfully down the slide */}
            <g transform="translate(8, -16) rotate(24)">
              <circle cx={-6} cy={-26} r={16} fill="#F7C59F" />
              <path d="M -21 -30 C -18 -46 6 -46 9 -30 Z" fill="#1E1B4B" />
              <circle cx={0} cy={-26} r={2.5} fill="#13103D" />
              <path d="M -4 -18 Q 2 -14 6 -19" fill="none" stroke="#13103D" strokeWidth={2} strokeLinecap="round" />
              <rect x={-16} y={-10} width={24} height={26} rx={10} fill="#0284C7" />
              <rect x={-2} y={8} width={28} height={11} rx={5.5} fill="#1E293B" />
            </g>
            <text x={0} y={76} textAnchor="middle" fill="#1E293B" fontSize={26} fontWeight={800} fontFamily={DEFAULT_FONT_FAMILY}>
              خروج اضطراری
            </text>
          </g>

          {/* Left & Right Kurzgesagt First-Person Cartoon Hands gripping the Safety Card! */}
          {/* Left gripping hand + connected teal hoodie forearm entering cleanly from left edge */}
          <g transform="translate(-282, 130)">
            {/* Back fingers behind card edge */}
            <rect x={-18} y={-38} width={38} height={92} rx={18} fill="#DE996F" />
            {/* Connected forearm sleeve extending seamlessly past left edge of frame */}
            <path d="M -310 26 L -16 -14 L -4 56 L -310 112 Z" fill="#0E7490" />
            <path d="M -310 82 L -8 34 L -4 56 L -310 112 Z" fill="#155E75" opacity={0.7} />
            <path d="M -28 -10 L -14 -14 L -2 54 L -16 58 Z" fill="#22D3EE" opacity={0.7} />
            {/* Foreground rounded thumb resting cleanly on front of Safety Card */}
            <rect x={-16} y={-24} width={62} height={36} rx={18} fill="#F7C59F" />
            <rect x={24} y={-16} width={16} height={20} rx={8} fill="#FDE4CF" opacity={0.7} />
          </g>

          {/* Right gripping hand + connected teal hoodie forearm entering cleanly from right edge */}
          <g transform="translate(282, 130)">
            <rect x={-20} y={-38} width={38} height={92} rx={18} fill="#DE996F" />
            <path d="M 310 26 L 16 -14 L 4 56 L 310 112 Z" fill="#0E7490" />
            <path d="M 310 82 L 8 34 L 4 56 L 310 112 Z" fill="#155E75" opacity={0.7} />
            <path d="M 28 -10 L 14 -14 L 2 54 L 16 58 Z" fill="#22D3EE" opacity={0.7} />
            {/* Foreground rounded thumb resting cleanly on front of Safety Card */}
            <rect x={-46} y={-24} width={62} height={36} rx={18} fill="#F7C59F" />
            <rect x={-40} y={-16} width={16} height={20} rx={8} fill="#FDE4CF" opacity={0.7} />
          </g>
        </g>

        {/* Subtle Unboxed Instagram Engagement Whisper tucked cleanly inside seat pocket */}
        {engageOpacity > 0.01 ? (
          <g opacity={engageOpacity}>
            <text
              x={565}
              y={1308}
              textAnchor="middle"
              fill="#FEF08A"
              fontSize={38}
              fontWeight={900}
              fontFamily={DEFAULT_FONT_FAMILY}
              direction="rtl"
              style={{ filter: 'drop-shadow(0 4px 0 rgba(9, 16, 46, 0.92))' }}
            >
              تو حالت پرواز می‌زنی؟
            </text>
          </g>
        ) : null}

        {/* Playful PopBurst as Safety Card springs out */}
        <PopBurst
          x={540}
          y={420}
          localFrame={frame - 14}
          color="#FACC15"
          secondary="#38BDF8"
          radius={145}
        />

        {/* Gentle Twilight-Indigo Loop Wash blending smoothly back into Frame 0 */}
        {loopBlendOpacity > 0.005 ? (
          <rect x={0} y={0} width={1080} height={1920} fill="#0D1B4C" opacity={loopBlendOpacity} />
        ) : null}
      </svg>
    </AirplaneWorldStage>
  );
};

export const Act4BatteryAndFinale: React.FC = () => {
  const s6Dur = CUES.s7Start - CUES.s6Start;
  const s7Dur = CUES.s8Start - CUES.s7Start;
  const s8Dur = CUES.end - CUES.s8Start;

  return (
    <>
      <Sequence durationInFrames={s6Dur} name="Scene6-StratosphereBattery">
        <Scene6StratosphereBattery />
      </Sequence>
      <Sequence from={s6Dur} durationInFrames={s7Dur} name="Scene7-CalmRecap">
        <Scene7CalmRecap />
      </Sequence>
      <Sequence from={s6Dur + s7Dur} durationInFrames={s8Dur} name="Scene8-SafetyCardPunchline">
        <Scene8SafetyCardPunchline />
      </Sequence>
    </>
  );
};
