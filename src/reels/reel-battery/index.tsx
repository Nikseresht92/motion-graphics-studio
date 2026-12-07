import React from 'react';
import { AbsoluteFill, Audio, Sequence, useCurrentFrame } from 'remotion';
import { CinemaEngine, INSTAGRAM_SAFE_ZONE } from '../../engine';
import { AUDIO_ASSETS, TIMING, TYPOGRAPHY } from './constants';
import {
  KURZGESAGT_BATTERY_COLORS,
  KURZGESAGT_BATTERY_THEME,
  getBatteryBeatPalette,
} from './kurzgesagtTheme';
import { KurzgesagtStage } from './props/KurzgesagtStage';
import {
  KurzgesagtBeatTransition,
  KurzgesagtTransitionKind,
} from './props/KurzgesagtTransitions';
import {
  KurzgesagtTopProgressBar,
  ProgressSegmentSpec,
} from './props/KurzgesagtTypography';
import { Scene1Hook } from './Scene1Hook';
import { Scene2Analogy } from './Scene2Analogy';
import { Scene3EmptyLot } from './Scene3EmptyLot';
import { Scene4CrowdedLot } from './Scene4CrowdedLot';
import { Scene5HeatReason } from './Scene5HeatReason';
import { Scene6Outro } from './Scene6Outro';
import { SoundLayer } from './SoundLayer';

export interface ReelBatteryProps {
  /** نمایش خطوط راهنمای منطقه امن اینستاگرام (برای بررسی پیش از رندر) */
  showSafeZoneGuide?: boolean;
}

const BATTERY_SAFE_ZONE = {
  ...INSTAGRAM_SAFE_ZONE,
  top: 225,
  bottom: 410,
  left: 72,
  right: 132,
};

interface SceneDefinition {
  id: string;
  from: number;
  duration: number;
  barColor: string;
  Component: React.FC;
}

const SCENES: SceneDefinition[] = [
  {
    id: 'scene-1-hook',
    from: TIMING.scene1Hook.from,
    duration: TIMING.scene1Hook.duration,
    barColor: KURZGESAGT_BATTERY_COLORS.cyan,
    Component: Scene1Hook,
  },
  {
    id: 'scene-2-analogy',
    from: TIMING.scene2Analogy.from,
    duration: TIMING.scene2Analogy.duration,
    barColor: KURZGESAGT_BATTERY_COLORS.gold,
    Component: Scene2Analogy,
  },
  {
    id: 'scene-3-empty-lot',
    from: TIMING.scene3EmptyLot.from,
    duration: TIMING.scene3EmptyLot.duration,
    barColor: KURZGESAGT_BATTERY_COLORS.mint,
    Component: Scene3EmptyLot,
  },
  {
    id: 'scene-4-crowded-lot',
    from: TIMING.scene4CrowdedLot.from,
    duration: TIMING.scene4CrowdedLot.duration,
    barColor: KURZGESAGT_BATTERY_COLORS.amber,
    Component: Scene4CrowdedLot,
  },
  {
    id: 'scene-5-heat-reason',
    from: TIMING.scene5HeatReason.from,
    duration: TIMING.scene5HeatReason.duration,
    barColor: KURZGESAGT_BATTERY_COLORS.heatRed,
    Component: Scene5HeatReason,
  },
  {
    id: 'scene-6-outro',
    from: TIMING.scene6Outro.from,
    duration: TIMING.scene6Outro.duration,
    barColor: KURZGESAGT_BATTERY_COLORS.mint,
    Component: Scene6Outro,
  },
];

const PROGRESS_SEGMENTS: ProgressSegmentSpec[] = SCENES.map((s) => ({
  id: s.id,
  from: s.from,
  duration: s.duration,
  color: s.barColor,
}));

interface TransitionCue {
  id: string;
  triggerFrame: number;
  kind: KurzgesagtTransitionKind;
  color: string;
  secondaryColor: string;
  durationInFrames?: number;
}

