import React from 'react';
import { AbsoluteFill, useCurrentFrame, interpolate } from 'remotion';

export const Reel01: React.FC = () => {
  const frame = useCurrentFrame();
  
  // انیمیشن ساده ظاهر شدن متن در ۳۰ فریم اول (۱ ثانیه)
  const opacity = interpolate(frame, [0, 30], [0, 1], {
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#111827',
        justifyContent: 'center',
        alignItems: 'center',
        // حاشیه امن (Safe Zone) برای جلوگیری از افتادن محتوا زیر آیکون‌ها و کپشن اینستاگرام
        paddingTop: 220,
        paddingBottom: 350,
        paddingLeft: 80,
        paddingRight: 140,
        direction: 'rtl',
        fontFamily: 'sans-serif',
      }}
    >
      <div style={{ opacity, color: 'white', fontSize: 64, fontWeight: 'bold', textAlign: 'center' }}>
        ریلز شماره ۱ آماده است!
      </div>
    </AbsoluteFill>
  );
};