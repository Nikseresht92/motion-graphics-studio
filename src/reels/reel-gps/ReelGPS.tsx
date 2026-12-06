import '@fontsource/vazirmatn/400.css';
import '@fontsource/vazirmatn/500.css';
import '@fontsource/vazirmatn/600.css';
import '@fontsource/vazirmatn/700.css';
import '@fontsource/vazirmatn/800.css';
import '@fontsource/vazirmatn/900.css';

import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  useCurrentFrame,
} from 'remotion';
import { BGM, SFX } from '../../assets/audio';
import {
  AUDIO_ASSETS,
  PALETTE,
  TIMING,
  TYPOGRAPHY,
  VIDEO_CONFIG,
  VOICEOVER_RATE,
} from './constants';
import { CinematicCanvas } from './CinematicCanvas';
import { Scene1Hook } from './Scene1Hook';
import { Scene2Myth } from './Scene2Myth';
import { Scene3OrbitLightning } from './Scene3OrbitLightning';
import { Scene4Trilateration } from './Scene4Trilateration';
import { Scene5MapVsCoords } from './Scene5MapVsCoords';
import { Scene6Outro } from './Scene6Outro';

const BGM_MAX_VOLUME = 0.075;
const SFX_MASTER_SCALE = 0.9;

type SfxCue = {
  id: string;
  src: string;
  from: number;
  volume: number;
};

const s1 = TIMING.scene1Hook.from;
const s2 = TIMING.scene2Myth.from;
const s3 = TIMING.scene3OrbitLightning.from;
const s3Lightning = s3 + TIMING.scene3OrbitLightning.lightningOffset;
const s4 = TIMING.scene4Trilateration.from;
const s5 = TIMING.scene5MapVsCoords.from;
const s6 = TIMING.scene6Outro.from;

const SFX_CUES: SfxCue[] = [
  // صحنه ۱
  { id: 's1-airplane', src: SFX.pop, from: s1 + 46, volume: 0.2 },
  { id: 's1-offline', src: SFX.alert, from: s1 + 96, volume: 0.14 },
  { id: 's1-how', src: SFX.whoosh, from: s1 + 252, volume: 0.24 },

  // صحنه ۲
  { id: 's2-in', src: SFX.whoosh, from: s2, volume: 0.16 },
  { id: 's2-bust', src: SFX.alert, from: s2 + 152, volume: 0.2 },
  { id: 's2-truth-beam', src: SFX.whoosh, from: s2 + 198, volume: 0.18 },
  { id: 's2-truth-lock', src: SFX.ding, from: s2 + 208, volume: 0.16 },

  // صحنه ۳
  { id: 's3-in', src: SFX.whoosh, from: s3, volume: 0.16 },
  { id: 's3-clock', src: SFX.pop, from: s3 + 155, volume: 0.18 },
  { id: 's3-dive', src: SFX.whoosh, from: s3Lightning - 6, volume: 0.22 },
  { id: 's3-bolt', src: SFX.alert, from: s3Lightning + 24, volume: 0.22 },
  { id: 's3-dist', src: SFX.ding, from: s3Lightning + 160, volume: 0.2 },

  // صحنه ۴
  { id: 's4-sat1', src: SFX.pop, from: s4 + 4, volume: 0.18 },
  {
    id: 's4-sat2',
    src: SFX.pop,
    from: s4 + TIMING.scene4Trilateration.sat2Offset,
    volume: 0.2,
  },
  {
    id: 's4-sat3',
    src: SFX.pop,
    from: s4 + TIMING.scene4Trilateration.sat3Offset,
    volume: 0.2,
  },
  {
    id: 's4-lock',
    src: SFX.ding,
    from: s4 + TIMING.scene4Trilateration.sat3Offset + 34,
    volume: 0.24,
  },
  {
    id: 's4-sat4',
    src: SFX.pop,
    from: s4 + TIMING.scene4Trilateration.sat4Offset,
    volume: 0.18,
  },
  {
    id: 's4-precision',
    src: SFX.ding,
    from: s4 + TIMING.scene4Trilateration.sat4Offset + 38,
    volume: 0.22,
  },

  // صحنه ۵
  { id: 's5-in', src: SFX.whoosh, from: s5, volume: 0.16 },
  { id: 's5-map-layer', src: SFX.whoosh, from: s5 + 195, volume: 0.18 },
  { id: 's5-snap', src: SFX.whoosh, from: s5 + 345, volume: 0.16 },
  { id: 's5-offline-ok', src: SFX.ding, from: s5 + 361, volume: 0.22 },

  // صحنه ۶
  { id: 's6-outro-in', src: SFX.whoosh, from: s6, volume: 0.18 },
  { id: 's6-hero-ding', src: SFX.ding, from: s6 + 36, volume: 0.2 },
];

