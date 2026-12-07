import React, { useMemo } from 'react';
import { Sequence, useCurrentFrame } from 'remotion';
import {
  AudioMixer,
  CinemaEngine,
  EngineQuality,
  blendHexColors,
  clamp,
  lerp,
  smoothstep,
} from '../../engine';
import {
  AUDIO_ASSETS,
  BGM_DUCK_WINDOWS,
  CUES,
  SCENE_WINDOWS,
  SFX_CUES,
  VOICEOVER_RATE,
} from './constants';
import {
  BEAT_PALETTES,
  BeatMoodPalette,
  KURZGESAGT_COLORS,
  KURZGESAGT_WIRELESS_THEME,
} from './kurzgesagtTheme';
import { KurzgesagtStage } from './props/KurzgesagtStage';
import {
  KurzgesagtBeatTransition,
  KurzgesagtTransitionKind,
} from './props/KurzgesagtTransitions';
import { Scene1Hook } from './scenes/Scene1Hook';
import { Scene2MythCutaway } from './scenes/Scene2MythCutaway';
import { Scene3FieldRipple } from './scenes/Scene3FieldRipple';
import { Scene4Induction } from './scenes/Scene4Induction';
import { Scene5MisalignMagSafe } from './scenes/Scene5MisalignMagSafe';
import { Scene6OutroCta } from './scenes/Scene6OutroCta';

export interface ReelWirelessChargingProps {
  quality?: EngineQuality;
  showSafeZoneGuide?: boolean;
  muted?: boolean;
}

interface BeatKeyframe {
  frame: number;
  palette: BeatMoodPalette;
}

const interpolatePalette = (
  a: BeatMoodPalette,
  b: BeatMoodPalette,
  t: number
): BeatMoodPalette => {
  const k = smoothstep(0, 1, clamp(t, 0, 1));
  return {
    id: k < 0.5 ? a.id : b.id,
    bgTop: blendHexColors(a.bgTop, b.bgTop, k),
    bgMid: blendHexColors(a.bgMid, b.bgMid, k),
    bgBottom: blendHexColors(a.bgBottom, b.bgBottom, k),
    haloColor: blendHexColors(a.haloColor, b.haloColor, k),
    secondaryColor: blendHexColors(a.secondaryColor, b.secondaryColor, k),
    orbitColor: blendHexColors(a.orbitColor, b.orbitColor, k),
    haloY: lerp(a.haloY, b.haloY, k),
    heatIntensity: lerp(a.heatIntensity ?? 0, b.heatIntensity ?? 0, k),
  };
};

interface TransitionSpec {
  id: string;
  triggerFrame: number;
  durationInFrames: number;
  kind: KurzgesagtTransitionKind;
  color: string;
  secondaryColor: string;
}

