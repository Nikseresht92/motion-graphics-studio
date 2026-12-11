import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_FONT_FAMILY, clamp, toPersianDigits } from '../../../engine';
import { computeAudioPackets, computeWallAttenuation } from '../math';
import {
  BluetoothEmblem,
  KurzgesagtEarbud,
  KurzgesagtHeadline,
  KurzgesagtMood,
  KurzgesagtPadlock,
  KurzgesagtPhone,
  KurzgesagtRadioArcs,
} from '../props/Characters';
import { KurzgesagtSunriseHorizon } from '../props/Environments';
import {
  KurzgesagtBtDefs,
  KurzgesagtWorldStage,
  PopBurst,
  SteppedHalo,
  clampOpts,
  overlaySvgStyle,
} from '../props/World';
import { CUES, S11_STEPS } from '../timings';

const S9_DUR = CUES.s10Start - CUES.s9Start;
const S10_DUR = CUES.s11Start - CUES.s10Start;
const S11_DUR = CUES.s12Start - CUES.s11Start;
const S12_DUR = CUES.end - CUES.s12Start;

// Shared 30-degree isometric projection helper for Scene 10 architectural two-room cutaway
const ISO_COS = 0.8660254;
const ISO_SIN = 0.5;
const iso10 = (u: number, v: number, z = 0, ox = 540, oy = 1095): [number, number] => [
  ox + (u - v) * ISO_COS,
  oy + (u + v) * ISO_SIN - z,
];
const pts10 = (list: ReadonlyArray<readonly [number, number]>): string =>
  list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

const IsoBox10: React.FC<{
  u0: number;
  v0: number;
  du: number;
  dv: number;
  z0?: number;
  h: number;
  top: string;
  left: string;
  right: string;
  topRim?: string;
}> = ({ u0, v0, du, dv, z0 = 0, h, top, left, right, topRim }) => {
  const u1 = u0 + du;
  const v1 = v0 + dv;
  const z1 = z0 + h;
  const b01 = iso10(u0, v1, z0);
  const b11 = iso10(u1, v1, z0);
  const b10 = iso10(u1, v0, z0);
  const t00 = iso10(u0, v0, z1);
  const t10 = iso10(u1, v0, z1);
  const t11 = iso10(u1, v1, z1);
  const t01 = iso10(u0, v1, z1);

  return (
    <g>
      <polygon points={pts10([b01, b11, t11, t01])} fill={left} />
      <polygon points={pts10([b11, b10, t10, t11])} fill={right} />
      <polygon points={pts10([t00, t10, t11, t01])} fill={top} />
      {topRim ? (
        <polyline
          points={pts10([t01, t00, t10])}
          fill="none"
          stroke={topRim}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.68}
        />
      ) : null}
    </g>
  );
};

