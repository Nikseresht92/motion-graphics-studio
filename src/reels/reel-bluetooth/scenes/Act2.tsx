import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_FONT_FAMILY, DEFAULT_MONO_FAMILY, clamp, toPersianDigits } from '../../../engine';
import { SPECTRUM_LANES, computeAfhHopState, computeHopRateCounter } from '../math';
import {
  KurzgesagtEarbud,
  KurzgesagtHeadline,
  KurzgesagtKeyHalf,
  KurzgesagtPadlock,
  KurzgesagtPhone,
  KurzgesagtRadioArcs,
  LtrTechTag,
} from '../props/Characters';
import { KurzgesagtDeskProps, KurzgesagtJammerAppliance } from '../props/Environments';
import {
  DiamondSparkles,
  KurzgesagtBtDefs,
  KurzgesagtWorldStage,
  PopBurst,
  SteppedHalo,
  clampOpts,
  overlaySvgStyle,
} from '../props/World';
import { CUES } from '../timings';

const S5_DUR = CUES.s6Start - CUES.s5Start; // 179f
const S6_DUR = CUES.s7Start - CUES.s6Start; // 155f
const S7_DUR = CUES.s8Start - CUES.s7Start; // 205f
const S8_DUR = CUES.s9Start - CUES.s8Start; // 164f

/**
 * Scene 5 (656..835f): Royal Violet Cryptographic Vault Chamber!
 * Breaks the repetitive horizontal layout with a bold DIAGONAL vault-gear chamber:
 * Upper-left Phone conduit + Lower-right Earbud conduit feed two giant golden key halves
 * into a rotating central mechanical cipher vault that snaps into a blazing Golden Padlock!
 */
