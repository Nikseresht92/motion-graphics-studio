import React, { useMemo } from 'react';
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  CameraRig,
  MOTION_SPRINGS,
  clamp,
  lerp,
  sceneEnvelope,
  smoothstep,
} from '../../../engine';
import {
  REEL_COPY,
  SCENE_OFFSETS,
  SCENE_OVERLAP_FRAMES,
  SCENE_WINDOWS,
} from '../constants';
import { KURZGESAGT_COLORS } from '../kurzgesagtTheme';
import { ElectronBuddy } from '../props/KurzgesagtCharacters';
import {
  DeskNightEnvironment,
  KurzgesagtSharedDefs,
} from '../props/KurzgesagtEnvironments';
import {
  KurzgesagtCalloutPlate,
  KurzgesagtTitleBanner,
} from '../props/KurzgesagtTypography';
import {
  KurzgesagtSmartphone,
  KurzgesagtWirelessPad,
} from '../props/KurzgesagtWirelessProps';

const fullSvgStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  pointerEvents: 'none',
};

/**
 * پلان ۱ و ۲ (0:00 تا 0:10):
 * - پلان ۱ (0:00 – 0:04.1): میز کار شبانه دنج با چراغ مطالعه روشن، پنجره ماه‌دار،
 *   گلدان کاکتوس و فرود نرم گوشی روی پد شارژر بی‌سیم.
 * - پلان ۲ (0:04.1 – 0:10.0): کات ماکرو به شکاف هوای بین گوشی و پد!
 *   ابطال قاطع جرقه برق با مهر قرمز ✕ و سپس زوم با ذره‌بین علامت سوال Kurzgesagt.
 */
