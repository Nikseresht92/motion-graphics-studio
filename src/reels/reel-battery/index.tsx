import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  interpolateColors,
  useCurrentFrame,
} from 'remotion';
import {
  AUDIO_ASSETS,
  PALETTE,
  SAFE_ZONE,
  TIMING,
  TYPOGRAPHY,
} from './constants';
import { PaperCanvas } from './PaperCanvas';
import { Scene1Hook } from './Scene1Hook';
import { Scene2Analogy } from './Scene2Analogy';
import { Scene3EmptyLot } from './Scene3EmptyLot';
import { Scene4CrowdedLot } from './Scene4CrowdedLot';
import { Scene5HeatReason } from './Scene5HeatReason';
import { Scene6Outro } from './Scene6Outro';
import { SoundLayer } from './SoundLayer';

export interface ReelBatteryProps {
  /** نمایش خطوط راهنمای منطقه امن اینستاگرام (فقط برای تست پیش از رندر) */
  showSafeZoneGuide?: boolean;
}

interface SceneDefinition {
  id: string;
  from: number;
  duration: number;
  barColor: string;
  Component: React.FC;
}

// آرایه منظم هر ۶ صحنه ریلز بر اساس زمان‌بندی فایل constants.ts
const SCENES: SceneDefinition[] = [
  {
    id: 'scene-1-hook',
    from: TIMING.scene1Hook.from,
    duration: TIMING.scene1Hook.duration,
    barColor: PALETTE.chargeFast,
    Component: Scene1Hook,
  },
  {
    id: 'scene-2-analogy',
    from: TIMING.scene2Analogy.from,
    duration: TIMING.scene2Analogy.duration,
    barColor: PALETTE.accentGold,
    Component: Scene2Analogy,
  },
  {
    id: 'scene-3-empty-lot',
    from: TIMING.scene3EmptyLot.from,
    duration: TIMING.scene3EmptyLot.duration,
    barColor: PALETTE.chargeFast,
    Component: Scene3EmptyLot,
  },
  {
    id: 'scene-4-crowded-lot',
    from: TIMING.scene4CrowdedLot.from,
    duration: TIMING.scene4CrowdedLot.duration,
    barColor: PALETTE.chargeSlow,
    Component: Scene4CrowdedLot,
  },
  {
    id: 'scene-5-heat-reason',
    from: TIMING.scene5HeatReason.from,
    duration: TIMING.scene5HeatReason.duration,
    barColor: PALETTE.accentRed,
    Component: Scene5HeatReason,
  },
  {
    id: 'scene-6-outro',
    from: TIMING.scene6Outro.from,
    duration: TIMING.scene6Outro.duration,
    barColor: PALETTE.chargeFast,
    Component: Scene6Outro,
  },
];

interface SceneTransitionProps {
  children: React.ReactNode;
  sceneDuration: number;
  transitionFrames: number;
  isFirst: boolean;
  isLast: boolean;
}

/**
 * لایه ترنزیشن نرم کاغذی بین صحنه‌ها (ورود از پایین و خروج نرم به بالا)
 */