const Scene5SecretKey: React.FC<{ localFrame: number; fps: number }> = ({ localFrame, fps }) => {
  const lockAt = 64;
  const enter = spring({ frame: localFrame, fps, config: { damping: 12, stiffness: 155 } });
  const mergeP = interpolate(localFrame, [16, lockAt], [0, 1], {
    ...clampOpts,
    easing: Easing.inOut(Easing.cubic),
  });
  const locked = localFrame >= lockAt;
  const lockPop = spring({ frame: Math.max(0, localFrame - lockAt), fps, config: { damping: 9, stiffness: 205 } });
  const snapShake = localFrame >= lockAt && localFrame <= lockAt + 12 ? (lockAt + 12 - localFrame) * 0.75 : 0;

  const leftKeyX = interpolate(mergeP, [0, 1], [345, 488]);
  const rightKeyX = interpolate(mergeP, [0, 1], [705, 562]);

  return (
    <KurzgesagtWorldStage
      motif="cryptoVault"
      frame={localFrame + CUES.s5Start}
      cameraScale={1.01 + interpolate(localFrame, [0, S5_DUR], [0, 0.045], clampOpts)}
      shake={snapShake}
      haloY={890}
    >
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        <KurzgesagtBtDefs prefix="btS5" />

        {/* Central Rotating Cryptographic Vault Chamber Rings (cx=525, cy=890) */}
        <g transform="translate(525, 890)">
          {/* Outer heavy obsidian-indigo vault ring */}
          <circle cx={0} cy={0} r={318} fill="#16093D" opacity={0.85} />
          <g transform={`rotate(${localFrame * 0.55})`}>
            <circle cx={0} cy={0} r={318} fill="none" stroke="#7E22CE" strokeWidth={18} strokeDasharray="44 26" />
          </g>
          {/* Mid brass gear ring */}
          <g transform={`rotate(${-localFrame * 0.8})`}>
            <circle cx={0} cy={0} r={252} fill="none" stroke="#FACC15" strokeWidth={10} strokeDasharray="24 20" opacity={0.7} />
          </g>
          {/* Inner vault chamber */}
          <circle cx={0} cy={0} r={212} fill="#24105B" stroke="#A855F7" strokeWidth={6} />
          {/* 8 radial vault locking bolts */}
          {Array.from({ length: 8 }, (_, idx) => {
            const ang = (idx * 45 * Math.PI) / 180;
            const boltR = locked ? 206 : 226;
            return (
              <circle
                key={`vbolt-${idx}`}
                cx={Math.cos(ang) * boltR}
                cy={Math.sin(ang) * boltR}
                r={11}
                fill={locked ? '#FACC15' : '#A855F7'}
              />
            );
          })}
        </g>

        {/* Diagonal Energy Conduits from Upper-Left Phone Node & Lower-Right Earbud Node */}
        <path
          d="M 225 655 L 360 760 M 825 1125 L 690 1020"
          fill="none"
          stroke="#FACC15"
          strokeWidth={10}
          strokeDasharray="16 14"
          strokeLinecap="round"
          opacity={0.85}
        />
        {[0, 1, 2].map((i) => {
          const t = (((localFrame * 0.025 + i * 0.33) % 1) + 1) % 1;
          return (
            <g key={`vpart-${i}`}>
              <circle cx={225 + t * 145} cy={655 + t * 112} r={8} fill="#FEF08A" opacity={Math.sin(t * Math.PI)} />
              <circle cx={825 - t * 145} cy={1125 - t * 112} r={8} fill="#38BDF8" opacity={Math.sin(t * Math.PI)} />
            </g>
          );
        })}

        {/* Upper-Left Phone Node Medallion (breaks horizontal symmetry!) */}
        <g transform={`translate(205, 640) scale(${clamp(enter, 0, 1.04)})`}>
          <circle cx={0} cy={0} r={116} fill="#140938" stroke="#38BDF8" strokeWidth={7} />
          <KurzgesagtPhone
            x={0}
            y={4}
            scale={0.34}
            frame={localFrame + CUES.s5Start}
            rotate={-8}
            mood={locked ? 'proud' : 'focused'}
            stipplePrefix="btS5"
            showFloorShadow={false}
          />
        </g>

        {/* Lower-Right Earbud Node Medallion (diagonal counterpart!) */}
        <g transform={`translate(835, 1130) scale(${clamp(enter, 0, 1.04)})`}>
          <circle cx={0} cy={0} r={116} fill="#140938" stroke="#34D399" strokeWidth={7} />
          <KurzgesagtEarbud
            x={4}
            y={14}
            scale={0.36}
            frame={localFrame + CUES.s5Start}
            rotate={8}
            mood={locked ? 'proud' : 'focused'}
            stipplePrefix="btS5"
            showFloorShadow={false}
          />
        </g>

        {/* Forging Key Halves -> Snapping into Blazing Macro Golden Padlock inside the Vault */}
        {!locked ? (
          <g>
            <KurzgesagtKeyHalf x={leftKeyX} y={890} side="left" scale={1.18} />
            <KurzgesagtKeyHalf x={rightKeyX} y={890} side="right" scale={1.18} />
          </g>
        ) : (
          <g>
            <SteppedHalo cx={525} cy={890} rx={210} color="#FACC15" innerColor="#FEF08A" opacity={clamp(lockPop, 0, 1)} />
            <KurzgesagtPadlock x={525} y={890} scale={1.34 * clamp(lockPop, 0, 1.12)} frame={localFrame} locked />
            <g transform={`translate(525, 1265) scale(${clamp(lockPop, 0, 1.05)})`}>
              <LtrTechTag x={0} y={0} text="KEY: 9F4A-C2" color="#FEF08A" bg="#1E104E" size={27} />
            </g>
          </g>
        )}

        <PopBurst x={525} y={890} localFrame={localFrame - lockAt} color="#FACC15" secondary="#C084FC" radius={235} rays={14} />
        <DiamondSparkles frame={localFrame} points={[[830, 610], [215, 1125], [525, 555]]} />
        <KurzgesagtHeadline text="ساخت رمز مشترک" subText="دست دادن مخفی" size={76} />
      </svg>
    </KurzgesagtWorldStage>
  );
};

/**
 * Scene 6 (835..990f): Luminous Emerald Trust Studio Desk — Articulated Hinged Case & Instant Auto-Match!
 * Grounded on an illustrated studio desk with architectural lamp & steaming mug.
 * Charging case lid now features a visible metallic hinge knuckle connecting lid to base!
 */
