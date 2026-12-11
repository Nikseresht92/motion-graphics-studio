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
} from '../props/Characters';
import { KurzgesagtJammerAppliance } from '../props/Environments';
import {
  KurzgesagtBtDefs,
  KurzgesagtWorldStage,
  PopBurst,
  SteppedHalo,
  clampOpts,
  overlaySvgStyle,
} from '../props/World';
import { CUES } from '../timings';

const S5_DUR = CUES.s6Start - CUES.s5Start;
const S6_DUR = CUES.s7Start - CUES.s6Start;
const S7_DUR = CUES.s8Start - CUES.s7Start;
const S8_DUR = CUES.s9Start - CUES.s8Start;

// Shared 30-degree isometric helper for sculpted architectural surfaces in Act 2
const ISO_COS = 0.8660254;
const ISO_SIN = 0.5;
const isoAt = (u: number, v: number, z: number, ox: number, oy: number): [number, number] => [
  ox + (u - v) * ISO_COS,
  oy + (u + v) * ISO_SIN - z,
];
const pts = (list: ReadonlyArray<readonly [number, number]>): string =>
  list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

const IsoPrism: React.FC<{
  u0: number;
  v0: number;
  du: number;
  dv: number;
  z0?: number;
  h: number;
  ox: number;
  oy: number;
  top: string;
  left: string;
  right: string;
  topRim?: string;
}> = ({ u0, v0, du, dv, z0 = 0, h, ox, oy, top, left, right, topRim }) => {
  const u1 = u0 + du;
  const v1 = v0 + dv;
  const z1 = z0 + h;
  const b01 = isoAt(u0, v1, z0, ox, oy);
  const b11 = isoAt(u1, v1, z0, ox, oy);
  const b10 = isoAt(u1, v0, z0, ox, oy);
  const t00 = isoAt(u0, v0, z1, ox, oy);
  const t10 = isoAt(u1, v0, z1, ox, oy);
  const t11 = isoAt(u1, v1, z1, ox, oy);
  const t01 = isoAt(u0, v1, z1, ox, oy);

  return (
    <g>
      <polygon points={pts([b01, b11, t11, t01])} fill={left} />
      <polygon points={pts([b11, b10, t10, t11])} fill={right} />
      <polygon points={pts([t00, t10, t11, t01])} fill={top} />
      {topRim ? (
        <polyline
          points={pts([t01, t00, t10])}
          fill="none"
          stroke={topRim}
          strokeWidth={2.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.7}
        />
      ) : null}
    </g>
  );
};

