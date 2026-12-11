import React from 'react';
import { Easing, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_FONT_FAMILY } from '../../../engine';
import { computeBatteryDrainState } from '../math';
import {
  KurzgesagtBoredPassenger,
  KurzgesagtJet,
  KurzgesagtPhone,
  KurzgesagtPilot,
} from '../props/Characters';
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

          {/* Tiny Ground Cell Tower coverage domes that STOP way down at Earth's surface */}
          {[330, 540, 750].map((tx, idx) => (
            <g key={`et-${idx}`} transform={`translate(${tx}, ${1292 + Math.abs(idx - 1) * 18})`}>
              <path d="M -52 12 A 52 38 0 0 1 52 12 Z" fill="#38BDF8" opacity={0.22} />
              <line x1={0} y1={12} x2={0} y2={-16} stroke="#94A3B8" strokeWidth={3.5} />
              <circle cx={0} cy={-18} r={4} fill="#38BDF8" />
            </g>
          ))}
        </g>

        {/* Clean Numeric Altitude Ruler along Left Margin (Beat 11 — no verbose banner) */}
        <g opacity={interpolate(drainT, [0, 0.75], [1, 0], clampOpts)}>
          <line x1={142} y1={450} x2={142} y2={1260} stroke="#60A5FA" strokeWidth={3.5} opacity={0.65} />
          {[0, 1, 2, 3, 4, 5].map((tick) => {
            const ty = 450 + tick * 162;
            return (
              <line
                key={`alt-${tick}`}
                x1={128}
                y1={ty}
                x2={156}
                y2={ty}
                stroke={tick === 0 ? '#FACC15' : '#60A5FA'}
                strokeWidth={tick === 0 ? 5.5 : 3}
              />
            );
          })}
          <text
            x={236}
            y={464}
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
            x={224}
            y={1272}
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

        {/* High-Altitude Cruising Jetliner (Beat 11) */}
        <g opacity={interpolate(drainT, [0, 0.7], [1, 0], clampOpts)}>
          <KurzgesagtJet
            x={550 + Math.sin(frame * 0.03) * 35}
            y={450}
            scale={0.76}
            rotate={0}
            frame={frame}
            stipplePrefix="airS6"
          />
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

        {/* Left Sculpted Plinth: Grumpy Pilot (Beat 14) */}
        {frame >= pilotStart ? (
          <g
            transform={`translate(300, ${interpolate(pilotSpring, [0, 1], [1165, 1005], clampOpts)}) scale(${interpolate(pilotSpring, [0, 1], [0.7, 1.02], clampOpts)})`}
            opacity={interpolate(frame, [pilotStart, pilotStart + 10], [0, 1], clampOpts)}
          >
            <ellipse cx={0} cy={138} rx={165} ry={46} fill="#16294F" />
            <ellipse cx={0} cy={122} rx={165} ry={46} fill="#25447A" />
            <ellipse cx={0} cy={122} rx={142} ry={34} fill="#1A3363" />

            <KurzgesagtPilot
              x={0}
              y={-52}
              scale={0.78}
              frame={frame}
              mood="annoyed"
              staticShake={3.4}
              stipplePrefix="airS7"
            />

            {/* Crackling static spark beside headset */}
            <path
              d="M -94 -55 L -118 -72 L -104 -82 L -128 -98"
              fill="none"
              stroke="#FB7185"
              strokeWidth={6.5}
              strokeLinecap="round"
            />

            <text
              x={0}
              y={236}
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize={38}
              fontWeight={900}
              fontFamily={DEFAULT_FONT_FAMILY}
              direction="rtl"
              style={{ filter: 'drop-shadow(0 4px 0 rgba(15, 34, 68, 0.9))' }}
            >
              اعصاب خلبان
            </text>
            <PopBurst
              x={0}
              y={-55}
              localFrame={frame - pilotStart}
              color="#FB7185"
              secondary="#FACC15"
              radius={130}
            />
          </g>
        ) : null}

        {/* Right Sculpted Plinth: Dead 0% Phone (Beat 15) */}
        {frame >= phoneStart ? (
          <g
            transform={`translate(780, ${interpolate(phoneSpring, [0, 1], [1165, 1005], clampOpts)}) scale(${interpolate(phoneSpring, [0, 1], [0.7, 1.02], clampOpts)})`}
            opacity={interpolate(frame, [phoneStart, phoneStart + 10], [0, 1], clampOpts)}
          >
            <ellipse cx={0} cy={138} rx={165} ry={46} fill="#16294F" />
            <ellipse cx={0} cy={122} rx={165} ry={46} fill="#25447A" />
            <ellipse cx={0} cy={122} rx={142} ry={34} fill="#1A3363" />

            <KurzgesagtPhone
              x={0}
              y={-32}
              scale={0.55}
              rotate={8}
              frame={frame}
              mood="sleeping"
              showBatteryCutaway
              batteryPercent={0}
              showFloorShadow={false}
              stipplePrefix="airS7"
            />

            {/* Floating zZz above dead phone */}
            <text
              x={94}
              y={-148 + Math.sin(frame * 0.14) * 8}
              textAnchor="middle"
              fill="#BAE6FD"
              fontSize={36}
              fontWeight={900}
              fontFamily={DEFAULT_FONT_FAMILY}
              direction="ltr"
            >
              zZz
            </text>

            <text
              x={0}
              y={236}
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize={38}
              fontWeight={900}
              fontFamily={DEFAULT_FONT_FAMILY}
              direction="rtl"
              style={{ filter: 'drop-shadow(0 4px 0 rgba(15, 34, 68, 0.9))' }}
            >
              گوشی خاموش
            </text>
            <PopBurst
              x={0}
              y={-40}
              localFrame={frame - phoneStart}
              color="#38BDF8"
              secondary="#FB7185"
              radius={130}
            />
          </g>
        ) : null}
      </svg>
    </AirplaneWorldStage>
  );
};

