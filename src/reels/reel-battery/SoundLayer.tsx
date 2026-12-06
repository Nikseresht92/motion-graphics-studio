import React from 'react';
import { Audio, Sequence, interpolate } from 'remotion';
import { BGM, SFX } from '../../assets/audio';
import { TIMING, VIDEO_CONFIG } from './constants';

// ولوم کلی لایه‌های صوتی (برای تنظیم سریع در یک جا)
const VOLUMES = {
  bgm: 0.11,     // موزیک پس‌زمینه خیلی ملایم زیر صدای نریشن
  whoosh: 0.28,  // ترنزیشن بین صحنه‌ها
  pop: 0.34,     // ورود کارت‌ها و برچسب‌ها
  popSoft: 0.24, // ورود گزینه‌های فرعی
  alert: 0.32,   // ترمز ۸۰٪ و اوج داغ شدن باتری
  ding: 0.34,    // تکمیل ۸۰٪، ۱۰۰٪ و سپر سلامت
};

interface SfxCue {
  id: string;
  src: string;
  from: number;
  volume: number;
  duration?: number;
}

// جدول دقیق پخش افکت‌ها هماهنگ با تایم‌کدهای ۱:۴۰
const SFX_CUES: SfxCue[] = [
  // --- صحنه ۱: قلاب ---
  { id: 's1-brake', src: SFX.alert, from: TIMING.scene1Hook.from + 150, volume: VOLUMES.alert },
  { id: 's1-compare', src: SFX.pop, from: TIMING.scene1Hook.from + 270, volume: VOLUMES.pop },

  // --- صحنه ۲: مثال پارکینگ ---
  { id: 's2-enter', src: SFX.whoosh, from: TIMING.scene2Analogy.from, volume: VOLUMES.whoosh },
  { id: 's2-myth1', src: SFX.pop, from: TIMING.scene2Analogy.from + 55, volume: VOLUMES.popSoft },
  { id: 's2-myth2', src: SFX.pop, from: TIMING.scene2Analogy.from + 105, volume: VOLUMES.popSoft },
  { id: 's2-morph', src: SFX.whoosh, from: TIMING.scene2Analogy.from + 210, volume: VOLUMES.whoosh },
  { id: 's2-power-card', src: SFX.pop, from: TIMING.scene2Analogy.from + 330, volume: VOLUMES.pop },

  // --- صحنه ۳: پارکینگ خالی (۰ تا ۸۰٪) ---
  { id: 's3-enter', src: SFX.whoosh, from: TIMING.scene3EmptyLot.from, volume: VOLUMES.whoosh },
  { id: 's3-reached-80', src: SFX.ding, from: TIMING.scene3EmptyLot.from + 404, volume: VOLUMES.ding },

  // --- صحنه ۴: پارکینگ پُر (۸۰ تا ۱۰۰٪) ---
  { id: 's4-enter', src: SFX.whoosh, from: TIMING.scene4CrowdedLot.from, volume: VOLUMES.whoosh },
  { id: 's4-reached-100', src: SFX.ding, from: TIMING.scene4CrowdedLot.from + 525, volume: VOLUMES.ding },

  // --- صحنه ۵: داغ شدن و کاهش سرعت هوشمند ---
  { id: 's5-enter', src: SFX.whoosh, from: TIMING.scene5HeatReason.from, volume: VOLUMES.whoosh },
  { id: 's5-heat-peak', src: SFX.alert, from: TIMING.scene5HeatReason.from + 360, volume: VOLUMES.alert },
  { id: 's5-safe-card', src: SFX.pop, from: TIMING.scene5HeatReason.from + 395, volume: VOLUMES.pop },
  { id: 's5-shield-check', src: SFX.ding, from: TIMING.scene5HeatReason.from + 415, volume: VOLUMES.ding },

  // --- صحنه ۶: جمع‌بندی و سوال کامنت ---
  { id: 's6-enter', src: SFX.whoosh, from: TIMING.scene6Outro.from, volume: VOLUMES.whoosh },
  { id: 's6-shield', src: SFX.ding, from: TIMING.scene6Outro.from + 72, volume: VOLUMES.ding },
  { id: 's6-benefit1', src: SFX.pop, from: TIMING.scene6Outro.from + 90, volume: VOLUMES.popSoft },
  { id: 's6-benefit2', src: SFX.pop, from: TIMING.scene6Outro.from + 132, volume: VOLUMES.popSoft },
  { id: 's6-cta-card', src: SFX.pop, from: TIMING.scene6Outro.from + 210, volume: VOLUMES.pop },
  { id: 's6-option-100', src: SFX.pop, from: TIMING.scene6Outro.from + 238, volume: VOLUMES.popSoft },
  { id: 's6-option-80', src: SFX.pop, from: TIMING.scene6Outro.from + 272, volume: VOLUMES.popSoft },
];

export const SoundLayer: React.FC = () => {
  const totalFrames = VIDEO_CONFIG.durationInFrames;

  return (
    <>
      {/* موزیک پس‌زمینه با فید نرم ۱ ثانیه‌ای در شروع و ۲ ثانیه‌ای در پایان */}
      <Audio
        src={BGM.curiousCircuits}
        loop
        volume={(f) =>
          interpolate(
            f,
            [0, 30, totalFrames - 60, totalFrames],
            [0, VOLUMES.bgm, VOLUMES.bgm, 0],
            {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }
          )
        }
      />

      {/* افکت‌های صوتی کوتاه هماهنگ با انیمیشن‌ها */}
      {SFX_CUES.map((cue) => (
        <Sequence
          key={cue.id}
          from={cue.from}
          durationInFrames={cue.duration ?? 60}
          name={`sfx-${cue.id}`}
        >
          <Audio src={cue.src} volume={cue.volume} />
        </Sequence>
      ))}
    </>
  );
};