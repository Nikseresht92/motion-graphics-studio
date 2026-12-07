import React, { useMemo } from 'react';
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  CameraRig,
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
import { IonBuddy, IonKind } from '../props/KurzgesagtCharacters';
import {
  KurzgesagtPointerTag,
  KurzgesagtTitleBanner,
} from '../props/KurzgesagtTypography';

interface PortalIonSpec {
  id: string;
  kind: IonKind;
  baseX: number;
  baseY: number;
  radius: number;
  orbitR: number;
  speed: number;
  phase: number;
  delay: number;
}

const PORTAL_IONS: PortalIonSpec[] = [
  { id: 'w1', kind: 'h2o', baseX: 438, baseY: 940, radius: 42, orbitR: 18, speed: 0.08, phase: 0.2, delay: 4 },
  { id: 'p1', kind: 'plus', baseX: 642, baseY: 916, radius: 38, orbitR: 20, speed: 0.09, phase: 1.5, delay: 8 },
  { id: 'm1', kind: 'minus', baseX: 540, baseY: 1068, radius: 36, orbitR: 17, speed: 0.1, phase: 2.8, delay: 12 },
  { id: 'w2', kind: 'h2o', baseX: 650, baseY: 1126, radius: 38, orbitR: 18, speed: 0.085, phase: 4.1, delay: 16 },
  { id: 'p2', kind: 'plus', baseX: 430, baseY: 1116, radius: 34, orbitR: 19, speed: 0.11, phase: 5.0, delay: 20 },
  { id: 'm2', kind: 'minus', baseX: 538, baseY: 868, radius: 30, orbitR: 15, speed: 0.095, phase: 3.6, delay: 24 },
];