const containerStyle: React.CSSProperties = {
  backgroundColor: PALETTE.bgDeepest,
  fontFamily: TYPOGRAPHY.fontFamily,
};

const getBgmVolume = (f: number): number => {
  const totalFrames = VIDEO_CONFIG.durationInFrames;
  const fadeIn = interpolate(f, [0, 30], [0, BGM_MAX_VOLUME], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const fadeOut = interpolate(
    f,
    [Math.max(0, totalFrames - 50), totalFrames],
    [BGM_MAX_VOLUME, 0],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );
  return Math.min(fadeIn, fadeOut);
};

export const ReelGPS: React.FC = () => {
  const frame = useCurrentFrame();
  const totalFrames = VIDEO_CONFIG.durationInFrames;

  let accentColor: string = PALETTE.amberGlow;
  let starOpacity = 0.6;
  let mistOpacity = 1;

  if (frame >= s6) {
    accentColor = PALETTE.amberGlow;
    starOpacity = 0.94;
    mistOpacity = 0.85;
  } else if (frame >= s5) {
    accentColor = PALETTE.gpsBlue;
    starOpacity = 0.35;
    mistOpacity = 0.9;
  } else if (frame >= s4) {
    accentColor = PALETTE.tealAccent;
    starOpacity = 0.48;
    mistOpacity = 0.85;
  } else if (frame >= s3) {
    const inLightning = frame >= s3Lightning;
    accentColor = inLightning ? PALETTE.goldLight : PALETTE.amberGlow;
    starOpacity = inLightning ? 0.35 : 0.9;
    mistOpacity = 0.95;
  } else if (frame >= s2) {
    const inTruthPhase = frame >= s2 + 198;
    accentColor = inTruthPhase ? PALETTE.amberGlow : PALETTE.coralAlert;
    starOpacity = 0.68;
    mistOpacity = 1;
  }

  return (
    <AbsoluteFill style={containerStyle}>
      <CinematicCanvas
        accentColor={accentColor}
        starOpacity={starOpacity}
        mistOpacity={mistOpacity}
      />

      <Audio
        src={AUDIO_ASSETS.voiceover}
        playbackRate={VOICEOVER_RATE}
        volume={1}
      />

      <Audio
        src={BGM.curiousCircuits}
        loop
        volume={getBgmVolume}
      />

      {SFX_CUES.map((cue) => {
        const remaining = totalFrames - cue.from;
        if (remaining <= 0) {
          return null;
        }
        const sfxDuration = Math.min(90, remaining);
        const sfxVolume = cue.volume * SFX_MASTER_SCALE;
        const seqName = `SFX-${cue.id}`;

        return (
          <Sequence
            key={cue.id}
            from={cue.from}
            durationInFrames={sfxDuration}
            name={seqName}
          >
            <Audio src={cue.src} volume={sfxVolume} />
          </Sequence>
        );
      })}

      <Sequence
        from={TIMING.scene1Hook.from}
        durationInFrames={TIMING.scene1Hook.duration}
        name="01-Hook"
      >
        <Scene1Hook />
      </Sequence>

      <Sequence
        from={TIMING.scene2Myth.from}
        durationInFrames={TIMING.scene2Myth.duration}
        name="02-MythVsTruth"
      >
        <Scene2Myth />
      </Sequence>

      <Sequence
        from={TIMING.scene3OrbitLightning.from}
        durationInFrames={TIMING.scene3OrbitLightning.duration}
        name="03-OrbitAndLightning"
      >
        <Scene3OrbitLightning />
      </Sequence>

      <Sequence
        from={TIMING.scene4Trilateration.from}
        durationInFrames={TIMING.scene4Trilateration.duration}
        name="04-Trilateration"
      >
        <Scene4Trilateration />
      </Sequence>

      <Sequence
        from={TIMING.scene5MapVsCoords.from}
        durationInFrames={TIMING.scene5MapVsCoords.duration}
        name="05-MapVsCoords"
      >
        <Scene5MapVsCoords />
      </Sequence>

      <Sequence
        from={TIMING.scene6Outro.from}
        durationInFrames={TIMING.scene6Outro.duration}
        name="06-OutroCTA"
      >
        <Scene6Outro />
      </Sequence>
    </AbsoluteFill>
  );
};