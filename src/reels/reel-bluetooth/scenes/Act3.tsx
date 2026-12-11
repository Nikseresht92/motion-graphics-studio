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
import { KurzgesagtApartmentCutaway, KurzgesagtSunriseHorizon } from '../props/Environments';
import {
  DiamondSparkles,
  KurzgesagtBtDefs,
  KurzgesagtWorldStage,
  PopBurst,
  SteppedHalo,
  clampOpts,
  overlaySvgStyle,
} from '../props/World';
import { CUES, S11_STEPS } from '../timings';

const S9_DUR = CUES.s10Start - CUES.s9Start; // 171f
const S10_DUR = CUES.s11Start - CUES.s10Start; // 225f
const S11_DUR = CUES.s12Start - CUES.s11Start; // 219f
const S12_DUR = CUES.end - CUES.s12Start; // 198f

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
 * Scene 9 (1359..1530f): Berry-Magenta Sound Studio — Precision Waveform Packet Slicer & Earbud Cutaway!
 * - Continuous luminous audio equalizer leaves Phone -> enters pulsing cyan/gold Packet Slicer Gate (x=335)
 * - Sliced Waveform Capsule Packets (x=398..674, strictly clear of slicer!) each visibly hold animated EQ bars + sequence dot
 * - Arriving chunks reassemble inside an Acoustic Cutaway Diaphragm inside the Earbud, radiating musical notes!
 */
