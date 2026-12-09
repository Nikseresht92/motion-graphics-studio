import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_FONT_FAMILY, clamp, seededRandom } from '../../../engine';
import {
  PopBurst,
  PuppetActor,
  VibrantKurzgesagtWorld,
  clampOpts,
  overlaySvgStyle,
  squashFromSpring,
} from '../shared';
import { CUES, SPRITES } from '../timings';

// Clean 4-3-2-1 pyramid fan of 10 front-facing coins (no colliding vertical totem pole!)
const COIN_PYRAMID = [
  // Bottom row (4 coins)
  { dx: -108, y: 830, delay: 16 },
  { dx: -36, y: 830, delay: 20 },
  { dx: 36, y: 830, delay: 24 },
  { dx: 108, y: 830, delay: 28 },
  // Second row (3 coins)
  { dx: -72, y: 762, delay: 33 },
  { dx: 0, y: 762, delay: 37 },
  { dx: 72, y: 762, delay: 41 },
  // Third row (2 coins)
  { dx: -36, y: 694, delay: 46 },
  { dx: 36, y: 694, delay: 51 },
  // Top crown coin (10th coin!)
  { dx: 0, y: 626, delay: 57 },
];

const LASER_SPARKS = Array.from({ length: 16 }, (_, i) => ({
  ang: -Math.PI + seededRandom(401 + i * 11) * Math.PI * 2,
  dist: 55 + seededRandom(433 + i * 17) * 145,
  r: 5 + seededRandom(461 + i * 7) * 5.5,
  color: i % 2 === 0 ? '#38BDF8' : '#FEF08A',
  side: i % 2 === 0 ? 315 : 735,
}));

const IMPURITY_BLIPS = [
  { x: 465, y: 878, phase: 0.3 },
  { x: 560, y: 855, phase: 1.5 },
  { x: 645, y: 902, phase: 2.7 },
  { x: 740, y: 868, phase: 3.9 },
  { x: 805, y: 928, phase: 5.1 },
];

const PALETTE_ACT1_HOOK = {
  top: '#0D3B8E',
  mid: '#0096C7',
  bottom: '#023E8A',
  halo: '#90E0EF',
  sunbeam: '#FEF08A',
  floor: '#1B1464',
  floorRim: '#FFD166',
  moteColor: '#FEF08A',
};

const PALETTE_ACT1_CUTAWAY = {
  top: '#2E1065',
  mid: '#5B21B6',
  bottom: '#1E1B4B',
  halo: '#C084FC',
  sunbeam: '#38BDF8',
  moteColor: '#7DD3FC',
};

/**
 * Scenes 1 & 2 (0..240f): Grounded Bouncing Cable Puppets & 1x vs 10x Pyramid Coin Cluster -> Floating Mirror Equality!
 */
