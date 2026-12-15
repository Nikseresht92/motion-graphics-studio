import React from 'react';
import { Composition } from 'remotion';
import { ReelBattery } from './reels/reel-battery';
import { VIDEO_CONFIG as BATTERY_VIDEO_CONFIG } from './reels/reel-battery/constants';
import { ReelCapacitiveTouch } from './reels/reel-capacitive-touch';
import { VIDEO_CONFIG as CAPACITIVE_VIDEO_CONFIG } from './reels/reel-capacitive-touch/constants';
import { ReelCapacitiveTouchV2 } from './reels/reel-capacitive-touch-v2';
import { VIDEO_CONFIG as CAPACITIVE_V2_VIDEO_CONFIG } from './reels/reel-capacitive-touch-v2/timings';
import { ReelGPS } from './reels/reel-gps/ReelGPS';
import { VIDEO_CONFIG as GPS_VIDEO_CONFIG } from './reels/reel-gps/constants';
import { ReelGPSV2 } from './reels/reel-gps-v2';
import { VIDEO_CONFIG as GPS_V2_VIDEO_CONFIG } from './reels/reel-gps-v2/timings';
import { ReelWirelessCharging } from './reels/reel-wireless-charging';
import { VIDEO_CONFIG as WIRELESS_VIDEO_CONFIG } from './reels/reel-wireless-charging/constants';
import { ReelUnderseaCables } from './reels/reel-undersea-cables';
import { VIDEO_CONFIG as UNDERSEA_VIDEO_CONFIG } from './reels/reel-undersea-cables/timings';
import {
  ReelKurzgesagtTest,
  VIDEO_CONFIG as KURZGESAGT_TEST_VIDEO_CONFIG,
} from './reels/reel-kurzgesagt-test';
import { ReelChargingCable } from './reels/reel-charging-cable';
import { VIDEO_CONFIG as CHARGING_CABLE_VIDEO_CONFIG } from './reels/reel-charging-cable/timings';
import { ReelAirplaneMode } from './reels/reel-airplane-mode';
import { VIDEO_CONFIG as AIRPLANE_VIDEO_CONFIG } from './reels/reel-airplane-mode/timings';
import { ReelAirplaneModeV2 } from './reels/reel-airplane-mode-v2';
import { VIDEO_CONFIG as AIRPLANE_V2_VIDEO_CONFIG } from './reels/reel-airplane-mode-v2/timings';
import { ReelAirplaneModeV3 } from './reels/reel-airplane-mode-v3';
import { VIDEO_CONFIG as AIRPLANE_V3_VIDEO_CONFIG } from './reels/reel-airplane-mode-v3/timings';
import { ReelVoiceRecording } from './reels/reel-voice-recording';
import { VIDEO_CONFIG as VOICE_REC_VIDEO_CONFIG } from './reels/reel-voice-recording/timings';
import { ReelVoiceRecordingV2 } from './reels/reel-voice-recording-v2';
import { VIDEO_CONFIG as VOICE_REC_V2_VIDEO_CONFIG } from './reels/reel-voice-recording-v2/timings';
import { ReelBluetooth } from './reels/reel-bluetooth';
import { VIDEO_CONFIG as BLUETOOTH_VIDEO_CONFIG } from './reels/reel-bluetooth/timings';
import { ReelChargingCableV2 } from './reels/reel-charging-cable-v2';
import { VIDEO_CONFIG as CHARGING_CABLE_V2_VIDEO_CONFIG } from './reels/reel-charging-cable-v2/timings';
import { ReelAncR50i } from './reels/reel-anc-r50i';
import { VIDEO_CONFIG as ANC_R50I_VIDEO_CONFIG } from './reels/reel-anc-r50i/timings';
import { ReelAncR50iV2 } from './reels/reel-anc-r50i-v2';
import { VIDEO_CONFIG as ANC_R50I_V2_VIDEO_CONFIG } from './reels/reel-anc-r50i-v2/timings';
import { ReelAncR50iV3 } from './reels/reel-anc-r50i-v3';
import { VIDEO_CONFIG as ANC_R50I_V3_VIDEO_CONFIG } from './reels/reel-anc-r50i-v3/timings';
import { ReelAncR50iV4 } from './reels/reel-anc-r50i-v4';
import { VIDEO_CONFIG as ANC_R50I_V4_VIDEO_CONFIG } from './reels/reel-anc-r50i-v4/timings';
import { ReelAncR50iV5 } from './reels/reel-anc-r50i-v5';
import { VIDEO_CONFIG as ANC_R50I_V5_VIDEO_CONFIG } from './reels/reel-anc-r50i-v5/timings';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id={ANC_R50I_V5_VIDEO_CONFIG.id}
        component={ReelAncR50iV5}
        durationInFrames={ANC_R50I_V5_VIDEO_CONFIG.durationInFrames}
        fps={ANC_R50I_V5_VIDEO_CONFIG.fps}
        width={ANC_R50I_V5_VIDEO_CONFIG.width}
        height={ANC_R50I_V5_VIDEO_CONFIG.height}
      />
      <Composition
        id={ANC_R50I_V4_VIDEO_CONFIG.id}
        component={ReelAncR50iV4}
        durationInFrames={ANC_R50I_V4_VIDEO_CONFIG.durationInFrames}
        fps={ANC_R50I_V4_VIDEO_CONFIG.fps}
        width={ANC_R50I_V4_VIDEO_CONFIG.width}
        height={ANC_R50I_V4_VIDEO_CONFIG.height}
      />
      <Composition
        id={ANC_R50I_V3_VIDEO_CONFIG.id}
        component={ReelAncR50iV3}
        durationInFrames={ANC_R50I_V3_VIDEO_CONFIG.durationInFrames}
        fps={ANC_R50I_V3_VIDEO_CONFIG.fps}
        width={ANC_R50I_V3_VIDEO_CONFIG.width}
        height={ANC_R50I_V3_VIDEO_CONFIG.height}
      />
      <Composition
        id={ANC_R50I_V2_VIDEO_CONFIG.id}
        component={ReelAncR50iV2}
        durationInFrames={ANC_R50I_V2_VIDEO_CONFIG.durationInFrames}
        fps={ANC_R50I_V2_VIDEO_CONFIG.fps}
        width={ANC_R50I_V2_VIDEO_CONFIG.width}
        height={ANC_R50I_V2_VIDEO_CONFIG.height}
      />
      <Composition
        id={ANC_R50I_VIDEO_CONFIG.id}
        component={ReelAncR50i}
        durationInFrames={ANC_R50I_VIDEO_CONFIG.durationInFrames}
        fps={ANC_R50I_VIDEO_CONFIG.fps}
        width={ANC_R50I_VIDEO_CONFIG.width}
        height={ANC_R50I_VIDEO_CONFIG.height}
      />
      <Composition
        id={VOICE_REC_V2_VIDEO_CONFIG.id}
        component={ReelVoiceRecordingV2}
        durationInFrames={VOICE_REC_V2_VIDEO_CONFIG.durationInFrames}
        fps={VOICE_REC_V2_VIDEO_CONFIG.fps}
        width={VOICE_REC_V2_VIDEO_CONFIG.width}
        height={VOICE_REC_V2_VIDEO_CONFIG.height}
      />
      <Composition
        id={AIRPLANE_V3_VIDEO_CONFIG.id}
        component={ReelAirplaneModeV3}
        durationInFrames={AIRPLANE_V3_VIDEO_CONFIG.durationInFrames}
        fps={AIRPLANE_V3_VIDEO_CONFIG.fps}
        width={AIRPLANE_V3_VIDEO_CONFIG.width}
        height={AIRPLANE_V3_VIDEO_CONFIG.height}
      />
      <Composition
        id={VOICE_REC_VIDEO_CONFIG.id}
        component={ReelVoiceRecording}
        durationInFrames={VOICE_REC_VIDEO_CONFIG.durationInFrames}
        fps={VOICE_REC_VIDEO_CONFIG.fps}
        width={VOICE_REC_VIDEO_CONFIG.width}
        height={VOICE_REC_VIDEO_CONFIG.height}
      />
      <Composition
        id={AIRPLANE_V2_VIDEO_CONFIG.id}
        component={ReelAirplaneModeV2}
        durationInFrames={AIRPLANE_V2_VIDEO_CONFIG.durationInFrames}
        fps={AIRPLANE_V2_VIDEO_CONFIG.fps}
        width={AIRPLANE_V2_VIDEO_CONFIG.width}
        height={AIRPLANE_V2_VIDEO_CONFIG.height}
      />
      <Composition
        id={AIRPLANE_VIDEO_CONFIG.id}
        component={ReelAirplaneMode}
        durationInFrames={AIRPLANE_VIDEO_CONFIG.durationInFrames}
        fps={AIRPLANE_VIDEO_CONFIG.fps}
        width={AIRPLANE_VIDEO_CONFIG.width}
        height={AIRPLANE_VIDEO_CONFIG.height}
      />
      <Composition
        id={BLUETOOTH_VIDEO_CONFIG.id}
        component={ReelBluetooth}
        durationInFrames={BLUETOOTH_VIDEO_CONFIG.durationInFrames}
        fps={BLUETOOTH_VIDEO_CONFIG.fps}
        width={BLUETOOTH_VIDEO_CONFIG.width}
        height={BLUETOOTH_VIDEO_CONFIG.height}
      />
      <Composition
        id={CHARGING_CABLE_V2_VIDEO_CONFIG.id}
        component={ReelChargingCableV2}
        durationInFrames={CHARGING_CABLE_V2_VIDEO_CONFIG.durationInFrames}
        fps={CHARGING_CABLE_V2_VIDEO_CONFIG.fps}
        width={CHARGING_CABLE_V2_VIDEO_CONFIG.width}
        height={CHARGING_CABLE_V2_VIDEO_CONFIG.height}
      />
      <Composition
        id={CHARGING_CABLE_VIDEO_CONFIG.id}
        component={ReelChargingCable}
        durationInFrames={CHARGING_CABLE_VIDEO_CONFIG.durationInFrames}
        fps={CHARGING_CABLE_VIDEO_CONFIG.fps}
        width={CHARGING_CABLE_VIDEO_CONFIG.width}
        height={CHARGING_CABLE_VIDEO_CONFIG.height}
      />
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
        id={CAPACITIVE_V2_VIDEO_CONFIG.id}
        component={ReelCapacitiveTouchV2}
        durationInFrames={CAPACITIVE_V2_VIDEO_CONFIG.durationInFrames}
        fps={CAPACITIVE_V2_VIDEO_CONFIG.fps}
        width={CAPACITIVE_V2_VIDEO_CONFIG.width}
        height={CAPACITIVE_V2_VIDEO_CONFIG.height}
      />
      <Composition
        id={GPS_VIDEO_CONFIG.id}
        component={ReelGPS}
        durationInFrames={GPS_VIDEO_CONFIG.durationInFrames}
        fps={GPS_VIDEO_CONFIG.fps}
        width={GPS_VIDEO_CONFIG.width}
        height={GPS_VIDEO_CONFIG.height}
      />
      <Composition
        id={GPS_V2_VIDEO_CONFIG.id}
        component={ReelGPSV2}
        durationInFrames={GPS_V2_VIDEO_CONFIG.durationInFrames}
        fps={GPS_V2_VIDEO_CONFIG.fps}
        width={GPS_V2_VIDEO_CONFIG.width}
        height={GPS_V2_VIDEO_CONFIG.height}
      />
      <Composition
        id={UNDERSEA_VIDEO_CONFIG.id}
        component={ReelUnderseaCables}
        durationInFrames={UNDERSEA_VIDEO_CONFIG.durationInFrames}
        fps={UNDERSEA_VIDEO_CONFIG.fps}
        width={UNDERSEA_VIDEO_CONFIG.width}
        height={UNDERSEA_VIDEO_CONFIG.height}
      />
      <Composition
        id={KURZGESAGT_TEST_VIDEO_CONFIG.id}
        component={ReelKurzgesagtTest}
        durationInFrames={KURZGESAGT_TEST_VIDEO_CONFIG.durationInFrames}
        fps={KURZGESAGT_TEST_VIDEO_CONFIG.fps}
        width={KURZGESAGT_TEST_VIDEO_CONFIG.width}
        height={KURZGESAGT_TEST_VIDEO_CONFIG.height}
      />
    </>
  );
};