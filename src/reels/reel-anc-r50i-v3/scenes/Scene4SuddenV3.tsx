import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DaylightR50iEarbudSvg } from '../components/SwissHardware';
import {
  EditorialPlate,
  SwissSafeStage,
  buildSwissWaveAreaPath,
  buildSwissWavePath,
} from '../components/SwissMotionKit';
import { ANC_THEME, KEY_FRAMES, TIMELINE, V3_PALETTE } from '../timings';

/**
 * Scene 4 (Global 690..930 -> Local 0..240): Camera Impact Jolt & Full-Viewport Sunlit Transparency
 * - 4A (0..120): Physical camera jolt shake at local 35 (global 725) when 95 dB transient rocks the seismograph stylus & VU needle
 * - 4B (120..240): Full-viewport warm golden daylight flood as stem tap flips Braun switch & opens architectural louvers
 */
export const Scene4SuddenV3: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const is4A = frame < 120;
  const local4B = Math.max(0, frame - 120);

  // --- 4A (Local 0..120) ---
  const spikeLocal = KEY_FRAMES.s4SpikeJump - TIMELINE.scene4.from; // 35
  const antiDelay = KEY_FRAMES.s4MintDelayFrames; // 8 -> local 43
  const hasSpiked = frame >= spikeLocal;
  const spikeSpring = spring({
    frame: Math.max(0, frame - spikeLocal),
    fps,
    config: { damping: 9, stiffness: 320, mass: 0.58 },
  });
  const catchupSpring = spring({
    frame: Math.max(0, frame - (spikeLocal + antiDelay)),
    fps,
    config: { damping: 14, stiffness: 200, mass: 0.8 },
  });

  // Real physical camera impact jolt on sudden call (decays cleanly over 14 frames)
  const joltDecay = hasSpiked
    ? interpolate(frame, [spikeLocal, spikeLocal + 14], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;
  const joltX = Math.sin((frame - spikeLocal) * 2.8) * 14 * joltDecay;
  const joltY = Math.cos((frame - spikeLocal) * 3.4) * 10 * joltDecay;
  const joltZoom = 1 + joltDecay * 0.045;

  const spikeEnergy = hasSpiked
    ? interpolate(frame, [spikeLocal, spikeLocal + 6, spikeLocal + 48, 120], [0, 1, 0.72, 0.45], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;
  const vuDb = Math.round(18 + spikeEnergy * 77);
  const vuAngle = interpolate(vuDb, [0, 100], [-52, 54], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const stylusTipY =
    176 +
    (hasSpiked
      ? Math.sin((frame - spikeLocal) * 0.85) * 92 * spikeEnergy
      : Math.sin(frame * 0.35) * 9);

  const buildSeismographPath = (isAnti: boolean) => {
    const pts: string[] = [];
    const totalW = 810;
    const baseY = 176;
    const spikeX = 395;
    const startX = isAnti ? spikeX + 58 : spikeX;
    const activeGain = isAnti ? catchupSpring * 0.54 : spikeSpring;

    for (let i = 0; i <= 116; i++) {
      const t = i / 116;
      const x = t * totalW;
      const dx = x - startX;
      let yOffset = Math.sin(t * 26 + frame * 0.22) * (isAnti ? -9 : 9);

      if (hasSpiked && dx > -16 && dx < 176) {
        const envelope = Math.exp(-Math.pow((dx - 24) / 38, 2));
        const burst = Math.sin(dx * 0.34) * 118 * envelope * activeGain;
        yOffset += isAnti ? -burst : burst;
      }
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${(baseY + yOffset).toFixed(1)}`);
    }
    return pts.join(' ');
  };

  // --- 4B (Local 120..240 -> local4B 0..120) ---
  const touchLocal4B = KEY_FRAMES.s4TouchRipple - TIMELINE.s4B.from; // 50
  const touchTriggered = local4B >= touchLocal4B;
  const switchSlide = spring({
    frame: Math.max(0, local4B - touchLocal4B),
    fps,
    config: { damping: 14, stiffness: 250, mass: 0.72 },
  });
  const touchRingT = touchTriggered
    ? interpolate(local4B, [touchLocal4B, touchLocal4B + 28], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;
  const louverAngle = interpolate(switchSlide, [0, 1], [0, 68]);

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      {/* Full-viewport Warm Golden Daylight Wash when Transparency Opens in 4B */}
      {!is4A && switchSlide > 0.02 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `radial-gradient(circle at 56% 48%, rgba(245, 158, 11, ${(switchSlide * 0.24).toFixed(3)}) 0%, rgba(254, 243, 199, ${(switchSlide * 0.14).toFixed(3)}) 52%, rgba(244, 240, 232, 0) 80%)`,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* ===================== PHASE 4A: SEISMOGRAPH IMPACT JOLT ===================== */}
      {is4A && (
        <SwissSafeStage
          whip="left"
          cameraZoom={joltZoom}
          cameraShiftX={joltX}
          cameraShiftY={joltY}
        >
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              paddingTop: 18,
              paddingBottom: 22,
            }}
          >
            {/* Compact Top Status + Live Peak VU Meter Side-by-Side */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div
                  style={{
                    fontSize: 48,
                    fontWeight: 900,
                    color: hasSpiked ? V3_PALETTE.vermilion : V3_PALETTE.ink,
                    lineHeight: 1.18,
                  }}
                >
                  {hasSpiked ? 'صدای ناگهانی!' : 'حالت پایدار ANC'}
                </div>
                <div
                  style={{
                    fontFamily: ANC_THEME.monoFamily,
                    fontSize: 32,
                    fontWeight: 900,
                    color: hasSpiked ? V3_PALETTE.ochre : V3_PALETTE.teal,
                    marginTop: 6,
                    direction: 'ltr',
                    textAlign: 'right',
                  }}
                >
                  {vuDb} dB
                </div>
              </div>

              {/* Compact Brass VU Impact Meter */}
              <svg width="244" height="132" viewBox="0 0 218 118">
                <rect
                  x="4"
                  y="4"
                  width="210"
                  height="110"
                  rx="16"
                  fill="#FFFDF9"
                  stroke={hasSpiked ? V3_PALETTE.vermilion : 'rgba(20,22,26,0.22)'}
                  strokeWidth="2.4"
                />
                <path d="M 32 90 A 78 78 0 0 1 136 24" fill="none" stroke={V3_PALETTE.teal} strokeWidth="7" strokeLinecap="round" />
                <path d="M 142 26 A 78 78 0 0 1 186 90" fill="none" stroke={V3_PALETTE.vermilion} strokeWidth="8" strokeLinecap="round" />
                <g transform={`translate(109, 94) rotate(${vuAngle.toFixed(1)})`}>
                  <line x1="0" y1="0" x2="0" y2="-68" stroke={V3_PALETTE.ink} strokeWidth="3.8" strokeLinecap="round" />
                </g>
                <circle cx="109" cy="94" r="8" fill={V3_PALETTE.ink} />
                <circle cx="109" cy="94" r="3" fill="#E0B84C" />
              </svg>
            </div>

            {/* Hero Seismograph Paper-Strip Recorder */}
            <EditorialPlate accent={hasSpiked ? 'vermilion' : 'ink'} style={{ padding: '22px 24px' }}>
              <svg width="810" height="356" viewBox="0 0 810 356" style={{ width: '100%', height: 'auto' }}>
                <defs>
                  <radialGradient id="v3-s4-burst-pro" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor={V3_PALETTE.vermilion} stopOpacity="0.3" />
                    <stop offset="100%" stopColor={V3_PALETTE.vermilion} stopOpacity="0" />
                  </radialGradient>
                </defs>

                <rect x="0" y="0" width="810" height="356" rx="14" fill={V3_PALETTE.paper} stroke={V3_PALETTE.hairline} />

                {Array.from({ length: 16 }).map((_, idx) => {
                  const x = idx * 54 - ((frame * 3.5) % 54);
                  if (x < 0 || x > 810) return null;
                  return <line key={idx} x1={x} y1={0} x2={x} y2={356} stroke={V3_PALETTE.gridLine} strokeWidth="1" />;
                })}

                <line x1="0" y1="176" x2="810" y2="176" stroke={V3_PALETTE.hairlineStrong} strokeDasharray="6 6" />

                {hasSpiked && (
                  <g opacity={Math.min(1, spikeSpring)}>
                    <circle cx="412" cy="176" r={34 + spikeSpring * 124} fill="url(#v3-s4-burst-pro)" />
                    <circle
                      cx="412"
                      cy="176"
                      r={24 + spikeSpring * 108}
                      fill="none"
                      stroke={V3_PALETTE.vermilion}
                      strokeWidth="2.4"
                      opacity={Math.max(0, 1 - spikeSpring * 0.72)}
                    />
                    <rect
                      x="394"
                      y="18"
                      width="60"
                      height="320"
                      rx="8"
                      fill={V3_PALETTE.ochreTint}
                      stroke={V3_PALETTE.ochre}
                      strokeWidth="1.8"
                      strokeDasharray="6 5"
                    />
                    <text x="424" y="44" textAnchor="middle" fontSize="18" fontWeight="900" fill={V3_PALETTE.ochre} fontFamily={ANC_THEME.fontFamily}>
                      تاخیر
                    </text>
                    <text x="424" y="324" textAnchor="middle" fontSize="18" fontWeight="900" fill={V3_PALETTE.vermilion} fontFamily={ANC_THEME.fontFamily}>
                      عبور
                    </text>
                  </g>
                )}

                <path d={buildSeismographPath(true)} fill="none" stroke={V3_PALETTE.teal} strokeWidth="4.6" strokeLinecap="round" opacity="0.88" />
                <path d={buildSeismographPath(false)} fill="none" stroke={hasSpiked ? V3_PALETTE.vermilion : V3_PALETTE.ochre} strokeWidth="5.8" strokeLinecap="round" />

                {/* Moving Metallic Seismograph Stylus */}
                <g>
                  <line x1="776" y1="176" x2="660" y2={stylusTipY} stroke="#353942" strokeWidth="5.5" strokeLinecap="round" />
                  <circle cx="776" cy="176" r="12" fill="#232730" stroke="#94A3B8" strokeWidth="2" />
                  <circle cx="776" cy="176" r="4.5" fill="#E0B84C" />
                  <circle cx="660" cy={stylusTipY} r="6" fill={hasSpiked ? V3_PALETTE.vermilion : V3_PALETTE.ink} />
                </g>
              </svg>
            </EditorialPlate>

            {/* Clean Color Key Strip (Zero Redundant Sentence) */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: 36, fontSize: 22, fontWeight: 900 }}>
              <span style={{ color: V3_PALETTE.vermilion }}>● صدای ناگهانی</span>
              <span style={{ color: V3_PALETTE.teal }}>● پاسخ ANC</span>
            </div>
          </div>
        </SwissSafeStage>
      )}

      {/* ===================== PHASE 4B: SUNLIT TRANSPARENCY MODE ===================== */}
      {!is4A && (
        <SwissSafeStage whip="up" cameraZoom={interpolate(switchSlide, [0, 1], [1.0, 1.04])}>
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 24,
            }}
          >
            {/* Right Column: Physical Braun Mode Toggle + Sunlit Architectural Louvers */}
            <div style={{ width: 470, display: 'flex', flexDirection: 'column', gap: 26 }}>
              {/* Mechanical Switch */}
              <div
                style={{
                  background: 'linear-gradient(180deg, #FFFFFF 0%, #EFE9DC 100%)',
                  border: `2px solid ${touchTriggered ? V3_PALETTE.ochre : V3_PALETTE.hairlineStrong}`,
                  borderRadius: 20,
                  padding: '20px 22px',
                  boxShadow: '0 16px 32px rgba(20,22,26,0.08)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 22, fontWeight: 900, marginBottom: 16 }}>
                  <span style={{ color: !touchTriggered ? V3_PALETTE.teal : V3_PALETTE.inkMuted }}>حذف نویز</span>
                  <span style={{ color: touchTriggered ? V3_PALETTE.ochre : V3_PALETTE.inkMuted }}>شفافیت محیط</span>
                </div>

                <div
                  style={{
                    position: 'relative',
                    width: '100%',
                    height: 54,
                    borderRadius: 14,
                    backgroundColor: '#DDD6C7',
                    boxShadow: 'inset 0 3px 8px rgba(20,22,26,0.16)',
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      top: 5,
                      right: interpolate(switchSlide, [0, 1], [5, 224]),
                      width: 196,
                      height: 44,
                      borderRadius: 10,
                      background: touchTriggered
                        ? `linear-gradient(180deg, #F59E0B 0%, ${V3_PALETTE.ochre} 100%)`
                        : `linear-gradient(180deg, #10B981 0%, ${V3_PALETTE.teal} 100%)`,
                      boxShadow: '0 6px 14px rgba(20, 22, 26, 0.28), inset 0 1px 0 rgba(255,255,255,0.45)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                    }}
                  >
                    {[0, 1, 2].map((r) => (
                      <div key={r} style={{ width: 2.5, height: 20, backgroundColor: 'rgba(255,255,255,0.75)', borderRadius: 2 }} />
                    ))}
                  </div>
                </div>
              </div>

              {/* Rotating Architectural Louver Window */}
              <EditorialPlate
                accent={touchTriggered ? 'ochre' : 'ink'}
                style={{
                  padding: '20px 22px',
                  background: touchTriggered
                    ? 'linear-gradient(145deg, #FFFBEB 0%, #FDE68A 100%)'
                    : 'linear-gradient(180deg, #FFFFFF 0%, #F5F1E8 100%)',
                }}
              >
                <svg width="424" height="310" viewBox="0 0 424 310" style={{ width: '100%' }}>
                  <g opacity={switchSlide * 0.6}>
                    {[0, 1, 2].map((b) => (
                      <polygon
                        key={b}
                        points={`${42 + b * 126},0 ${116 + b * 126},0 ${42 + b * 126 - 52},310 ${-32 + b * 126},310`}
                        fill="#F59E0B"
                        opacity="0.24"
                      />
                    ))}
                  </g>

                  <g opacity={switchSlide}>
                    {[82, 155, 228].map((y, idx) => (
                      <g key={idx}>
                        <path
                          d={buildSwissWaveAreaPath({
                            width: 424,
                            centerY: y,
                            amplitude: 18,
                            cycles: 3.1,
                            phase: local4B * 0.26 + idx * 1.1,
                            points: 64,
                          })}
                          fill={V3_PALETTE.ochre}
                          opacity="0.18"
                        />
                        <path
                          d={buildSwissWavePath({
                            width: 424,
                            centerY: y,
                            amplitude: 18,
                            cycles: 3.1,
                            phase: local4B * 0.26 + idx * 1.1,
                            points: 64,
                          })}
                          fill="none"
                          stroke={V3_PALETTE.ochre}
                          strokeWidth="4.5"
                          strokeLinecap="round"
                        />
                      </g>
                    ))}
                  </g>

                  {Array.from({ length: 6 }).map((_, idx) => {
                    const y = 26 + idx * 49;
                    const bladeHeight = interpolate(louverAngle, [0, 68], [38, 8]);
                    return (
                      <rect
                        key={idx}
                        x="12"
                        y={y + (38 - bladeHeight) / 2}
                        width="400"
                        height={bladeHeight}
                        rx="4"
                        fill={V3_PALETTE.hardwareDark}
                        opacity={interpolate(louverAngle, [0, 68], [0.94, 0.34])}
                      />
                    );
                  })}
                </svg>
              </EditorialPlate>
            </div>

            {/* Left Column: Enlarged Matte Earbud with Capacitive Touch Pulse */}
            <div style={{ width: 340, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <DaylightR50iEarbudSvg
                size={315}
                accentColor={V3_PALETTE.ochre}
                touchPulse={touchRingT}
                idSuffix="s4b"
              />
              <div
                style={{
                  marginTop: 14,
                  fontSize: 28,
                  fontWeight: 900,
                  color: touchTriggered ? V3_PALETTE.ochre : V3_PALETTE.ink,
                }}
              >
                {touchTriggered ? '✓ باز شد!' : 'لمس کوتاه'}
              </div>
            </div>
          </div>
        </SwissSafeStage>
      )}
    </AbsoluteFill>
  );
};
