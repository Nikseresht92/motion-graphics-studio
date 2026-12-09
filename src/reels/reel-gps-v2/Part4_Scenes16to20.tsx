import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_FONT_FAMILY } from '../../engine';
import {
  KurzgesagtBird,
  KurzgesagtFace,
  KurzgesagtGpsBackdrop,
  KurzgesagtGpsPatterns,
  KurzgesagtGpsStarfield,
  KurzgesagtPopBurst,
  KurzgesagtSatellite,
  KurzgesagtSteppedHalo,
} from './kurzgesagtDefs';
import { CUES, PAGE_HANDLE } from './timings';

const stageStyle: React.CSSProperties = {
  width: 1080,
  height: 1075,
  overflow: 'visible',
};

const clampOpts = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

/**
 * Reusable Isometric Flat Stepped GPS Coordinate Slab (Bottom Layer)
 */
const IsoGpsSlab: React.FC<{ y: number }> = ({ y }) => (
  <g transform={`translate(540, ${y})`}>
    {/* Hard ground drop shadow */}
    <polygon points="0,-135 375,0 0,135 -375,0" fill="#120933" transform="translate(0, 46)" opacity={0.55} />
    {/* Isometric Extruded Sides */}
    <polygon points="-375,0 0,135 0,175 -375,40" fill="#1E1B5E" />
    <polygon points="375,0 0,135 0,175 375,40" fill="#312E81" />
    {/* Top Surface */}
    <polygon points="0,-135 375,0 0,135 -375,0" fill="#3730A3" />
    <polygon points="0,-120 340,0 0,120 -340,0" fill="#4338CA" />
    {/* Coordinate Grid Lines */}
    {[-0.5, 0, 0.5].map((t, i) => {
      const dx = t * 170;
      const dy = t * 60;
      return (
        <g key={`ig-${i}`} stroke="#818CF8" strokeWidth={3} opacity={0.65}>
          <line x1={-170 + dx} y1={-60 + dy} x2={170 + dx} y2={60 + dy} />
          <line x1={-170 + dx} y1={60 - dy} x2={170 + dx} y2={-60 - dy} />
        </g>
      );
    })}
    {/* Glowing Center Coordinate Dot */}
    <ellipse cx={0} cy={0} rx={36} ry={16} fill="#38BDF8" opacity={0.4} />
    <ellipse cx={0} cy={0} rx={18} ry={8} fill="#FACC15" />
  </g>
);

/**
 * Reusable Isometric Flat Stepped City Map Layer (Top Layer)
 */
const IsoCityMapSlab: React.FC<{ y: number; routeProgress?: number }> = ({ y, routeProgress = 0 }) => (
  <g transform={`translate(540, ${y})`}>
    {/* Slab thickness */}
    <polygon points="-375,0 0,135 0,168 -375,33" fill="#0369A1" />
    <polygon points="375,0 0,135 0,168 375,33" fill="#0284C7" />
    {/* Top City Map Deck */}
    <polygon points="0,-135 375,0 0,135 -375,0" fill="#0EA5E9" />
    <polygon points="0,-122 344,0 0,122 -344,0" fill="#BAE6FD" />

    {/* Green Park Diamond */}
    <polygon points="-140,-20 -35,-58 65,-20 -40,18" fill="#34D399" />
    {/* Turquoise River Strip */}
    <path d="M -215 28 Q -65 78 65 26 T 235 -12" fill="none" stroke="#0284C7" strokeWidth={24} strokeLinecap="round" opacity={0.75} />

    {/* Flat Isometric City Streets */}
    <line x1={-255} y1={-26} x2={190} y2={76} stroke="#FFFFFF" strokeWidth={15} strokeLinecap="round" />
    <line x1={-165} y1={72} x2={245} y2={-38} stroke="#FFFFFF" strokeWidth={15} strokeLinecap="round" />

    {/* Cute Flat Isometric Mini Buildings */}
    {[
      { x: -120, y: -38, h: 42, c1: '#F59E0B', c2: '#D97706' },
      { x: 95, y: -44, h: 52, c1: '#EC4899', c2: '#BE185D' },
      { x: 145, y: 24, h: 36, c1: '#8B5CF6', c2: '#6D28D9' },
      { x: -200, y: 20, h: 34, c1: '#14B8A6', c2: '#0F766E' },
    ].map((b, i) => (
      <g key={`bldg-${i}`} transform={`translate(${b.x}, ${b.y})`}>
        <polygon points={`-22,0 0,10 0,${10 - b.h} -22,${-b.h}`} fill={b.c1} />
        <polygon points={`22,0 0,10 0,${10 - b.h} 22,${-b.h}`} fill={b.c2} />
        <polygon points={`0,${-10 - b.h} 22,${-b.h} 0,${10 - b.h} -22,${-b.h}`} fill="#FEF08A" />
      </g>
    ))}

    {/* Optional Golden Offline Navigation Route */}
    {routeProgress > 0.01 ? (
      <g>
        <path
          d="M -165 72 L -20 34 L 95 2 L 210 -30"
          fill="none"
          stroke="#F59E0B"
          strokeWidth={14}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={`${routeProgress * 440} 440`}
        />
        {/* Start Blue GPS Dot */}
        <circle cx={-165} cy={72} r={16} fill="#FFFFFF" />
        <circle cx={-165} cy={72} r={10} fill="#0284C7" />
        {/* Destination Pin */}
        {routeProgress > 0.85 ? (
          <g transform="translate(210, -48)">
            <circle cx={0} cy={0} r={20} fill="#FF4D6D" />
            <circle cx={0} cy={0} r={8} fill="#FFFFFF" />
            <polygon points="-10,12 10,12 0,28" fill="#FF4D6D" />
          </g>
        ) : null}
      </g>
    ) : null}
  </g>
);

