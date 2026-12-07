import React, { useMemo } from 'react';
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  CameraRig,
  ChromaticImpact,
  DepthLayer,
  LightShockwave,
  MOTION_SPRINGS,
  clamp,
  lerp,
  progressInRange,
  sceneEnvelope,
  withAlpha,
} from '../../../engine';
import {
  SCENE_OFFSETS,
  SCENE_OVERLAP_FRAMES,
  SCENE_WINDOWS,
} from '../constants';
import { KURZGESAGT_COLORS } from '../kurzgesagtTheme';
import { ChipMascot } from '../props/KurzgesagtCharacters';
import {
  KurzgesagtPointerTag,
  KurzgesagtTitleBanner,
} from '../props/KurzgesagtTypography';

interface GhostNodeSpec {
  id: string;
  x: number;
  y: number;
  color: string;
  phase: number;
  startFrame: number;
}

export const Scene8MultiTouchError: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const duration = SCENE_WINDOWS.scene8MultiTouchError.duration;
  const { ghostNodesFire, ghostChaosPeak } = SCENE_OFFSETS.scene8;

  const env = sceneEnvelope(
    frame,
    duration,
    SCENE_OVERLAP_FRAMES,
    SCENE_OVERLAP_FRAMES
  );

  const panelPop = spring({
    frame,
    fps,
    config: MOTION_SPRINGS.pop,
  });

  const fireP = progressInRange(frame, 4, ghostNodesFire + 18);
  const chaosP = progressInRange(frame, ghostNodesFire, ghostChaosPeak + 24);
  const tick = Math.floor(frame / 10);

  // ۵ نقطه لمس پراکنده و جابه‌جا روی صفحه لمسی بالایی که هم‌زمان به تراشه سیگنال می‌فرستند
  const ghostNodes = useMemo<GhostNodeSpec[]>(
    () => [
      {
        id: 'g1',
        x: 356 + Math.sin(tick * 1.4) * 26,
        y: 590 + Math.cos(tick * 1.2) * 18,
        color: KURZGESAGT_COLORS.coral,
        phase: 0.05,
        startFrame: 2,
      },
      {
        id: 'g2',
        x: 540 + Math.cos(tick * 1.7) * 30,
        y: 660 + Math.sin(tick * 1.5) * 18,
        color: KURZGESAGT_COLORS.gold,
        phase: 0.3,
        startFrame: 6,
      },
      {
        id: 'g3',
        x: 724 + Math.sin(tick * 2.1) * 24,
        y: 595 + Math.cos(tick * 1.6) * 20,
        color: KURZGESAGT_COLORS.coral,
        phase: 0.55,
        startFrame: ghostNodesFire - 10,
      },
      {
        id: 'g4',
        x: 422 + Math.cos(tick * 1.9) * 28,
        y: 706 + Math.sin(tick * 1.3) * 16,
        color: KURZGESAGT_COLORS.turquoise,
        phase: 0.78,
        startFrame: ghostNodesFire,
      },
      {
        id: 'g5',
        x: 662 + Math.sin(tick * 2.3) * 26,
        y: 698 + Math.cos(tick * 1.8) * 18,
        color: KURZGESAGT_COLORS.coral,
        phase: 0.92,
        startFrame: ghostChaosPeak - 14,
      },
    ],
    [tick, ghostNodesFire, ghostChaosPeak]
  );

  const cameraKeyframes = useMemo(
    () => [
      { frame: 0, zoom: 0.97, panY: 6 },
      { frame: ghostNodesFire, zoom: 1.03, panY: 0, easing: 'easeOut' as const },
      { frame: ghostChaosPeak, zoom: 1.07, panY: -6, easing: 'easeInOut' as const },
      { frame: duration, zoom: 1.04, panY: -4 },
    ],
    [ghostNodesFire, ghostChaosPeak, duration]
  );

  const cameraImpacts = useMemo(
    () => [
      { frame: ghostNodesFire, intensity: 0.58, duration: 14 },
      { frame: ghostChaosPeak, intensity: 0.75, duration: 16 },
    ],
    [ghostNodesFire, ghostChaosPeak]
  );

  const rootStyle: React.CSSProperties = {
    opacity: env,
  };

  const stageSvgStyle: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
  };

  return (
    <AbsoluteFill style={rootStyle}>
      <ChromaticImpact
        triggerFrame={ghostNodesFire}
        durationInFrames={10}
        maxShiftPx={4.5}
      >
        <ChromaticImpact
          triggerFrame={ghostChaosPeak}
          durationInFrames={12}
          maxShiftPx={6}
        >
          <CameraRig
            keyframes={cameraKeyframes}
            impacts={cameraImpacts}
            handheld={0.34}
            handheldSeed={808}
          >
            <DepthLayer depth={1.0}>
              <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={stageSvgStyle}>
                {/* ۱. پنل صفحه لمسی خیس در نیمه بالایی با نقاط لمس پرشی و پراکنده */}
                <g
                  transform={`translate(540 644) scale(${clamp(panelPop, 0.01, 1.04).toFixed(
                    3
                  )}) translate(-540 -644)`}
                >
                  <rect
                    x={224}
                    y={515}
                    width={632}
                    height={282}
                    rx={40}
                    fill={KURZGESAGT_COLORS.phoneBodyDark}
                  />
                  <rect
                    x={224}
                    y={505}
                    width={632}
                    height={278}
                    rx={40}
                    fill={KURZGESAGT_COLORS.phoneBody}
                    stroke={KURZGESAGT_COLORS.coral}
                    strokeWidth={6}
                  />
                  <rect
                    x={252}
                    y={528}
                    width={576}
                    height={232}
                    rx={26}
                    fill={KURZGESAGT_COLORS.phoneScreen}
                  />

                  {/* لکه‌های آب فلت پخش‌شده روی صفحه */}
                  <ellipse
                    cx={540}
                    cy={648}
                    rx={230}
                    ry={78}
                    fill={withAlpha(KURZGESAGT_COLORS.turquoise, 0.16)}
                  />
                  <ellipse
                    cx={420}
                    cy={616}
                    rx={90}
                    ry={44}
                    fill={withAlpha(KURZGESAGT_COLORS.turquoise, 0.14)}
                  />
                  <ellipse
                    cx={676}
                    cy={674}
                    rx={82}
                    ry={40}
                    fill={withAlpha(KURZGESAGT_COLORS.turquoise, 0.14)}
                  />
                </g>

                {/* ۲. خطوط سیگنال آشفته از هر نقطه پراکنده به سمت کاراکتر تراشه */}
                {ghostNodes.map((node) => {
                  const active = progressInRange(frame, node.startFrame, node.startFrame + 12);
                  if (active <= 0.02) {
                    return null;
                  }
                  const cycle = (frame * 0.065 + node.phase) % 1;
                  const ringR = lerp(14, 58, cycle);
                  const pulseT = (frame * 0.055 + node.phase) % 1;
                  const px = lerp(node.x, 540, pulseT);
                  const py = lerp(node.y, 1105, pulseT);

                  return (
                    <g key={node.id} opacity={active}>
                      {/* خط سیگنال متقاطع به سمت تراشه */}
                      <path
                        d={`M ${node.x.toFixed(1)} ${node.y.toFixed(1)} Q ${(
                          (node.x + 540) /
                          2
                        ).toFixed(1)} 930 540 1095`}
                        fill="none"
                        stroke={node.color}
                        strokeWidth={5}
                        strokeDasharray="14 12"
                        strokeDashoffset={-(frame * 7)}
                        opacity={0.78}
                      />
                      {/* گوی سیگنال متداخل */}
                      <circle cx={px} cy={py} r={8.5} fill={node.color} stroke="#FFFFFF" strokeWidth={2.5} />

                      {/* حلقه لمس اشتباه روی صفحه */}
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={ringR}
                        fill={withAlpha(node.color, (1 - cycle) * 0.22)}
                        stroke={node.color}
                        strokeWidth={5}
                        opacity={1 - cycle}
                      />
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={13}
                        fill={node.color}
                        stroke="#FFFFFF"
                        strokeWidth={3.5}
                      />
                    </g>
                  );
                })}

                {/* ۳. کاراکتر تراشه کنترلر در حالت دستپاچگی و سرگیجه کمیک سبک Kurzgesagt */}
                <ChipMascot
                  x={540}
                  y={1165}
                  scale={1.1}
                  mood={fireP > 0.25 ? 'panic' : 'scan'}
                  signalEnergy={1}
                />

                {/* حباب‌های کمیک «؟» و «!» اطراف تراشه دستپاچه */}
                {chaosP > 0.15 ? (
                  <g opacity={chaosP} fontFamily="Vazirmatn, sans-serif">
                    <g
                      transform={`translate(298 ${(
                        1075 + Math.sin(frame * 0.22) * 12
                      ).toFixed(1)}) rotate(-12)`}
                    >
                      <circle cx={0} cy={0} r={38} fill={KURZGESAGT_COLORS.coral} />
                      <text
                        x={0}
                        y={14}
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontSize={42}
                        fontWeight={900}
                      >
                        ؟
                      </text>
                    </g>
                    <g
                      transform={`translate(782 ${(
                        1085 + Math.cos(frame * 0.24) * 12
                      ).toFixed(1)}) rotate(14)`}
                    >
                      <circle cx={0} cy={0} r={36} fill={KURZGESAGT_COLORS.gold} />
                      <text
                        x={0}
                        y={14}
                        textAnchor="middle"
                        fill={KURZGESAGT_COLORS.inkDark}
                        fontSize={42}
                        fontWeight={900}
                      >
                        !
                      </text>
                    </g>
                  </g>
                ) : null}

                {/* برچسب اشاره‌گر مستقیم متصل به تراشه دستپاچه */}
                <KurzgesagtPointerTag
                  anchorX={540}
                  anchorY={1296}
                  labelX={540}
                  labelY={1412}
                  align="center"
                  width={385}
                  title="خطای چندلمسی"
                  subtitle="تراشه چند نقطه را هم‌زمان می‌بیند"
                  accentColor={KURZGESAGT_COLORS.textCoral}
                  startFrame={Math.max(10, ghostNodesFire - 4)}
                />
              </svg>
            </DepthLayer>

            <LightShockwave
              triggerFrame={ghostNodesFire}
              x={540}
              y={1165}
              maxRadius={420}
              durationInFrames={22}
              color={KURZGESAGT_COLORS.coral}
            />
            <LightShockwave
              triggerFrame={ghostChaosPeak}
              x={540}
              y={644}
              maxRadius={480}
              durationInFrames={24}
              color={KURZGESAGT_COLORS.gold}
            />
          </CameraRig>
        </ChromaticImpact>
      </ChromaticImpact>

      <KurzgesagtTitleBanner
        text={'نتیجه: *چند لمسِ پراکنده*\nو جابه‌جا'}
        eyebrow="خطای چندلمسی"
        compactText="خطای چندلمسی · سیگنال‌های پراکنده"
        startFrame={4}
        dockFrame={84}
        staggerFrames={3}
        fontSize={58}
        accentColor={KURZGESAGT_COLORS.textCoral}
      />
    </AbsoluteFill>
  );
};