const BEAT_TRANSITIONS: TransitionCue[] = [
  // ترمز روی ۸۰٪ در صحنه ۱
  {
    id: 'tr-s1-brake',
    triggerFrame: TIMING.scene1Hook.from + 144,
    kind: 'thermal-pulse',
    color: KURZGESAGT_BATTERY_COLORS.amber,
    secondaryColor: KURZGESAGT_BATTERY_COLORS.gold,
    durationInFrames: 16,
  },
  // ورود به صحنه ۲ (استعاره پارکینگ)
  {
    id: 'tr-s2-enter',
    triggerFrame: TIMING.scene2Analogy.from - 8,
    kind: 'diagonal-slash',
    color: KURZGESAGT_BATTERY_COLORS.violet,
    secondaryColor: KURZGESAGT_BATTERY_COLORS.gold,
    durationInFrames: 18,
  },
  // مورف باتری به نقشه پارکینگ در صحنه ۲
  {
    id: 'tr-s2-morph',
    triggerFrame: TIMING.scene2Analogy.from + 204,
    kind: 'laser-wipe',
    color: KURZGESAGT_BATTERY_COLORS.cyan,
    secondaryColor: KURZGESAGT_BATTERY_COLORS.mint,
    durationInFrames: 18,
  },
  // ورود به صحنه ۳ (پارکینگ خالی ۰ تا ۸۰٪)
  {
    id: 'tr-s3-enter',
    triggerFrame: TIMING.scene3EmptyLot.from - 8,
    kind: 'zoom-in',
    color: KURZGESAGT_BATTERY_COLORS.cyan,
    secondaryColor: KURZGESAGT_BATTERY_COLORS.mint,
    durationInFrames: 18,
  },
  // ورود به صحنه ۴ (پارکینگ شلوغ ۸۰ تا ۱۰۰٪)
  {
    id: 'tr-s4-enter',
    triggerFrame: TIMING.scene4CrowdedLot.from - 8,
    kind: 'iris',
    color: KURZGESAGT_BATTERY_COLORS.amber,
    secondaryColor: KURZGESAGT_BATTERY_COLORS.gold,
    durationInFrames: 18,
  },
  // ورود به صحنه ۵ (فشار حرارتی و داغ شدن)
  {
    id: 'tr-s5-enter',
    triggerFrame: TIMING.scene5HeatReason.from - 8,
    kind: 'thermal-pulse',
    color: KURZGESAGT_BATTERY_COLORS.heatRed,
    secondaryColor: KURZGESAGT_BATTERY_COLORS.amber,
    durationInFrames: 18,
  },
  // تغییر ناگهانی از حرارت قرمز به محافظ هوشمند زمردی در صحنه ۵
  {
    id: 'tr-s5-safe',
    triggerFrame: TIMING.scene5HeatReason.from + 388,
    kind: 'ripple-morph',
    color: KURZGESAGT_BATTERY_COLORS.mint,
    secondaryColor: KURZGESAGT_BATTERY_COLORS.cyan,
    durationInFrames: 18,
  },
  // ورود به صحنه ۶ (قانون طلایی ۸۰٪ و فینال کیهانی)
  {
    id: 'tr-s6-enter',
    triggerFrame: TIMING.scene6Outro.from - 8,
    kind: 'starburst',
    color: KURZGESAGT_BATTERY_COLORS.gold,
    secondaryColor: KURZGESAGT_BATTERY_COLORS.mint,
    durationInFrames: 20,
  },
];

const SafeZoneOverlay: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 99 }}>
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: BATTERY_SAFE_ZONE.top,
        backgroundColor: 'rgba(255, 45, 85, 0.18)',
        borderBottom: '3px dashed #FF2D55',
      }}
    />
    <div
      style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: BATTERY_SAFE_ZONE.bottom,
        backgroundColor: 'rgba(255, 45, 85, 0.18)',
        borderTop: '3px dashed #FF2D55',
      }}
    />
    <div
      style={{
        position: 'absolute',
        top: BATTERY_SAFE_ZONE.top,
        bottom: BATTERY_SAFE_ZONE.bottom,
        right: 0,
        width: BATTERY_SAFE_ZONE.right,
        backgroundColor: 'rgba(255, 45, 85, 0.18)',
        borderLeft: '3px dashed #FF2D55',
      }}
    />
    <div
      style={{
        position: 'absolute',
        top: BATTERY_SAFE_ZONE.top,
        bottom: BATTERY_SAFE_ZONE.bottom,
        left: 0,
        width: BATTERY_SAFE_ZONE.left,
        backgroundColor: 'rgba(255, 45, 85, 0.12)',
        borderRight: '3px dashed #FF2D55',
      }}
    />
  </AbsoluteFill>
);

const ReelBatteryContent: React.FC<ReelBatteryProps> = ({
  showSafeZoneGuide = false,
}) => {
  const frame = useCurrentFrame();
  const activePalette = getBatteryBeatPalette(frame);

  return (
    <AbsoluteFill style={{ backgroundColor: KURZGESAGT_BATTERY_COLORS.spaceDeep }}>
      {/* لایه ۱: استیج چنددنیایی استودیویی Kurzgesagt */}
      <KurzgesagtStage palette={activePalette} />

      {/* لایه ۲: ویس‌اور + موزیک پس‌زمینه + افکت‌های صوتی سینک‌شده */}
      <Audio src={AUDIO_ASSETS.voiceover} volume={1} />
      <SoundLayer />

      {/* لایه ۳: نوار پیشرفت ۶ مرحله‌ای نئونی در بالای حاشیه امن */}
      <KurzgesagtTopProgressBar segments={PROGRESS_SEGMENTS} />

      {/* لایه ۴: اجرای ۶ صحنه کیهانی-علمی */}
      {SCENES.map((scene) => {
        const SceneComponent = scene.Component;
        return (
          <Sequence
            key={scene.id}
            from={scene.from}
            durationInFrames={scene.duration}
            name={scene.id}
          >
            <SceneComponent />
          </Sequence>
        );
      })}

      {/* لایه ۵: ترنزیشن‌های خلاقانه Kurzgesagt بین پلان‌ها */}
      {BEAT_TRANSITIONS.map((tr) => (
        <KurzgesagtBeatTransition
          key={tr.id}
          triggerFrame={tr.triggerFrame}
          durationInFrames={tr.durationInFrames}
          kind={tr.kind}
          color={tr.color}
          secondaryColor={tr.secondaryColor}
        />
      ))}

      {showSafeZoneGuide ? <SafeZoneOverlay /> : null}
    </AbsoluteFill>
  );
};

export const ReelBattery: React.FC<ReelBatteryProps> = (props) => {
  return (
    <CinemaEngine
      theme={KURZGESAGT_BATTERY_THEME}
      safeZone={BATTERY_SAFE_ZONE}
      fontFamily={TYPOGRAPHY.fontFamily}
      direction="rtl"
    >
      <ReelBatteryContent {...props} />
    </CinemaEngine>
  );
};