/**
 * Part 4: Scenes 16–20 (Global frames CUES.scene16Start=2296 .. TOTAL=3091)
 * - Scene 16 (2296..2491): Raw GPS numeric coordinate grid slab ("فقط چند تا عدد ساده")
 * - Scene 17 (2491..2641): Exploded 2-layer diagram: Internet Cloud downloading City Map layer over GPS slab
 * - Scene 18 (2641..2817): Offline map snaps flush onto GPS slab + crossed-out SIM card + golden route!
 * - Scene 19 (2817..2950): Epic cosmic zoom-out: "هنوز به فضا وصلی!" with 3 smiling satellites beaming down
 * - Scene 20 (2950..3091): Interactive Comment Question + @pixlod.ir handle bar + Astronaut KurzgesagtBird!
 */
export const Part4_Scenes16to20: React.FC = () => {
  const localPartFrame = useCurrentFrame();
  const globalFrame = CUES.scene16Start + localPartFrame;
  const { fps } = useVideoConfig();

  const isS16 = globalFrame < CUES.scene17Start;
  const isS17 = globalFrame >= CUES.scene17Start && globalFrame < CUES.scene18Start;
  const isS18 = globalFrame >= CUES.scene18Start && globalFrame < CUES.scene19Start;
  const isS19 = globalFrame >= CUES.scene19Start && globalFrame < CUES.scene20Start;
  const isS20 = globalFrame >= CUES.scene20Start;

  const s16Local = Math.max(0, globalFrame - CUES.scene16Start);
  const s17Local = Math.max(0, globalFrame - CUES.scene17Start);
  const s18Local = Math.max(0, globalFrame - CUES.scene18Start);
  const s19Local = Math.max(0, globalFrame - CUES.scene19Start);
  const s20Local = Math.max(0, globalFrame - CUES.scene20Start);

  const s16Enter = spring({ frame: s16Local, fps, config: { damping: 14, stiffness: 145 } });
  const s17Enter = spring({ frame: s17Local, fps, config: { damping: 13, stiffness: 145 } });
  const s18Snap = spring({ frame: s18Local, fps, config: { damping: 11, stiffness: 180 } });
  const s18Route = interpolate(s18Local, [22, 95], [0, 1], { ...clampOpts, easing: Easing.out(Easing.cubic) });
  const s19Enter = spring({ frame: s19Local, fps, config: { damping: 14, stiffness: 130 } });
  const s20Enter = spring({ frame: s20Local, fps, config: { damping: 12, stiffness: 165 } });
  const s20Handle = spring({ frame: Math.max(0, s20Local - 12), fps, config: { damping: 12, stiffness: 175 } });

  return (
    <svg viewBox="0 0 1080 1075" style={stageStyle}>
      <KurzgesagtGpsPatterns prefix="gpsP4" />

      {/* ====================================================================
          SCENE 16 (2296..2491): RAW GPS NUMERIC COORDINATES ONLY (NO STREETS)
      ==================================================================== */}
      {isS16 ? (
        <g>
          <KurzgesagtGpsBackdrop localFrame={s16Local} theme="iso" />
          <KurzgesagtGpsStarfield localFrame={s16Local} showComet={false} opacity={0.55} />

          {/* Floating Raw Coordinate Slab */}
          <g transform={`translate(0, ${interpolate(s16Enter, [0, 1], [110, 0]) + Math.sin(s16Local * 0.08) * 7})`}>
            <IsoGpsSlab y={670} />
          </g>

          {/* Dashed Empty Map Outline Hovering Above ("بدون عکس خیابان") */}
          <g transform="translate(540, 390)" opacity={0.85}>
            <polygon
              points="0,-110 310,0 0,110 -310,0"
              fill="#1E1046"
              fillOpacity={0.35}
              stroke="#C084FC"
              strokeWidth={6}
              strokeDasharray="18 16"
            />
            <text x={0} y={-6} textAnchor="middle" fontFamily={DEFAULT_FONT_FAMILY} fontSize={31} fontWeight={900} fill="#E9D5FF" direction="rtl">
              لایه خیابان‌ها خالیه!
            </text>
            <text x={0} y={36} textAnchor="middle" fontFamily={DEFAULT_FONT_FAMILY} fontSize={23} fontWeight={700} fill="#C4B5FD" direction="rtl">
              GPS فقط عدد مختصات می‌ده
            </text>
          </g>

          {/* Big Crisp Raw Numeric Coordinate Output Cards */}
          <g transform={`translate(540, 175) scale(${interpolate(s16Enter, [0, 1], [0.72, 1])})`}>
            <rect x={-360} y={-58} width={720} height={116} rx={32} fill="#140A3D" transform="translate(0, 12)" />
            <rect x={-360} y={-58} width={720} height={116} rx={32} fill="#4C1D95" />
            <rect x={-344} y={-42} width={688} height={84} rx={22} fill="#1E1046" />
            <text
              x={0}
              y={14}
              textAnchor="middle"
              fontFamily="'JetBrains Mono', monospace"
              fontSize={38}
              fontWeight={900}
              fill="#FACC15"
              direction="ltr"
              unicodeBidi="isolate"
            >
              27.1832° N  ·  56.2666° E
            </text>
          </g>
        </g>
      ) : null}

      {/* ====================================================================
          SCENE 17 (2491..2641): EXPLODED 2-LAYER DIAGRAM (GPS + INTERNET MAP)
      ==================================================================== */}
      {isS17 ? (
        <g>
          <KurzgesagtGpsBackdrop localFrame={s17Local} theme="iso" />
          <KurzgesagtGpsStarfield localFrame={s17Local} showComet={false} opacity={0.5} />

          {/* Bottom Layer: Pure GPS Coordinates */}
          <IsoGpsSlab y={765} />
          <g transform="translate(860, 815)">
            <rect x={-120} y={-28} width={240} height={56} rx={18} fill="#4338CA" />
            <text x={0} y={9} textAnchor="middle" fontFamily={DEFAULT_FONT_FAMILY} fontSize={24} fontWeight={900} fill="#FFFFFF" direction="rtl">
              لایه ۱: اعداد GPS
            </text>
          </g>

          {/* Vertical Dashed Alignment Connectors between Slabs */}
          {[-210, 0, 210].map((cx, i) => (
            <line
              key={`vc-${i}`}
              x1={540 + cx}
              y1={535}
              x2={540 + cx}
              y2={710}
              stroke="#7DD3FC"
              strokeWidth={5}
              strokeDasharray="10 12"
              opacity={0.75}
            />
          ))}

          {/* Floating Upper Layer: Colorful Isometric City Map */}
          <g transform={`translate(0, ${interpolate(s17Enter, [0, 1], [-180, 0]) + Math.sin(s17Local * 0.08) * 6})`}>
            <IsoCityMapSlab y={455} />
          </g>
          <g transform="translate(855, 505)">
            <rect x={-125} y={-28} width={250} height={56} rx={18} fill="#0284C7" />
            <text x={0} y={9} textAnchor="middle" fontFamily={DEFAULT_FONT_FAMILY} fontSize={24} fontWeight={900} fill="#FFFFFF" direction="rtl">
              لایه ۲: نقشه خیابان‌ها
            </text>
          </g>

          {/* Fluffy Flat Internet Cloud at Top Streaming Street Tiles Down */}
          <g transform={`translate(540, 170) scale(${interpolate(s17Enter, [0, 1], [0.65, 1])})`}>
            <g transform="translate(0, 12)" opacity={0.65}>
              <circle cx={-88} cy={14} r={46} fill="#082F49" />
              <circle cx={88} cy={14} r={44} fill="#082F49" />
              <circle cx={-25} cy={-16} r={58} fill="#082F49" />
              <circle cx={42} cy={-10} r={52} fill="#082F49" />
              <rect x={-90} y={8} width={180} height={52} rx={26} fill="#082F49" />
            </g>
            <circle cx={-88} cy={14} r={46} fill="#E0F2FE" />
            <circle cx={88} cy={14} r={44} fill="#E0F2FE" />
            <circle cx={-25} cy={-16} r={58} fill="#FFFFFF" />
            <circle cx={42} cy={-10} r={52} fill="#F0F9FF" />
            <rect x={-90} y={8} width={180} height={52} rx={26} fill="#E0F2FE" />
            <text x={0} y={24} textAnchor="middle" fontFamily={DEFAULT_FONT_FAMILY} fontSize={30} fontWeight={900} fill="#0C4A6E" direction="rtl">
              اینترنت
            </text>

            {/* Download Packets Falling into City Map */}
            {[0, 1, 2].map((i) => {
              const p = ((s17Local * 0.04) + i * 0.33) % 1;
              const py = interpolate(p, [0, 1], [75, 225]);
              return (
                <rect
                  key={`dp-${i}`}
                  x={-16 + (i - 1) * 58}
                  y={py}
                  width={32}
                  height={24}
                  rx={7}
                  fill="#FACC15"
                  opacity={interpolate(p, [0, 0.2, 0.85, 1], [0, 1, 1, 0], clampOpts)}
                />
              );
            })}
          </g>
        </g>
      ) : null}

      {/* ====================================================================
          SCENE 18 (2641..2817): OFFLINE MAP SNAP + NO SIM + GOLDEN ROUTE
      ==================================================================== */}
      {isS18 ? (
        <g>
          <KurzgesagtGpsBackdrop localFrame={s18Local} theme="iso" />
          <KurzgesagtGpsStarfield localFrame={s18Local} showComet={false} opacity={0.45} />

          <KurzgesagtSteppedHalo cx={540} cy={595} rx={420} ry={250} color="#34D399" accentColor="#FACC15" />

          {/* Bottom GPS Slab */}
          <IsoGpsSlab y={645} />

          {/* Upper City Map Snapping Down Flush onto GPS Slab! */}
          <IsoCityMapSlab
            y={interpolate(s18Snap, [0, 1], [440, 595])}
            routeProgress={s18Route}
          />

          {/* Top Left: Crossed-Out SIM Card Badge ("بدون سیم‌کارت") */}
          <g transform={`translate(275, 235) scale(${interpolate(s18Snap, [0, 1], [0.7, 1])})`}>
            <rect x={-165} y={-80} width={330} height={160} rx={32} fill="#04241B" transform="translate(0, 12)" />
            <rect x={-165} y={-80} width={330} height={160} rx={32} fill="#0F3D34" />
            {/* Flat SIM Card Icon */}
            <g transform="translate(-85, 0)">
              <path d="M -32 -44 L 16 -44 L 36 -24 L 36 44 L -32 44 Z" fill="#94A3B8" />
              <rect x={-18} y={-8} width={38} height={34} rx={6} fill="#FACC15" />
              <line x1={-40} y1={-40} x2={42} y2={42} stroke="#FF4D6D" strokeWidth={11} strokeLinecap="round" />
              <line x1={42} y1={-40} x2={-40} y2={42} stroke="#FF4D6D" strokeWidth={11} strokeLinecap="round" />
            </g>
            <text x={58} y={-6} textAnchor="middle" fontFamily={DEFAULT_FONT_FAMILY} fontSize={27} fontWeight={900} fill="#FFFFFF" direction="rtl">
              بدون
            </text>
            <text x={58} y={32} textAnchor="middle" fontFamily={DEFAULT_FONT_FAMILY} fontSize={27} fontWeight={900} fill="#FB7185" direction="rtl">
              سیم‌کارت
            </text>
          </g>

          {/* Top Right: Saved Offline Map Check Badge */}
          <g transform={`translate(765, 235) scale(${interpolate(s18Snap, [0, 1], [0.7, 1])})`}>
            <rect x={-195} y={-80} width={390} height={160} rx={32} fill="#04241B" transform="translate(0, 12)" />
            <rect x={-195} y={-80} width={390} height={160} rx={32} fill="#10B981" />
            <circle cx={-118} cy={0} r={40} fill="#064E3B" />
            <polyline points="-136,2 -122,16 -98,-14" fill="none" stroke="#FEF08A" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
            <text x={45} y={-6} textAnchor="middle" fontFamily={DEFAULT_FONT_FAMILY} fontSize={28} fontWeight={900} fill="#04261C" direction="rtl">
              نقشه آفلاین
            </text>
            <text x={45} y={34} textAnchor="middle" fontFamily={DEFAULT_FONT_FAMILY} fontSize={24} fontWeight={800} fill="#ECFDF5" direction="rtl">
              ذخیره شده ✓
            </text>
          </g>

          <KurzgesagtPopBurst x={540} y={595} localFrame={s18Local - 10} color="#34D399" secondaryColor="#FACC15" radius={240} count={10} />
        </g>
      ) : null}

      {/* ====================================================================
          SCENE 19 (2817..2950): EPIC COSMIC PULL-OUT — "هنوز به فضا وصلی!"
      ==================================================================== */}
      {isS19 ? (
        <g>
          <KurzgesagtGpsBackdrop localFrame={s19Local} theme="finale" />
          <KurzgesagtGpsStarfield localFrame={s19Local} showComet opacity={1} />

          {/* 3 Luminous Golden Reception Cones Stretching from Satellites down to Earth's Blue Dot */}
          {[
            { sx: 205, sy: 250, rot: -26 },
            { sx: 540, sy: 165, rot: 0 },
            { sx: 875, sy: 250, rot: 26 },
          ].map((s, idx) => (
            <g key={`cbeam-${idx}`} opacity={interpolate(s19Enter, [0, 1], [0, 1])}>
              <polygon
                points={`${s.sx},${s.sy + 35} 485,845 595,845`}
                fill="#FACC15"
                opacity={0.14}
              />
              <line
                x1={s.sx}
                y1={s.sy + 35}
                x2={540}
                y2={845}
                stroke="#FACC15"
                strokeWidth={5}
                strokeDasharray="16 14"
                opacity={0.78}
              />
              <g transform={`translate(${s.sx}, ${s.sy + Math.sin(s19Local * 0.09 + idx * 1.5) * 9}) scale(${s19Enter * 0.68})`}>
                <KurzgesagtSatellite frame={s19Local + idx * 13} rotation={s.rot} showFace mood="proud" accentColor="#FACC15" />
              </g>
            </g>
          ))}

          {/* Curved Kurzgesagt Earth at Bottom */}
          <g transform={`translate(540, ${interpolate(s19Enter, [0, 1], [1340, 1235])})`}>
            <circle cx={0} cy={0} r={470} fill="#38BDF8" opacity={0.16} />
            <circle cx={0} cy={0} r={425} fill="#0284C7" />
            <path d="M -250 -310 Q -90 -385 45 -325 Q 115 -270 -10 -225 Z" fill="#10B981" />
            <path d="M 110 -345 Q 250 -365 310 -265 Q 220 -200 120 -255 Z" fill="#34D399" />
            {/* Glowing Blue GPS Beacon right on Earth horizon */}
            <g transform="translate(0, -395)">
              <KurzgesagtSteppedHalo cx={0} cy={0} rx={92} ry={92} color="#38BDF8" accentColor="#FACC15" />
              <circle cx={0} cy={0} r={24} fill="#FFFFFF" />
              <circle cx={0} cy={0} r={16} fill="#0EA5E9" />
            </g>
          </g>

          {/* Grand Center Floating Emblem: "هنوز به فضا وصلی!" */}
          <g transform={`translate(540, 520) scale(${interpolate(s19Enter, [0, 1], [0.6, 1])})`}>
            <rect x={-320} y={-78} width={640} height={156} rx={42} fill="#0B0928" transform="translate(0, 14)" />
            <rect x={-320} y={-78} width={640} height={156} rx={42} fill="#FACC15" />
            <rect x={-304} y={-62} width={608} height={124} rx={32} fill="#FEF08A" />
            <text
              x={0}
              y={22}
              textAnchor="middle"
              fontFamily={DEFAULT_FONT_FAMILY}
              fontSize={62}
              fontWeight={900}
              fill="#1E1046"
              direction="rtl"
            >
              هنوز به فضا وصلی!
            </text>
          </g>

          <KurzgesagtPopBurst x={540} y={520} localFrame={s19Local - 8} color="#FACC15" secondaryColor="#38BDF8" radius={280} count={12} />
        </g>
      ) : null}

      {/* ====================================================================
          SCENE 20 (2950..3091): COMMENT QUESTION + @pixlod.ir ASTRONAUT BIRD CTA
      ==================================================================== */}
      {isS20 ? (
        <g>
          <KurzgesagtGpsBackdrop localFrame={s20Local} theme="finale" />
          <KurzgesagtGpsStarfield localFrame={s20Local} showComet opacity={0.95} />

          <KurzgesagtSteppedHalo cx={540} cy={460} rx={420} ry={400} color="#2DD4BF" accentColor="#FACC15" />

          {/* Main Interactive Comment Question Card */}
          <g transform={`translate(540, 315) scale(${interpolate(s20Enter, [0, 1], [0.7, 1])})`}>
            <rect x={-425} y={-195} width={850} height={390} rx={48} fill="#05232E" transform="translate(0, 16)" />
            <rect x={-425} y={-195} width={850} height={390} rx={48} fill="#0F4C5C" />
            <rect x={-405} y={-175} width={810} height={350} rx={38} fill="#135D70" />

            {/* Top Cute Mini Satellite Emblem */}
            <g transform="translate(0, -185) scale(0.56)">
              <KurzgesagtSatellite frame={s20Local} showFace mood="proud" accentColor="#FACC15" />
            </g>

            <text
              x={0}
              y={-52}
              textAnchor="middle"
              fontFamily={DEFAULT_FONT_FAMILY}
              fontSize={40}
              fontWeight={900}
              fill="#FFFFFF"
              direction="rtl"
            >
              تا حالا شده وسط یه مسیر بی‌آنتن
            </text>
            <text
              x={0}
              y={14}
              textAnchor="middle"
              fontFamily={DEFAULT_FONT_FAMILY}
              fontSize={42}
              fontWeight={900}
              fill="#FACC15"
              direction="rtl"
            >
              فقط GPS به دادت برسه؟
            </text>

            {/* Bottom Prompt Pill inside Card */}
            <g transform="translate(0, 102)">
              <rect x={-230} y={-38} width={460} height={76} rx={26} fill="#04242E" transform="translate(0, 7)" />
              <rect x={-230} y={-38} width={460} height={76} rx={26} fill="#2DD4BF" />
              <text
                x={0}
                y={12}
                textAnchor="middle"
                fontFamily={DEFAULT_FONT_FAMILY}
                fontSize={31}
                fontWeight={900}
                fill="#042622"
                direction="rtl"
              >
                تجربه‌ات رو توی کامنت بنویس!
              </text>
            </g>
          </g>

          {/* Celebratory Astronaut KurzgesagtBird Mascot floating cheerfully! */}
          <g transform={`translate(285, 765) scale(${interpolate(s20Handle, [0, 1], [0.4, 1.38])})`}>
            <KurzgesagtBird frame={s20Local} mood="happy" accessory="astronaut" />
          </g>

          {/* Flat Stepped @pixlod.ir Handle Banner */}
          <g transform={`translate(665, 785) scale(${interpolate(s20Handle, [0, 1], [0.65, 1])})`}>
            <rect x={-245} y={-84} width={490} height={168} rx={40} fill="#05202B" transform="translate(0, 14)" />
            <rect x={-245} y={-84} width={490} height={168} rx={40} fill="#FACC15" />
            <rect x={-230} y={-68} width={460} height={136} rx={30} fill="#1E1046" />

            {/* Friendly tiny smiling GPS badge on banner */}
            <g transform="translate(-155, 0)">
              <circle cx={0} cy={0} r={34} fill="#38BDF8" />
              <KurzgesagtFace mood="proud" frame={s20Local} scale={0.44} darkSurface={false} />
            </g>

            <text
              x={45}
              y={-12}
              textAnchor="middle"
              fontFamily={DEFAULT_FONT_FAMILY}
              fontSize={24}
              fontWeight={800}
              fill="#7DD3FC"
              direction="rtl"
            >
              فالو کن برای ویدیوهای بیشتر
            </text>
            <text
              x={45}
              y={38}
              textAnchor="middle"
              fontFamily="'JetBrains Mono', monospace"
              fontSize={44}
              fontWeight={900}
              fill="#FACC15"
              direction="ltr"
              unicodeBidi="isolate"
            >
              {PAGE_HANDLE}
            </text>
          </g>

          <KurzgesagtPopBurst x={540} y={315} localFrame={s20Local - 6} color="#FACC15" secondaryColor="#2DD4BF" radius={260} count={12} />
        </g>
      ) : null}
    </svg>
  );
};