const World1TwoCablePuppets: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const s2Start = CUES.s2Start; // 150f
  const s2Local = Math.max(0, frame - s2Start);

  const leftDrop = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 10, stiffness: 155 } });
  const rightDrop = spring({ frame: Math.max(0, frame - 12), fps, config: { damping: 10, stiffness: 155 } });
  const leftSq = squashFromSpring(leftDrop, 0.28);
  const rightSq = squashFromSpring(rightDrop, 0.28);

  const liftP = spring({ frame: s2Local, fps, config: { damping: 12, stiffness: 140 } });
  const s1Fade = interpolate(frame, [s2Start - 4, s2Start + 10], [1, 0], clampOpts);
  const s2Fade = interpolate(frame, [s2Start, s2Start + 14], [0, 1], clampOpts);

  // Grounded neatly on tabletop floor (floorY=1260), lifting smoothly to y=895 in S2
  const leftY = interpolate(leftDrop, [0, 1], [620, 1085]) - liftP * 190 + Math.sin(frame * 0.11) * (5 + liftP * 9);
  const rightY = interpolate(rightDrop, [0, 1], [620, 1085]) - liftP * 190 + Math.cos(frame * 0.11) * (5 + liftP * 9);
  const leftX = 270 + liftP * 20;
  const rightX = 770 - liftP * 20;
  const mirrorSway = Math.sin(s2Local * 0.18) * 10 * liftP;

  // Celebratory micro-bounce of premium cable when the 10th crown coin lands at frame 62!
  const coinLandBounce =
    frame >= 61 && frame <= 76 ? Math.sin(((frame - 61) / 15) * Math.PI) * 0.085 : 0;

  const qPop = spring({ frame: Math.max(0, frame - 24), fps, config: { damping: 9, stiffness: 175 } });
  const qBob = Math.sin(frame * 0.12) * 10;
  const tag10Pop = spring({ frame: Math.max(0, frame - 62), fps, config: { damping: 9, stiffness: 205 } });
  const eqPop = spring({ frame: Math.max(0, s2Local - 8), fps, config: { damping: 10, stiffness: 195 } });

  const camScale = interpolate(frame, [0, CUES.s3Start], [1, 1.06], clampOpts);

  return (
    <VibrantKurzgesagtWorld
      palette={PALETTE_ACT1_HOOK}
      frame={frame}
      cameraScale={camScale}
      showClouds
      showSunbeams
      floorY={1255}
    >
      {/* Grounded Contact Shadows sitting cleanly on the tabletop surface */}
      <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, zIndex: 4 }}>
        <ellipse
          cx={leftX}
          cy={1272}
          rx={155 * clamp(leftDrop, 0, 1) * (1 - liftP * 0.38)}
          ry={26 * (1 - liftP * 0.38)}
          fill="#0C0A3E"
          opacity={0.44 * (1 - liftP * 0.45)}
        />
        <ellipse
          cx={rightX}
          cy={1272}
          rx={160 * clamp(rightDrop, 0, 1) * (1 - liftP * 0.38)}
          ry={26 * (1 - liftP * 0.38)}
          fill="#0C0A3E"
          opacity={0.44 * (1 - liftP * 0.45)}
        />
      </svg>

      {/* LEFT PUPPET: Live Bouncing Cheap Gray Cable */}
      <PuppetActor
        src={SPRITES.cableCheap}
        x={leftX}
        y={leftY}
        size={405}
        scaleX={leftSq.sx}
        scaleY={leftSq.sy}
        rotate={-2 + mirrorSway}
        zIndex={10}
      />

      {/* RIGHT PUPPET: Live Bouncing Premium Braided Cable */}
      <PuppetActor
        src={SPRITES.cablePremium}
        x={rightX}
        y={rightY}
        size={415}
        scaleX={rightSq.sx * (1 + coinLandBounce)}
        scaleY={rightSq.sy * (1 - coinLandBounce)}
        rotate={2 - mirrorSway}
        glowColor="rgba(250, 204, 21, 0.34)"
        zIndex={10}
      />

      {/* SCENE 1: Clean 1x Coin vs Staggered 10-Coin Pyramid Cluster (zero text/cable overlap!) */}
      {s1Fade > 0.01 ? (
        <div style={{ position: 'absolute', inset: 0, opacity: s1Fade, zIndex: 12 }}>
          <PuppetActor
            src={SPRITES.goldCoin}
            x={leftX}
            y={825 - (1 - clamp(leftDrop, 0, 1)) * 120 + Math.sin(frame * 0.14) * 5}
            size={96}
            scaleX={clamp(leftDrop, 0, 1)}
            scaleY={clamp(leftDrop, 0, 1)}
            rotate={Math.sin(frame * 0.1) * 5}
            shadowOffsetY={9}
          />

          {COIN_PYRAMID.map((c, idx) => {
            const cSpr = spring({
              frame: Math.max(0, frame - c.delay),
              fps,
              config: { damping: 10, stiffness: 225 },
            });
            const cSq = squashFromSpring(cSpr, 0.24);
            const dropY = interpolate(cSpr, [0, 1], [-200, 0]);
            const bob = Math.sin(frame * 0.13 + idx * 0.7) * 3.5;
            return frame >= c.delay ? (
              <PuppetActor
                key={`gc-${idx}`}
                src={SPRITES.goldCoin}
                x={rightX + c.dx}
                y={c.y + dropY + bob}
                size={88}
                scaleX={cSq.sx}
                scaleY={cSq.sy}
                rotate={Math.sin(idx * 1.9) * 5}
                shadowOffsetY={7}
                zIndex={12 + idx}
              />
            ) : null;
          })}

          <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, zIndex: 26 }}>
            <text
              x={leftX}
              y={730}
              textAnchor="middle"
              fontFamily={DEFAULT_FONT_FAMILY}
              fontSize={58}
              fontWeight={900}
              fill="#FFFFFF"
              style={{ filter: 'drop-shadow(0 5px 0 rgba(14, 10, 56, 0.85))' }}
            >
              ۱×
            </text>

            <g transform={`translate(${rightX}, 530) scale(${clamp(tag10Pop, 0, 1.15)})`}>
              <text
                x={0}
                y={0}
                textAnchor="middle"
                fontFamily={DEFAULT_FONT_FAMILY}
                fontSize={76}
                fontWeight={900}
                fill="#FEF08A"
                style={{ filter: 'drop-shadow(0 6px 0 rgba(15, 10, 54, 0.9))' }}
              >
                ۱۰×
              </text>
            </g>

            {/* Giant Playful Kurzgesagt Question Mark */}
            <g transform={`translate(520, ${450 + qBob}) scale(${clamp(qPop, 0, 1.12)})`}>
              <circle cx={0} cy={0} r={90} fill="#1B1464" fillOpacity={0.86} stroke="#FFD166" strokeWidth={8} />
              <text
                x={0}
                y={40}
                textAnchor="middle"
                fontFamily={DEFAULT_FONT_FAMILY}
                fontSize={126}
                fontWeight={900}
                fill="#FEF08A"
              >
                ؟
              </text>
            </g>

            <PopBurst x={rightX} y={626} localFrame={frame - 62} color="#FEF08A" secondary="#38BDF8" radius={155} />
          </svg>
        </div>
      ) : null}

      {/* SCENE 2: Playful Equality Sign between the Mirror-Floating Cables */}
      {s2Fade > 0.01 ? (
        <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, opacity: s2Fade, zIndex: 20 }}>
          <g transform={`translate(520, 895) scale(${clamp(eqPop, 0, 1.12)})`}>
            <circle cx={0} cy={0} r={76} fill="#1B1464" stroke="#FFD166" strokeWidth={8} />
            <rect x={-35} y={-20} width={70} height={15} rx={7.5} fill="#FEF08A" />
            <rect x={-35} y={8} width={70} height={15} rx={7.5} fill="#FEF08A" />
          </g>
          <PopBurst x={520} y={895} localFrame={s2Local - 8} color="#FFD166" secondary="#FFFFFF" radius={140} />
        </svg>
      ) : null}
    </VibrantKurzgesagtWorld>
  );
};