const KurzgesagtMusicNote: React.FC<{
  x: number;
  y: number;
  scale?: number;
  color: string;
  rotate?: number;
  opacity?: number;
}> = ({ x, y, scale = 1, color, rotate = 0, opacity = 1 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rotate}) scale(${scale})`} opacity={opacity}>
    <ellipse cx={-20} cy={32} rx={22} ry={16} fill={color} transform="rotate(-18 -20 32)" />
    <rect x={-3} y={-52} width={11} height={84} rx={5.5} fill={color} />
    <path d="M 0 -52 Q 44 -44 40 -4 Q 26 -26 0 -24 Z" fill={color} />
  </g>
);

/**
 * Scene 9: Grounded Acoustic Sound-Studio Mixing Console & Precision Packet Slicer Gate!
 * Eliminates the empty floating purple void, sunbeams, sparkles, and weird floating pill slicer.
 * Anchors the Phone, mechanical Slicer Archway, and Cartoon Earbud on an illustrated studio desk.
 */
const Scene9AudioPackets: React.FC<{ localFrame: number; fps: number }> = ({ localFrame, fps }) => {
  const enter = spring({ frame: localFrame, fps, config: { damping: 12, stiffness: 155 } });
  const packets = computeAudioPackets(localFrame, 4);
  const laserPulse = 0.72 + 0.28 * Math.sin(localFrame * 0.45);
  const conePulse = 1 + Math.sin(localFrame * 0.55) * 0.09;

  return (
    <KurzgesagtWorldStage
      motif="soundStudio"
      frame={localFrame + CUES.s9Start}
      cameraScale={1.02 + interpolate(localFrame, [0, S9_DUR], [0, 0.04], clampOpts)}
      showHalo={false}
      showSunbeams={false}
    >
      <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, overflow: 'visible' }}>
        <KurzgesagtBtDefs prefix="btS9" />

        {/* Acoustic Studio Back Wall Panels (subtle studio foam geometric relief — zero sunbeams!) */}
        <g opacity={0.34}>
          {[140, 310, 480, 650, 820].map((px, i) => (
            <g key={`ac-${i}`}>
              <rect x={px} y={515} width={128} height={240} rx={12} fill="#180633" stroke="#7E22CE" strokeWidth={2.5} />
              {[0, 1, 2, 3, 4].map((r) => (
                <line
                  key={`acl-${i}-${r}`}
                  x1={px + 18}
                  y1={550 + r * 42}
                  x2={px + 110}
                  y2={550 + r * 42}
                  stroke="#A855F7"
                  strokeWidth={3}
                  opacity={0.45}
                />
              ))}
            </g>
          ))}
        </g>

        {/* Grounded Studio Mixing Console Deck spanning lower stage */}
        <g>
          {/* Console top perspective surface */}
          <polygon points="-40,1150 1120,1150 1160,1365 -80,1365" fill="#1F0A40" />
          <line x1={-40} y1={1150} x2={1120} y2={1150} stroke="#EC4899" strokeWidth={4} opacity={0.55} />
          {/* Console extruded front fascia */}
          <rect x={-80} y={1365} width={1240} height={620} fill="#120529" />
          <line x1={-80} y1={1365} x2={1160} y2={1365} stroke="#7E22CE" strokeWidth={4} opacity={0.65} />

          {/* Subtle recessed studio mixer fader tracks & live VU level strips on desk surface */}
          {[360, 420, 480, 540, 600, 660].map((fx, i) => {
            const sliderY = 1218 + Math.sin(localFrame * 0.12 + i * 1.1) * 24;
            return (
              <g key={`fdr-${i}`} opacity={0.78}>
                <line x1={fx} y1={1184} x2={fx} y2={1278} stroke="#0B031B" strokeWidth={8} strokeLinecap="round" />
                <rect x={fx - 13} y={sliderY - 8} width={26} height={16} rx={4} fill={i % 2 === 0 ? '#F472B6' : '#38BDF8'} />
              </g>
            );
          })}
        </g>

        {/* Arc guide behind packet conveyor */}
        <path
          d="M 335 900 Q 535 695 725 900"
          fill="none"
          stroke="#F472B6"
          strokeWidth={7}
          strokeDasharray="16 20"
          strokeLinecap="round"
          opacity={0.45}
        />

        {/* Continuous audio waveform bars entering from Phone into the Slicer Gate */}
        <g>
          {[0, 1, 2].map((idx) => {
            const bx = 266 + idx * 14;
            const bh = 24 + Math.abs(Math.sin(localFrame * 0.35 - idx * 0.9)) * 46;
            return (
              <rect
                key={`inbar-${idx}`}
                x={bx}
                y={900 - bh / 2}
                width={9}
                height={bh}
                rx={4.5}
                fill={idx % 2 === 0 ? '#FEF08A' : '#38BDF8'}
              />
            );
          })}
        </g>

        {/* Anchored Precision Mechanical Acoustic Slicer Archway (mounted physically onto the studio desk!) */}
        <g transform="translate(325, 900)">
          {/* Vertical stanchion leg anchoring slicer firmly into studio console */}
          <rect x={-14} y={96} width={28} height={175} fill="#2A1259" />
          <rect x={-36} y={258} width={72} height={18} rx={6} fill="#4C1D95" />
          {/* Top & bottom emitter housings */}
          <rect x={-26} y={-104} width={52} height={32} rx={8} fill="#311568" stroke="#38BDF8" strokeWidth={3.5} />
          <rect x={-26} y={72} width={52} height={32} rx={8} fill="#311568" stroke="#38BDF8" strokeWidth={3.5} />
          {/* Glowing golden optical slicing plane */}
          <rect x={-9} y={-72} width={18} height={144} fill="#FACC15" opacity={0.22 * laserPulse} />
          <line x1={0} y1={-72} x2={0} y2={72} stroke="#FEF08A" strokeWidth={5} opacity={laserPulse} />
          <polygon points="-10,-72 10,-72 0,-56" fill="#FB7185" />
          <polygon points="-10,72 10,72 0,56" fill="#FB7185" />
        </g>

        {/* Flying Sliced Waveform Capsule Packets (4 cleanly spaced capsules) */}
        {packets.map((pkt) => (
          <g
            key={`apkt-${pkt.id}`}
            transform={`translate(${pkt.x}, ${pkt.y}) scale(${pkt.scale})`}
            opacity={pkt.opacity}
          >
            <rect x={-36} y={-25} width={72} height={50} rx={16} fill="#1A0B3B" stroke={pkt.color} strokeWidth={4.5} />
            {pkt.waveBars.map((barH, bi) => {
              const animH = Math.max(8, barH * (0.85 + 0.25 * Math.sin(localFrame * 0.3 + pkt.id + bi)));
              return (
                <rect
                  key={`pb-${pkt.id}-${bi}`}
                  x={-23 + bi * 12.5}
                  y={-animH / 2}
                  width={7.5}
                  height={animH}
                  rx={3.75}
                  fill={pkt.color}
                />
              );
            })}
            <circle cx={32} cy={-23} r={14} fill={pkt.color} />
            <text
              x={32}
              y={-17}
              textAnchor="middle"
              fontFamily={DEFAULT_FONT_FAMILY}
              fontSize={19}
              fontWeight={900}
              fill="#1E1046"
            >
              {toPersianDigits(String(pkt.id))}
            </text>
          </g>
        ))}

        {/* Reassembly Receiver Ring right at earbud acoustic edge */}
        <g transform={`translate(725, 900) rotate(${localFrame * 3.5})`}>
          <circle cx={0} cy={0} r={42} fill="none" stroke="#34D399" strokeWidth={6.5} strokeDasharray="18 14" />
        </g>

        {/* Cartoon Phone anchored cleanly on left studio console */}
        <g>
          <ellipse cx={168} cy={1175} rx={88} ry={22} fill="#090218" opacity={0.62} />
          <KurzgesagtPhone
            x={168}
            y={1012}
            scale={0.66 * clamp(enter, 0, 1.04)}
            frame={localFrame + CUES.s9Start}
            mood="happy"
            stipplePrefix="btS9"
            showFloorShadow={false}
          />
        </g>

        {/* Hero Cartoon Earbud on right with Cutaway Acoustic Driver */}
        <g>
          <ellipse cx={845} cy={1178} rx={96} ry={22} fill="#090218" opacity={0.62} />
          <KurzgesagtEarbud
            x={840}
            y={962}
            scale={0.84 * clamp(enter, 0, 1.04)}
            frame={localFrame + CUES.s9Start}
            mood="happy"
            stipplePrefix="btS9"
            showFloorShadow={false}
          />
          <g
            transform={`translate(778, ${954 + Math.cos((localFrame + CUES.s9Start) * 0.1) * 7}) scale(${clamp(enter, 0, 1.04)})`}
          >
            <circle cx={0} cy={0} r={29} fill="#1E1046" stroke="#34D399" strokeWidth={4} />
            <g transform={`scale(${conePulse})`}>
              <circle cx={0} cy={0} r={19} fill="#0F766E" />
              <circle cx={0} cy={0} r={12} fill="none" stroke="#F59E0B" strokeWidth={3} strokeDasharray="6 4" />
              <circle cx={0} cy={0} r={7} fill="#FACC15" />
            </g>
          </g>
        </g>

        {/* Reassembled Musical Notes floating cleanly above earbud */}
        {[
          { dx: -45, dy: -220, col: '#FEF08A', ph: 0 },
          { dx: 35, dy: -265, col: '#38BDF8', ph: 2.1 },
          { dx: 82, dy: -195, col: '#34D399', ph: 4.0 },
        ].map((n, i) => {
          const floatY = Math.sin(localFrame * 0.14 + n.ph) * 14;
          return (
            <KurzgesagtMusicNote
              key={`rmn-${i}`}
              x={835 + n.dx}
              y={915 + n.dy + floatY}
              scale={0.72}
              color={n.col}
              rotate={Math.sin(localFrame * 0.12 + n.ph) * 12}
            />
          );
        })}

        {/* Clean concise stage label safely along front fascia */}
        <text
          x={540}
          y={1336}
          textAnchor="middle"
          fontFamily={DEFAULT_FONT_FAMILY}
          fontSize={34}
          fontWeight={900}
          fill="#FEF08A"
          direction="rtl"
          style={{ filter: 'drop-shadow(0 4px 0 rgba(20, 6, 46, 0.96))' }}
        >
          بسته‌های صوتی تیکه‌تیکه ← سرهم‌بندی فوری
        </text>

        <KurzgesagtHeadline text="ارسال تیکه‌تیکه‌ی آهنگ" size={74} />
      </svg>
    </KurzgesagtWorldStage>
  );
};

/**
 * Scene 10: True 30-Degree Isometric Two-Room Apartment Architectural Cutaway!
 * Matches the beloved Kurzgesagt 3D isometric standard of Scene 2B while preserving our cute cartoon
 * Phone & Earbud characters at proper scale inside a furnished Living Room + Bedroom separated
 * by a thick 3D terracotta brick & concrete masonry wall dropping between them!
 */
const Scene10WallAndRange: React.FC<{ localFrame: number; fps: number }> = ({ localFrame, fps }) => {
  const att = computeWallAttenuation(localFrame);
  const wallDrop = spring({ frame: Math.max(0, localFrame - 52), fps, config: { damping: 13, stiffness: 165 } });
  const wallZ = interpolate(wallDrop, [0, 1], [340, 0], clampOpts);
  const wallImpactShake = localFrame >= 60 && localFrame <= 72 ? (72 - localFrame) * 0.95 : 0;

  const budU = interpolate(localFrame, [45, 165], [118, 188], {
    ...clampOpts,
    easing: Easing.inOut(Easing.cubic),
  });
  const [budX, budY] = iso10(budU, 20, 96);
  const [phoneX, phoneY] = iso10(-152, 20, 90);
  const budMood: KurzgesagtMood =
    att.phase === 'clear' ? 'happy' : att.signalBars === 2 ? 'curious' : att.signalBars === 1 ? 'panicked' : 'dizzy';

  return (
    <KurzgesagtWorldStage
      motif="wallSection"
      frame={localFrame + CUES.s10Start}
      cameraScale={1.02 + interpolate(localFrame, [0, S10_DUR], [0, 0.035], clampOpts)}
      shake={wallImpactShake}
      showHalo={false}
      showSunbeams={false}
    >
      <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, overflow: 'visible' }}>
        <KurzgesagtBtDefs prefix="btS10" />

        {/* 1. FLOATING 3D ISOMETRIC TWO-ROOM APARTMENT FOUNDATION & FLOOR SLAB */}
        <polygon
          points={pts10([
            iso10(-260, -140, -76),
            iso10(260, -140, -76),
            iso10(260, 140, -76),
            iso10(-260, 140, -76),
          ])}
          fill="#09061D"
          opacity={0.62}
        />
        {/* Sub-floor concrete cutaway slab */}
        <IsoBox10 u0={-256} v0={-136} du={512} dv={272} z0={-44} h={44} top="#241B52" left="#1B1342" right="#120B30" topRim="#818CF8" />
        {/* Warm hardwood living-room floor (Left room: u in [-246..-14]) */}
        <polygon
          points={pts10([iso10(-246, -126, 1), iso10(-14, -126, 1), iso10(-14, 126, 1), iso10(-246, 126, 1)])}
          fill="#37296E"
        />
        {/* Cozy bedroom rug & wood floor (Right room: u in [14..246]) */}
        <polygon
          points={pts10([iso10(14, -126, 1), iso10(246, -126, 1), iso10(246, 126, 1), iso10(14, 126, 1)])}
          fill="#2D205C"
        />
        <polygon
          points={pts10([iso10(58, -72, 1.5), iso10(216, -72, 1.5), iso10(216, 86, 1.5), iso10(58, 86, 1.5)])}
          fill="#4C1D95"
          opacity={0.7}
        />

        {/* 2. BACK ISOMETRIC APARTMENT WALLS (Left-back & Right-back framing both rooms!) */}
        {/* Back wall along v = -136 */}
        <IsoBox10 u0={-256} v0={-136} du={512} dv={16} z0={0} h={215} top="#4338CA" left="#2B2261" right="#1E174A" topRim="#A5B4FC" />
        {/* Left outer cutaway wall along u = -256 */}
        <IsoBox10 u0={-256} v0={-120} du={16} dv={256} z0={0} h={215} top="#4338CA" left="#31276B" right="#1E174A" topRim="#A5B4FC" />

        {/* Night Sky Window on Back-Right Bedroom Wall (u in [105..205], v=-119) */}
        <polygon
          points={pts10([iso10(105, -119, 76), iso10(205, -119, 76), iso10(205, -119, 166), iso10(105, -119, 166)])}
          fill="#0B143D"
          stroke="#6366F1"
          strokeWidth={4}
        />
        {/* Crescent moon glowing in bedroom window */}
        <circle cx={iso10(145, -118, 134)[0]} cy={iso10(145, -118, 134)[1]} r={14} fill="#FEF08A" />
        <circle cx={iso10(152, -118, 138)[0]} cy={iso10(152, -118, 138)[1]} r={12} fill="#0B143D" />

        {/* 3. FURNISHED ISOMETRIC ROOM PROPS (True architectural scale!) */}
        {/* Left Living Room: Isometric Sofa + Coffee Table + Potted Plant */}
        <IsoBox10 u0={-225} v0={-105} du={116} dv={48} z0={1} h={28} top="#6366F1" left="#4F46E5" right="#3730A3" />
        <IsoBox10 u0={-225} v0={-105} du={116} dv={16} z0={29} h={34} top="#818CF8" left="#6366F1" right="#4338CA" />
        {/* Coffee table under Phone */}
        <IsoBox10 u0={-196} v0={-16} du={86} dv={72} z0={1} h={28} top="#B45309" left="#92400E" right="#78350F" topRim="#FDBA74" />
        {/* Potted plant in front-left corner */}
        <IsoBox10 u0={-232} v0={68} du={32} dv={32} z0={1} h={30} top="#F59E0B" left="#D97706" right="#B45309" />
        <ellipse cx={iso10(-216, 84, 54)[0]} cy={iso10(-216, 84, 54)[1]} rx={20} ry={28} fill="#10B981" />
        <ellipse cx={iso10(-204, 84, 48)[0]} cy={iso10(-204, 84, 48)[1]} rx={14} ry={22} fill="#059669" />

        {/* Right Bedroom: Isometric Bookshelf against back wall */}
        <IsoBox10 u0={40} v0={-114} du={52} dv={26} z0={1} h={86} top="#7C3AED" left="#5B21B6" right="#4C1D95" />
        <IsoBox10 u0={46} v0={-108} du={14} dv={14} z0={87} h={18} top="#FACC15" left="#EAB308" right="#CA8A04" />
        <IsoBox10 u0={66} v0={-108} du={14} dv={14} z0={87} h={24} top="#38BDF8" left="#0284C7" right="#0369A1" />

        {/* 4. RADIO WAVES TRANSMITTING FROM LIVING ROOM PHONE (blocked cleanly by the brick wall!) */}
        <KurzgesagtRadioArcs
          x={phoneX + 26}
          y={phoneY - 14}
          frame={localFrame}
          direction="right"
          color="#38BDF8"
          secondary="#FEF08A"
          maxR={108}
        />

        {/* Properly Scaled Cartoon Phone perched cleanly on Living Room Coffee Table */}
        <KurzgesagtPhone
          x={phoneX}
          y={phoneY - 26}
          scale={0.44}
          frame={localFrame + CUES.s10Start}
          mood={att.phase === 'cutoff' ? 'curious' : 'happy'}
          stipplePrefix="btS10"
          antennaGlow={att.phase !== 'cutoff'}
          showFloorShadow={false}
        />

        {/* 5. HEAVY 3D ISOMETRIC TERRACOTTA BRICK & CONCRETE DIVIDING WALL DROPPING BETWEEN ROOMS */}
        {localFrame >= 50 ? (
          <g>
            {/* Wall base cast shadow on floor */}
            <polygon
              points={pts10([iso10(-24, -120, 2), iso10(38, -120, 2), iso10(38, 124, 2), iso10(-24, 124, 2)])}
              fill="#0A061F"
              opacity={0.55 * clamp(wallDrop, 0, 1)}
            />
            {/* Main thick 3D isometric masonry core */}
            <IsoBox10
              u0={-22}
              v0={-120}
              du={44}
              dv={244}
              z0={wallZ}
              h={218}
              top="#94A3B8"
              left="#C24136"
              right="#9A2D28"
              topRim="#E2E8F0"
            />
            {/* Concrete base & top header plinths */}
            <IsoBox10 u0={-26} v0={-122} du={52} dv={248} z0={wallZ} h={16} top="#64748B" left="#475569" right="#334155" />
            <IsoBox10 u0={-26} v0={-122} du={52} dv={248} z0={wallZ + 206} h={18} top="#CBD5E1" left="#64748B" right="#475569" topRim="#F8FAFC" />

            {/* Crisp cel-shaded terracotta brick courses mapped accurately onto the isometric side face (u = 22) */}
            {Array.from({ length: 7 }, (_, row) => {
              const bz = wallZ + 22 + row * 26;
              return [0, 1, 2, 3].map((col) => {
                const bv0 = -112 + col * 58 + (row % 2 === 0 ? 0 : 22);
                const bv1 = Math.min(116, bv0 + 48);
                if (bv1 <= bv0 + 8) return null;
                return (
                  <polygon
                    key={`ib-${row}-${col}`}
                    points={pts10([
                      iso10(22.6, bv0, bz),
                      iso10(22.6, bv1, bz),
                      iso10(22.6, bv1, bz + 19),
                      iso10(22.6, bv0, bz + 19),
                    ])}
                    fill={(row + col) % 2 === 0 ? '#E05A47' : '#C84338'}
                  />
                );
              });
            })}
            {/* Front narrow end-face brick highlights (v = 124) */}
            {Array.from({ length: 7 }, (_, row) => {
              const bz = wallZ + 22 + row * 26;
              return (
                <polygon
                  key={`ibf-${row}`}
                  points={pts10([
                    iso10(-18, 124.6, bz),
                    iso10(18, 124.6, bz),
                    iso10(18, 124.6, bz + 19),
                    iso10(-18, 124.6, bz + 19),
                  ])}
                  fill={row % 2 === 0 ? '#F26B56' : '#DC5142'}
                />
              );
            })}
          </g>
        ) : null}

        {/* Weakened / Stuttering Signal Wave leaking past the brick wall into Bedroom */}
        {att.signalStrength > 0.04 ? (
          <g opacity={att.signalStrength * (att.phase === 'stutter' ? (Math.sin(localFrame * 0.85) > -0.2 ? 0.9 : 0.2) : 1)}>
            <path
              d={`M ${iso10(34, 10, 96).join(' ')} Q ${iso10(76, 10, 118).join(' ')} ${iso10(budU - 34, 20, 96).join(' ')}`}
              fill="none"
              stroke={att.phase === 'stutter' ? '#FB923C' : '#38BDF8'}
              strokeWidth={8.5}
              strokeDasharray={att.phase === 'stutter' ? '12 18' : 'none'}
              strokeLinecap="round"
            />
          </g>
        ) : null}

        {/* Properly Scaled Expressive Cartoon Earbud drifting into the Right Bedroom */}
        <g>
          <ellipse cx={iso10(budU, 20, 2)[0]} cy={iso10(budU, 20, 2)[1]} rx={42} ry={16} fill="#09061D" opacity={0.55} />
          <KurzgesagtEarbud
            x={budX}
            y={budY - 12}
            scale={0.46}
            frame={localFrame + CUES.s10Start}
            mood={budMood}
            stipplePrefix="btS10"
            showFloorShadow={false}
          />
        </g>

        {/* Clean Unboxed Minimal Signal Strength Readout above Bedroom (ZERO giant rounded neon card!) */}
        <g transform="translate(760, 622)">
          {[1, 2, 3, 4].map((bar) => {
            const lit = att.signalBars >= bar;
            const barColor =
              att.signalBars >= 3 ? '#34D399' : att.signalBars === 2 ? '#FACC15' : '#FB7185';
            const bh = 16 + bar * 12;
            return (
              <rect
                key={`sbar-${bar}`}
                x={-64 + (bar - 1) * 36}
                y={10 - bh}
                width={22}
                height={bh}
                rx={6}
                fill={lit ? barColor : '#281F5E'}
              />
            );
          })}
          <text
            x={0}
            y={52}
            textAnchor="middle"
            fontFamily={DEFAULT_FONT_FAMILY}
            fontSize={32}
            fontWeight={900}
            fill={att.phase === 'cutoff' ? '#FDA4AF' : att.phase === 'stutter' ? '#FEF08A' : '#6EE7B7'}
            direction="rtl"
            style={{ filter: 'drop-shadow(0 4px 0 rgba(12, 8, 36, 0.96))' }}
          >
            {att.phase === 'cutoff' ? 'قطع شد!' : att.phase === 'stutter' ? 'تکه‌تکه...' : 'سیگنال قوی'}
          </text>
        </g>

        <PopBurst x={iso10(0, 120, 0)[0]} y={iso10(0, 120, 0)[1]} localFrame={localFrame - 62} color="#FDBA74" secondary="#FB7185" radius={155} />
        <PopBurst x={760} y={622} localFrame={localFrame - 150} color="#FB7185" secondary="#FEF08A" radius={135} />
        <KurzgesagtHeadline text="دیوار، موج را ضعیف می‌کند" size={70} y={355} />
      </svg>
    </KurzgesagtWorldStage>
  );
};

/**
 * Scene 11: Winding 3-Island Kurzgesagt Signal Journey (ZERO PowerPoint / SaaS Card Stack!).
 * Replaces the 3 stacked bordered cards with an S-curved luminous golden path weaving across
 * 3 sculpted floating circular plinth islands paired with bold unboxed editorial typography!
 */
const Scene11Recap: React.FC<{ localFrame: number; fps: number }> = ({ localFrame, fps }) => {
  const absFrame = localFrame + CUES.s11Start;
  const activeStep = absFrame < S11_STEPS.step2 ? 0 : absFrame < S11_STEPS.step3 ? 1 : 2;
  const stepTriggers = [
    S11_STEPS.step1 - CUES.s11Start,
    S11_STEPS.step2 - CUES.s11Start,
    S11_STEPS.step3 - CUES.s11Start,
  ];

  // Alternating S-curve island positions (Right -> Left -> Right) for dynamic visual rhythm!
  const nodes = [
    {
      ix: 775,
      iy: 625,
      tx: 410,
      align: 'middle' as const,
      n: '۱',
      title: 'پیدا کردن و انتخاب',
      sub: 'اعلام حضور هدفون در لیست گوشی',
      color: '#38BDF8',
    },
    {
      ix: 275,
      iy: 890,
      tx: 655,
      align: 'middle' as const,
      n: '۲',
      title: 'ساخت رمز مشترک',
      sub: 'دست دادن مخفی برای اتصال خودکار',
      color: '#FACC15',
    },
    {
      ix: 775,
      iy: 1155,
      tx: 410,
      align: 'middle' as const,
      n: '۳',
      title: 'جابه‌جایی سریع کانال',
      sub: 'تا ۱٬۶۰۰ پرش در ثانیه برای فرار از تداخل',
      color: '#34D399',
    },
  ];

  return (
    <KurzgesagtWorldStage
      motif="finaleHorizon"
      frame={absFrame}
      cameraScale={1.02 + interpolate(localFrame, [0, S11_DUR], [0, 0.04], clampOpts)}
      showHalo={false}
      showSunbeams={false}
    >
      <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, overflow: 'visible' }}>
        <KurzgesagtBtDefs prefix="btS11" />

        {/* Graceful S-curved luminous signal ribbon weaving smoothly through the 3 floating islands */}
        <path
          d="M 775 625 C 775 780, 275 735, 275 890 C 275 1045, 775 1000, 775 1155"
          fill="none"
          stroke="#062842"
          strokeWidth={24}
          strokeLinecap="round"
          opacity={0.7}
        />
        <path
          d="M 775 625 C 775 780, 275 735, 275 890 C 275 1045, 775 1000, 775 1155"
          fill="none"
          stroke="#FACC15"
          strokeWidth={8}
          strokeDasharray="18 16"
          strokeDashoffset={-localFrame * 3.2}
          strokeLinecap="round"
          opacity={0.85}
        />

        {nodes.map((item, i) => {
          const revealed = localFrame >= stepTriggers[i];
          const isCurrent = activeStep === i;
          const pop = spring({
            frame: Math.max(0, localFrame - stepTriggers[i]),
            fps,
            config: { damping: 10, stiffness: 195 },
          });
          const itemOp = revealed ? 1 : 0.42;
          const islandScale = isCurrent ? 0.94 + clamp(pop, 0, 1.12) * 0.14 : 0.94;
          const bob = Math.sin(localFrame * 0.09 + i * 2.1) * 5;

          return (
            <g key={`rec-${i}`} opacity={itemOp}>
              {/* Sculpted 3D Floating Circular Island Plinth (NO SaaS rectangle card!) */}
              <g transform={`translate(${item.ix}, ${item.iy + bob}) scale(${islandScale})`}>
                {/* Ambient floating shadow */}
                <ellipse cx={0} cy={102} rx={94} ry={24} fill="#041529" opacity={0.55} />
                {/* 3D extruded cylindrical island disc */}
                <ellipse cx={0} cy={16} rx={104} ry={88} fill="#082442" />
                <ellipse cx={0} cy={0} rx={104} ry={88} fill="#0E365C" stroke={item.color} strokeWidth={isCurrent ? 7 : 4} />
                <ellipse cx={0} cy={0} rx={82} ry={68} fill="#0A2747" />

                {/* Hero Mini Visual per Milestone */}
                {i === 0 ? (
                  <g transform="translate(0, 10) scale(0.36)">
                    <KurzgesagtEarbud x={0} y={0} scale={1} frame={absFrame} stipplePrefix="btS11" showFloorShadow={false} />
                  </g>
                ) : i === 1 ? (
                  <g transform="scale(0.64)">
                    <KurzgesagtPadlock x={0} y={0} scale={1} frame={absFrame} locked />
                  </g>
                ) : (
                  <g>
                    <path d="M -42 18 Q 0 -42 42 18" fill="none" stroke="#34D399" strokeWidth={9} strokeDasharray="10 10" strokeLinecap="round" />
                    <circle cx={-42} cy={20} r={14} fill="#38BDF8" />
                    <circle cx={0} cy={-22} r={16} fill="#FACC15" />
                    <circle cx={42} cy={20} r={14} fill="#34D399" />
                  </g>
                )}

                {/* Bold Circular Step Number Badge perched cleanly on rim */}
                <circle cx={i === 1 ? -76 : 76} cy={-58} r={28} fill={item.color} />
                <text
                  x={i === 1 ? -76 : 76}
                  y={-47}
                  textAnchor="middle"
                  fontFamily={DEFAULT_FONT_FAMILY}
                  fontSize={34}
                  fontWeight={900}
                  fill="#061D36"
                >
                  {item.n}
                </text>
              </g>

              {/* Clean Unboxed Editorial Typography paired beside each Island (zero card borders!) */}
              <g transform={`translate(${item.tx}, ${item.iy})`}>
                <line
                  x1={-120}
                  y1={-46}
                  x2={120}
                  y2={-46}
                  stroke={item.color}
                  strokeWidth={3.5}
                  strokeLinecap="round"
                  opacity={isCurrent ? 0.9 : 0.35}
                />
                <text
                  x={0}
                  y={-4}
                  textAnchor={item.align}
                  fontFamily={DEFAULT_FONT_FAMILY}
                  fontSize={48}
                  fontWeight={900}
                  fill={isCurrent ? '#FEF08A' : '#FFFFFF'}
                  direction="rtl"
                  style={{ filter: 'drop-shadow(0 5px 0 rgba(5, 22, 46, 0.96))' }}
                >
                  {item.title}
                </text>
                <text
                  x={0}
                  y={48}
                  textAnchor={item.align}
                  fontFamily={DEFAULT_FONT_FAMILY}
                  fontSize={28}
                  fontWeight={700}
                  fill="#BAE6FD"
                  direction="rtl"
                  style={{ filter: 'drop-shadow(0 3px 0 rgba(5, 22, 46, 0.92))' }}
                >
                  {item.sub}
                </text>
              </g>

              <PopBurst x={item.ix} y={item.iy} localFrame={localFrame - stepTriggers[i]} color={item.color} secondary="#FEF08A" radius={140} />
            </g>
          );
        })}

        <KurzgesagtHeadline text="بلوتوث در ۳ قدم" size={80} y={350} />
      </svg>
    </KurzgesagtWorldStage>
  );
};

/**
 * Scene 12: Editorial Sunrise Horizon Finale — Clean Unboxed Comment Poll!
 * Keeps the joyful celebrating cartoon Phone & Earbud flanking the Bluetooth Emblem over
 * the sunrise city skyline, with clean editorial numbered choices (zero giant neon pill cards,
 * zero sunbeams, zero 4-point sparkles).
 */
const Scene12FinalePoll: React.FC<{ localFrame: number; fps: number }> = ({ localFrame, fps }) => {
  const heroPop = spring({ frame: Math.max(0, localFrame - 4), fps, config: { damping: 10, stiffness: 165 } });
  const titlePop = spring({ frame: Math.max(0, localFrame - 14), fps, config: { damping: 12, stiffness: 170 } });
  const card1Pop = spring({ frame: Math.max(0, localFrame - 26), fps, config: { damping: 10, stiffness: 180 } });
  const card2Pop = spring({ frame: Math.max(0, localFrame - 38), fps, config: { damping: 10, stiffness: 180 } });

  const choices = [
    { y: 1120, n: '۱', label: 'وای‌فای چطور کار می‌کنه؟', accent: '#38BDF8', pop: card1Pop, kind: 'wifi' as const },
    { y: 1272, n: '۲', label: 'حذف صدای مزاحم هدفون', accent: '#FACC15', pop: card2Pop, kind: 'anc' as const },
  ];

  return (
    <KurzgesagtWorldStage
      motif="finaleHorizon"
      frame={localFrame + CUES.s12Start}
      cameraScale={1.02 + interpolate(localFrame, [0, S12_DUR], [0, 0.04], clampOpts)}
      showHalo={false}
      showSunbeams={false}
    >
      <svg viewBox="0 0 1080 1920" style={{ ...overlaySvgStyle, overflow: 'visible' }}>
        <KurzgesagtBtDefs prefix="btS12" />

        {/* Layered Kurzgesagt Sunrise Mountain & Skyline Horizon */}
        <KurzgesagtSunriseHorizon frame={localFrame + CUES.s12Start} />

        <SteppedHalo cx={520} cy={595} rx={300} color="#5EEAD4" innerColor="#FEF08A" opacity={clamp(heroPop, 0, 0.72)} />

        {/* Celebrating Cartoon Phone & Earbud flanking the gleaming Bluetooth Emblem */}
        <KurzgesagtPhone
          x={235}
          y={625}
          scale={0.56 * clamp(heroPop, 0, 1.06)}
          frame={localFrame + CUES.s12Start}
          rotate={-8}
          mood="proud"
          stipplePrefix="btS12"
          showFloorShadow={false}
        />
        <KurzgesagtEarbud
          x={800}
          y={605}
          scale={0.58 * clamp(heroPop, 0, 1.06)}
          frame={localFrame + CUES.s12Start}
          rotate={8}
          mood="proud"
          stipplePrefix="btS12"
          showFloorShadow={false}
        />

        <g transform={`translate(520, 590) scale(${clamp(heroPop, 0, 1.08)})`}>
          <BluetoothEmblem x={0} y={0} r={96} frame={localFrame} />
        </g>

        {/* Bold Editorial Poll Prompt */}
        <g transform={`translate(520, ${875 + (1 - titlePop) * 24})`} opacity={clamp(titlePop, 0, 1)}>
          <text
            x={0}
            y={0}
            textAnchor="middle"
            fontFamily={DEFAULT_FONT_FAMILY}
            fontSize={74}
            fontWeight={900}
            fill="#FFFFFF"
            direction="rtl"
            style={{ filter: 'drop-shadow(0 6px 0 rgba(10, 12, 44, 0.95))' }}
          >
            قسمت بعد چی باشه؟
          </text>
          <text
            x={0}
            y={72}
            textAnchor="middle"
            fontFamily={DEFAULT_FONT_FAMILY}
            fontSize={38}
            fontWeight={800}
            fill="#FEF08A"
            direction="rtl"
            style={{ filter: 'drop-shadow(0 4px 0 rgba(10, 12, 44, 0.9))' }}
          >
            عددش رو توی کامنت بگو
          </text>
        </g>

        {/* Subtle editorial hairline divider between the two unboxed choices */}
        <line
          x1={165}
          y1={1196}
          x2={865}
          y2={1196}
          stroke="#5EEAD4"
          strokeWidth={2}
          opacity={0.28 * clamp(card2Pop, 0, 1)}
        />

        {/* Two clean, unboxed editorial poll choices strictly inside safe zone (NO bordered capsule cards!) */}
        {choices.map((ch, idx) => (
          <g
            key={`cta-${idx}`}
            transform={`translate(515, ${ch.y}) scale(${clamp(ch.pop, 0, 1.05)})`}
            opacity={clamp(ch.pop, 0, 1)}
          >
            {/* Left-edge miniature illustrated topic emblem */}
            <g transform="translate(-310, 0)">
              <circle cx={0} cy={4} r={38} fill="#071936" opacity={0.65} />
              <circle cx={0} cy={0} r={36} fill="#102C5C" stroke={ch.accent} strokeWidth={3.5} />
              {ch.kind === 'wifi' ? (
                <g>
                  <path d="M -20 -4 A 26 26 0 0 1 20 -4" fill="none" stroke="#38BDF8" strokeWidth={5} strokeLinecap="round" />
                  <path d="M -13 6 A 16 16 0 0 1 13 6" fill="none" stroke="#7DD3FC" strokeWidth={5} strokeLinecap="round" />
                  <circle cx={0} cy={16} r={5} fill="#FEF08A" />
                </g>
              ) : (
                <g>
                  <path d="M -18 8 A 18 18 0 0 1 18 8" fill="none" stroke="#FACC15" strokeWidth={5.5} strokeLinecap="round" />
                  <rect x={-22} y={4} width={9} height={16} rx={4.5} fill="#34D399" />
                  <rect x={13} y={4} width={9} height={16} rx={4.5} fill="#34D399" />
                  <line x1={-12} y1={-12} x2={12} y2={12} stroke="#FB7185" strokeWidth={4.5} strokeLinecap="round" />
                </g>
              )}
            </g>

            {/* Right-side Bold Sculpted Number Medallion */}
            <circle cx={310} cy={5} r={42} fill="#071936" opacity={0.6} />
            <circle cx={310} cy={0} r={42} fill={ch.accent} />
            <text
              x={310}
              y={15}
              textAnchor="middle"
              fontFamily={DEFAULT_FONT_FAMILY}
              fontSize={48}
              fontWeight={900}
              fill="#071B3B"
            >
              {ch.n}
            </text>

            {/* Open Pure-White Editorial Persian Choice Label */}
            <text
              x={0}
              y={15}
              textAnchor="middle"
              fontFamily={DEFAULT_FONT_FAMILY}
              fontSize={44}
              fontWeight={900}
              fill="#FFFFFF"
              direction="rtl"
              style={{ filter: 'drop-shadow(0 5px 0 rgba(7, 20, 48, 0.96))' }}
            >
              {ch.label}
            </text>
          </g>
        ))}

        <PopBurst x={520} y={590} localFrame={localFrame - 24} color="#FEF08A" secondary="#38BDF8" radius={215} rays={12} />
      </svg>
    </KurzgesagtWorldStage>
  );
};

export const Act3: React.FC = () => {
  const local = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (local < S9_DUR) {
    return <Scene9AudioPackets localFrame={local} fps={fps} />;
  }
  if (local < S9_DUR + S10_DUR) {
    return <Scene10WallAndRange localFrame={local - S9_DUR} fps={fps} />;
  }
  if (local < S9_DUR + S10_DUR + S11_DUR) {
    return <Scene11Recap localFrame={local - (S9_DUR + S10_DUR)} fps={fps} />;
  }
  return <Scene12FinalePoll localFrame={local - (S9_DUR + S10_DUR + S11_DUR)} fps={fps} />;
};
