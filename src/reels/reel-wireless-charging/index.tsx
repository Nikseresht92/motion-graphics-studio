import React, { useMemo } from 'react';
import { Sequence, useCurrentFrame } from 'remotion';
import {
  AtmospherePreset,
  AudioMixer,
  CinemaEngine,
  CinemaStage,
  CutFlash,
  EngineQuality,
  useCinemaTheme,
} from '../../engine';
import {
  AUDIO_ASSETS,
  BGM_DUCK_WINDOWS,
  CUES,
  SCENE_WINDOWS,
  SFX_CUES,
  VOICEOVER_RATE,
} from './constants';
import { Scene1Hook } from './scenes/Scene1Hook';
import { Scene2MythCutaway } from './scenes/Scene2MythCutaway';
import { Scene3FieldRipple } from './scenes/Scene3FieldRipple';
import { Scene4Induction } from './scenes/Scene4Induction';
import { Scene5MisalignMagSafe } from './scenes/Scene5MisalignMagSafe';
import { Scene6OutroCta } from './scenes/Scene6OutroCta';

export interface ReelWirelessChargingProps {
  /** حالت preview برای پیش‌نمایش روان در استودیو و final برای رندر نهایی */
  quality?: EngineQuality;
  /** نمایش خطوط راهنمای حاشیه امن اینستاگرام برای کنترل چیدمان */
  showSafeZoneGuide?: boolean;
  /** قطع سریع صدا برای بررسی بصری انیمیشن‌ها */
  muted?: boolean;
}

