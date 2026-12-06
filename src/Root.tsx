import React from 'react';
import { Composition } from 'remotion';
import { ReelGPS } from './reels/reel-gps/ReelGPS';
import { VIDEO_CONFIG as GPS_VIDEO_CONFIG } from './reels/reel-gps/constants';

export const RemotionRoot: React.FC = () => {
  return (
    <>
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