const Scene9AudioPackets: React.FC<{ localFrame: number; fps: number }> = ({ localFrame, fps }) => {
  const enter = spring({ frame: localFrame, fps, config: { damping: 12, stiffness: 155 } });
  const packets = computeAudioPackets(localFrame, 4);
  const slicerPulse = 1 + Math.sin(localFrame * 0.45) * 0.08;
  const conePulse = 1 + Math.sin(localFrame * 0.55) * 0.09;

  return (
    <KurzgesagtWorldStage
      motif="soundStudio"
      frame={localFrame + CUES.s9Start}
      cameraScale={1.01 + interpolate(localFrame, [0, S9_DUR], [0, 0.045], clampOpts)}
      haloY={900}
    >
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        <KurzgesagtBtDefs prefix="btS9" />

        {/* Arc guide behind packet conveyor */}
        <path
          d="M 340 900 Q 535 695 725 900"
          fill="none"
          stroke="#F472B6"
          strokeWidth={8}
          strokeDasharray="16 20"
          strokeLinecap="round"
          opacity={0.48}
        />

        {/* Continuous audio waveform bars flowing cleanly between Phone (right edge ~265) and Slicer (x=325) */}
        <g>
          {[0, 1, 2].map((idx) => {
            const bx = 266 + idx * 14;
            const bh = 22 + Math.abs(Math.sin(localFrame * 0.35 - idx * 0.9)) * 46;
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

        {/* Mechanical Kurzgesagt Packet Slicer Gate at x=325 (strictly clear of flying packets >= 390!) */}
        <g transform={`translate(325, 900) scale(${slicerPulse})`}>
          <rect x={-20} y={-82} width={40} height={164} rx={18} fill="#1E1046" stroke="#38BDF8" strokeWidth={5} />
          <rect x={-5.5} y={-64} width={11} height={128} rx={5.5} fill="#FEF08A" />
          {/* Top & bottom precision cutter teeth */}
          <polygon points="-13,-82 13,-82 0,-60" fill="#FB7185" />
          <polygon points="-13,82 13,82 0,60" fill="#FB7185" />
        </g>

        {/* Flying Sliced Waveform Capsule Packets (4 cleanly spaced capsules, zero overlap!) */}
        {packets.map((pkt) => (
          <g
            key={`apkt-${pkt.id}`}
            transform={`translate(${pkt.x}, ${pkt.y}) scale(${pkt.scale})`}
            opacity={pkt.opacity}
          >
            {/* Outer capsule housing */}
            <rect x={-36} y={-25} width={72} height={50} rx={17} fill="#1A0B3B" stroke={pkt.color} strokeWidth={5} />
            {/* 4 Mini Equalizer Waveform Bars inside the packet */}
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
            {/* Crisp tiny sequence badge on top-right corner */}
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

        {/* Reassembly Receiver Ring right at earbud acoustic edge (x=725) */}
        <g transform={`translate(725, 900) rotate(${localFrame * 3.5})`}>
          <circle cx={0} cy={0} r={42} fill="none" stroke="#34D399" strokeWidth={7} strokeDasharray="18 14" />
        </g>

        {/* Compact Phone on left (right edge ~258, leaving clear room for incoming EQ bars) */}
        <KurzgesagtPhone
          x={168}
          y={975}
          scale={0.66 * clamp(enter, 0, 1.04)}
          frame={localFrame + CUES.s9Start}
          mood="happy"
          stipplePrefix="btS9"
        />

        {/* Hero Earbud on right with Cutaway Speaker Cone Window! */}
        <KurzgesagtEarbud
          x={840}
          y={945}
          scale={0.86 * clamp(enter, 0, 1.04)}
          frame={localFrame + CUES.s9Start}
          mood="happy"
          stipplePrefix="btS9"
        />

        {/* Anatomically accurate Acoustic Speaker Driver Cutaway inside the round Earbud Head (right behind the ear nozzle) */}
        <g
          transform={`translate(778, ${938 + Math.cos((localFrame + CUES.s9Start) * 0.1) * 7}) scale(${clamp(enter, 0, 1.04)})`}
        >
          {/* Outer speaker housing bezel */}
          <circle cx={0} cy={0} r={30} fill="#1E1046" stroke="#34D399" strokeWidth={4} />
          {/* Vibrating acoustic cone + copper voice coil */}
          <g transform={`scale(${conePulse})`}>
            <circle cx={0} cy={0} r={20} fill="#0F766E" />
            <circle cx={0} cy={0} r={12.5} fill="none" stroke="#F59E0B" strokeWidth={3} strokeDasharray="6 4" />
            <circle cx={0} cy={0} r={7.5} fill="#FACC15" />
          </g>
        </g>

        {/* Smooth Reassembled Musical Notes floating cleanly above earbud */}
        {[
          { dx: -45, dy: -225, col: '#FEF08A', ph: 0 },
          { dx: 35, dy: -270, col: '#38BDF8', ph: 2.1 },
          { dx: 82, dy: -200, col: '#34D399', ph: 4.0 },
        ].map((n, i) => {
          const floatY = Math.sin(localFrame * 0.14 + n.ph) * 14;
          return (
            <KurzgesagtMusicNote
              key={`rmn-${i}`}
              x={835 + n.dx}
              y={900 + n.dy + floatY}
              scale={0.72}
              color={n.col}
              rotate={Math.sin(localFrame * 0.12 + n.ph) * 12}
            />
          );
        })}

        {/* Clean concise stage label safely below both devices */}
        <text
          x={525}
          y={1285}
          textAnchor="middle"
          fontFamily={DEFAULT_FONT_FAMILY}
          fontSize={36}
          fontWeight={900}
          fill="#FEF08A"
          direction="rtl"
          style={{ filter: 'drop-shadow(0 4px 0 rgba(36, 9, 66, 0.92))' }}
        >
          بسته‌های صوتی تیکه‌تیکه ← سرهم‌بندی فوری
        </text>

        <DiamondSparkles frame={localFrame} points={[[250, 610], [525, 645], [875, 580]]} />
        <KurzgesagtHeadline text="ارسال تیکه‌تیکه‌ی آهنگ" size={74} />
      </svg>
    </KurzgesagtWorldStage>
  );
};

/**
 * Scene 10 (1530..1755f): Full Furnished Two-Room Architectural Apartment Cutaway!
 * Living room (plant, lamp, coffee table with Phone) on left; Bedroom/Hallway (night window,
 * bookshelf, rug with drifting Earbud) on right; heavy cel-shaded Terracotta Brick & Concrete Wall
 * drops cleanly between the two rooms, attenuating the live signal meter from 4 bars to cutoff!
 */
const Scene10WallAndRange: React.FC<{ localFrame: number; fps: number }> = ({ localFrame, fps }) => {
  const att = computeWallAttenuation(localFrame);
  const wallDrop = spring({ frame: Math.max(0, localFrame - 52), fps, config: { damping: 13, stiffness: 165 } });
  const wallY = interpolate(wallDrop, [0, 1], [-620, 0], clampOpts);
  const wallImpactShake = localFrame >= 60 && localFrame <= 72 ? (72 - localFrame) * 0.95 : 0;

  const budX = interpolate(localFrame, [45, 165], [755, 845], {
    ...clampOpts,
    easing: Easing.inOut(Easing.cubic),
  });
  const budMood: KurzgesagtMood =
    att.phase === 'clear' ? 'happy' : att.signalBars === 2 ? 'curious' : att.signalBars === 1 ? 'panicked' : 'dizzy';

  return (
    <KurzgesagtWorldStage
      motif="wallSection"
      frame={localFrame + CUES.s10Start}
      cameraScale={1.01 + interpolate(localFrame, [0, S10_DUR], [0, 0.035], clampOpts)}
      shake={wallImpactShake}
      floorY={1255}
      haloY={920}
      showSunbeams={false}
    >
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        <KurzgesagtBtDefs prefix="btS10" />

        {/* Complete Furnished Two-Room Kurzgesagt Apartment Cross-Section! */}
        <KurzgesagtApartmentCutaway frame={localFrame + CUES.s10Start} />

        {/* Strong Radio Arcs radiating rightward from Phone inside Left Living Room */}
        <KurzgesagtRadioArcs
          x={275}
          y={945}
          frame={localFrame}
          direction="right"
          color="#38BDF8"
          secondary="#FEF08A"
          maxR={215}
        />

        {/* Weakened / stuttering radio waves leaking past the brick wall into Right Room */}
        {att.signalStrength > 0.04 ? (
          <g opacity={att.signalStrength * (att.phase === 'stutter' ? (Math.sin(localFrame * 0.85) > -0.2 ? 0.88 : 0.18) : 1)}>
            <path
              d="M 615 935 Q 665 895 715 935"
              fill="none"
              stroke={att.phase === 'stutter' ? '#FB923C' : '#38BDF8'}
              strokeWidth={10}
              strokeDasharray={att.phase === 'stutter' ? '14 22' : 'none'}
              strokeLinecap="round"
            />
          </g>
        ) : null}

        {/* Smartphone resting on Living Room Coffee Table */}
        <KurzgesagtPhone
          x={245}
          y={988}
          scale={0.66}
          frame={localFrame + CUES.s10Start}
          mood={att.phase === 'cutoff' ? 'curious' : 'happy'}
          stipplePrefix="btS10"
          antennaGlow={att.phase !== 'cutoff'}
          showFloorShadow={false}
        />

        {/* Drifting Earbud inside Right Bedroom/Hallway */}
        <KurzgesagtEarbud
          x={budX}
          y={965}
          scale={0.68}
          frame={localFrame + CUES.s10Start}
          mood={budMood}
          stipplePrefix="btS10"
          showFloorShadow={false}
        />

        {/* Heavy Cel-Shaded Architectural Terracotta Brick & Concrete Wall dropping inside cutaway */}
        {localFrame >= 50 ? (
          <g transform={`translate(524, ${wallY})`}>
            <ellipse cx={0} cy={1262} rx={112} ry={16} fill="#120829" opacity={0.55 * clamp(wallDrop, 0, 1)} />

            {/* Deep plum mortar core block */}
            <rect x={-90} y={567} width={180} height={688} rx={8} fill="#3B1232" />

            {/* Top concrete header beam */}
            <rect x={-98} y={567} width={196} height={38} rx={8} fill="#64748B" />
            <rect x={-98} y={567} width={196} height={12} rx={5} fill="#94A3B8" />
            <circle cx={-60} cy={588} r={5.5} fill="#334155" />
            <circle cx={0} cy={588} r={5.5} fill="#334155" />
            <circle cx={60} cy={588} r={5.5} fill="#334155" />

            {/* Cel-shaded terracotta & crimson masonry courses */}
            {Array.from({ length: 9 }, (_, row) => {
              const by = 616 + row * 68;
              const isOdd = row % 2 === 1;
              return (
                <g key={`brow-${row}`}>
                  {isOdd ? (
                    <>
                      <rect x={-80} y={by} width={48} height={56} rx={8} fill="#C24136" />
                      <rect x={-24} y={by} width={104} height={56} rx={8} fill="#DC5A45" />
                      <rect x={-24} y={by} width={104} height={14} rx={6} fill="#F8836B" opacity={0.55} />
                    </>
                  ) : (
                    <>
                      <rect x={-80} y={by} width={104} height={56} rx={8} fill="#DC5A45" />
                      <rect x={-80} y={by} width={104} height={14} rx={6} fill="#F8836B" opacity={0.55} />
                      <rect x={32} y={by} width={48} height={56} rx={8} fill="#B3342D" />
                    </>
                  )}
                </g>
              );
            })}

            {/* Directional shadow stipple along right half of brick wall */}
            <rect
              x={-90}
              y={567}
              width={180}
              height={688}
              rx={8}
              fill="url(#btS10StippleWarm)"
              mask="url(#btS10StippleMaskDiag)"
            />

            {/* Concrete baseboard plinth */}
            <rect x={-98} y={1226} width={196} height={30} rx={7} fill="#475569" />
          </g>
        ) : null}

        {/* Clean Live Signal Meter + Status Readout cleanly in upper-right room (clear of window!) */}
        <g transform="translate(760, 668)">
          <rect
            x={-114}
            y={-64}
            width={228}
            height={128}
            rx={26}
            fill="#140E38"
            stroke={att.phase === 'cutoff' ? '#FB7185' : '#38BDF8'}
            strokeWidth={5}
          />
          {[1, 2, 3, 4].map((bar) => {
            const lit = att.signalBars >= bar;
            const barColor =
              att.signalBars >= 3 ? '#34D399' : att.signalBars === 2 ? '#FACC15' : '#FB7185';
            const bh = 16 + bar * 11;
            return (
              <rect
                key={`sbar-${bar}`}
                x={-66 + (bar - 1) * 36}
                y={10 - bh}
                width={23}
                height={bh}
                rx={7}
                fill={lit ? barColor : '#2E2368'}
              />
            );
          })}
          <text
            x={0}
            y={46}
            textAnchor="middle"
            fontFamily={DEFAULT_FONT_FAMILY}
            fontSize={29}
            fontWeight={900}
            fill={att.phase === 'cutoff' ? '#FDA4AF' : att.phase === 'stutter' ? '#FEF08A' : '#6EE7B7'}
            direction="rtl"
          >
            {att.phase === 'cutoff' ? 'قطع شد!' : att.phase === 'stutter' ? 'تکه‌تکه...' : 'سیگنال قوی'}
          </text>
        </g>

        <PopBurst x={524} y={1252} localFrame={localFrame - 62} color="#FDBA74" secondary="#FB7185" radius={155} />
        <PopBurst x={760} y={668} localFrame={localFrame - 150} color="#FB7185" secondary="#FEF08A" radius={140} />
        <KurzgesagtHeadline text="دیوار، موج را ضعیف می‌کند" size={70} y={365} />
      </svg>
    </KurzgesagtWorldStage>
  );
};

/**
 * Scene 11 (1755..1974f): Ocean-Teal Horizon — High-Contrast 3-Tier Vertical Kurzgesagt Recap!
 */
const Scene11Recap: React.FC<{ localFrame: number; fps: number }> = ({ localFrame, fps }) => {
  const absFrame = localFrame + CUES.s11Start;
  const activeStep = absFrame < S11_STEPS.step2 ? 0 : absFrame < S11_STEPS.step3 ? 1 : 2;
  const stepTriggers = [
    S11_STEPS.step1 - CUES.s11Start,
    S11_STEPS.step2 - CUES.s11Start,
    S11_STEPS.step3 - CUES.s11Start,
  ];

  const items = [
    { y: 605, n: '۱', title: 'پیدا کردن و انتخاب', sub: 'اعلام حضور هدفون در لیست گوشی', color: '#38BDF8' },
    { y: 860, n: '۲', title: 'ساخت رمز مشترک', sub: 'دست دادن مخفی برای اتصال خودکار', color: '#FACC15' },
    { y: 1115, n: '۳', title: 'جابه‌جایی سریع کانال', sub: 'تا ۱٬۶۰۰ پرش در ثانیه برای فرار از تداخل', color: '#34D399' },
  ];

  const conduitPulseY = 605 + (((localFrame * 5.2) % 510) + 510) % 510;

  return (
    <KurzgesagtWorldStage
      motif="finaleHorizon"
      frame={absFrame}
      cameraScale={1.01 + interpolate(localFrame, [0, S11_DUR], [0, 0.04], clampOpts)}
      haloY={860}
    >
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        <KurzgesagtBtDefs prefix="btS11" />

        {/* Vertical connecting golden conduit behind the 3 medallions + traveling energy spark */}
        <line
          x1={765}
          y1={605}
          x2={765}
          y2={1115}
          stroke="#FACC15"
          strokeWidth={10}
          strokeDasharray="16 16"
          strokeLinecap="round"
          opacity={0.68}
        />
        <circle cx={765} cy={conduitPulseY} r={12} fill="#FEF08A" />

        {items.map((item, i) => {
          const revealed = localFrame >= stepTriggers[i];
          const isCurrent = activeStep === i;
          const pop = spring({
            frame: Math.max(0, localFrame - stepTriggers[i]),
            fps,
            config: { damping: 10, stiffness: 195 },
          });
          const cardOp = revealed ? 1 : 0.48;
          const badgeScale = isCurrent ? 0.92 + clamp(pop, 0, 1.15) * 0.16 : 0.94;

          return (
            <g key={`rec-${i}`} opacity={cardOp}>
              <rect
                x={105}
                y={item.y - 96}
                width={785}
                height={192}
                rx={42}
                fill="#0C1742"
                fillOpacity={isCurrent ? 0.94 : 0.72}
                stroke={isCurrent ? item.color : '#1E3A8A'}
                strokeWidth={isCurrent ? 7 : 4}
              />

              {/* Right-side Circular Emblem Medallion (x=765) */}
              <g transform={`translate(765, ${item.y}) scale(${badgeScale})`}>
                <circle cx={0} cy={0} r={74} fill="#14245C" stroke={item.color} strokeWidth={7} />
                {i === 0 ? (
                  <g transform="translate(0, 12) scale(0.34)">
                    <KurzgesagtEarbud x={0} y={0} scale={1} frame={absFrame} stipplePrefix="btS11" showFloorShadow={false} />
                  </g>
                ) : i === 1 ? (
                  <g transform="scale(0.62)">
                    <KurzgesagtPadlock x={0} y={0} scale={1} frame={absFrame} locked />
                  </g>
                ) : (
                  <g>
                    <path d="M -38 18 Q 0 -38 38 18" fill="none" stroke="#34D399" strokeWidth={9} strokeDasharray="10 10" strokeLinecap="round" />
                    <circle cx={-38} cy={20} r={13} fill="#38BDF8" />
                    <circle cx={0} cy={-20} r={15} fill="#FACC15" />
                    <circle cx={38} cy={20} r={13} fill="#34D399" />
                  </g>
                )}

                <circle cx={58} cy={-54} r={24} fill={item.color} />
                <text
                  x={58}
                  y={-44}
                  textAnchor="middle"
                  fontFamily={DEFAULT_FONT_FAMILY}
                  fontSize={30}
                  fontWeight={900}
                  fill="#0C1742"
                >
                  {item.n}
                </text>
              </g>

              <text
                x={395}
                y={item.y - 10}
                textAnchor="middle"
                fontFamily={DEFAULT_FONT_FAMILY}
                fontSize={44}
                fontWeight={900}
                fill={isCurrent ? '#FEF08A' : '#FFFFFF'}
                direction="rtl"
              >
                {item.title}
              </text>
              <text
                x={395}
                y={item.y + 42}
                textAnchor="middle"
                fontFamily={DEFAULT_FONT_FAMILY}
                fontSize={26}
                fontWeight={700}
                fill="#BAE6FD"
                direction="rtl"
              >
                {item.sub}
              </text>

              <PopBurst x={765} y={item.y} localFrame={localFrame - stepTriggers[i]} color={item.color} secondary="#FEF08A" radius={130} />
            </g>
          );
        })}

        <KurzgesagtHeadline text="بلوتوث در ۳ قدم" size={80} y={350} />
      </svg>
    </KurzgesagtWorldStage>
  );
};

/**
 * Scene 12 (1974..2172f): Joyful Celebration Horizon — Layered Mountain/City Horizon + Topic-Icon Poll Outro!
 */
const Scene12FinalePoll: React.FC<{ localFrame: number; fps: number }> = ({ localFrame, fps }) => {
  const heroPop = spring({ frame: Math.max(0, localFrame - 4), fps, config: { damping: 10, stiffness: 165 } });
  const titlePop = spring({ frame: Math.max(0, localFrame - 14), fps, config: { damping: 12, stiffness: 170 } });
  const card1Pop = spring({ frame: Math.max(0, localFrame - 26), fps, config: { damping: 10, stiffness: 180 } });
  const card2Pop = spring({ frame: Math.max(0, localFrame - 38), fps, config: { damping: 10, stiffness: 180 } });

  const choices = [
    { y: 1120, n: '۱', label: 'وای‌فای چطور کار می‌کنه؟', accent: '#38BDF8', pop: card1Pop, kind: 'wifi' as const },
    { y: 1280, n: '۲', label: 'حذف صدای مزاحم هدفون', accent: '#FACC15', pop: card2Pop, kind: 'anc' as const },
  ];

  return (
    <KurzgesagtWorldStage
      motif="finaleHorizon"
      frame={localFrame + CUES.s12Start}
      cameraScale={1.01 + interpolate(localFrame, [0, S12_DUR], [0, 0.04], clampOpts)}
      haloY={610}
    >
      <svg viewBox="0 0 1080 1920" style={overlaySvgStyle}>
        <KurzgesagtBtDefs prefix="btS12" />

        {/* Layered Kurzgesagt Sunrise Mountain & Skyline Horizon grounding the outro! */}
        <KurzgesagtSunriseHorizon frame={localFrame + CUES.s12Start} />

        <SteppedHalo cx={515} cy={595} rx={320} color="#5EEAD4" innerColor="#FEF08A" opacity={clamp(heroPop, 0, 1)} />

        {/* Celebrating Phone & Earbud flanking the gleaming Bluetooth Emblem */}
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
          x={795}
          y={605}
          scale={0.58 * clamp(heroPop, 0, 1.06)}
          frame={localFrame + CUES.s12Start}
          rotate={8}
          mood="proud"
          stipplePrefix="btS12"
          showFloorShadow={false}
        />

        <g transform={`translate(515, 590) scale(${clamp(heroPop, 0, 1.08)})`}>
          <BluetoothEmblem x={0} y={0} r={96} frame={localFrame} />
        </g>

        {/* Bold Editorial Poll Prompt */}
        <g transform={`translate(515, ${875 + (1 - titlePop) * 26})`} opacity={clamp(titlePop, 0, 1)}>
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

        {/* Two generous stacked choice cards strictly inside safe zone (x=115..895) with crisp topic icons! */}
        {choices.map((ch, idx) => (
          <g
            key={`cta-${idx}`}
            transform={`translate(505, ${ch.y}) scale(${clamp(ch.pop, 0, 1.06)})`}
            opacity={clamp(ch.pop, 0, 1)}
          >
            <rect x={-390} y={-52} width={780} height={124} rx={36} fill="#090D36" opacity={0.65} />
            <rect
              x={-390}
              y={-62}
              width={780}
              height={124}
              rx={36}
              fill="#0E1B4D"
              stroke={ch.accent}
              strokeWidth={6}
            />

            {/* Left-edge miniature illustrated topic badge */}
            <g transform="translate(-322, 0)">
              <circle cx={0} cy={0} r={34} fill="#172A6E" />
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

            {/* Right-side Number Badge */}
            <circle cx={322} cy={0} r={40} fill={ch.accent} />
            <text
              x={322}
              y={15}
              textAnchor="middle"
              fontFamily={DEFAULT_FONT_FAMILY}
              fontSize={46}
              fontWeight={900}
              fill="#0C1742"
            >
              {ch.n}
            </text>

            {/* Centered Persian Label cleanly inside [-275..+275] */}
            <text
              x={0}
              y={15}
              textAnchor="middle"
              fontFamily={DEFAULT_FONT_FAMILY}
              fontSize={40}
              fontWeight={900}
              fill="#FFFFFF"
              direction="rtl"
            >
              {ch.label}
            </text>
          </g>
        ))}

        <PopBurst x={515} y={590} localFrame={localFrame - 24} color="#FEF08A" secondary="#38BDF8" radius={215} rays={12} />
        <DiamondSparkles frame={localFrame} points={[[165, 420], [865, 410], [515, 360], [160, 960]]} />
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