const Scene6AutoReconnect: React.FC<{ localFrame: number; fps: number }> = ({ localFrame, fps }) => {
  const lidOpen = spring({ frame: Math.max(0, localFrame - 12), fps, config: { damping: 11, stiffness: 165 } });
  const budRise = spring({ frame: Math.max(0, localFrame - 24), fps, config: { damping: 10, stiffness: 155 } });
  const matchAt = 46;
  const matchPop = spring({ frame: Math.max(0, localFrame - matchAt), fps, config: { damping: 9, stiffness: 205 } });

  const lidDeg = interpolate(lidOpen, [0, 1], [0, -104], clampOpts);
  const budY = interpolate(budRise, [0, 1], [1005, 815]);

  return (
    <KurzgesagtWorldStage
      motif="emeraldTrust"
      frame={localFrame + CUES.s6Start}
      cameraScale={1.01 + interpolate(localFrame, [0, S6_DUR], [0, 0.04], clampOpts)}
      haloY={880}
    >
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        <KurzgesagtBtDefs prefix="btS6" />

        {/* Grounded Kurzgesagt Studio Desk with Desk Lamp & Steaming Coffee Mug */}
        <KurzgesagtDeskProps frame={localFrame + CUES.s6Start} />

        {/* Instant golden-emerald bridge strictly BEHIND devices */}
        {localFrame >= matchAt ? (
          <g opacity={clamp(matchPop, 0, 1)}>
            <KurzgesagtRadioArcs x={785} y={800} frame={localFrame} direction="left" color="#34D399" secondary="#FEF08A" maxR={265} />
            <path
              d="M 418 930 Q 545 815 680 860"
              fill="none"
              stroke="#34D399"
              strokeWidth={13}
              strokeDasharray="22 18"
              strokeLinecap="round"
            />
          </g>
        ) : null}

        {/* Phone resting cleanly on left side of desk, completely clear of desk lamp */}
        <KurzgesagtPhone
          x={318}
          y={1012}
          scale={0.76}
          frame={localFrame + CUES.s6Start}
          rotate={-3}
          mood={localFrame >= matchAt ? 'proud' : 'happy'}
          stipplePrefix="btS6"
          antennaGlow={localFrame >= matchAt}
        />

        {/* Sleek Cel-Shaded Kurzgesagt Charging Case (Back Cavity + Articulated Lid opening cleanly backward-left) */}
        <g transform="translate(785, 1114)">
          <ellipse cx={0} cy={132} rx={154} ry={20} fill="#041E26" opacity={0.52} />

          {/* Articulated Top Lid pivoting cleanly backward from metallic hinge pin (-118, -32) */}
          <g transform={`translate(-118, -32) rotate(${lidDeg}) translate(118, 32)`}>
            {/* Physical hinge bracket linking lid seamlessly to pin */}
            <rect x={-126} y={-50} width={28} height={36} rx={8} fill="#64748B" />
            <rect x={-122} y={-112} width={244} height={82} rx={36} fill="#E0F2FE" />
            <path d="M 35 -112 L 86 -112 A 36 36 0 0 1 122 -76 L 122 -30 L 35 -30 Z" fill="#BAE6FD" />
            <rect x={-96} y={-96} width={88} height={14} rx={7} fill="#FFFFFF" opacity={0.85} />
            {/* Inner lid lip */}
            <rect x={-110} y={-40} width={220} height={12} rx={6} fill="#7DD3FC" opacity={0.65} />
          </g>

          {/* Dark interior charging cradle */}
          <rect x={-106} y={-46} width={212} height={60} rx={24} fill="#082F49" />
          <rect x={-30} y={-36} width={60} height={10} rx={5} fill="#FACC15" opacity={0.65} />
        </g>

        {/* Earbud rising happily out of the open charging case */}
        <KurzgesagtEarbud
          x={790}
          y={budY}
          scale={0.7}
          frame={localFrame + CUES.s6Start}
          mood={localFrame >= matchAt ? 'proud' : 'happy'}
          stipplePrefix="btS6"
          showFloorShadow={false}
        />

        {/* Charging Case Front Shell + Metallic Hinge Knuckle Pin (Zero detached lid!) */}
        <g transform="translate(785, 1114)">
          <rect x={-122} y={-34} width={244} height={162} rx={42} fill="#F0F9FF" />
          <path d="M 36 -34 L 80 -34 A 42 42 0 0 1 122 8 L 122 86 A 42 42 0 0 1 80 128 L 36 128 Z" fill="#BAE6FD" />
          <rect x={-122} y={-34} width={244} height={162} rx={42} fill="url(#btS6StippleCyan)" mask="url(#btS6StippleMaskDiag)" />
          {/* Metallic hinge barrel & pivot pin clearly anchoring the open lid */}
          <rect x={-132} y={-48} width={24} height={34} rx={9} fill="#94A3B8" />
          <circle cx={-118} cy={-32} r={8} fill="#E2E8F0" />
          <circle cx={-118} cy={-32} r={3.5} fill="#334155" />
          {/* Front LED status indicator */}
          <circle cx={0} cy={32} r={13} fill={localFrame >= matchAt ? '#34D399' : '#FACC15'} />
          <circle cx={-3} cy={29} r={4} fill="#FFFFFF" opacity={0.7} />
        </g>

        {/* Floating Golden Match Check Medallion cleanly above bridge arc */}
        {localFrame >= matchAt ? (
          <g transform={`translate(525, 595) scale(${clamp(matchPop, 0, 1.12)})`}>
            <circle cx={0} cy={0} r={68} fill="#064E3B" stroke="#FACC15" strokeWidth={8} />
            <path d="M -26 2 L -6 22 L 30 -20" fill="none" stroke="#FEF08A" strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
            <text
              x={0}
              y={114}
              textAnchor="middle"
              fontFamily={DEFAULT_FONT_FAMILY}
              fontSize={38}
              fontWeight={900}
              fill="#FEF08A"
              direction="rtl"
              style={{ filter: 'drop-shadow(0 4px 0 rgba(5, 42, 38, 0.94))' }}
            >
              شناخت خودکار!
            </text>
          </g>
        ) : null}

        <PopBurst x={525} y={595} localFrame={localFrame - matchAt} color="#34D399" secondary="#FEF08A" radius={170} />
        <DiamondSparkles frame={localFrame} points={[[225, 580], [820, 560], [525, 1085]]} />
        <KurzgesagtHeadline text="دفعه‌ی بعد، خودکار!" size={76} />
      </svg>
    </KurzgesagtWorldStage>
  );
};