export const Scene4BodyConductivity: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const duration = SCENE_WINDOWS.scene4BodyConductivity.duration;
  const { ionsIlluminate, ionsChargeFlow } = SCENE_OFFSETS.scene4;

  const env = sceneEnvelope(
    frame,
    duration,
    SCENE_OVERLAP_FRAMES,
    SCENE_OVERLAP_FRAMES
  );

  const fingerPop = spring({
    frame,
    fps,
    config: MOTION_SPRINGS.pop,
  });

  const lensOpen = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 13, stiffness: 110, mass: 0.9 },
  });

  const flowP = progressInRange(frame, ionsChargeFlow - 8, ionsChargeFlow + 24);
  const dashOffset = -(frame * 3.8);

  const cameraKeyframes = useMemo(
    () => [
      { frame: 0, zoom: 0.95, panY: 14 },
      { frame: ionsIlluminate + 16, zoom: 1.04, panY: 0, easing: 'easeOut' as const },
      { frame: duration, zoom: 1.09, panY: -8, easing: 'easeInOut' as const },
    ],
    [ionsIlluminate, duration]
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
      <CameraRig
        keyframes={cameraKeyframes}
        handheld={0.18}
        handheldSeed={404}
      >
        <DepthLayer depth={1.0}>
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={stageSvgStyle}>
            <defs>
              <clipPath id="kurz-finger-portal-clip">
                <circle cx={540} cy={1008} r={254} />
              </clipPath>
            </defs>

            {/* نمای نزدیک وکتور فلت از انگشت بزرگ در پس‌زمینه ذره‌بین */}
            <g
              transform={`translate(540 1080) scale(${clamp(fingerPop, 0.01, 1.05).toFixed(
                3
              )}) translate(-540 -1080)`}
            >
              {/* بدنه انگشت از پایین صفحه بالا آمده */}
              <path
                d="M 298 1780 L 314 910 C 322 692 416 596 540 596 C 664 596 758 692 766 910 L 782 1780 Z"
                fill={KURZGESAGT_COLORS.skinMid}
              />
              {/* سایه دوپله سمت راست انگشت */}
              <path
                d="M 604 604 C 704 638 760 734 766 910 L 782 1780 L 654 1780 L 648 902 C 644 758 628 666 604 604 Z"
                fill={KURZGESAGT_COLORS.skinShadow}
                opacity={0.7}
              />
              {/* ناخن فلت تمیز در نوک بالایی انگشت */}
              <path
                d="M 424 688 C 432 622 480 604 540 604 C 600 604 648 622 656 688 C 660 722 638 740 540 740 C 442 740 420 722 424 688 Z"
                fill={KURZGESAGT_COLORS.nailFill}
                stroke={KURZGESAGT_COLORS.skinShadow}
                strokeWidth={5}
              />
              <ellipse cx={508} cy={654} rx={44} ry={14} fill="#FFFFFF" opacity={0.85} />
            </g>

            {/* پنجره زوم میکروسکوپی دایره‌ای روی بافت انگشت با یون‌های بامزه چشم‌دار */}
            <g
              transform={`translate(540 1008) scale(${clamp(lensOpen, 0.01, 1.04).toFixed(
                3
              )}) translate(-540 -1008)`}
            >
              {/* هاله بیرونی پنجره میکروسکوپی */}
              <circle
                cx={540}
                cy={1008}
                r={286}
                fill={withAlpha(KURZGESAGT_COLORS.turquoise, 0.14)}
              />
              {/* پس‌زمینه داخلی نیلی-تیره میکروسکوپ */}
              <circle cx={540} cy={1008} r={254} fill="#0A0D2E" />

              {/* محتوای داخل لنز میکروسکوپی */}
              <g clipPath="url(#kurz-finger-portal-clip)">
                {/* حلقه‌های انرژی جریان الکتریکی بین یون‌ها */}
                <g opacity={lerp(0.25, 0.92, flowP)}>
                  <ellipse
                    cx={540}
                    cy={1008}
                    rx={170}
                    ry={114}
                    fill="none"
                    stroke={KURZGESAGT_COLORS.turquoise}
                    strokeWidth={5}
                    strokeDasharray="18 16"
                    strokeDashoffset={dashOffset}
                  />
                  <ellipse
                    cx={540}
                    cy={1008}
                    rx={114}
                    ry={170}
                    fill="none"
                    stroke={KURZGESAGT_COLORS.gold}
                    strokeWidth={4.5}
                    strokeDasharray="14 18"
                    strokeDashoffset={-dashOffset * 0.85}
                  />
                </g>

                {/* ۶ کاراکتر بامزه H2O و یون‌های + و − با چشمک و حرکت شاداب */}
                {PORTAL_IONS.map((ion, idx) => {
                  const pop = spring({
                    frame: Math.max(0, frame - ionsIlluminate + 16 - ion.delay * 0.5),
                    fps,
                    config: MOTION_SPRINGS.pop,
                  });
                  const angle = frame * ion.speed + ion.phase;
                  const ix = ion.baseX + Math.cos(angle) * ion.orbitR * (1 + flowP * 0.6);
                  const iy = ion.baseY + Math.sin(angle * 1.15) * ion.orbitR * (1 + flowP * 0.6);

                  return (
                    <IonBuddy
                      key={ion.id}
                      x={ix}
                      y={iy}
                      kind={ion.kind}
                      mood={flowP > 0.35 ? 'excited' : 'happy'}
                      radius={ion.radius}
                      blinkOffset={idx * 17}
                      scale={clamp(pop, 0.01, 1.08)}
                    />
                  );
                })}
              </g>

              {/* قاب فلت طلایی-فیروزه‌ای دور لنز میکروسکوپی */}
              <circle
                cx={540}
                cy={1008}
                r={254}
                fill="none"
                stroke={KURZGESAGT_COLORS.turquoise}
                strokeWidth={11}
              />
              <circle
                cx={540}
                cy={1008}
                r={270}
                fill="none"
                stroke={KURZGESAGT_COLORS.gold}
                strokeWidth={4}
                strokeDasharray="20 14"
              />
            </g>

            {/* برچسب اشاره‌گر مستقیم به یون‌های رسانای داخل بافت انگشت */}
            <KurzgesagtPointerTag
              anchorX={626}
              anchorY={1180}
              labelX={540}
              labelY={1395}
              align="center"
              width={345}
              title="آب + یون‌های باردار"
              subtitle="رسانای طبیعی بار الکتریکی"
              accentColor={KURZGESAGT_COLORS.textCyan}
              startFrame={Math.max(10, ionsChargeFlow - 12)}
            />
          </svg>
        </DepthLayer>

        <LightShockwave
          triggerFrame={ionsIlluminate}
          x={540}
          y={1008}
          maxRadius={460}
          durationInFrames={24}
          color={KURZGESAGT_COLORS.turquoise}
        />
      </CameraRig>

      <KurzgesagtTitleBanner
        text={'بدن انسان *رسانا*ست'}
        eyebrow="راز رسانایی پوست"
        subtitle="آب و یون‌های باردار داخل نوک انگشت"
        compactText="راز رسانایی · آب و یون‌های باردار"
        startFrame={3}
        dockFrame={68}
        staggerFrames={3}
        fontSize={62}
        accentColor={KURZGESAGT_COLORS.textGold}
      />
    </AbsoluteFill>
  );
};
