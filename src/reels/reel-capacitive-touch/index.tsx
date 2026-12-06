import React, { useMemo } from 'react';
import { Sequence, useCurrentFrame } from 'remotion';
import {
  AudioMixer,
  CinemaEngine,
  CutFlash,
  EngineQuality,
} from '../../engine';
import {
  AUDIO_ASSETS,
  BGM_DUCK_WINDOWS,
  CUES,
  SCENE_WINDOWS,
  SFX_CUES,
  VOICEOVER_RATE,
} from './constants';
import { KURZGESAGT_COLORS, KURZGESAGT_THEME } from './kurzgesagtTheme';
import { KurzgesagtStage } from './props/KurzgesagtStage';
import { Scene1Hook } from './scenes/Scene1Hook';
import { Scene2Misconception } from './scenes/Scene2Misconception';
import { Scene3HiddenGrid } from './scenes/Scene3HiddenGrid';
import { Scene4BodyConductivity } from './scenes/Scene4BodyConductivity';
import { Scene5DryFingerTouch } from './scenes/Scene5DryFingerTouch';
import { Scene6CoordinateDetect } from './scenes/Scene6CoordinateDetect';
import { Scene7WaterSpreading } from './scenes/Scene7WaterSpreading';
import { Scene8MultiTouchError } from './scenes/Scene8MultiTouchError';
import { Scene9InsulatingGlove } from './scenes/Scene9InsulatingGlove';
import { Scene10SummaryCta } from './scenes/Scene10SummaryCta';

export interface ReelCapacitiveTouchProps {
  /** حالت preview برای پیش‌نمایش روان و final برای رندر نهایی */
  quality?: EngineQuality;
  /** نمایش خطوط راهنمای حاشیه امن اینستاگرام */
  showSafeZoneGuide?: boolean;
  /** قطع سریع صدا برای بررسی بصری */
  muted?: boolean;
}

