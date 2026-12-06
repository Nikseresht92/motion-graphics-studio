import React, { useMemo } from 'react';
import { Audio, Sequence, useVideoConfig } from 'remotion';
import { BgmConfig, BgmDuckWindow, SfxCue, VoiceoverConfig } from './types';
import { clamp, lerp, smoothstep } from './utils';

const DEFAULT_BGM_MAX_VOLUME = 0.075;
const DEFAULT_BGM_FADE_IN = 30;
const DEFAULT_BGM_FADE_OUT = 48;
const DEFAULT_SFX_VOLUME = 0.2;
const DEFAULT_SFX_DURATION = 90;

/* ============================================================================
   ۱. محاسبه دقیق منحنی ولوم موسیقی پس‌زمینه (Fade-in / Fade-out + Audio Ducking)
============================================================================ */

export interface BgmVolumeParams {
  frame: number;
  totalFrames: number;
  maxVolume: number;
  fadeInFrames: number;
  fadeOutFrames: number;
  duckWindows?: BgmDuckWindow[];
  masterVolume?: number;
}

/**
 * محاسبه ضریب کاهش ولوم (Ducking) برای بازه‌های مهم نریشن بدون پرش یا تق‌تق صوتی
 */
const evaluateDuckMultiplier = (
  frame: number,
  duckWindows?: BgmDuckWindow[]
): number => {
  if (!duckWindows || duckWindows.length === 0) {
    return 1;
  }

  let multiplier = 1;

  for (let i = 0; i < duckWindows.length; i++) {
    const win = duckWindows[i];
    const targetLevel = clamp(win.level ?? 0.38, 0, 1);
    const ramp = Math.max(1, Math.round(win.rampFrames ?? 12));
    const start = win.from;
    const end = Math.max(start + 1, win.to);

    if (frame <= start - ramp || frame >= end + ramp) {
      continue;
    }

    let factor = targetLevel;

    if (frame < start) {
      // ورود نرم به حالت کم‌صدا
      const t = smoothstep(start - ramp, start, frame);
      factor = lerp(1, targetLevel, t);
    } else if (frame > end) {
      // برگشت نرم به ولوم عادی موسیقی
      const t = smoothstep(end, end + ramp, frame);
      factor = lerp(targetLevel, 1, t);
    }

    multiplier = Math.min(multiplier, factor);
  }

  return clamp(multiplier, 0, 1);
};

/**
 * تابع خالص محاسبه ولوم موسیقی زمینه در هر فریم
 */
export const computeBgmVolumeAtFrame = ({
  frame,
  totalFrames,
  maxVolume,
  fadeInFrames,
  fadeOutFrames,
  duckWindows,
  masterVolume = 1,
}: BgmVolumeParams): number => {
  if (maxVolume <= 0 || masterVolume <= 0 || totalFrames <= 0) {
    return 0;
  }

  const safeFadeIn = Math.max(0, fadeInFrames);
  const safeFadeOut = Math.max(0, fadeOutFrames);

  const fadeInFactor =
    safeFadeIn > 0 ? smoothstep(0, safeFadeIn, frame) : 1;

  const fadeOutStart = Math.max(0, totalFrames - safeFadeOut);
  const fadeOutFactor =
    safeFadeOut > 0 ? 1 - smoothstep(fadeOutStart, totalFrames, frame) : 1;

  const envelope = Math.min(fadeInFactor, fadeOutFactor);
  const duckFactor = evaluateDuckMultiplier(frame, duckWindows);

  return clamp(maxVolume * envelope * duckFactor * masterVolume, 0, 1);
};

/* ============================================================================
   ۲. ابزارهای کمکی ساخت و جابه‌جایی لیست افکت‌های صوتی
============================================================================ */

/**
 * انتقال مجموعه‌ای از افکت‌های صوتی محلی یک صحنه به تایم‌لاین اصلی ریلز
 * (با اضافه کردن فریم شروع صحنه و پیشوند یکتا به id)
 */
export const shiftSfxCues = (
  cues: SfxCue[],
  sceneStartFrame: number,
  idPrefix?: string
): SfxCue[] => {
  return cues.map((cue) => ({
    ...cue,
    id: idPrefix ? `${idPrefix}-${cue.id}` : cue.id,
    from: Math.round(cue.from + sceneStartFrame),
  }));
};

/* ============================================================================
   ۳. کامپوننت مستقل پخش افکت‌های صوتی (قابل استفاده هم در ریشه و هم داخل هر صحنه)
============================================================================ */

export interface SfxTrackProps {
  /** آرایه افکت‌های صوتی */
  cues: SfxCue[];
  /** ضریب کلی ولوم تمام افکت‌های این ترک (پیش‌فرض 0.9) */
  volumeScale?: number;
  /** بی‌صدا کردن سریع کل افکت‌ها */
  muted?: boolean;
  /** نام پیشوند لایه‌ها در تایم‌لاین استودیو ریموشن */
  namePrefix?: string;
}