const WirelessChargingTimeline: React.FC<{ muted: boolean }> = ({ muted }) => {
  const frame = useCurrentFrame();
  const theme = useCinemaTheme();

  // تنظیم داینامیک اتمسفر و رنگ نور پس‌زمینه هماهنگ با درام هر سکانس
  let stagePreset: AtmospherePreset = 'studio';
  let accentColor = theme.primary;
  let secondaryColor = theme.secondary;
  let floorGlow = true;
  let focusY = '56%';
  let mistOpacity = 0.85;

  if (frame >= CUES.scene6Start) {
    stagePreset = 'studio';
    accentColor = theme.primary;
    secondaryColor = theme.secondary;
    floorGlow = true;
    focusY = '40%';
    mistOpacity = 0.82;
  } else if (frame >= CUES.scene5Start) {
    const inHeatWindow =
      frame >= CUES.misalignDriftStart + 16 && frame < CUES.magsafeSnapLock;
    stagePreset = inHeatWindow ? 'storm' : 'studio';
    accentColor = inHeatWindow ? theme.alert : theme.primary;
    secondaryColor = inHeatWindow ? '#FF5E3A' : theme.secondary;
    floorGlow = !inHeatWindow;
    focusY = '52%';
    mistOpacity = inHeatWindow ? 1.1 : 0.85;
  } else if (frame >= CUES.scene4Start) {
    stagePreset = 'nebula';
    accentColor = theme.primary;
    secondaryColor =
      frame >= CUES.inductBatteryFlow ? theme.success : theme.secondary;
    floorGlow = false;
    focusY = '54%';
    mistOpacity = 0.92;
  } else if (frame >= CUES.scene3Start) {
    const inWaterPhase = frame >= CUES.fieldWaterMorph;
    stagePreset = 'nebula';
    accentColor = inWaterPhase ? theme.secondary : theme.primary;
    secondaryColor = theme.primary;
    floorGlow = true;
    focusY = '58%';
    mistOpacity = 0.96;
  } else if (frame >= CUES.scene2Start) {
    const inTruthPhase = frame >= CUES.mythXrayOpen;
    stagePreset = 'studio';
    accentColor = inTruthPhase ? theme.secondary : theme.alert;
    secondaryColor = theme.primary;
    floorGlow = true;
    focusY = '54%';
    mistOpacity = 0.88;
  }

  const voiceoverConfig = useMemo(
    () => ({
      src: AUDIO_ASSETS.voiceover,
      playbackRate: VOICEOVER_RATE,
      volume: 1,
    }),
    []
  );

  const bgmConfig = useMemo(
    () => ({
      src: AUDIO_ASSETS.bgm,
      maxVolume: 0.075,
      fadeInFrames: 30,
      fadeOutFrames: 48,
      loop: true,
      duckWindows: BGM_DUCK_WINDOWS,
    }),
    []
  );

  return (
    <>
      {/* ۱. صحنه اتمسفریک و نورپردازی محیطی یکپارچه در کل طول ریلز */}
      <CinemaStage
        preset={stagePreset}
        accentColor={accentColor}
        secondaryColor={secondaryColor}
        focusX="50%"
        focusY={focusY}
        mistOpacity={mistOpacity}
        floorGlow={floorGlow}
        seed={73}
      />

      {/* ۲. میکسر مرکزی صدا: نریشن، موسیقی زمینه با Ducking و کل SFXها */}
      <AudioMixer
        voiceover={voiceoverConfig}
        bgm={bgmConfig}
        sfx={SFX_CUES}
        sfxMasterScale={0.9}
        muted={muted}
      />

      {/* ۳. سکانس ۱: قلاب بصری و شکستن تصور اولیه (0:00 تا 0:10) */}
      <Sequence
        from={SCENE_WINDOWS.scene1Hook.from}
        durationInFrames={SCENE_WINDOWS.scene1Hook.duration}
        name="01-Hook"
      >
        <Scene1Hook />
      </Sequence>

      {/* ۴. سکانس ۲: ابطال باور وای‌فای + کالبدشکافی X-Ray دو سیم‌پیچ (0:10 تا 0:22) */}
      <Sequence
        from={SCENE_WINDOWS.scene2MythCutaway.from}
        durationInFrames={SCENE_WINDOWS.scene2MythCutaway.duration}
        name="02-MythAndXrayCoils"
      >
        <Scene2MythCutaway />
      </Sequence>

      {/* ۵. سکانس ۳: میدان مغناطیسی متغیر و تشبیه لرزش استخر آب (0:22 تا 0:32) */}
      <Sequence
        from={SCENE_WINDOWS.scene3FieldRipple.from}
        durationInFrames={SCENE_WINDOWS.scene3FieldRipple.duration}
        name="03-MagneticFieldAndRipple"
      >
        <Scene3FieldRipple />
      </Sequence>

      {/* ۶. سکانس ۴: القای الکترومغناطیسی در حلقه گوشی بدون سیم (0:32 تا 0:43) */}
      <Sequence
        from={SCENE_WINDOWS.scene4Induction.from}
        durationInFrames={SCENE_WINDOWS.scene4Induction.duration}
        name="04-ElectromagneticInduction"
      >
        <Scene4Induction />
      </Sequence>

      {/* ۷. سکانس ۵: انحراف دو حلقه، هدررفت گرما و قفل دقیق مگ‌سیف (0:43 تا 1:00) */}
      <Sequence
        from={SCENE_WINDOWS.scene5MisalignMagSafe.from}
        durationInFrames={SCENE_WINDOWS.scene5MisalignMagSafe.duration}
        name="05-MisalignmentAndMagSafe"
      >
        <Scene5MisalignMagSafe />
      </Sequence>

      {/* ۸. سکانس ۶: جمع‌بندی و CTA دوگزینه‌ای پایان ریلز (1:00 تا 1:13) */}
      <Sequence
        from={SCENE_WINDOWS.scene6OutroCta.from}
        durationInFrames={SCENE_WINDOWS.scene6OutroCta.duration}
        name="06-OutroCTA"
      >
        <Scene6OutroCta />
      </Sequence>

      {/* ۹. نشت‌های نور سینمایی لطیف روی نقاط اتصال سکانس‌ها */}
      <CutFlash
        triggerFrame={CUES.scene2Start - 4}
        durationInFrames={16}
        mode="light-leak"
        color={theme.primary}
        peakOpacity={0.44}
      />
      <CutFlash
        triggerFrame={CUES.scene3Start - 4}
        durationInFrames={16}
        mode="light-leak"
        color={theme.secondary}
        peakOpacity={0.46}
      />
      <CutFlash
        triggerFrame={CUES.scene4Start - 4}
        durationInFrames={16}
        mode="light-leak"
        color={theme.primary}
        peakOpacity={0.46}
      />
      <CutFlash
        triggerFrame={CUES.scene5Start - 4}
        durationInFrames={16}
        mode="light-leak"
        color={theme.alert}
        peakOpacity={0.42}
      />
      <CutFlash
        triggerFrame={CUES.scene6Start - 4}
        durationInFrames={18}
        mode="light-leak"
        color={theme.primary}
        peakOpacity={0.5}
      />
    </>
  );
};

export const ReelWirelessCharging: React.FC<ReelWirelessChargingProps> = ({
  quality = 'final',
  showSafeZoneGuide = false,
  muted = false,
}) => {
  return (
    <CinemaEngine
      theme="obsidianCyan"
      quality={quality}
      safeZonePreset="instagram-reels"
      showSafeZoneGuide={showSafeZoneGuide}
    >
      <WirelessChargingTimeline muted={muted} />
    </CinemaEngine>
  );
};