/**
 * Scene 5: Sculpted Octagonal Cryptographic Vault Chamber!
 * Zero sunbeams, zero 4-point sparkles, zero fake `KEY:` pill tags.
 * Features recessed stone/indigo architectural wall framing, interlocking mechanical brass gear teeth,
 * and animated hydraulic locking pistons clamping shut around the forged Golden Padlock.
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
  const pistonInset = locked ? 196 : 236;

  return (
    <KurzgesagtWorldStage
      motif="cryptoVault"
      frame={localFrame + CUES.s5Start}
      cameraScale={1.02 + interpolate(localFrame, [0, S5_DUR], [0, 0.04], clampOpts)}
      shake={snapShake}
      showHalo={false}
      showSunbeams={false}
    >
      <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, overflow: 'visible' }}>
        <KurzgesagtBtDefs prefix="btS5" />

        {/* Architectural Vault Bulkhead Framing (gives true room depth instead of empty violet void) */}
        <g opacity={0.9}>
          {/* Recessed architectural wall panels */}
          <rect x={-40} y={480} width={1160} height={850} fill="#140836" opacity={0.58} />
          <line x1={-40} y1={480} x2={1120} y2={480} stroke="#4C1D95" strokeWidth={5} />
          <line x1={-40} y1={1330} x2={1120} y2={1330} stroke="#4C1D95" strokeWidth={5} />
          {/* Heavy riveted diagonal bulkhead structural struts */}
          <path d="M -40 480 L 180 650 M 1120 480 L 900 650 M -40 1330 L 180 1160 M 1120 1330 L 900 1160" stroke="#2E1065" strokeWidth={18} />
        </g>

        {/* Central Sculpted Mechanical Vault Aperture (cx=525, cy=895) */}
        <g transform="translate(525, 895)">
          {/* Recessed bevel stone/steel vault housing */}
          <polygon
            points="-360,-150 -150,-360 150,-360 360,-150 360,150 150,360 -150,360 -360,150"
            fill="#1A0C44"
            stroke="#4C1D95"
            strokeWidth={8}
          />
          <circle cx={0} cy={0} r={312} fill="#11062E" stroke="#6D28D9" strokeWidth={10} />

          {/* Real sculpted mechanical gear teeth rotating cleanly */}
          <g transform={`rotate(${localFrame * 0.45})`}>
            {Array.from({ length: 16 }, (_, idx) => (
              <rect
                key={`vgtooth-${idx}`}
                x={-16}
                y={-328}
                width={32}
                height={34}
                rx={6}
                fill="#5B21B6"
                transform={`rotate(${idx * 22.5})`}
              />
            ))}
            <circle cx={0} cy={0} r={290} fill="none" stroke="#7C3AED" strokeWidth={14} />
          </g>

          {/* Counter-rotating brass inner cipher ring */}
          <g transform={`rotate(${-localFrame * 0.72})`}>
            {Array.from({ length: 12 }, (_, idx) => (
              <rect
                key={`vbt-${idx}`}
                x={-8}
                y={-258}
                width={16}
                height={20}
                rx={4}
                fill="#F59E0B"
                opacity={0.78}
                transform={`rotate(${idx * 30})`}
              />
            ))}
            <circle cx={0} cy={0} r={244} fill="none" stroke="#FACC15" strokeWidth={6} opacity={0.7} />
          </g>

          {/* Inner dark chamber */}
          <circle cx={0} cy={0} r={212} fill="#1D0B4F" stroke="#A855F7" strokeWidth={5} />

          {/* 8 hydraulic locking bolts that physically slam inward on lock! */}
          {Array.from({ length: 8 }, (_, idx) => (
            <g key={`vbolt-${idx}`} transform={`rotate(${idx * 45})`}>
              <rect
                x={-11}
                y={-pistonInset - 38}
                width={22}
                height={44}
                rx={6}
                fill={locked ? '#FACC15' : '#7C3AED'}
              />
              <circle cx={0} cy={-pistonInset} r={9} fill={locked ? '#FEF08A' : '#A855F7'} />
            </g>
          ))}
        </g>

        {/* Heavy armored diagonal power conduits from Phone & Earbud nodes into vault */}
        <path
          d="M 225 655 L 365 765 M 825 1135 L 685 1025"
          fill="none"
          stroke="#4C1D95"
          strokeWidth={24}
          strokeLinecap="round"
        />
        <path
          d="M 225 655 L 365 765 M 825 1135 L 685 1025"
          fill="none"
          stroke="#FACC15"
          strokeWidth={8}
          strokeDasharray="16 14"
          strokeLinecap="round"
          opacity={0.9}
        />
        {[0, 1, 2].map((i) => {
          const t = (((localFrame * 0.025 + i * 0.33) % 1) + 1) % 1;
          return (
            <g key={`vpart-${i}`}>
              <circle cx={225 + t * 145} cy={655 + t * 112} r={8} fill="#FEF08A" opacity={Math.sin(t * Math.PI)} />
              <circle cx={825 - t * 145} cy={1135 - t * 112} r={8} fill="#38BDF8" opacity={Math.sin(t * Math.PI)} />
            </g>
          );
        })}

        {/* Upper-Left Cartoon Phone Node */}
        <g transform={`translate(205, 640) scale(${clamp(enter, 0, 1.04)})`}>
          <circle cx={0} cy={8} r={116} fill="#09031D" opacity={0.55} />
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

        {/* Lower-Right Cartoon Earbud Node */}
        <g transform={`translate(835, 1140) scale(${clamp(enter, 0, 1.04)})`}>
          <circle cx={0} cy={8} r={116} fill="#09031D" opacity={0.55} />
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

        {/* Forging Key Halves -> Snapping into Blazing Macro Golden Padlock inside Vault (zero fake KEY pill!) */}
        {!locked ? (
          <g>
            <KurzgesagtKeyHalf x={leftKeyX} y={895} side="left" scale={1.18} />
            <KurzgesagtKeyHalf x={rightKeyX} y={895} side="right" scale={1.18} />
          </g>
        ) : (
          <g>
            <SteppedHalo cx={525} cy={895} rx={195} color="#FACC15" innerColor="#FEF08A" opacity={clamp(lockPop, 0, 0.85)} />
            <KurzgesagtPadlock x={525} y={895} scale={1.34 * clamp(lockPop, 0, 1.12)} frame={localFrame} locked />
          </g>
        )}

        <PopBurst x={525} y={895} localFrame={localFrame - lockAt} color="#FACC15" secondary="#C084FC" radius={235} rays={14} />
        <KurzgesagtHeadline text="ساخت رمز مشترک" subText="دست دادن مخفی" size={76} />
      </svg>
    </KurzgesagtWorldStage>
  );
};