export const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duration = SCENE_WINDOWS.scene1Hook.duration;
  const { padContact, voiceStart, noSpark, question } = SCENE_OFFSETS.scene1;

  const beat2Cut = noSpark - 10;
  const inBeat2 = frame >= beat2Cut;

  const env = sceneEnvelope(frame, duration, 6, SCENE_OVERLAP_FRAMES);

  // انیمیشن‌های پلان ۱ (میز کار شبانه)
  const padEnter = spring({ frame, fps, config: MOTION_SPRINGS.pop });
  const phoneDrop = spring({
    frame: Math.max(0, frame - 10),
    fps,
    config: { damping: 14, stiffness: 115, mass: 1.05 },
  });
  const contactP = clamp((frame - padContact) / 34, 0, 1);
  const contactRingAlpha =
    frame >= padContact ? Math.sin(contactP * Math.PI) * 0.92 : 0;

  const padYBeat1 = lerp(1240, 1120, clamp(padEnter, 0, 1));
  const phoneYBeat1 =
    lerp(610, 995, clamp(phoneDrop, 0, 1)) + Math.sin(frame * 0.1) * 4;

  // انیمیشن‌های پلان ۲ (کلوزآپ ماکروی شکاف هوا)
  const beat2Enter = inBeat2
    ? spring({ frame: frame - beat2Cut, fps, config: MOTION_SPRINGS.pop })
    : 0;
  const sparkBustSpring =
    frame >= noSpark
      ? spring({ frame: frame - noSpark, fps, config: MOTION_SPRINGS.pop })
      : 0;
  const sparkFadeOut =
    1 - smoothstep(0, 1, clamp((frame - (question - 6)) / 14, 0, 1));

  const questionPop =
    frame >= question + 4
      ? spring({
          frame: frame - (question + 4),
          fps,
          config: MOTION_SPRINGS.pop,
        })
      : 0;
  const magnifierSweep =
    frame >= question
      ? Math.sin((frame - question) * 0.08) * 18
      : 0;

  const cameraKeyframes = useMemo(
    () => [
      { frame: 0, zoom: 0.96, panY: 16 },
      { frame: padContact, zoom: 1.0, panY: 0, easing: 'easeOut' as const },
      { frame: beat2Cut - 4, zoom: 1.14, panY: -22, easing: 'easeIn' as const },
      { frame: beat2Cut, zoom: 0.98, panY: 0 },
      { frame: question + 12, zoom: 1.04, panY: -8, easing: 'easeOut' as const },
      { frame: duration, zoom: 1.06, panY: -12 },
    ],
    [padContact, beat2Cut, question, duration]
  );

  const cameraImpacts = useMemo(
    () => [
      { frame: padContact, intensity: 0.36, duration: 10 },
      { frame: noSpark, intensity: 0.62, duration: 14 },
    ],
    [padContact, noSpark]
  );

  const rootStyle: React.CSSProperties = { opacity: env };

  return (
    <AbsoluteFill style={rootStyle}>
      <CameraRig
        keyframes={cameraKeyframes}
        impacts={cameraImpacts}
        handheld={0.14}
        handheldSeed={201}
      >
        <AbsoluteFill>
          <svg viewBox="0 0 1080 1920" style={fullSvgStyle}>
            <KurzgesagtSharedDefs prefix="kz" />

            {/* ================= پلان ۱: میز کار شبانه دنج ================= */}
            {!inBeat2 ? (
              <g>
                <DeskNightEnvironment opacity={1} />

                <KurzgesagtWirelessPad
                  cx={525}
                  cy={padYBeat1}
                  scale={1.06}
                  glow={frame >= padContact ? 1 : 0.45}
                  cablePhase={frame}
                  showCable
                  opacity={clamp(padEnter * 1.2, 0, 1)}
                />

                {contactRingAlpha > 0.01 ? (
                  <ellipse
                    cx={525}
                    cy={padYBeat1 - 4}
                    rx={lerp(130, 310, contactP)}
                    ry={lerp(36, 94, contactP)}
                    fill="none"
                    stroke={KURZGESAGT_COLORS.turquoiseLight}
                    strokeWidth={lerp(10, 2.5, contactP)}
                    opacity={contactRingAlpha}
                  />
                ) : null}

                <KurzgesagtSmartphone
                  cx={525}
                  cy={phoneYBeat1}
                  scale={1.06}
                  pose="tilted"
                  charging={frame >= padContact}
                  coilPhase={frame * 0.12}
                  opacity={clamp(phoneDrop * 1.3, 0, 1)}
                />

                {/* یک الکترون کوچک که روی میز کنجکاوانه به گوشی نگاه می‌کند */}
                <ElectronBuddy
                  x={290}
                  y={1048}
                  radius={26}
                  mood={frame >= padContact ? 'excited' : 'happy'}
                  color={KURZGESAGT_COLORS.gold}
                  opacity={clamp(padEnter, 0, 1)}
                />
              </g>
            ) : (
              /* ================= پلان ۲: کلوزآپ ماکروی شکاف هوا ================= */
              <g opacity={clamp(beat2Enter * 1.2, 0, 1)}>
                {/* خطوط مقیاس ماکرو در پس‌زمینه */}
                <g opacity={0.22} stroke={KURZGESAGT_COLORS.purpleLight} strokeWidth={2.5}>
                  <line x1={120} y1={935} x2={960} y2={935} strokeDasharray="12 14" />
                  <circle cx={520} cy={935} r={280} fill="none" strokeDasharray="14 14" />
                </g>

                {/* برش ماکروی ضخیم لبه پایینی گوشی در بالا (y: 625..735) */}
                <g transform={`translate(520 ${lerp(560, 675, clamp(beat2Enter, 0, 1)).toFixed(1)})`}>
                  <rect
                    x={-355}
                    y={-52}
                    width={710}
                    height={108}
                    rx={36}
                    fill={KURZGESAGT_COLORS.phoneBodyDark}
                    transform="translate(0 12)"
                  />
                  <rect
                    x={-355}
                    y={-52}
                    width={710}
                    height={104}
                    rx={36}
                    fill={KURZGESAGT_COLORS.phoneBody}
                    stroke={KURZGESAGT_COLORS.phoneRim}
                    strokeWidth={5.5}
                  />
                  {/* نوار درخشش شیشه پشتی گوشی */}
                  <rect x={-315} y={-34} width={630} height={24} rx={12} fill="#FFFFFF" opacity={0.11} />
                  {/* لبه پایین گوشی */}
                  <rect x={-120} y={24} width={240} height={14} rx={7} fill={KURZGESAGT_COLORS.turquoise} opacity={0.8} />
                </g>

                {/* برش ماکروی ضخیم لبه بالایی پد شارژر در پایین (y: 1125..1245) */}
                <g transform={`translate(520 ${lerp(1300, 1185, clamp(beat2Enter, 0, 1)).toFixed(1)})`}>
                  <rect
                    x={-375}
                    y={-50}
                    width={750}
                    height={118}
                    rx={38}
                    fill={KURZGESAGT_COLORS.plateShadow}
                    transform="translate(0 14)"
                  />
                  <rect
                    x={-375}
                    y={-50}
                    width={750}
                    height={110}
                    rx={38}
                    fill={KURZGESAGT_COLORS.padTop}
                    stroke={KURZGESAGT_COLORS.padRim}
                    strokeWidth={5.5}
                  />
                  <rect x={-330} y={-34} width={660} height={22} rx={11} fill={KURZGESAGT_COLORS.turquoise} opacity={0.65} />
                  <rect x={-330} y={14} width={660} height={26} rx={12} fill={KURZGESAGT_COLORS.padDark} opacity={0.7} />
                </g>

                {/* هاله‌ی مرموز وسط شکاف هوا */}
                <ellipse
                  cx={520}
                  cy={932}
                  rx={240 + Math.sin(frame * 0.14) * 16}
                  ry={72}
                  fill={KURZGESAGT_COLORS.turquoise}
                  opacity={0.15}
                />

                {/* جرقه‌های برق کارتونی که سعی می‌کنند بپرند و با مهر قرمز ✕ متوقف می‌شوند */}
                {sparkFadeOut > 0.02 ? (
                  <g transform="translate(520 932)" opacity={sparkFadeOut}>
                    <path
                      d="M -145 148 L -88 32 L -118 32 L -56 -120"
                      fill="none"
                      stroke={KURZGESAGT_COLORS.goldLight}
                      strokeWidth={12}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M 10 156 L -22 18 L 22 18 L -14 -138"
                      fill="none"
                      stroke={KURZGESAGT_COLORS.coralLight}
                      strokeWidth={14}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M 155 148 L 96 30 L 128 30 L 68 -122"
                      fill="none"
                      stroke={KURZGESAGT_COLORS.goldLight}
                      strokeWidth={12}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />

                    <ElectronBuddy
                      x={215}
                      y={-12}
                      radius={34}
                      mood="dizzy"
                      color={KURZGESAGT_COLORS.coral}
                      opacity={clamp(sparkBustSpring, 0, 1)}
                    />

                    {sparkBustSpring > 0.02 ? (
                      <g
                        transform={`scale(${lerp(1.55, 1, clamp(sparkBustSpring, 0, 1)).toFixed(3)})`}
                        opacity={clamp(sparkBustSpring, 0, 1)}
                      >
                        <circle cx={0} cy={8} r={86} fill={KURZGESAGT_COLORS.plateShadow} opacity={0.8} />
                        <circle
                          cx={0}
                          cy={0}
                          r={84}
                          fill={KURZGESAGT_COLORS.plateBg}
                          stroke={KURZGESAGT_COLORS.coral}
                          strokeWidth={12}
                        />
                        <line x1={-36} y1={-36} x2={36} y2={36} stroke={KURZGESAGT_COLORS.coral} strokeWidth={15} strokeLinecap="round" />
                        <line x1={36} y1={-36} x2={-36} y2={36} stroke={KURZGESAGT_COLORS.coral} strokeWidth={15} strokeLinecap="round" />
                      </g>
                    ) : null}
                  </g>
                ) : null}

                {/* ذره‌بین بزرگ علمی Kurzgesagt با علامت سوال وسط شکاف هوا */}
                {questionPop > 0.02 ? (
                  <g
                    transform={`translate(${(520 + magnifierSweep).toFixed(1)} 932) scale(${clamp(questionPop, 0, 1.08).toFixed(3)})`}
                  >
                    {/* دسته ذره‌بین */}
                    <line
                      x1={66}
                      y1={66}
                      x2={145}
                      y2={145}
                      stroke={KURZGESAGT_COLORS.inkDark}
                      strokeWidth={30}
                      strokeLinecap="round"
                    />
                    <line
                      x1={66}
                      y1={66}
                      x2={145}
                      y2={145}
                      stroke={KURZGESAGT_COLORS.gold}
                      strokeWidth={18}
                      strokeLinecap="round"
                    />
                    {/* لنز ذره‌بین */}
                    <circle cx={0} cy={8} r={92} fill={KURZGESAGT_COLORS.plateShadow} opacity={0.75} />
                    <circle
                      cx={0}
                      cy={0}
                      r={90}
                      fill={KURZGESAGT_COLORS.plateBg}
                      stroke={KURZGESAGT_COLORS.gold}
                      strokeWidth={10}
                    />
                    <circle
                      cx={0}
                      cy={0}
                      r={74}
                      fill={KURZGESAGT_COLORS.turquoise}
                      opacity={0.18}
                    />
                    {/* انعکاس شیشه لنز */}
                    <path
                      d="M -46 -32 A 54 54 0 0 1 12 -52"
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth={7}
                      strokeLinecap="round"
                      opacity={0.55}
                    />
                    <text
                      x={0}
                      y={30}
                      textAnchor="middle"
                      fill={KURZGESAGT_COLORS.textGold}
                      fontSize={92}
                      fontWeight={900}
                      fontFamily="Vazirmatn, sans-serif"
                    >
                      ؟
                    </text>
                  </g>
                ) : null}

                {/* دو الکترون کنجکاو کنار شکاف */}
                <ElectronBuddy
                  x={208}
                  y={930}
                  radius={34 * clamp(questionPop, 0, 1)}
                  mood="happy"
                  color={KURZGESAGT_COLORS.gold}
                  phaseOffset={0.6}
                  opacity={clamp(questionPop, 0, 1)}
                />
                <ElectronBuddy
                  x={830}
                  y={920}
                  radius={32 * clamp(questionPop, 0, 1)}
                  mood="excited"
                  color={KURZGESAGT_COLORS.turquoise}
                  phaseOffset={2.2}
                  opacity={clamp(questionPop, 0, 1)}
                />
              </g>
            )}
          </svg>
        </AbsoluteFill>
      </CameraRig>

      {/* تیتر اصلی پرکنتراست بالای سکانس ۱ */}
      <KurzgesagtTitleBanner
        eyebrow={REEL_COPY.scene1.eyebrow}
        text={REEL_COPY.scene1.title}
        subtitle={REEL_COPY.scene1.subtitle}
        accentColor={KURZGESAGT_COLORS.textGold}
        fontSize={56}
        startFrame={Math.max(4, voiceStart - 8)}
      />

      {/* کال‌اوت پایین در پلان ۲ */}
      <KurzgesagtCalloutPlate
        value="شکافِ هوا · ۰ سیم"
        unit="هیچ جرقه‌ای نمی‌پره؛ پس انرژی چطوری رد می‌شه؟"
        accentColor={KURZGESAGT_COLORS.textCyan}
        valueSize={46}
        startFrame={question - 8}
      />
    </AbsoluteFill>
  );
};
