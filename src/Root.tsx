import React from 'react';
import { Composition } from 'remotion';
import { ReelBattery } from './reels/reel-battery';
import { VIDEO_CONFIG as BATTERY_VIDEO_CONFIG } from './reels/reel-battery/constants';
import { ReelCapacitiveTouch } from './reels/reel-capacitive-touch';
import { VIDEO_CONFIG as CAPACITIVE_VIDEO_CONFIG } from './reels/reel-capacitive-touch/constants';
import { ReelGPS } from './reels/reel-gps/ReelGPS';
import { VIDEO_CONFIG as GPS_VIDEO_CONFIG } from './reels/reel-gps/constants';
import { ReelWirelessCharging } from './reels/reel-wireless-charging';
import { VIDEO_CONFIG as WIRELESS_VIDEO_CONFIG } from './reels/reel-wireless-charging/constants';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id={BATTERY_VIDEO_CONFIG.id}
        component={ReelBattery}
        durationInFrames={BATTERY_VIDEO_CONFIG.durationInFrames}
        fps={BATTERY_VIDEO_CONFIG.fps}
        width={BATTERY_VIDEO_CONFIG.width}
        height={BATTERY_VIDEO_CONFIG.height}
      />
      <Composition
        id={WIRELESS_VIDEO_CONFIG.id}
        component={ReelWirelessCharging}
        durationInFrames={WIRELESS_VIDEO_CONFIG.durationInFrames}
        fps={WIRELESS_VIDEO_CONFIG.fps}
        width={WIRELESS_VIDEO_CONFIG.width}
        height={WIRELESS_VIDEO_CONFIG.height}
      />
      <Composition
        id={CAPACITIVE_VIDEO_CONFIG.id}
        component={ReelCapacitiveTouch}
        durationInFrames={CAPACITIVE_VIDEO_CONFIG.durationInFrames}
        fps={CAPACITIVE_VIDEO_CONFIG.fps}
        width={CAPACITIVE_VIDEO_CONFIG.width}
        height={CAPACITIVE_VIDEO_CONFIG.height}
      />
      <Composition
        id={GPS_VIDEO_CONFIG.id}
        component={ReelGPS}
        durationInFrames={GPS_VIDEO_CONFIG.durationInFrames}
        fps={GPS_VIDEO_CONFIG.fps}
        width={GPS_VIDEO_CONFIG.width}
        height={GPS_VIDEO_CONFIG.height}
      />
    </>
  );
};