const WirelessChargingTimeline: React.FC<{ muted: boolean }> = ({ muted }) => {
  const frame = useCurrentFrame();

  // نقشه ۱۴ تغییر محیط رنگی در کل ۷۳ ثانیه (هر ۴ تا ۵ ثانیه یک پالت زنده تازه)
  const beatKeyframes = useMemo<BeatKeyframe[]>(
    () => [
      { frame: 0, palette: BEAT_PALETTES.beat01Desk },
      { frame: CUES.hookNoSpark - 10, palette: BEAT_PALETTES.beat02MacroGap },
      { frame: CUES.scene2Start, palette: BEAT_PALETTES.beat03WifiMyth },
      { frame: CUES.mythScanSweep - 4, palette: BEAT_PALETTES.beat04XrayLab },
      { frame: CUES.mythXrayOpen + 20, palette: BEAT_PALETTES.beat05CopperCutaway },
      { frame: CUES.scene3Start, palette: BEAT_PALETTES.beat06AtomicWire },
      { frame: CUES.fieldFluxBloom, palette: BEAT_PALETTES.beat07MagneticSpace },
      { frame: CUES.fieldWaterMorph, palette: BEAT_PALETTES.beat08WaterPool },
      { frame: CUES.scene4Start, palette: BEAT_PALETTES.beat09InductionLab },
      { frame: CUES.inductBatteryFlow - 4, palette: BEAT_PALETTES.beat10CircuitHighway },
      { frame: CUES.inductNoWire - 4, palette: BEAT_PALETTES.beat11PureAirGap },
      { frame: CUES.scene5Start, palette: BEAT_PALETTES.beat12DriftOrange },
      { frame: CUES.misalignHeatPeak - 10, palette: BEAT_PALETTES.beat13ThermalHeat },
      { frame: CUES.magsafeReveal - 4, palette: BEAT_PALETTES.beat14MagSafeMint },
      { frame: CUES.scene6Start, palette: BEAT_PALETTES.beat14OutroCosmic },
    ],
    []
  );

  // محاسبه پالت لحظه‌ای با ترنزیشن رنگی نرم ۱۰ فریمی روی هر مرز پلان
  const activePalette = useMemo(() => {
    const blendWindow = 14;
    let current = beatKeyframes[0].palette;
    for (let i = 1; i < beatKeyframes.length; i++) {
      const kf = beatKeyframes[i];
      if (frame < kf.frame - blendWindow / 2) {
        break;
      }
      if (frame >= kf.frame + blendWindow / 2) {
        current = kf.palette;
      } else {
        const t = (frame - (kf.frame - blendWindow / 2)) / blendWindow;
        current = interpolatePalette(current, kf.palette, t);
        break;
      }
    }
    return current;
  }, [frame, beatKeyframes]);

  // ترنزیشن‌های خلاقانه Kurzgesagt روی تمام کات‌های ۴ تا ۵ ثانیه‌ای
  const transitions = useMemo<TransitionSpec[]>(
    () => [
      {
        id: 'tr-01-zoom-gap',
        triggerFrame: CUES.hookNoSpark - 16,
        durationInFrames: 16,
        kind: 'zoom-in',
        color: KURZGESAGT_COLORS.coral,
        secondaryColor: KURZGESAGT_COLORS.gold,
      },
      {
        id: 'tr-02-iris-wifi',
        triggerFrame: CUES.scene2Start - 6,
        durationInFrames: 18,
        kind: 'iris',
        color: KURZGESAGT_COLORS.purple,
        secondaryColor: KURZGESAGT_COLORS.magenta,
      },
      {
        id: 'tr-03-laser-xray',
        triggerFrame: CUES.mythScanSweep - 6,
        durationInFrames: 18,
        kind: 'laser-wipe',
        color: KURZGESAGT_COLORS.turquoise,
        secondaryColor: KURZGESAGT_COLORS.turquoiseLight,
      },
      {
        id: 'tr-04-zoom-copper',
        triggerFrame: CUES.mythXrayOpen + 14,
        durationInFrames: 16,
        kind: 'zoom-in',
        color: KURZGESAGT_COLORS.copperMain,
        secondaryColor: KURZGESAGT_COLORS.goldLight,
      },
      {
        id: 'tr-05-zoom-atomic',
        triggerFrame: CUES.scene3Start - 6,
        durationInFrames: 18,
        kind: 'zoom-in',
        color: KURZGESAGT_COLORS.copperMain,
        secondaryColor: KURZGESAGT_COLORS.gold,
      },
      {
        id: 'tr-06-iris-field',
        triggerFrame: CUES.fieldFluxBloom - 6,
        durationInFrames: 16,
        kind: 'iris',
        color: KURZGESAGT_COLORS.turquoise,
        secondaryColor: KURZGESAGT_COLORS.gold,
      },
      {
        id: 'tr-07-ripple-pool',
        triggerFrame: CUES.fieldWaterMorph - 6,
        durationInFrames: 20,
        kind: 'ripple-morph',
        color: KURZGESAGT_COLORS.waterSurface,
        secondaryColor: KURZGESAGT_COLORS.waterHighlight,
      },
      {
        id: 'tr-08-slash-induct',
        triggerFrame: CUES.scene4Start - 6,
        durationInFrames: 16,
        kind: 'diagonal-slash',
        color: KURZGESAGT_COLORS.gold,
        secondaryColor: KURZGESAGT_COLORS.turquoise,
      },
      {
        id: 'tr-09-zoom-pcb',
        triggerFrame: CUES.inductBatteryFlow - 10,
        durationInFrames: 16,
        kind: 'zoom-in',
        color: KURZGESAGT_COLORS.mint,
        secondaryColor: KURZGESAGT_COLORS.gold,
      },
      {
        id: 'tr-10-iris-airgap',
        triggerFrame: CUES.inductNoWire - 8,
        durationInFrames: 16,
        kind: 'iris',
        color: KURZGESAGT_COLORS.turquoise,
        secondaryColor: KURZGESAGT_COLORS.mintLight,
      },
      {
        id: 'tr-11-slash-drift',
        triggerFrame: CUES.scene5Start - 6,
        durationInFrames: 16,
        kind: 'diagonal-slash',
        color: KURZGESAGT_COLORS.heatOrange,
        secondaryColor: KURZGESAGT_COLORS.heatYellow,
      },
      {
        id: 'tr-12-thermal-heat',
        triggerFrame: CUES.misalignHeatPeak - 14,
        durationInFrames: 18,
        kind: 'thermal-pulse',
        color: KURZGESAGT_COLORS.heatRed,
        secondaryColor: KURZGESAGT_COLORS.heatYellow,
      },
      {
        id: 'tr-13-iris-magsafe',
        triggerFrame: CUES.magsafeReveal - 8,
        durationInFrames: 18,
        kind: 'iris',
        color: KURZGESAGT_COLORS.turquoise,
        secondaryColor: KURZGESAGT_COLORS.mintLight,
      },
      {
        id: 'tr-14-starburst-outro',
        triggerFrame: CUES.scene6Start - 7,
        durationInFrames: 20,
        kind: 'starburst',
        color: KURZGESAGT_COLORS.turquoise,
        secondaryColor: KURZGESAGT_COLORS.gold,
      },
    ],
    []
  );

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
      {/* ۱. صحنه چنددنیایی Kurzgesagt با تغییر رنگ پس‌زمینه هر ۴ تا ۵ ثانیه */}
      <KurzgesagtStage palette={activePalette} />

      {/* ۲. میکسر مرکزی صدا (بدون تغییر در نریشن، موسیقی و SFX) */}
      <AudioMixer
        voiceover={voiceoverConfig}
        bgm={bgmConfig}
        sfx={SFX_CUES}
        sfxMasterScale={0.9}
        muted={muted}
      />

      {/* ۳. پلان‌های ۱ و ۲: میز کار شبانه -> زوم ماکرو شکاف هوا (0:00 - 0:10) */}
      <Sequence
        from={SCENE_WINDOWS.scene1Hook.from}
        durationInFrames={SCENE_WINDOWS.scene1Hook.duration}
        name="01-02-NightDeskAndMacroGap"
      >
        <Scene1Hook />
      </Sequence>

      {/* ۴. پلان‌های ۳، ۴ و ۵: اتاق وای‌فای -> اسکن X-Ray -> دو حلقه مس (0:10 - 0:22) */}
      <Sequence
        from={SCENE_WINDOWS.scene2MythCutaway.from}
        durationInFrames={SCENE_WINDOWS.scene2MythCutaway.duration}
        name="03-05-WifiMythXrayAndCoils"
      >
        <Scene2MythCutaway />
      </Sequence>

      {/* ۵. پلان‌های ۶، ۷ و ۸: دنیای اتمی مس -> اتاقک میدان -> استخر آب (0:22 - 0:32) */}
      <Sequence
        from={SCENE_WINDOWS.scene3FieldRipple.from}
        durationInFrames={SCENE_WINDOWS.scene3FieldRipple.duration}
        name="06-08-AtomicWireFieldAndPool"
      >
        <Scene3FieldRipple />
      </Sequence>

      {/* ۶. پلان‌های ۹، ۱۰ و ۱۱: آزمایشگاه القا -> بزرگراه PCB -> ماکرو شکاف ۰ سیم (0:32 - 0:43) */}
      <Sequence
        from={SCENE_WINDOWS.scene4Induction.from}
        durationInFrames={SCENE_WINDOWS.scene4Induction.duration}
        name="09-11-InductionCircuitAndGap"
      >
        <Scene4Induction />
      </Sequence>

      {/* ۷. پلان‌های ۱۲، ۱۳ و ۱۴الف: انحراف -> دوربین حرارتی -> قفل مگ‌سیف (0:43 - 1:00) */}
      <Sequence
        from={SCENE_WINDOWS.scene5MisalignMagSafe.from}
        durationInFrames={SCENE_WINDOWS.scene5MisalignMagSafe.duration}
        name="12-14a-DriftThermalAndMagSafe"
      >
        <Scene5MisalignMagSafe />
      </Sequence>

      {/* ۸. پلان ۱۴ب: فینال کیهانی و CTA دوگزینه‌ای (1:00 - 1:13) */}
      <Sequence
        from={SCENE_WINDOWS.scene6OutroCta.from}
        durationInFrames={SCENE_WINDOWS.scene6OutroCta.duration}
        name="14b-CosmicOutroCTA"
      >
        <Scene6OutroCta />
      </Sequence>

      {/* ۹. ۱۴ ترنزیشن خلاقانه Kurzgesagt روی مرز تغییر هر پلان */}
      {transitions.map((tr) => (
        <KurzgesagtBeatTransition
          key={tr.id}
          triggerFrame={tr.triggerFrame}
          durationInFrames={tr.durationInFrames}
          kind={tr.kind}
          color={tr.color}
          secondaryColor={tr.secondaryColor}
        />
      ))}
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
      theme={KURZGESAGT_WIRELESS_THEME}
      quality={quality}
      safeZonePreset="instagram-reels"
      showSafeZoneGuide={showSafeZoneGuide}
    >
      <WirelessChargingTimeline muted={muted} />
    </CinemaEngine>
  );
};