/**
 * Scenes 3 & 4 (240..570f): Royal Violet Workshop!
 * - Horizontal cyan laser literally slices THROUGH both cables at y=860
 * - Both cutaways anchor flush with the LEFT screen edge (zero floating cut borders!)
 * - In S4, thin impure wire strands emerge directly from INSIDE the hollow cheap-plastic core!
 */
const World2CutawayWorkshop: React.FC<{ localFrame: number; fps: number }> = ({
  localFrame,
  fps,
}) => {
  const s4Start = CUES.s4Start - CUES.s3Start; // 180f
  const s4Local = Math.max(0, localFrame - s4Start);

  // Phase 1 (0..38f): Horizontal cyan laser slices directly ACROSS both cables at y=860!
  const laserX = interpolate(localFrame, [3, 24], [75, 975], {
    ...clampOpts,
    easing: Easing.inOut(Easing.cubic),
  });
  const laserOp = interpolate(localFrame, [2, 6, 22, 34], [0, 1, 1, 0], clampOpts);
  const splitKick = interpolate(localFrame, [18, 40], [0, 1], {
    ...clampOpts,
    easing: Easing.out(Easing.cubic),
  });
  const sliceShake = localFrame >= 16 && localFrame <= 30 ? (30 - localFrame) * 1.15 : 0;

  // Phase 2 (22..180f): Left-edge flush cutaway puppets slide in cleanly from off-screen left!
  const topEnter = spring({ frame: Math.max(0, localFrame - 22), fps, config: { damping: 11, stiffness: 155 } });
  const botEnter = spring({ frame: Math.max(0, localFrame - 38), fps, config: { damping: 11, stiffness: 155 } });
  const topSq = squashFromSpring(topEnter, 0.22);
  const botSq = squashFromSpring(botEnter, 0.22);

  // Phase 3 (S4: 180..330f): Pure copper exits cleanly, cheap jacket glides down to y=880 (still edge-flush!),
  // and thin scraggly impure strands spring RIGHT OUT OF its hollow core opening!
  const s4Shift = spring({ frame: s4Local, fps, config: { damping: 12, stiffness: 145 } });
  const strandsEnter = spring({ frame: Math.max(0, s4Local - 6), fps, config: { damping: 9, stiffness: 175 } });
  const strandsSq = squashFromSpring(strandsEnter, 0.24);
  const trembleY = Math.sin(s4Local * 0.9) * 4.5;
  const trembleRot = Math.cos(s4Local * 0.72) * 2.2;

  // Flush-left positions: size=580 -> half=290. At x=265, left edge is -25px (off-screen!).
  // In S4, cheap jacket moves to x=155 (left edge = -135px, core hole sits cleanly at x=350, y=885!)
  const cheapCutX = interpolate(topEnter, [0, 1], [-320, 265]) - s4Shift * 110;
  const cheapCutY = 655 + Math.sin(localFrame * 0.08) * 7 + s4Shift * 225;

  const copperCutX = interpolate(botEnter, [0, 1], [-320, 265]) - s4Shift * 420;
  const copperCutY = 1110 + Math.cos(localFrame * 0.08) * 7 + s4Shift * 340;

  // Thin strands (size=560 -> half=280): placed at x=605 -> left root sits at x=325 (tucked INSIDE cheap jacket's core at x=350!)
  const strandsX = interpolate(strandsEnter, [0, 1], [415, 605]);
  const strandsY = 890 + trembleY;

  const camScale =
    1.01 + interpolate(s4Shift, [0, 1], [0, 0.08]) + interpolate(localFrame, [0, 330], [0, 0.03], clampOpts);

  return (
    <VibrantKurzgesagtWorld
      palette={PALETTE_ACT1_CUTAWAY}
      frame={localFrame + CUES.s3Start}
      cameraScale={camScale}
      shake={sliceShake}
      showSunbeams
    >
      {/* Pre-Slice Cables positioned right along the y=860 laser path! */}
      {localFrame < 40 ? (
        <div style={{ position: 'absolute', inset: 0, opacity: 1 - splitKick, zIndex: 11 }}>
          <PuppetActor
            src={SPRITES.cableCheap}
            x={315 - splitKick * 320}
            y={860 - splitKick * 90}
            size={360}
            rotate={-splitKick * 28}
          />
          <PuppetActor
            src={SPRITES.cablePremium}
            x={735 + splitKick * 320}
            y={860 + splitKick * 90}
            size={365}
            rotate={splitKick * 28}
          />
        </div>
      ) : null}

      {/* S4 HERO PUPPET: Thin Impure Wire Strands emerging RIGHT OUT of the hollow core of cheap plastic! */}
      {s4Local > 2 ? (
        <PuppetActor
          src={SPRITES.cutThinStrands}
          x={strandsX}
          y={strandsY}
          size={560}
          scaleX={strandsSq.sx}
          scaleY={strandsSq.sy}
          rotate={trembleRot}
          opacity={clamp(strandsEnter * 1.5, 0, 1)}
          transformOrigin="10% 50%"
          zIndex={11}
        />
      ) : null}

      {/* TOP PUPPET: 3D Sliced Cheap Cable (Anchored flush off left screen edge, zero exposed cut edge!) */}
      <PuppetActor
        src={SPRITES.cutCheapPlastic}
        x={cheapCutX}
        y={cheapCutY}
        size={580}
        scaleX={topSq.sx}
        scaleY={topSq.sy}
        rotate={Math.sin(localFrame * 0.08) * 1.5}
        opacity={clamp(topEnter * 1.4, 0, 1)}
        transformOrigin="0% 50%"
        zIndex={13}
      />

      {/* BOTTOM PUPPET: 3D Sliced Pure Copper Cable (Anchored flush off left screen edge!) */}
      <PuppetActor
        src={SPRITES.cutPureCopper}
        x={copperCutX}
        y={copperCutY}
        size={580}
        scaleX={botSq.sx}
        scaleY={botSq.sy}
        rotate={Math.cos(localFrame * 0.08) * 1.5}
        opacity={clamp(botEnter * 1.4, 0, 1) * (1 - s4Shift)}
        glowColor="rgba(251, 146, 60, 0.34)"
        transformOrigin="0% 50%"
        zIndex={12}
      />

      {/* SVG Motion Accents: Horizontal Laser Cut, Safe-Zone Callouts & S4 Microscope Reticle */}
      <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, zIndex: 20 }}>
        {/* Horizontal Cyan Laser Beam literally cutting through BOTH cables at y=860 */}
        {laserOp > 0.01 ? (
          <g opacity={laserOp}>
            <line
              x1={75}
              y1={860}
              x2={laserX}
              y2={860}
              stroke="#38BDF8"
              strokeWidth={32}
              strokeLinecap="round"
              opacity={0.44}
            />
            <line
              x1={75}
              y1={860}
              x2={laserX}
              y2={860}
              stroke="#FFFFFF"
              strokeWidth={9}
              strokeLinecap="round"
            />
            <circle cx={laserX} cy={860} r={24} fill="#FEF08A" />
            {LASER_SPARKS.map((sp, i) => {
              const p = interpolate(localFrame, [10, 34], [0, 1], clampOpts);
              return (
                <circle
                  key={`lsp-${i}`}
                  cx={sp.side + Math.cos(sp.ang) * sp.dist * p}
                  cy={860 + Math.sin(sp.ang) * sp.dist * p}
                  r={sp.r * (1 - p * 0.5)}
                  fill={sp.color}
                  opacity={1 - p}
                />
              );
            })}
          </g>
        ) : null}

        {/* S3 Crisp Floating Callouts with Pointers — comfortably inside Instagram Reels safe zone (x <= 860!) */}
        {localFrame >= 36 && s4Shift < 0.85 ? (
          <g opacity={interpolate(localFrame, [36, 52], [0, 1], clampOpts) * (1 - s4Shift)}>
            <path
              d="M 605 648 Q 570 648 545 654"
              fill="none"
              stroke="#FDA4AF"
              strokeWidth={6}
              strokeLinecap="round"
            />
            <polygon points="540,655 562,642 560,666" fill="#FDA4AF" />
            <text
              x={748}
              y={662}
              textAnchor="middle"
              fontFamily={DEFAULT_FONT_FAMILY}
              fontSize={46}
              fontWeight={900}
              fill="#FDA4AF"
              style={{ filter: 'drop-shadow(0 5px 0 rgba(22, 10, 58, 0.92))' }}
            >
              ۸۰٪ پلاستیک!
            </text>

            <path
              d="M 610 1118 Q 575 1118 548 1114"
              fill="none"
              stroke="#FEF08A"
              strokeWidth={6}
              strokeLinecap="round"
            />
            <polygon points="542,1114 564,1102 562,1126" fill="#FEF08A" />
            <text
              x={745}
              y={1130}
              textAnchor="middle"
              fontFamily={DEFAULT_FONT_FAMILY}
              fontSize={44}
              fontWeight={900}
              fill="#FEF08A"
              style={{ filter: 'drop-shadow(0 5px 0 rgba(22, 10, 58, 0.92))' }}
            >
              مس خالص ✓
            </text>
          </g>
        ) : null}

        {/* S4 Rotating Microscope Reticle & Blinking Impurity Warning Dots */}
        {s4Local > 8 ? (
          <g opacity={clamp(strandsEnter, 0, 1)}>
            <g transform={`translate(635, 890) rotate(${s4Local * 1.15})`}>
              <circle
                cx={0}
                cy={0}
                r={268}
                fill="none"
                stroke="#38BDF8"
                strokeWidth={7}
                strokeDasharray="32 22"
                opacity={0.85}
              />
            </g>
            <circle cx={635} cy={890} r={286} fill="none" stroke="#FF4D6D" strokeWidth={4} opacity={0.5} />

            {IMPURITY_BLIPS.map((b, idx) => {
              const pulse = 0.28 + 0.72 * Math.abs(Math.sin(s4Local * 0.2 + b.phase));
              return (
                <g key={`imp-${idx}`} transform={`translate(${b.x}, ${b.y + trembleY})`} opacity={pulse}>
                  <circle cx={0} cy={0} r={20} fill="#FF4D6D" opacity={0.36} />
                  <circle cx={0} cy={0} r={8.5} fill="#FEF08A" stroke="#FF4D6D" strokeWidth={3} />
                </g>
              );
            })}
          </g>
        ) : null}

        <PopBurst x={315} y={860} localFrame={localFrame - 14} color="#38BDF8" secondary="#FEF08A" radius={145} />
        <PopBurst x={735} y={860} localFrame={localFrame - 20} color="#38BDF8" secondary="#FEF08A" radius={145} />
        <PopBurst x={635} y={890} localFrame={s4Local - 10} color="#FF4D6D" secondary="#38BDF8" radius={155} />
      </svg>
    </VibrantKurzgesagtWorld>
  );
};

/**
 * Act 1 (Frames 0..570): Grounded Cable Puppets & Coin Pyramid -> Dual Laser Slice & Edge-Flush Cutaways
 */
export const Act1_HookAndCutaway: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < CUES.s3Start) {
    return <World1TwoCablePuppets frame={frame} fps={fps} />;
  }
  return <World2CutawayWorkshop localFrame={frame - CUES.s3Start} fps={fps} />;
};