const JAM_LABELS: Record<'wifi' | 'microwave' | 'neighbor', { label: string; color: string; shade: string }> = {
  wifi: { label: 'وای‌فای', color: '#FB7185', shade: '#BE123C' },
  microwave: { label: 'مایکروویو', color: '#FB923C', shade: '#C2410C' },
  neighbor: { label: 'همسایه', color: '#E879F9', shade: '#A21CAF' },
};

/**
 * Scenes 7 & 8 (990..1359f): Persistent Blueprint Cobalt Frequency-Hopping Spectrum!
 * - Scene 7: Real illustrated Wi-Fi Router, Microwave, and Neighbor Speaker jammer appliances sit
 *   directly on jammed lanes blasting pulsing interference waves while Phone & Earbud tokens hop cleanly around them!
 * - Scene 8: Seamless acceleration into Hyper-Speed Overdrive with massive `۱٬۶۰۰` kinetic counter!
 */
const Scenes7And8Spectrum: React.FC<{ localFrame: number; fps: number }> = ({ localFrame, fps }) => {
  const isS8 = localFrame >= S7_DUR;
  const s8Local = Math.max(0, localFrame - S7_DUR);
  const s8Morph = spring({ frame: s8Local, fps, config: { damping: 12, stiffness: 155 } });

  const hop = computeAfhHopState(localFrame, isS8 ? 7 : 26);
  const countVal = computeHopRateCounter(s8Local, 22, 112);

  const gridOffsetY = interpolate(s8Morph, [0, 1], [0, 115], clampOpts);
  const laneScaleY = interpolate(s8Morph, [0, 1], [1, 0.84], clampOpts);
  const mapLaneY = (rawY: number) => 690 + (rawY - 690) * laneScaleY + gridOffsetY;

  const activeY = mapLaneY(hop.y);
  const prevY = mapLaneY(hop.fromLane.y);

  return (
    <KurzgesagtWorldStage
      motif="spectrumGrid"
      frame={localFrame + CUES.s7Start}
      cameraScale={1.01 + interpolate(localFrame, [0, S7_DUR + S8_DUR], [0, 0.05], clampOpts)}
      haloY={isS8 ? 560 : 960}
      showSunbeams={isS8}
    >
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        <KurzgesagtBtDefs prefix="btS78" />

        {/* 7 Horizontal Frequency Spectrum Tracks (2.402 – 2.480 GHz) */}
        {SPECTRUM_LANES.map((lane) => {
          const ly = mapLaneY(lane.y);
          const isCurrent = Math.abs(ly - activeY) < 28;
          const jam = lane.jammedBy ? JAM_LABELS[lane.jammedBy] : null;
          const pulse = 0.74 + 0.26 * Math.sin(localFrame * 0.22 + lane.index * 1.4);

          return (
            <g key={`lane-${lane.index}`}>
              {/* Track bar */}
              <rect
                x={145}
                y={ly - 24}
                width={755}
                height={48}
                rx={24}
                fill={jam ? '#280E38' : isCurrent ? '#0E4C78' : '#0F2258'}
                stroke={jam ? jam.shade : isCurrent ? '#38BDF8' : '#1E3A8A'}
                strokeWidth={isCurrent ? 4.5 : 2.5}
              />

              {/* Isolated LTR MHz tick on left */}
              <text
                x={128}
                y={ly + 8}
                textAnchor="end"
                fontFamily={DEFAULT_MONO_FAMILY}
                fontSize={21}
                fontWeight={800}
                fill={isCurrent ? '#FEF08A' : '#7DD3FC'}
                direction="ltr"
                unicodeBidi="isolate"
                opacity={0.88}
              >
                {`${lane.channelMhz}`}
              </text>

              {/* Illustrated Jammer Appliance + Wavy Interference Band on noisy lanes */}
              {jam && lane.jammedBy ? (
                <g>
                  {/* Animated interference noise band */}
                  <rect x={345} y={ly - 18} width={405} height={36} rx={18} fill={jam.color} opacity={0.28 + pulse * 0.28} />
                  {/* Wavy interference shockwave lines */}
                  <path
                    d={Array.from({ length: 14 }, (_, k) => {
                      const wx = 415 + k * 24;
                      const wy = ly + Math.sin(k * 1.4 - localFrame * 0.45 + lane.index) * 11;
                      return `${k === 0 ? 'M' : 'L'} ${wx} ${wy.toFixed(1)}`;
                    }).join(' ')}
                    fill="none"
                    stroke={jam.color}
                    strokeWidth={4.5}
                    strokeLinecap="round"
                    opacity={0.75}
                  />
                  {/* Crisp dark badge for jammer label */}
                  <rect x={548} y={ly - 16} width={186} height={32} rx={14} fill={jam.shade} opacity={0.94} />
                  <text
                    x={641}
                    y={ly + 8}
                    textAnchor="middle"
                    fontFamily={DEFAULT_FONT_FAMILY}
                    fontSize={23}
                    fontWeight={900}
                    fill="#FFFFFF"
                    direction="rtl"
                  >
                    {`تداخل ${jam.label}`}
                  </text>
                  {/* Real illustrated Kurzgesagt Jammer Appliance icon */}
                  <g transform={`scale(${isS8 ? 0.72 : 0.84})`} style={{ transformOrigin: `375px ${ly}px` }}>
                    <KurzgesagtJammerAppliance kind={lane.jammedBy} x={375} y={ly} frame={localFrame} />
                  </g>
                </g>
              ) : isS8 ? (
                /* Hyper-speed warp motion lines in Scene 8 */
                <g opacity={0.55}>
                  <line
                    x1={240 + ((localFrame * 28 + lane.index * 90) % 520)}
                    y1={ly}
                    x2={340 + ((localFrame * 28 + lane.index * 90) % 520)}
                    y2={ly}
                    stroke="#38BDF8"
                    strokeWidth={5.5}
                    strokeLinecap="round"
                  />
                </g>
              ) : null}
            </g>
          );
        })}

        {/* Hopping Ghost Arc Trace */}
        {hop.t > 0.04 ? (
          <path
            d={`M 522 ${prevY} Q ${522 + (hop.hopIndex % 2 === 0 ? 64 : -64)} ${(prevY + activeY) / 2} 522 ${activeY}`}
            fill="none"
            stroke="#FEF08A"
            strokeWidth={6}
            strokeDasharray="10 12"
            strokeLinecap="round"
            opacity={0.8}
          />
        ) : null}

        {/* Active Synchronized Bluetooth Data Beam bridging Phone & Earbud Tokens */}
        <line
          x1={250}
          y1={activeY}
          x2={795}
          y2={activeY}
          stroke="#38BDF8"
          strokeWidth={isS8 ? 15 : 12}
          strokeLinecap="round"
          opacity={0.52}
        />
        <line
          x1={250}
          y1={activeY}
          x2={795}
          y2={activeY}
          stroke="#FEF08A"
          strokeWidth={5.5}
          strokeDasharray="24 18"
          strokeDashoffset={-localFrame * (isS8 ? 14 : 6)}
          strokeLinecap="round"
        />

        {/* Synchronized Phone Token (Left) */}
        <g transform={`translate(232, ${activeY})`}>
          <circle cx={0} cy={0} r={34} fill="#1D4ED8" stroke="#FEF08A" strokeWidth={5} />
          <rect x={-12} y={-20} width={24} height={40} rx={6} fill="#FFFFFF" />
          <rect x={-9} y={-14} width={18} height={26} rx={3} fill="#0C1742" />
        </g>

        {/* Synchronized Earbud Token (Right) */}
        <g transform={`translate(812, ${activeY})`}>
          <circle cx={0} cy={0} r={34} fill="#0891B2" stroke="#FEF08A" strokeWidth={5} />
          <circle cx={-4} cy={-5} r={12} fill="#FFFFFF" />
          <rect x={2} y={-2} width={8} height={22} rx={4} fill="#FFFFFF" />
        </g>

        {/* Scene 7 Header & Live Channel Indicator */}
        {!isS8 ? (
          <g>
            <KurzgesagtHeadline text="جابه‌جایی بین کانال‌ها" subText="فرار از تداخل دستگاه‌های دیگه" size={72} y={335} />
            <LtrTechTag x={522} y={585} text={`${hop.activeChannelMhz} MHz · CLEAR`} color="#34D399" bg="#0B1E4F" size={24} />
          </g>
        ) : (
          /* Scene 8 High-Impact Kinetic 1,600 Counter strictly in upper safe zone (y=340..660)! */
          <g opacity={clamp(s8Morph, 0, 1)}>
            <g transform={`translate(520, 485) rotate(${s8Local * 9})`}>
              <circle cx={0} cy={0} r={178} fill="none" stroke="#38BDF8" strokeWidth={8} strokeDasharray="36 22" opacity={0.44} />
            </g>
            <g transform={`translate(520, 485) rotate(${-s8Local * 6})`}>
              <circle cx={0} cy={0} r={148} fill="none" stroke="#FACC15" strokeWidth={5} strokeDasharray="16 20" opacity={0.58} />
            </g>

            <text
              x={520}
              y={530}
              textAnchor="middle"
              fontFamily={DEFAULT_FONT_FAMILY}
              fontSize={164}
              fontWeight={900}
              fill="#FEF08A"
              style={{ filter: 'drop-shadow(0 8px 0 rgba(10, 14, 52, 0.96))' }}
            >
              {toPersianDigits(countVal.toLocaleString('en-US'))}
            </text>

            <text
              x={520}
              y={638}
              textAnchor="middle"
              fontFamily={DEFAULT_FONT_FAMILY}
              fontSize={62}
              fontWeight={900}
              fill="#FFFFFF"
              direction="rtl"
              style={{ filter: 'drop-shadow(0 5px 0 rgba(10, 14, 52, 0.95))' }}
            >
              بار در یک ثانیه!
            </text>

            <PopBurst x={520} y={485} localFrame={s8Local - 112} color="#FEF08A" secondary="#38BDF8" radius={230} rays={12} />
            <DiamondSparkles frame={localFrame} points={[[205, 430], [845, 430], [520, 305]]} />
          </g>
        )}
      </svg>
    </KurzgesagtWorldStage>
  );
};

export const Act2: React.FC = () => {
  const local = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (local < S5_DUR) {
    return <Scene5SecretKey localFrame={local} fps={fps} />;
  }
  if (local < S5_DUR + S6_DUR) {
    return <Scene6AutoReconnect localFrame={local - S5_DUR} fps={fps} />;
  }
  return <Scenes7And8Spectrum localFrame={local - (S5_DUR + S6_DUR)} fps={fps} />;
};