export const SfxTrack: React.FC<SfxTrackProps> = ({
  cues,
  volumeScale = 0.9,
  muted = false,
  namePrefix = 'SFX',
}) => {
  const { durationInFrames: compositionDuration } = useVideoConfig();

  if (muted || volumeScale <= 0 || !cues || cues.length === 0) {
    return null;
  }

  return (
    <>
      {cues.map((cue) => {
        const startFrame = Math.round(cue.from);
        if (startFrame < 0 || startFrame >= compositionDuration) {
          return null;
        }

        const remaining = compositionDuration - startFrame;
        const requestedDuration = Math.max(
          1,
          Math.round(cue.durationInFrames ?? DEFAULT_SFX_DURATION)
        );
        const safeDuration = Math.min(requestedDuration, remaining);
        if (safeDuration <= 0) {
          return null;
        }

        const finalVolume = clamp(
          (cue.volume ?? DEFAULT_SFX_VOLUME) * volumeScale,
          0,
          1
        );
        if (finalVolume <= 0.001) {
          return null;
        }

        const rate =
          typeof cue.playbackRate === 'number'
            ? Math.max(0.25, cue.playbackRate)
            : 1;
        const sequenceName = `${namePrefix}-${cue.id}`;

        return (
          <Sequence
            key={cue.id}
            from={startFrame}
            durationInFrames={safeDuration}
            name={sequenceName}
          >
            <Audio
              src={cue.src}
              volume={finalVolume}
              playbackRate={rate}
            />
          </Sequence>
        );
      })}
    </>
  );
};

/* ============================================================================
   ۴. میکسر مرکزی صدای کل ریلز (AudioMixer)
============================================================================ */

export interface AudioMixerProps {
  /** تنظیمات فایل صدای نریشن اصلی */
  voiceover?: VoiceoverConfig;
  /** تنظیمات موسیقی پس‌زمینه (به صورت پیش‌فرض بسیار ملایم زیر صدای گوینده) */
  bgm?: BgmConfig;
  /** لیست افکت‌های صوتی سینک‌شده روی تایم‌لاین کل ریلز */
  sfx?: SfxCue[];
  /** ضریب کلی ولوم تمام افکت‌های صوتی (پیش‌فرض 0.9) */
  sfxMasterScale?: number;
  /** ولوم کل خروجی ریلز (۰ تا ۱) */
  masterVolume?: number;
  /** قطع سریع کل صداها برای بررسی بی‌صدای انیمیشن‌ها در استودیو */
  muted?: boolean;
  /** قطع جداگانه موسیقی پس‌زمینه (مفید برای چک کردن دقیق سینک نریشن و SFX) */
  muteBgm?: boolean;
  /** قطع جداگانه افکت‌های صوتی */
  muteSfx?: boolean;
}

export const AudioMixer: React.FC<AudioMixerProps> = ({
  voiceover,
  bgm,
  sfx,
  sfxMasterScale = 0.9,
  masterVolume = 1,
  muted = false,
  muteBgm = false,
  muteSfx = false,
}) => {
  const { durationInFrames: totalFrames } = useVideoConfig();

  const safeMaster = clamp(masterVolume, 0, 1);

  const bgmVolumeCallback = useMemo(() => {
    if (!bgm || muted || muteBgm || safeMaster <= 0) {
      return null;
    }

    const maxVolume = clamp(bgm.maxVolume ?? DEFAULT_BGM_MAX_VOLUME, 0, 1);
    const fadeInFrames = bgm.fadeInFrames ?? DEFAULT_BGM_FADE_IN;
    const fadeOutFrames = bgm.fadeOutFrames ?? DEFAULT_BGM_FADE_OUT;
    const duckWindows = bgm.duckWindows;

    return (frame: number): number => {
      return computeBgmVolumeAtFrame({
        frame,
        totalFrames,
        maxVolume,
        fadeInFrames,
        fadeOutFrames,
        duckWindows,
        masterVolume: safeMaster,
      });
    };
  }, [bgm, muted, muteBgm, safeMaster, totalFrames]);

  if (muted || safeMaster <= 0) {
    return null;
  }

  const voiceStart = Math.max(0, Math.round(voiceover?.from ?? 0));
  const voiceRemaining = totalFrames - voiceStart;
  const voiceVolume = clamp((voiceover?.volume ?? 1) * safeMaster, 0, 1);
  const voiceRate = Math.max(0.25, voiceover?.playbackRate ?? 1);

  const renderVoiceover = () => {
    if (!voiceover || voiceRemaining <= 0 || voiceVolume <= 0.001) {
      return null;
    }

    if (voiceStart === 0) {
      return (
        <Audio
          src={voiceover.src}
          playbackRate={voiceRate}
          volume={voiceVolume}
        />
      );
    }

    return (
      <Sequence
        from={voiceStart}
        durationInFrames={voiceRemaining}
        name="Audio-Voiceover"
      >
        <Audio
          src={voiceover.src}
          playbackRate={voiceRate}
          volume={voiceVolume}
        />
      </Sequence>
    );
  };

  return (
    <>
      {/* ۱. صدای اصلی نریشن */}
      {renderVoiceover()}

      {/* ۲. موسیقی پس‌زمینه با ولوم کنترل‌شده، Fade و Audio Ducking */}
      {bgm && bgmVolumeCallback ? (
        <Audio
          src={bgm.src}
          loop={bgm.loop ?? true}
          volume={bgmVolumeCallback}
        />
      ) : null}

      {/* ۳. لایه افکت‌های صوتی سینک‌شده روی تایم‌لاین */}
      {sfx && sfx.length > 0 ? (
        <SfxTrack
          cues={sfx}
          volumeScale={sfxMasterScale * safeMaster}
          muted={muteSfx}
        />
      ) : null}
    </>
  );
};