/**
 * Scene 8 (01:09 - 01:16): Comedic Seatback Pocket, Bored Passenger peeking over Safety Card,
 * Spinning Boredom Clock, subtle engagement nudge & smooth twilight loop cue!
 */
const Scene8SafetyCardPunchline: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const s8Dur = CUES.end - CUES.s8Start; // 210f

  // Safety card slides smoothly out of the mesh seatback pocket
  const cardSpring = spring({
    frame: Math.max(0, frame - 10),
    fps,
    config: { damping: 14, stiffness: 145 },
  });
  const cardY = interpolate(cardSpring, [0, 1], [310, 0], clampOpts);
  const cardRot =
    interpolate(cardSpring, [0, 1], [6, -2.2], clampOpts) + Math.sin(frame * 0.05) * 0.8;

  // Bored passenger peeks up slightly after the card pops
  const passengerSpring = spring({
    frame: Math.max(0, frame - 24),
    fps,
    config: { damping: 15, stiffness: 130 },
  });
  const passengerY = interpolate(passengerSpring, [0, 1], [485, 368], clampOpts);

  // Highlight cycle across the 4 safety card panels as if memorizing each one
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
        <polygon points="360,0 720,0 980,1400 100,1400" fill="#FEF08A" opacity={0.055} />

        {/* Sculpted Full-Frame Airplane Seatback in Front of Passenger */}
        <g>
          {/* Side cabin window silhouette peek on left */}
          <rect x={-35} y={360} width={118} height={360} rx={58} fill="#091438" stroke="#334E80" strokeWidth={12} />
          <ellipse cx={24} cy={610} rx={65} ry={34} fill="#38BDF8" opacity={0.28} />

          {/* Main cushioned seatback shell */}
          <path
            d="M 136 250 C 136 168 230 132 540 132 C 850 132 944 168 944 250 L 966 1540 L 114 1540 Z"
            fill="#1D2B5E"
          />
          {/* Hue-shifted right side shadow bevel */}
          <path
            d="M 790 156 C 900 170 944 202 944 250 L 966 1540 L 824 1540 Z"
            fill="#131E47"
          />
          {/* Quilted headrest fabric cover */}
          <path
            d="M 214 218 C 214 176 320 156 540 156 C 760 156 866 176 866 218 L 856 365 Q 540 388 224 365 Z"
            fill="#283C7A"
          />
          <path d="M 234 358 Q 540 382 846 358" fill="none" stroke="#60A5FA" strokeWidth={4} opacity={0.4} />

          {/* Folded Tray Table outline & central plastic turn-latch */}
          <rect x={188} y={405} width={704} height={545} rx={34} fill="#24356E" stroke="#131D45" strokeWidth={8} />
          <rect x={492} y={392} width={96} height={32} rx={14} fill="#0F173B" />
          <rect x={516} y={399} width={48} height={18} rx={9} fill="#94A3B8" />
        </g>

        {/* Animated Spinning Boredom Clock at Upper-Right showing endless flight hours */}
        <g
          transform={`translate(848, ${332 + Math.sin(frame * 0.08) * 5}) scale(${spring({ frame: Math.max(0, frame - 20), fps, config: { damping: 14, stiffness: 160 } })})`}
        >
          <circle cx={0} cy={0} r={54} fill="#0F173D" />
          <circle cx={0} cy={0} r={46} fill="#F8FAFC" />
          {/* Cardinal clock ticks */}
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
          {/* Hour hand */}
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
          {/* Rapidly spinning minute hand */}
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

        {/* Hilarious Bored Kurzgesagt Passenger peeking deadpan right over the top of the Safety Card */}
        <g opacity={interpolate(frame, [22, 34], [0, 1], clampOpts)}>
          <KurzgesagtBoredPassenger
            x={556}
            y={passengerY}
            scale={1.16}
            frame={frame}
            stipplePrefix="airS8"
          />
        </g>

        {/* Hero Illustrated Aviation Safety Instruction Card rising out of the Seatback Pocket */}
        <g transform={`translate(560, ${785 + cardY}) rotate(${cardRot})`}>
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

          {/* 4 Charming Kurzgesagt Pictogram Panels (2x2 Grid) */}
          {/* Panel 1 (Top-Right): Seatbelt Buckle */}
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
            <rect x={-96} y={-24} width={78} height={32} rx={6} fill="#1E3A8A" />
            <rect x={18} y={-24} width={78} height={32} rx={6} fill="#1E3A8A" />
            <rect x={-24} y={-34} width={48} height={52} rx={10} fill="#64748B" />
            <rect x={-12} y={-22} width={24} height={28} rx={5} fill="#CBD5E1" />
            <text x={0} y={76} textAnchor="middle" fill="#1E293B" fontSize={26} fontWeight={800} fontFamily={DEFAULT_FONT_FAMILY}>
              کمربند ایمنی
            </text>
          </g>

          {/* Panel 2 (Top-Left): Yellow Oxygen Mask */}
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
            <line x1={0} y1={-88} x2={0} y2={-36} stroke="#475569" strokeWidth={5} />
            <path d="M -32 -36 L 32 -36 L 24 8 C 12 22 -12 22 -24 8 Z" fill="#FACC15" />
            <path d="M -18 8 L -22 36 Q 0 46 22 36 L 18 8 Z" fill="#BAE6FD" opacity={0.8} />
            <text x={0} y={76} textAnchor="middle" fill="#1E293B" fontSize={26} fontWeight={800} fontFamily={DEFAULT_FONT_FAMILY}>
              ماسک اکسیژن
            </text>
          </g>

          {/* Panel 3 (Bottom-Right): Bright Yellow Life Vest */}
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
            <path
              d="M -34 -74 L -14 -74 L -12 -32 L 12 -32 L 14 -74 L 34 -74 L 54 -14 L 46 38 L -46 38 L -54 -14 Z"
              fill="#FACC15"
            />
            <rect x={-48} y={6} width={96} height={14} rx={5} fill="#1E293B" />
            <circle cx={24} cy={-26} r={9} fill="#E11D48" />
            <text x={0} y={76} textAnchor="middle" fill="#1E293B" fontSize={26} fontWeight={800} fontFamily={DEFAULT_FONT_FAMILY}>
              جلیقه نجات
            </text>
          </g>

          {/* Panel 4 (Bottom-Left): Inflatable Emergency Slide */}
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
            <rect x={-82} y={-68} width={38} height={82} rx={8} fill="#10B981" />
            <polygon points="-44,-22 76,34 52,48 -44,6" fill="#F59E0B" />
            <g transform="translate(8, -14) rotate(24)">
              <circle cx={-12} cy={-22} r={12} fill="#1E293B" />
              <rect x={-22} y={-8} width={22} height={24} rx={10} fill="#0284C7" />
              <rect x={-4} y={6} width={28} height={10} rx={5} fill="#1E293B" />
            </g>
            <text x={0} y={76} textAnchor="middle" fill="#1E293B" fontSize={26} fontWeight={800} fontFamily={DEFAULT_FONT_FAMILY}>
              خروج اضطراری
            </text>
          </g>
        </g>

        {/* Woven Seatback Mesh Pocket Foreground overlapping bottom of Safety Card */}
        <g>
          <path d="M 188 1098 Q 540 1136 892 1098 L 892 1365 L 188 1365 Z" fill="#141F4A" opacity={0.95} />
          <path d="M 184 1098 Q 540 1136 896 1098" fill="none" stroke="#38BDF8" strokeWidth={12} strokeLinecap="round" opacity={0.75} />
          <g opacity={0.22} stroke="#93C5FD" strokeWidth={3}>
            {Array.from({ length: 11 }, (_, idx) => (
              <line key={`pm-${idx}`} x1={220 + idx * 64} y1={1118} x2={190 + idx * 64} y2={1355} />
            ))}
          </g>
        </g>

        {/* Poor Completely Dead Cartoon Phone tucked in the left corner of the pocket */}
        <g transform="translate(262, 1126) rotate(-14)">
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

        {/* Subtle Unboxed Instagram Engagement Whisper tucked cleanly inside seat pocket */}
        {engageOpacity > 0.01 ? (
          <g opacity={engageOpacity}>
            <text
              x={590}
              y={1282}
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
          x={560}
          y={450}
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