const SceneTransition: React.FC<SceneTransitionProps> = ({
  children,
  sceneDuration,
  transitionFrames,
  isFirst,
  isLast,
}) => {
  const frame = useCurrentFrame();

  const enterProgress = isFirst
    ? 1
    : interpolate(frame, [0, transitionFrames], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.cubic),
      });

  const exitProgress = isLast
    ? 0
    : interpolate(
        frame,
        [sceneDuration, sceneDuration + transitionFrames],
        [0, 1],
        {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.in(Easing.cubic),
        }
      );

  const opacity = enterProgress * (1 - exitProgress);
  const translateY =
    interpolate(enterProgress, [0, 1], [32, 0]) +
    interpolate(exitProgress, [0, 1], [0, -28]);
  const scale =
    interpolate(enterProgress, [0, 1], [0.97, 1]) -
    interpolate(exitProgress, [0, 1], [0, 0.03]);

  return (
    <AbsoluteFill
      style={{
        opacity,
        transform: `translateY(${translateY}px) scale(${scale})`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/**
 * نوار پیشرفت ۶ مرحله‌ای در بالای کادر امن (راست‌به‌چپ)
 */
const TopProgressBar: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <div
      style={{
        position: 'absolute',
        top: SAFE_ZONE.paddingTop - 48,
        left: SAFE_ZONE.paddingLeft,
        right: SAFE_ZONE.paddingRight,
        display: 'flex',
        flexDirection: 'row',
        gap: 10,
        direction: 'rtl',
        zIndex: 20,
      }}
    >
      {SCENES.map((scene) => {
        const fillRatio = interpolate(
          frame,
          [scene.from, scene.from + scene.duration],
          [0, 100],
          {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }
        );

        return (
          <div
            key={scene.id}
            style={{
              flex: scene.duration,
              height: 10,
              backgroundColor: 'rgba(28, 34, 41, 0.14)',
              borderRadius: 6,
              border: `2px solid ${PALETTE.ink}`,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${fillRatio}%`,
                height: '100%',
                backgroundColor: scene.barColor,
              }}
            />
          </div>
        );
      })}
    </div>
  );
};

/**
 * لایه کمکی برای بررسی حاشیه امن اینستاگرام (فقط هنگام فعال بودن showSafeZoneGuide)
 */
const SafeZoneOverlay: React.FC = () => {
  const labelStyle: React.CSSProperties = {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: 22,
    fontWeight: 800,
    color: '#FFFFFF',
    backgroundColor: 'rgba(217, 83, 79, 0.85)',
    padding: '4px 12px',
    borderRadius: 8,
    direction: 'rtl',
  };

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 99 }}>
      {/* نوار بالای اینستاگرام */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: SAFE_ZONE.paddingTop,
          backgroundColor: 'rgba(217, 83, 79, 0.22)',
          borderBottom: '3px dashed #D9534F',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <span style={labelStyle}>ناحیه بالای ریلز (ممنوعه)</span>
      </div>

      {/* ناحیه پایین: لوگو پیج و کپشن اینستاگرام */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: SAFE_ZONE.paddingBottom,
          backgroundColor: 'rgba(217, 83, 79, 0.22)',
          borderTop: '3px dashed #D9534F',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <span style={labelStyle}>ناحیه کپشن و لوگوی پیج (ممنوعه)</span>
      </div>

      {/* ستون راست: دکمه‌های لایک، کامنت و شیر */}
      <div
        style={{
          position: 'absolute',
          top: SAFE_ZONE.paddingTop,
          bottom: SAFE_ZONE.paddingBottom,
          right: 0,
          width: SAFE_ZONE.paddingRight,
          backgroundColor: 'rgba(217, 83, 79, 0.22)',
          borderLeft: '3px dashed #D9534F',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <span style={{ ...labelStyle, writingMode: 'vertical-rl' }}>
          دکمه‌های اینستاگرام
        </span>
      </div>

      {/* حاشیه چپ */}
      <div
        style={{
          position: 'absolute',
          top: SAFE_ZONE.paddingTop,
          bottom: SAFE_ZONE.paddingBottom,
          left: 0,
          width: SAFE_ZONE.paddingLeft,
          backgroundColor: 'rgba(217, 83, 79, 0.16)',
          borderRight: '3px dashed #D9534F',
        }}
      />
    </AbsoluteFill>
  );
};

export const ReelBattery: React.FC<ReelBatteryProps> = ({
  showSafeZoneGuide = false,
}) => {
  const frame = useCurrentFrame();

  // تغییر نرم هاله رنگی پس‌زمینه کاغذی متناسب با حال‌وهوای هر صحنه (سینک‌شده با ۱:۴۰)
  const bgTint = interpolateColors(
    frame,
    [
      0,
      TIMING.scene1Hook.from + 150,
      TIMING.scene2Analogy.from + 15,
      TIMING.scene3EmptyLot.from + 15,
      TIMING.scene4CrowdedLot.from + 15,
      TIMING.scene5HeatReason.from + 15,
      TIMING.scene5HeatReason.from + 395,
      TIMING.scene6Outro.from + 15,
    ],
    [
      PALETTE.chargeFast,
      PALETTE.chargeSlow,
      PALETTE.accentGold,
      PALETTE.chargeFast,
      PALETTE.chargeSlow,
      PALETTE.accentRed,
      PALETTE.chargeFast,
      PALETTE.chargeFast,
    ]
  );

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.paperBg }}>
      {/* لایه ۱: بوم کاغذی یکپارچه در کل طول ویدئو */}
      <PaperCanvas tintColor={bgTint} />

      {/* لایه ۲: صدای اصلی نریشن + موزیک پس‌زمینه و افکت‌ها */}
      <Audio src={AUDIO_ASSETS.voiceover} volume={1} />
      <SoundLayer />

      {/* لایه ۳: نوار پیشرفت ۶ مرحله‌ای بالای کادر */}
      <TopProgressBar />

      {/* لایه ۴: اجرای ۶ صحنه پشت سر هم با هم‌پوشانی نرم ترنزیشن */}
      {SCENES.map((scene, index) => {
        const isFirst = index === 0;
        const isLast = index === SCENES.length - 1;
        const sequenceDuration = isLast
          ? scene.duration
          : scene.duration + TIMING.transitionFrames;
        const SceneComponent = scene.Component;

        return (
          <Sequence
            key={scene.id}
            from={scene.from}
            durationInFrames={sequenceDuration}
            name={scene.id}
          >
            <SceneTransition
              sceneDuration={scene.duration}
              transitionFrames={TIMING.transitionFrames}
              isFirst={isFirst}
              isLast={isLast}
            >
              <SceneComponent />
            </SceneTransition>
          </Sequence>
        );
      })}

      {/* لایه ۵ (اختیاری): راهنمای بصری حاشیه امن اینستاگرام */}
      {showSafeZoneGuide && <SafeZoneOverlay />}
    </AbsoluteFill>
  );
};