const CapacitiveTouchTimeline: React.FC<{ muted: boolean }> = ({ muted }) => {
  const frame = useCurrentFrame();

  // رنگ هاله مرکزی پس‌زمینه کیهانی هماهنگ با داستان ۱۰ سکانس
  let haloColor: string = KURZGESAGT_COLORS.turquoise;
  let haloY = 1040;
  let haloRadius = 390;

  if (frame >= CUES.scene10Start) {
    haloColor = KURZGESAGT_COLORS.mint;
    haloY = 920;
    haloRadius = 430;
  } else if (frame >= CUES.scene9Start) {
    haloColor = KURZGESAGT_COLORS.gold;
    haloY = 1040;
    haloRadius = 380;
  } else if (frame >= CUES.scene8Start) {
    haloColor = KURZGESAGT_COLORS.coral;
    haloY = 1040;
    haloRadius = 420;
  } else if (frame >= CUES.scene7Start) {
    haloColor =
      frame >= CUES.waterSpreadWide
        ? KURZGESAGT_COLORS.coral
        : KURZGESAGT_COLORS.turquoise;
    haloY = 1120;
    haloRadius = 400;
  } else if (frame >= CUES.scene6Start) {
    haloColor = KURZGESAGT_COLORS.mint;
    haloY = 1040;
    haloRadius = 410;
  } else if (frame >= CUES.scene5Start) {
    haloColor = KURZGESAGT_COLORS.gold;
    haloY = 1090;
    haloRadius = 390;
  } else if (frame >= CUES.scene4Start) {
    haloColor = KURZGESAGT_COLORS.turquoise;
    haloY = 1060;
    haloRadius = 410;
  } else if (frame >= CUES.scene3Start) {
    haloColor = KURZGESAGT_COLORS.turquoise;
    haloY = 1060;
    haloRadius = 420;
  } else if (frame >= CUES.scene2Start) {
    haloColor =
      frame >= CUES.mythCrossOut
        ? KURZGESAGT_COLORS.coral
        : KURZGESAGT_COLORS.gold;
    haloY = 1050;
    haloRadius = 380;
  } else if (frame >= CUES.hookGlitchBurst) {
    haloColor = KURZGESAGT_COLORS.coral;
    haloY = 1040;
    haloRadius = 410;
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
      fadeInFrames: 24,
      fadeOutFrames: 42,
      loop: true,
      duckWindows: BGM_DUCK_WINDOWS,
    }),
    []
  );

  return (
    <>
      {/* ۱. پس‌زمینه نیلی فضایی فلت امضای سبک Kurzgesagt */}
      <KurzgesagtStage
        haloColor={haloColor}
        haloY={haloY}
        haloRadius={haloRadius}
        orbitOpacity={0.48}
        seed={70}
      />

      {/* ۲. میکسر مرکزی صدا: نریشن (rate 1.0)، موسیقی زمینه با Ducking و افکت‌های صوتی */}
      <AudioMixer
        voiceover={voiceoverConfig}
        bgm={bgmConfig}
        sfx={SFX_CUES}
        sfxMasterScale={0.9}
        muted={muted}
      />

      {/* ۳. سکانس‌های ۱۰گانه کاملاً وکتور متحرک سینک‌شده با تایم‌کدهای نریشن */}
      <Sequence
        from={SCENE_WINDOWS.scene1Hook.from}
        durationInFrames={SCENE_WINDOWS.scene1Hook.duration}
        name="01-Hook-WetTouch"
      >
        <Scene1Hook />
      </Sequence>

      <Sequence
        from={SCENE_WINDOWS.scene2Misconception.from}
        durationInFrames={SCENE_WINDOWS.scene2Misconception.duration}
        name="02-Misconception-Pressure"
      >
        <Scene2Misconception />
      </Sequence>

      <Sequence
        from={SCENE_WINDOWS.scene3HiddenGrid.from}
        durationInFrames={SCENE_WINDOWS.scene3HiddenGrid.duration}
        name="03-HiddenCapacitiveGrid"
      >
        <Scene3HiddenGrid />
      </Sequence>

      <Sequence
        from={SCENE_WINDOWS.scene4BodyConductivity.from}
        durationInFrames={SCENE_WINDOWS.scene4BodyConductivity.duration}
        name="04-BodyConductivity"
      >
        <Scene4BodyConductivity />
      </Sequence>

      <Sequence
        from={SCENE_WINDOWS.scene5DryFingerTouch.from}
        durationInFrames={SCENE_WINDOWS.scene5DryFingerTouch.duration}
        name="05-DryFingerFieldPull"
      >
        <Scene5DryFingerTouch />
      </Sequence>

      <Sequence
        from={SCENE_WINDOWS.scene6CoordinateDetect.from}
        durationInFrames={SCENE_WINDOWS.scene6CoordinateDetect.duration}
        name="06-CoordinateDetection"
      >
        <Scene6CoordinateDetect />
      </Sequence>

      <Sequence
        from={SCENE_WINDOWS.scene7WaterSpreading.from}
        durationInFrames={SCENE_WINDOWS.scene7WaterSpreading.duration}
        name="07-WaterSpreading"
      >
        <Scene7WaterSpreading />
      </Sequence>

      <Sequence
        from={SCENE_WINDOWS.scene8MultiTouchError.from}
        durationInFrames={SCENE_WINDOWS.scene8MultiTouchError.duration}
        name="08-MultiTouchError"
      >
        <Scene8MultiTouchError />
      </Sequence>

      <Sequence
        from={SCENE_WINDOWS.scene9InsulatingGlove.from}
        durationInFrames={SCENE_WINDOWS.scene9InsulatingGlove.duration}
        name="09-InsulatingGlove"
      >
        <Scene9InsulatingGlove />
      </Sequence>

      <Sequence
        from={SCENE_WINDOWS.scene10SummaryCta.from}
        durationInFrames={SCENE_WINDOWS.scene10SummaryCta.duration}
        name="10-SummaryAndCta"
      >
        <Scene10SummaryCta />
      </Sequence>

      {/* ۴. فلاش‌های بسیار کوتاه و تیز در مرز کات‌ها */}
      <CutFlash triggerFrame={CUES.scene2Start} durationInFrames={6} color={KURZGESAGT_COLORS.coral} peakOpacity={0.22} />
      <CutFlash triggerFrame={CUES.scene3Start} durationInFrames={6} color={KURZGESAGT_COLORS.turquoise} peakOpacity={0.24} />
      <CutFlash triggerFrame={CUES.scene4Start} durationInFrames={6} color={KURZGESAGT_COLORS.turquoise} peakOpacity={0.2} />
      <CutFlash triggerFrame={CUES.scene5Start} durationInFrames={6} color={KURZGESAGT_COLORS.gold} peakOpacity={0.22} />
      <CutFlash triggerFrame={CUES.scene6Start} durationInFrames={6} color={KURZGESAGT_COLORS.mint} peakOpacity={0.26} />
      <CutFlash triggerFrame={CUES.scene7Start} durationInFrames={6} color={KURZGESAGT_COLORS.turquoise} peakOpacity={0.22} />
      <CutFlash triggerFrame={CUES.scene8Start} durationInFrames={6} color={KURZGESAGT_COLORS.coral} peakOpacity={0.28} />
      <CutFlash triggerFrame={CUES.scene9Start} durationInFrames={6} color={KURZGESAGT_COLORS.gold} peakOpacity={0.22} />
      <CutFlash triggerFrame={CUES.scene10Start} durationInFrames={7} color={KURZGESAGT_COLORS.mint} peakOpacity={0.26} />
    </>
  );
};

export const ReelCapacitiveTouch: React.FC<ReelCapacitiveTouchProps> = ({
  quality = 'final',
  showSafeZoneGuide = false,
  muted = false,
}) => {
  return (
    <CinemaEngine
      theme={KURZGESAGT_THEME}
      quality={quality}
      direction="rtl"
      showSafeZoneGuide={showSafeZoneGuide}
    >
      <CapacitiveTouchTimeline muted={muted} />
    </CinemaEngine>
  );
};

export default ReelCapacitiveTouch;