/**
 * Scene 6: True 30-Degree Isometric Studio Desk & Volumetric 3D Hinged Charging Case!
 * Completely eliminates the empty black bottom slab, flat 2D desk stickers, sunbeams, and sparkles.
 * Features a rich floating isometric desk island, volumetric lamp light pool, steaming ceramic mug,
 * sculpted 3D hinged case, and our expressive cartoon Phone & Earbud reconnecting instantly!
 */
const Scene6AutoReconnect: React.FC<{ localFrame: number; fps: number }> = ({ localFrame, fps }) => {
  const lidOpen = spring({ frame: Math.max(0, localFrame - 12), fps, config: { damping: 11, stiffness: 165 } });
  const budRise = spring({ frame: Math.max(0, localFrame - 24), fps, config: { damping: 10, stiffness: 155 } });
  const matchAt = 46;
  const matchPop = spring({ frame: Math.max(0, localFrame - matchAt), fps, config: { damping: 9, stiffness: 205 } });

  const lidDeg = interpolate(lidOpen, [0, 1], [0, -108], clampOpts);
  const budY = interpolate(budRise, [0, 1], [1035, 815]);
  const ox = 540;
  const oy = 1140;
  const steamPhase = localFrame * 0.14;

  return (
    <KurzgesagtWorldStage
      motif="emeraldTrust"
      frame={localFrame + CUES.s6Start}
      cameraScale={1.02 + interpolate(localFrame, [0, S6_DUR], [0, 0.04], clampOpts)}
      showHalo={false}
      showSunbeams={false}
    >
      <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, overflow: 'visible' }}>
        <KurzgesagtBtDefs prefix="btS6" />

        {/* Subtle warm studio wall backdrop depth & recessed shelf behind the desk */}
        <g opacity={0.55}>
          <rect x={-60} y={460} width={1200} height={820} fill="#062B35" opacity={0.55} />
          {/* Architectural studio shelving silhouette */}
          <rect x={110} y={585} width={250} height={14} rx={7} fill="#0E4A5C" />
          <rect x={135} y={530} width={28} height={55} rx={5} fill="#0F766E" />
          <rect x={168} y={542} width={22} height={43} rx={4} fill="#F59E0B" opacity={0.75} />
          <rect x={196} y={522} width={30} height={63} rx={5} fill="#38BDF8" opacity={0.65} />
          <rect x={715} y={560} width={235} height={14} rx={7} fill="#0E4A5C" />
          <circle cx={885} cy={536} r={24} fill="#10B981" opacity={0.65} />
          <rect x={872} y={548} width={26} height={12} rx={3} fill="#D97706" opacity={0.8} />
        </g>

        {/* FLOATING 3D ISOMETRIC STUDIO DESK ISLAND (fills stage naturally, zero empty bottom void!) */}
        <g>
          {/* Ground ambient shadow below floating desk block */}
          <polygon
            points={pts([
              isoAt(-270, -180, -82, ox, oy),
              isoAt(270, -180, -82, ox, oy),
              isoAt(270, 180, -82, ox, oy),
              isoAt(-270, 180, -82, ox, oy),
            ])}
            fill="#02141B"
            opacity={0.6}
          />
          {/* Deep architectural steel under-frame */}
          <IsoPrism u0={-255} v0={-165} du={510} dv={330} z0={-52} h={28} ox={ox} oy={oy} top="#082A38" left="#07212E" right="#04151F" />
          {/* Warm sculpted oak/walnut isometric desktop slab */}
          <IsoPrism
            u0={-275}
            v0={-185}
            du={550}
            dv={370}
            z0={-24}
            h={24}
            ox={ox}
            oy={oy}
            top="#114C5E"
            left="#0D3C4E"
            right="#082838"
            topRim="#34D399"
          />
          {/* Felt isometric desk mat pad spanning the workspace */}
          <polygon
            points={pts([
              isoAt(-210, -125, 1, ox, oy),
              isoAt(210, -125, 1, ox, oy),
              isoAt(210, 125, 1, ox, oy),
              isoAt(-210, 125, 1, ox, oy),
            ])}
            fill="#0A3346"
            stroke="#2DD4BF"
            strokeWidth={2.5}
            strokeOpacity={0.32}
          />
          {/* Subtle notebook & stylus resting on front-left desk edge */}
          <IsoPrism u0={-165} v0={55} du={78} dv={54} z0={1} h={9} ox={ox} oy={oy} top="#38BDF8" left="#0284C7" right="#075985" topRim="#BAE6FD" />
        </g>

        {/* Sculpted Architectural Desk Lamp (Far-Left Corner of Desk) casting warm volumetric light cone */}
        <g transform="translate(178, 1082)">
          <ellipse cx={10} cy={12} rx={44} ry={22} fill="#041822" opacity={0.6} />
          <ellipse cx={0} cy={4} rx={36} ry={18} fill="#1E293B" />
          <ellipse cx={0} cy={0} rx={32} ry={15} fill="#475569" />
          {/* Articulated studio lamp arms */}
          <line x1={-6} y1={-4} x2={-42} y2={-112} stroke="#94A3B8" strokeWidth={10} strokeLinecap="round" />
          <circle cx={-42} cy={-112} r={10} fill="#FACC15" />
          <line x1={-42} y1={-112} x2={26} y2={-194} stroke="#CBD5E1" strokeWidth={9} strokeLinecap="round" />
          {/* Warm luminous light cone bathing the phone & desk mat */}
          <polygon points="18,-182 84,-154 270,42 35,62" fill="#FEF08A" opacity={0.11} />
          {/* Sculpted amber lamp shade */}
          <g transform="translate(30, -196) rotate(32)">
            <path d="M -28 -22 L 28 -22 L 42 26 L -42 26 Z" fill="#F59E0B" />
            <path d="M 6 -22 L 28 -22 L 42 26 L 14 26 Z" fill="#D97706" />
            <ellipse cx={0} cy={26} rx={42} ry={12} fill="#FEF08A" />
          </g>
        </g>

        {/* Sculpted Ceramic Coffee Mug resting on center-front desk with soft steam */}
        <g transform="translate(525, 1218)">
          <ellipse cx={10} cy={16} rx={32} ry={15} fill="#041822" opacity={0.58} />
          <path d="M 22 -24 C 42 -24 42 2 22 2" fill="none" stroke="#EA580C" strokeWidth={8} strokeLinecap="round" />
          <path d="M -24 -34 L 24 -34 L 22 10 C 22 20 -22 20 -22 10 Z" fill="#F97316" />
          <path d="M 4 -34 L 24 -34 L 22 10 C 22 16 12 18 4 18 Z" fill="#C2410C" opacity={0.55} />
          <ellipse cx={0} cy={-34} rx={24} ry={9} fill="#FFEDD5" />
          <ellipse cx={0} cy={-34} rx={19} ry={6.5} fill="#78350F" />
          {/* Subtle animated curling steam */}
          <path
            d={`M -7 -48 Q ${-14 + Math.sin(steamPhase) * 6} -66 -6 -84`}
            fill="none"
            stroke="#E0F2FE"
            strokeWidth={4}
            strokeLinecap="round"
            opacity={0.48}
          />
          <path
            d={`M 8 -50 Q ${15 + Math.cos(steamPhase) * 6} -70 7 -90`}
            fill="none"
            stroke="#E0F2FE"
            strokeWidth={3.5}
            strokeLinecap="round"
            opacity={0.38}
          />
        </g>

        {/* Instant golden-emerald wireless bridge behind Phone & Earbud */}
        {localFrame >= matchAt ? (
          <g opacity={clamp(matchPop, 0, 1)}>
            <KurzgesagtRadioArcs x={748} y={810} frame={localFrame} direction="left" color="#34D399" secondary="#FEF08A" maxR={265} />
            <path
              d="M 420 960 Q 545 815 660 855"
              fill="none"
              stroke="#34D399"
              strokeWidth={12}
              strokeDasharray="20 16"
              strokeLinecap="round"
            />
          </g>
        ) : null}

        {/* Cartoon Phone resting cleanly on left side of isometric desk */}
        <g>
          <ellipse cx={346} cy={1162} rx={104} ry={28} fill="#041822" opacity={0.58} />
          <KurzgesagtPhone
            x={336}
            y={1012}
            scale={0.72}
            frame={localFrame + CUES.s6Start}
            rotate={-3}
            mood={localFrame >= matchAt ? 'proud' : 'happy'}
            stipplePrefix="btS6"
            antennaGlow={localFrame >= matchAt}
            showFloorShadow={false}
          />
        </g>

        {/* Sculpted 3D Volumetric Hinged Charging Case on Right Side of Isometric Desk */}
        <g transform="translate(748, 1118)">
          <ellipse cx={12} cy={112} rx={148} ry={34} fill="#041822" opacity={0.62} />

          {/* Articulated 3D Top Lid pivoting cleanly backward from metallic hinge knuckle */}
          <g transform={`translate(-108, -28) rotate(${lidDeg}) translate(108, 28)`}>
            {/* 3D depth rim of open lid */}
            <rect x={-114} y={-106} width={228} height={82} rx={36} fill="#93C5FD" />
            <rect x={-108} y={-102} width={224} height={76} rx={34} fill="#E0F2FE" />
            <path d="M 32 -102 L 82 -102 A 34 34 0 0 1 116 -68 L 116 -26 L 32 -26 Z" fill="#BAE6FD" />
            <rect x={-86} y={-88} width={82} height={12} rx={6} fill="#FFFFFF" opacity={0.88} />
            {/* Recessed inner lid cavity */}
            <ellipse cx={4} cy={-30} rx={94} ry={14} fill="#7DD3FC" opacity={0.75} />
          </g>

          {/* Deep dark 3D interior charging cradle */}
          <ellipse cx={4} cy={-26} rx={108} ry={24} fill="#082F49" />
          <ellipse cx={4} cy={-26} rx={84} ry={15} fill="#04182E" />
          <rect x={-26} y={-31} width={52} height={8} rx={4} fill="#FACC15" opacity={0.75} />
        </g>

        {/* Cartoon Earbud rising happily out of the 3D charging cradle */}
        <KurzgesagtEarbud
          x={752}
          y={budY}
          scale={0.68}
          frame={localFrame + CUES.s6Start}
          mood={localFrame >= matchAt ? 'proud' : 'happy'}
          stipplePrefix="btS6"
          showFloorShadow={false}
        />

        {/* Volumetric 3D Front Shell of Charging Case + Metallic Hinge Pin */}
        <g transform="translate(748, 1118)">
          {/* 3D extruded left-side ceramic thickness */}
          <rect x={-116} y={-28} width={232} height={144} rx={42} fill="#93C5FD" />
          {/* Main cel-shaded ceramic shell */}
          <rect x={-108} y={-28} width={228} height={144} rx={42} fill="#F0F9FF" />
          <path d="M 34 -28 L 78 -28 A 42 42 0 0 1 120 14 L 120 74 A 42 42 0 0 1 78 116 L 34 116 Z" fill="#BAE6FD" />
          <rect x={-108} y={-28} width={228} height={144} rx={42} fill="url(#btS6StippleCyan)" mask="url(#btS6StippleMaskDiag)" />
          {/* Top lip specular bevel */}
          <path d="M -92 -24 Q 6 -12 104 -24" fill="none" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" opacity={0.85} />
          {/* Machined metallic hinge barrel & pivot pin */}
          <rect x={-124} y={-44} width={24} height={32} rx={9} fill="#94A3B8" />
          <circle cx={-110} cy={-28} r={7.5} fill="#E2E8F0" />
          <circle cx={-110} cy={-28} r={3.5} fill="#334155" />
          {/* Pairing LED indicator */}
          <circle cx={6} cy={38} r={11} fill={localFrame >= matchAt ? '#34D399' : '#FACC15'} />
          <circle cx={3} cy={35} r={3.5} fill="#FFFFFF" opacity={0.8} />
        </g>

        {/* Clean Auto-Match Check Medallion + Unboxed Persian Label */}
        {localFrame >= matchAt ? (
          <g transform={`translate(540, 574) scale(${clamp(matchPop, 0, 1.1)})`}>
            <circle cx={0} cy={8} r={60} fill="#031A22" opacity={0.55} />
            <circle cx={0} cy={0} r={60} fill="#064E3B" stroke="#FACC15" strokeWidth={7.5} />
            <path d="M -23 2 L -5 19 L 27 -17" fill="none" stroke="#FEF08A" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
            <text
              x={0}
              y={104}
              textAnchor="middle"
              fontFamily={DEFAULT_FONT_FAMILY}
              fontSize={38}
              fontWeight={900}
              fill="#FEF08A"
              direction="rtl"
              style={{ filter: 'drop-shadow(0 4px 0 rgba(5, 34, 38, 0.96))' }}
            >
              شناخت خودکار!
            </text>
          </g>
        ) : null}

        <PopBurst x={540} y={574} localFrame={localFrame - matchAt} color="#34D399" secondary="#FEF08A" radius={165} />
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
 * Scenes 7 & 8: Sculpted 3D Architectural Multi-Lane Radio Highway (Zero SaaS Pill Dashboard!).
 * - Replaces flat rounded-pill bars with extruded 3D frequency bridges, real volumetric interference
 *   turbulence plumes from the illustrated appliances, and zero fake `CLEAR` status pills!
 * - Scene 8 smoothly accelerates into kinetic light-speed trails under the monumental `۱٬۶۰۰` counter.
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
      cameraScale={1.02 + interpolate(localFrame, [0, S7_DUR + S8_DUR], [0, 0.045], clampOpts)}
      showHalo={false}
      showSunbeams={false}
    >
      <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, overflow: 'visible' }}>
        <KurzgesagtBtDefs prefix="btS78" />

        {/* Architectural Spectrum Chassis Rails (Left Transmitter Pillar + Right Receiver Pillar) */}
        <g>
          {/* Left vertical transmitter rail */}
          <rect x={148} y={mapLaneY(690) - 44} width={22} height={mapLaneY(1260) - mapLaneY(690) + 96} rx={6} fill="#102563" stroke="#1E40AF" strokeWidth={3} />
          {/* Right vertical receiver rail */}
          <rect x={896} y={mapLaneY(690) - 44} width={22} height={mapLaneY(1260) - mapLaneY(690) + 96} rx={6} fill="#102563" stroke="#1E40AF" strokeWidth={3} />
        </g>

        {/* 7 Extruded 3D Frequency Channel Beams (2.402 – 2.480 GHz) — ZERO SaaS pills! */}
        {SPECTRUM_LANES.map((lane) => {
          const ly = mapLaneY(lane.y);
          const isCurrent = Math.abs(ly - activeY) < 28;
          const jam = lane.jammedBy ? JAM_LABELS[lane.jammedBy] : null;
          const pulse = 0.72 + 0.28 * Math.sin(localFrame * 0.22 + lane.index * 1.4);

          return (
            <g key={`lane-${lane.index}`}>
              {/* Extruded 3D bottom shadow slab */}
              <polygon
                points={`170,${ly + 16} 896,${ly + 16} 906,${ly + 28} 180,${ly + 28}`}
                fill={jam ? '#1B0726' : '#061133'}
              />
              {/* Main crisp architectural channel track beam (chamfered bevels, zero pill caps!) */}
              <polygon
                points={`170,${ly - 18} 896,${ly - 18} 896,${ly + 18} 170,${ly + 18}`}
                fill={jam ? '#2C0D38' : isCurrent ? '#0E4C78' : '#0E1F52'}
              />
              {/* Top specular rim highlight */}
              <line
                x1={170}
                y1={ly - 18}
                x2={896}
                y2={ly - 18}
                stroke={jam ? jam.color : isCurrent ? '#5EEAD4' : '#2563EB'}
                strokeWidth={isCurrent ? 4 : 2}
                opacity={isCurrent ? 0.95 : 0.45}
              />

              {/* Crisp unboxed MHz ruler tick on left rail */}
              <text
                x={136}
                y={ly + 7}
                textAnchor="end"
                fontFamily={DEFAULT_MONO_FAMILY}
                fontSize={21}
                fontWeight={800}
                fill={isCurrent ? '#FEF08A' : '#7DD3FC'}
                direction="ltr"
                unicodeBidi="isolate"
                opacity={isCurrent ? 1 : 0.72}
              >
                {`${lane.channelMhz}`}
              </text>

              {/* Volumetric Jammer Interference Storm on noisy lanes */}
              {jam && lane.jammedBy ? (
                <g>
                  {/* Animated jagged RF noise storm spanning the channel */}
                  <polygon
                    points={`390,${ly - 18} 760,${ly - 18} 760,${ly + 18} 390,${ly + 18}`}
                    fill={jam.color}
                    opacity={0.18 + pulse * 0.16}
                  />
                  <path
                    d={Array.from({ length: 18 }, (_, k) => {
                      const wx = 410 + k * 20;
                      const wy = ly + Math.sin(k * 1.8 - localFrame * 0.48 + lane.index) * 14;
                      return `${k === 0 ? 'M' : 'L'} ${wx} ${wy.toFixed(1)}`;
                    }).join(' ')}
                    fill="none"
                    stroke={jam.color}
                    strokeWidth={4.5}
                    strokeLinecap="round"
                    opacity={0.85}
                  />
                  {/* Clean unboxed Persian jammer label strictly centered inside right track span */}
                  <text
                    x={826}
                    y={ly + 8}
                    textAnchor="middle"
                    fontFamily={DEFAULT_FONT_FAMILY}
                    fontSize={23}
                    fontWeight={900}
                    fill={jam.color}
                    direction="rtl"
                    style={{ filter: 'drop-shadow(0 3px 0 rgba(14, 4, 28, 0.96))' }}
                  >
                    {jam.label}
                  </text>
                  {/* Real illustrated Kurzgesagt Jammer Appliance anchored on track */}
                  <g transform={`scale(${isS8 ? 0.72 : 0.84})`} style={{ transformOrigin: `370px ${ly}px` }}>
                    <KurzgesagtJammerAppliance kind={lane.jammedBy} x={370} y={ly} frame={localFrame} />
                  </g>
                </g>
              ) : isS8 ? (
                /* Hyper-speed warp motion streaks in Scene 8 */
                <g opacity={0.62}>
                  <line
                    x1={230 + ((localFrame * 30 + lane.index * 95) % 520)}
                    y1={ly}
                    x2={345 + ((localFrame * 30 + lane.index * 95) % 520)}
                    y2={ly}
                    stroke="#38BDF8"
                    strokeWidth={5}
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
            d={`M 530 ${prevY} Q ${530 + (hop.hopIndex % 2 === 0 ? 66 : -66)} ${(prevY + activeY) / 2} 530 ${activeY}`}
            fill="none"
            stroke="#FEF08A"
            strokeWidth={6}
            strokeDasharray="10 12"
            strokeLinecap="round"
            opacity={0.85}
          />
        ) : null}

        {/* Active Synchronized Bluetooth Data Beam bridging Phone & Earbud Nodes */}
        <line x1={242} y1={activeY} x2={824} y2={activeY} stroke="#38BDF8" strokeWidth={isS8 ? 16 : 12} strokeLinecap="round" opacity={0.55} />
        <line
          x1={242}
          y1={activeY}
          x2={824}
          y2={activeY}
          stroke="#FEF08A"
          strokeWidth={5.5}
          strokeDasharray="24 18"
          strokeDashoffset={-localFrame * (isS8 ? 15 : 6)}
          strokeLinecap="round"
        />

        {/* Synchronized Phone Token (Left) */}
        <g transform={`translate(226, ${activeY})`}>
          <circle cx={0} cy={0} r={34} fill="#1D4ED8" stroke="#FEF08A" strokeWidth={5} />
          <rect x={-12} y={-20} width={24} height={40} rx={6} fill="#FFFFFF" />
          <rect x={-9} y={-14} width={18} height={26} rx={3} fill="#0C1742" />
        </g>

        {/* Synchronized Earbud Token (Right) */}
        <g transform={`translate(840, ${activeY})`}>
          <circle cx={0} cy={0} r={34} fill="#0891B2" stroke="#FEF08A" strokeWidth={5} />
          <circle cx={-4} cy={-5} r={12} fill="#FFFFFF" />
          <rect x={2} y={-2} width={8} height={22} rx={4} fill="#FFFFFF" />
        </g>

        {/* Scene 7 Header & Clean Unboxed Frequency Readout (zero fake CLEAR status pill!) */}
        {!isS8 ? (
          <g>
            <KurzgesagtHeadline text="جابه‌جایی بین کانال‌ها" subText="فرار از تداخل دستگاه‌های دیگه" size={72} y={335} />
            <text
              x={534}
              y={592}
              textAnchor="middle"
              fontFamily={DEFAULT_MONO_FAMILY}
              fontSize={28}
              fontWeight={800}
              fill="#5EEAD4"
              direction="ltr"
              unicodeBidi="isolate"
              style={{ filter: 'drop-shadow(0 4px 0 rgba(6, 16, 46, 0.95))' }}
            >
              {`${hop.activeChannelMhz} MHz`}
            </text>
          </g>
        ) : (
          /* Scene 8 High-Impact Kinetic 1,600 Counter strictly in upper safe zone (zero sparkles!) */
          <g opacity={clamp(s8Morph, 0, 1)}>
            <g transform={`translate(534, 485) rotate(${s8Local * 9})`}>
              <circle cx={0} cy={0} r={176} fill="none" stroke="#38BDF8" strokeWidth={7} strokeDasharray="36 22" opacity={0.44} />
            </g>
            <g transform={`translate(534, 485) rotate(${-s8Local * 6})`}>
              <circle cx={0} cy={0} r={146} fill="none" stroke="#FACC15" strokeWidth={5} strokeDasharray="16 20" opacity={0.58} />
            </g>

            <text
              x={534}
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
              x={534}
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

            <PopBurst x={534} y={485} localFrame={s8Local - 112} color="#FEF08A" secondary="#38BDF8" radius={230} rays={12} />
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
