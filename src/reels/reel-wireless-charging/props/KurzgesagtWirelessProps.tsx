import React from 'react';
import { clamp, lerp, toPersianDigits } from '../../../engine';
import { KURZGESAGT_COLORS } from '../kurzgesagtTheme';

/* ============================================================================
   ۱. سیم‌پیچ مسی با گرادیان‌های چندلایه و نور لبه‌ای Kurzgesagt
   ============================================================================ */

export interface KurzgesagtCopperCoilProps {
  cx: number;
  cy: number;
  rx?: number;
  ry?: number;
  turns?: number;
  acPhase?: number;
  energy?: number;
  heatLevel?: number;
  showElectrons?: boolean;
  opacity?: number;
}

export const KurzgesagtCopperCoil: React.FC<KurzgesagtCopperCoilProps> = ({
  cx,
  cy,
  rx = 165,
  ry = 56,
  turns = 5,
  acPhase = 0,
  energy = 0.8,
  heatLevel = 0,
  showElectrons = true,
  opacity = 1,
}) => {
  if (opacity <= 0.01) {
    return null;
  }

  const h = clamp(heatLevel, 0, 1);
  const e = clamp(energy, 0, 1);

  const mainStroke =
    h > 0.35 ? KURZGESAGT_COLORS.heatOrange : KURZGESAGT_COLORS.copperMain;
  const hiStroke =
    h > 0.35 ? KURZGESAGT_COLORS.heatYellow : KURZGESAGT_COLORS.copperLight;
  const shadowStroke =
    h > 0.35 ? KURZGESAGT_COLORS.heatRed : KURZGESAGT_COLORS.copperDark;
  const electronColor =
    h > 0.45
      ? KURZGESAGT_COLORS.heatYellow
      : Math.sin(acPhase) >= 0
        ? KURZGESAGT_COLORS.turquoiseLight
        : KURZGESAGT_COLORS.goldLight;

  const rings = Array.from({ length: turns }, (_, idx) => {
    const t = turns === 1 ? 0.5 : idx / (turns - 1);
    return {
      idx,
      rx: lerp(rx * 0.4, rx, t),
      ry: lerp(ry * 0.4, ry, t),
      strokeW: lerp(9.5, 14, t),
    };
  });

  const electronCount = 10;

  return (
    <g
      transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)})`}
      opacity={opacity}
    >
      {/* هاله نوری چندپله زیر سیم‌پیچ */}
      <ellipse
        cx={0}
        cy={10}
        rx={rx * 1.24}
        ry={ry * 1.38}
        fill={h > 0.3 ? KURZGESAGT_COLORS.heatRed : KURZGESAGT_COLORS.copperMain}
        opacity={0.14 + e * 0.14 + h * 0.18}
      />
      <ellipse
        cx={0}
        cy={6}
        rx={rx * 1.12}
        ry={ry * 1.22}
        fill={h > 0.3 ? KURZGESAGT_COLORS.heatOrange : KURZGESAGT_COLORS.copperLight}
        opacity={0.1 + e * 0.12}
      />

      {/* صفحه پایه فریت عمیق با لبه نورانی */}
      <ellipse
        cx={0}
        cy={11}
        rx={rx * 1.08}
        ry={ry * 1.15}
        fill={KURZGESAGT_COLORS.plateShadow}
      />
      <ellipse
        cx={0}
        cy={6}
        rx={rx * 1.07}
        ry={ry * 1.14}
        fill={KURZGESAGT_COLORS.plateBg}
        stroke={h > 0.35 ? KURZGESAGT_COLORS.heatOrange : KURZGESAGT_COLORS.phoneRim}
        strokeWidth={3.5}
      />

      {/* دو سر سیم رابط خروجی برای جزئیات فنی واقعی */}
      <path
        d={`M ${rx * 0.85} ${ry * 0.55} Q ${rx * 1.12} ${ry * 0.72} ${rx * 1.16} ${ry * 0.4}`}
        fill="none"
        stroke={mainStroke}
        strokeWidth={8}
        strokeLinecap="round"
      />

      {/* حلقه‌های هم‌مرکز مس با سایه سخت + بدنه گرادیانی + درخشش لبه‌ای */}
      {rings.map((ring) => (
        <g key={ring.idx}>
          <ellipse
            cx={0}
            cy={4.5}
            rx={ring.rx}
            ry={ring.ry}
            fill="none"
            stroke={shadowStroke}
            strokeWidth={ring.strokeW + 2.5}
          />
          <ellipse
            cx={0}
            cy={0}
            rx={ring.rx}
            ry={ring.ry}
            fill="none"
            stroke={mainStroke}
            strokeWidth={ring.strokeW}
          />
          <ellipse
            cx={0}
            cy={-2}
            rx={ring.rx}
            ry={ring.ry}
            fill="none"
            stroke={hiStroke}
            strokeWidth={Math.max(3, ring.strokeW * 0.3)}
            strokeDasharray={`${(ring.rx * 0.92).toFixed(0)} ${(ring.rx * 5.2).toFixed(0)}`}
            strokeDashoffset={-ring.rx * 0.28}
            opacity={0.9}
          />
        </g>
      ))}

      {/* هسته مرکزی با دوپله درخشش */}
      <ellipse
        cx={0}
        cy={0}
        rx={rx * 0.24}
        ry={ry * 0.24}
        fill={KURZGESAGT_COLORS.plateBgAlt}
        stroke={hiStroke}
        strokeWidth={3.5}
      />
      <ellipse
        cx={0}
        cy={0}
        rx={rx * 0.11}
        ry={ry * 0.11}
        fill={electronColor}
        opacity={0.45 + e * 0.45}
      />

      {/* نقاط الکترون پرانرژی روی حلقه‌های مس */}
      {showElectrons && e > 0.08
        ? Array.from({ length: electronCount }, (_, i) => {
            const baseAngle = (i / electronCount) * Math.PI * 2;
            const angle = baseAngle + acPhase * 0.92;
            const ringIdx =
              i % 2 === 0 ? rings.length - 1 : Math.max(0, rings.length - 3);
            const rSpec = rings[ringIdx];
            const ex = Math.cos(angle) * rSpec.rx;
            const ey = Math.sin(angle) * rSpec.ry;
            return (
              <g key={i}>
                <circle
                  cx={ex}
                  cy={ey}
                  r={11.5}
                  fill={electronColor}
                  opacity={0.34 * e}
                />
                <circle
                  cx={ex}
                  cy={ey}
                  r={5.8}
                  fill={KURZGESAGT_COLORS.cream}
                  stroke={electronColor}
                  strokeWidth={2.6}
                  opacity={clamp(e * 1.1, 0, 1)}
                />
              </g>
            );
          })
        : null}

      {/* امواج گرمای کارتونی در حالت داغ شدن */}
      {h > 0.18
        ? [-0.68, -0.22, 0.22, 0.68].map((pos, idx) => {
            const wx = pos * rx;
            const rise = (acPhase * 12 + idx * 19) % 56;
            const alpha = Math.sin((rise / 56) * Math.PI) * h;
            return (
              <path
                key={idx}
                d={`M ${wx} ${-ry * 0.4 - rise} Q ${wx - 14} ${-ry * 0.4 - rise - 16} ${wx} ${-ry * 0.4 - rise - 32} T ${wx} ${-ry * 0.4 - rise - 62}`}
                fill="none"
                stroke={
                  idx % 2 === 0
                    ? KURZGESAGT_COLORS.heatRed
                    : KURZGESAGT_COLORS.heatYellow
                }
                strokeWidth={5.8}
                strokeLinecap="round"
                opacity={alpha}
              />
            );
          })
        : null}
    </g>
  );
};

/* ============================================================================
   ۲. پد شارژ بی‌سیم پرجزئیات Kurzgesagt
   ============================================================================ */

export interface KurzgesagtWirelessPadProps {
  cx: number;
  cy: number;
  scale?: number;
  glow?: number;
  xrayOpen?: number;
  cablePhase?: number;
  showCable?: boolean;
  heatLevel?: number;
  opacity?: number;
}

export const KurzgesagtWirelessPad: React.FC<KurzgesagtWirelessPadProps> = ({
  cx,
  cy,
  scale = 1,
  glow = 0.8,
  xrayOpen = 0,
  cablePhase = 0,
  showCable = true,
  heatLevel = 0,
  opacity = 1,
}) => {
  if (opacity <= 0.01) {
    return null;
  }

  const xOpen = clamp(xrayOpen, 0, 1);
  const ledColor =
    heatLevel > 0.35 ? KURZGESAGT_COLORS.coral : KURZGESAGT_COLORS.turquoise;

  return (
    <g
      transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)}) scale(${scale.toFixed(3)})`}
      opacity={opacity}
    >
      {/* کابل USB-C پرجزئیات با دانه‌های انرژی طلایی */}
      {showCable ? (
        <g>
          <path
            d="M 195 16 C 278 16 324 44 405 64"
            fill="none"
            stroke={KURZGESAGT_COLORS.inkDark}
            strokeWidth={24}
            strokeLinecap="round"
          />
          <path
            d="M 195 16 C 278 16 324 44 405 64"
            fill="none"
            stroke={KURZGESAGT_COLORS.padRim}
            strokeWidth={14}
            strokeLinecap="round"
          />
          <path
            d="M 198 13 C 278 13 324 41 402 61"
            fill="none"
            stroke="#8FA4FF"
            strokeWidth={3.5}
            strokeLinecap="round"
            opacity={0.55}
          />
          {[0, 1, 2, 3].map((i) => {
            const t = 1 - ((cablePhase * 0.032 + i * 0.25) % 1);
            const px = lerp(195, 392, t);
            const py = lerp(16, 61, t * t);
            return (
              <circle
                key={i}
                cx={px}
                cy={py}
                r={6.5}
                fill={KURZGESAGT_COLORS.goldLight}
                stroke={KURZGESAGT_COLORS.copperDark}
                strokeWidth={2.2}
                opacity={0.96}
              />
            );
          })}
          <rect
            x={182}
            y={1}
            width={36}
            height={30}
            rx={8}
            fill={KURZGESAGT_COLORS.padBody}
            stroke={KURZGESAGT_COLORS.inkDark}
            strokeWidth={4}
          />
        </g>
      ) : null}

      {/* سایه عمیق روی میز */}
      <ellipse
        cx={0}
        cy={58}
        rx={234}
        ry={68}
        fill={KURZGESAGT_COLORS.plateShadow}
        opacity={0.82}
      />

      {/* دیواره ضخیم پد */}
      <path
        d="M -218 0 L -218 34 A 218 65 0 0 0 218 34 L 218 0 Z"
        fill={KURZGESAGT_COLORS.padDark}
        stroke={KURZGESAGT_COLORS.inkDark}
        strokeWidth={4.5}
      />
      {/* درخشش لبه‌ای زیرین */}
      <ellipse
        cx={0}
        cy={26}
        rx={218}
        ry={63}
        fill="none"
        stroke={ledColor}
        strokeWidth={6.5}
        opacity={0.45 + glow * 0.55}
      />

      {/* سطح رویی پد با سایه‌روشن لایه‌ای */}
      <ellipse
        cx={0}
        cy={0}
        rx={218}
        ry={65}
        fill={KURZGESAGT_COLORS.padTop}
        stroke={KURZGESAGT_COLORS.padRim}
        strokeWidth={4.5}
        opacity={lerp(1, 0.22, xOpen)}
      />
      {/* هلال درخشش سطحی (Cel-Shade Highlight) */}
      <ellipse
        cx={-42}
        cy={-14}
        rx={128}
        ry={28}
        fill="#FFFFFF"
        opacity={lerp(0.11, 0.02, xOpen)}
      />

      {/* حلقه LED درونی */}
      <ellipse
        cx={0}
        cy={0}
        rx={166}
        ry={47}
        fill="none"
        stroke={ledColor}
        strokeWidth={4.5}
        strokeDasharray={xOpen > 0.2 ? '12 10' : undefined}
        opacity={lerp(0.88, 0.45, xOpen)}
      />

      {/* نشانگر وضعیت LED جلوی پد */}
      <circle
        cx={0}
        cy={52}
        r={5.5}
        fill={ledColor}
        opacity={0.7 + glow * 0.3}
      />

      {/* آیکون صاعقه وسط پد */}
      <g opacity={lerp(1, 0, clamp(xOpen * 2, 0, 1))}>
        <circle
          cx={0}
          cy={0}
          r={26}
          fill={KURZGESAGT_COLORS.plateBg}
          stroke={ledColor}
          strokeWidth={3.5}
        />
        <path
          d="M 4 -14 L -9 2 L 1 2 L -4 15 L 11 -2 L 1 -2 Z"
          fill={KURZGESAGT_COLORS.goldLight}
        />
      </g>

      {/* سیم‌پیچ مسی داخلی هنگام X-Ray */}
      {xOpen > 0.05 ? (
        <KurzgesagtCopperCoil
          cx={0}
          cy={2}
          rx={154}
          ry={45}
          turns={5}
          acPhase={cablePhase * 0.12}
          energy={xOpen}
          heatLevel={heatLevel}
          showElectrons={xOpen > 0.35}
          opacity={xOpen}
        />
      ) : null}
    </g>
  );
};

/* ============================================================================
   ۳. گوشی هوشمند پرجزئیات Kurzgesagt با شیشه درخشان و X-Ray
   ============================================================================ */

export interface KurzgesagtSmartphoneProps {
  cx: number;
  cy: number;
  scale?: number;
  rotation?: number;
  pose?: 'tilted' | 'upright';
  xrayOpen?: number;
  charging?: boolean;
  batteryPercent?: number;
  coilPhase?: number;
  heatLevel?: number;
  opacity?: number;
}

export const KurzgesagtSmartphone: React.FC<KurzgesagtSmartphoneProps> = ({
  cx,
  cy,
  scale = 1,
  rotation = 0,
  pose = 'tilted',
  xrayOpen = 0,
  charging = true,
  batteryPercent = 72,
  coilPhase = 0,
  heatLevel = 0,
  opacity = 1,
}) => {
  if (opacity <= 0.01) {
    return null;
  }

  const xOpen = clamp(xrayOpen, 0, 1);
  const accent =
    heatLevel > 0.35
      ? KURZGESAGT_COLORS.coral
      : charging
        ? KURZGESAGT_COLORS.mint
        : KURZGESAGT_COLORS.turquoise;

  if (pose === 'tilted') {
    return (
      <g
        transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${rotation.toFixed(2)}) scale(${scale.toFixed(3)})`}
        opacity={opacity}
      >
        {/* دیواره ضخیم پایینی گوشی */}
        <path
          d="M -188 8 L 20 -60 Q 48 -69 76 -58 L 196 -4 Q 216 5 206 23 L 24 86 Q -6 96 -34 84 L -186 25 Q -204 17 -188 8 Z"
          transform="translate(0 19)"
          fill={KURZGESAGT_COLORS.phoneBodyDark}
          stroke={KURZGESAGT_COLORS.inkDark}
          strokeWidth={4.5}
          opacity={lerp(1, 0.35, xOpen)}
        />

        {/* سطح بالایی بدنه */}
        <path
          d="M -188 8 L 20 -60 Q 48 -69 76 -58 L 196 -4 Q 216 5 206 23 L 24 86 Q -6 96 -34 84 L -186 25 Q -204 17 -188 8 Z"
          fill={KURZGESAGT_COLORS.phoneBody}
          stroke={KURZGESAGT_COLORS.phoneRim}
          strokeWidth={4.5}
          opacity={lerp(1, 0.25, xOpen)}
        />

        {/* نمایشگر داخلی */}
        <path
          d="M -160 10 L 22 -50 Q 44 -57 64 -48 L 172 0 Q 186 6 178 19 L 22 73 Q 0 81 -24 71 L -158 21 Q -170 16 -160 10 Z"
          fill={KURZGESAGT_COLORS.phoneScreen}
          opacity={lerp(1, 0.16, xOpen)}
        />

        {/* انعکاس شیشه مورب سبک Kurzgesagt */}
        <path
          d="M -84 -16 L 14 -48 L 54 -36 L -44 -2 Z"
          fill="#FFFFFF"
          opacity={lerp(0.11, 0.02, xOpen)}
        />

        {/* نشان شارژ درخشان روی صفحه */}
        <g opacity={lerp(1, 0, clamp(xOpen * 2.2, 0, 1))}>
          <ellipse
            cx={8}
            cy={12}
            rx={48}
            ry={22}
            fill={accent}
            opacity={charging ? 0.24 : 0.1}
          />
          <ellipse
            cx={8}
            cy={12}
            rx={36}
            ry={16}
            fill="none"
            stroke={accent}
            strokeWidth={3.5}
            opacity={charging ? 0.85 : 0.35}
          />
          <path
            d="M 14 -6 L -6 14 L 6 14 L -2 30 L 22 10 L 10 10 Z"
            fill={
              charging
                ? KURZGESAGT_COLORS.goldLight
                : KURZGESAGT_COLORS.turquoiseLight
            }
          />
        </g>

        {/* سیم‌پیچ مسی گیرنده هنگام X-Ray */}
        {xOpen > 0.05 ? (
          <KurzgesagtCopperCoil
            cx={6}
            cy={10}
            rx={124}
            ry={39}
            turns={5}
            acPhase={coilPhase}
            energy={xOpen}
            heatLevel={heatLevel}
            showElectrons={xOpen > 0.35}
            opacity={xOpen}
          />
        ) : null}
      </g>
    );
  }

  return (
    <g
      transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${rotation.toFixed(2)}) scale(${scale.toFixed(3)})`}
      opacity={opacity}
    >
      <rect
        x={-136}
        y={-214}
        width={272}
        height={446}
        rx={46}
        fill={KURZGESAGT_COLORS.plateShadow}
        opacity={0.75}
      />
      <rect
        x={-140}
        y={-224}
        width={280}
        height={448}
        rx={46}
        fill={KURZGESAGT_COLORS.phoneBody}
        stroke={KURZGESAGT_COLORS.phoneRim}
        strokeWidth={6}
        opacity={lerp(1, 0.28, xOpen)}
      />
      <rect
        x={-122}
        y={-204}
        width={244}
        height={408}
        rx={34}
        fill={KURZGESAGT_COLORS.phoneScreen}
        opacity={lerp(1, 0.18, xOpen)}
      />
      <rect
        x={-44}
        y={-190}
        width={88}
        height={18}
        rx={9}
        fill={KURZGESAGT_COLORS.phoneBodyDark}
      />
      <g opacity={lerp(1, 0, clamp(xOpen * 2.2, 0, 1))}>
        <circle cx={0} cy={-10} r={66} fill={accent} opacity={0.18} />
        <circle cx={0} cy={-10} r={52} fill="none" stroke={accent} strokeWidth={8} />
        <path
          d="M 8 -38 L -18 -4 L 0 -4 L -8 24 L 20 -12 L 2 -12 Z"
          fill={KURZGESAGT_COLORS.goldLight}
        />
        <text
          x={0}
          y={94}
          textAnchor="middle"
          fill={KURZGESAGT_COLORS.textPrimary}
          fontSize={38}
          fontWeight={900}
          fontFamily="Vazirmatn, sans-serif"
        >
          {toPersianDigits(`${Math.round(batteryPercent)}٪`)}
        </text>
      </g>
      {xOpen > 0.05 ? (
        <KurzgesagtCopperCoil
          cx={0}
          cy={12}
          rx={92}
          ry={92}
          turns={5}
          acPhase={coilPhase}
          energy={xOpen}
          heatLevel={heatLevel}
          showElectrons={xOpen > 0.35}
          opacity={xOpen}
        />
      ) : null}
    </g>
  );
};

/* ============================================================================
   ۴. میدان مغناطیسی توروئیدی + قطب‌نماهای ریز چرخان (Beat 07, 09, 12)
   ============================================================================ */

export interface KurzgesagtMagneticFieldProps {
  cx: number;
  cy: number;
  spread?: number;
  height?: number;
  intensity?: number;
  phase?: number;
  misalignment?: number;
  showPoles?: boolean;
  showCompasses?: boolean;
}

export const KurzgesagtMagneticField: React.FC<
  KurzgesagtMagneticFieldProps
> = ({
  cx,
  cy,
  spread = 230,
  height = 175,
  intensity = 1,
  phase = 0,
  misalignment = 0,
  showPoles = false,
  showCompasses = false,
}) => {
  const alpha = clamp(intensity, 0, 1);
  if (alpha <= 0.01) {
    return null;
  }

  const mis = clamp(misalignment, 0, 1);
  const pulse = 1 + Math.sin(phase) * 0.06;
  const strokeMain =
    mis > 0.35 ? KURZGESAGT_COLORS.heatOrange : KURZGESAGT_COLORS.turquoise;
  const strokeAccent =
    mis > 0.35
      ? KURZGESAGT_COLORS.heatYellow
      : KURZGESAGT_COLORS.turquoiseLight;
  const dashOffset = -phase * 28;
  const loops = [0.54, 0.82, 1.12];

  return (
    <g
      transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)})`}
      opacity={alpha}
    >
      {/* هاله‌های حجمی میدان */}
      <ellipse
        cx={0}
        cy={0}
        rx={spread * 1.05 * pulse}
        ry={height * 0.78 * pulse}
        fill={strokeMain}
        opacity={0.09}
      />

      {loops.map((scaleF, idx) => {
        const w = spread * scaleF * pulse;
        const h = height * scaleF * pulse;
        const skewX = mis * 66 * (idx + 1) * 0.45;
        const leakDrop = mis * 34 * idx;
        const sw = idx === 1 ? 6.5 : 4.5;

        return (
          <g key={idx}>
            <path
              d={`M -18 ${-h * 0.56} C ${-w * 1.12} ${-h * 0.86}, ${-w * 1.2} ${h * 0.86}, -18 ${h * 0.56}`}
              fill="none"
              stroke={strokeMain}
              strokeWidth={sw}
              strokeDasharray="18 14"
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
              opacity={lerp(0.88, 0.46, idx / loops.length)}
            />
            <path
              d={`M 18 ${-h * 0.56} C ${w * 1.12 + skewX} ${-h * 0.86 + leakDrop}, ${w * 1.2 + skewX} ${h * 0.86 + leakDrop}, 18 ${h * 0.56}`}
              fill="none"
              stroke={mis > 0.3 ? KURZGESAGT_COLORS.heatRed : strokeMain}
              strokeWidth={sw}
              strokeDasharray="18 14"
              strokeDashoffset={-dashOffset}
              strokeLinecap="round"
              opacity={lerp(0.9, 0.48, idx / loops.length)}
            />
          </g>
        );
      })}

      {/* ستون شار مغناطیسی میانی */}
      {[-34, 0, 34].map((ox, i) => {
        const wave = Math.sin(phase * 1.4 + i) * 5;
        return (
          <path
            key={i}
            d={`M ${ox} ${height * 0.48} Q ${ox + wave + mis * 42} 0 ${ox + mis * 72} ${-height * 0.48}`}
            fill="none"
            stroke={strokeAccent}
            strokeWidth={i === 1 ? 6.8 : 4.2}
            strokeDasharray="14 12"
            strokeDashoffset={dashOffset * 1.3}
            strokeLinecap="round"
            opacity={0.92 - mis * 0.25}
          />
        );
      })}

      {/* قطب‌نماهای ریز چرخان هماهنگ با تغییر جهت میدان (امضای علمی Kurzgesagt) */}
      {showCompasses
        ? [
            { x: -spread * 0.96, y: -height * 0.34 },
            { x: spread * 0.96, y: -height * 0.34 },
            { x: -spread * 0.92, y: height * 0.38 },
            { x: spread * 0.92, y: height * 0.38 },
          ].map((cp, idx) => {
            const needleDeg = Math.sin(phase * 0.9 + idx * 0.6) * 85;
            return (
              <g
                key={idx}
                transform={`translate(${cp.x.toFixed(1)} ${cp.y.toFixed(1)})`}
              >
                <circle
                  cx={0}
                  cy={3}
                  r={24}
                  fill={KURZGESAGT_COLORS.plateShadow}
                />
                <circle
                  cx={0}
                  cy={0}
                  r={23}
                  fill={KURZGESAGT_COLORS.plateBg}
                  stroke={KURZGESAGT_COLORS.turquoiseLight}
                  strokeWidth={3}
                />
                <g transform={`rotate(${needleDeg.toFixed(1)})`}>
                  <polygon points="0,-16 5,0 -5,0" fill={KURZGESAGT_COLORS.coral} />
                  <polygon points="0,16 5,0 -5,0" fill={KURZGESAGT_COLORS.turquoise} />
                  <circle cx={0} cy={0} r={3.5} fill={KURZGESAGT_COLORS.cream} />
                </g>
              </g>
            );
          })
        : null}

      {/* موج‌های هدررفت گرمایی هنگام انحراف */}
      {mis > 0.25 ? (
        <g opacity={clamp((mis - 0.2) * 1.3, 0, 1)}>
          {[
            { x: spread * 0.78, y: -height * 0.35, rot: -22 },
            { x: spread * 0.96, y: 12, rot: 14 },
            { x: -spread * 0.72, y: -height * 0.2, rot: -152 },
          ].map((leak, idx) => (
            <path
              key={idx}
              transform={`translate(${leak.x.toFixed(1)} ${leak.y.toFixed(1)}) rotate(${leak.rot})`}
              d="M 0 0 Q 18 -14 36 0 T 72 0"
              fill="none"
              stroke={KURZGESAGT_COLORS.heatYellow}
              strokeWidth={6}
              strokeLinecap="round"
            />
          ))}
        </g>
      ) : null}

      {/* نشانگرهای قطب N و S */}
      {showPoles ? (
        <g>
          <g transform={`translate(0 ${(-height * 0.64).toFixed(1)})`}>
            <circle
              cx={0}
              cy={0}
              r={21}
              fill={KURZGESAGT_COLORS.plateBg}
              stroke={KURZGESAGT_COLORS.magnetNorth}
              strokeWidth={3.5}
            />
            <text
              x={0}
              y={7}
              textAnchor="middle"
              fill={KURZGESAGT_COLORS.textCoral}
              fontSize={22}
              fontWeight={900}
              fontFamily="Vazirmatn, sans-serif"
            >
              N
            </text>
          </g>
          <g transform={`translate(0 ${(height * 0.64).toFixed(1)})`}>
            <circle
              cx={0}
              cy={0}
              r={21}
              fill={KURZGESAGT_COLORS.plateBg}
              stroke={KURZGESAGT_COLORS.magnetSouth}
              strokeWidth={3.5}
            />
            <text
              x={0}
              y={7}
              textAnchor="middle"
              fill={KURZGESAGT_COLORS.textCyan}
              fontSize={22}
              fontWeight={900}
              fontFamily="Vazirmatn, sans-serif"
            >
              S
            </text>
          </g>
        </g>
      ) : null}
    </g>
  );
};

/* ============================================================================
   ۵. استخر آب فیروزه‌ای با گرادیان عمق، کف موج و بویه/قایق شناور (Beat 08)
   ============================================================================ */

export interface KurzgesagtWaterPoolProps {
  cx: number;
  cy: number;
  rx?: number;
  ry?: number;
  ripplePhase?: number;
  opacity?: number;
}

export const KurzgesagtWaterPool: React.FC<KurzgesagtWaterPoolProps> = ({
  cx,
  cy,
  rx = 345,
  ry = 132,
  ripplePhase = 0,
  opacity = 1,
}) => {
  if (opacity <= 0.01) {
    return null;
  }

  const rippleCount = 5;

  return (
    <g
      transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)})`}
      opacity={opacity}
    >
      <ellipse
        cx={0}
        cy={32}
        rx={rx + 18}
        ry={ry + 16}
        fill={KURZGESAGT_COLORS.plateShadow}
        opacity={0.78}
      />
      <path
        d={`M ${-rx - 12} 0 L ${-rx - 12} 24 A ${rx + 12} ${ry + 10} 0 0 0 ${rx + 12} 24 L ${rx + 12} 0 Z`}
        fill={KURZGESAGT_COLORS.plateBgAlt}
        stroke={KURZGESAGT_COLORS.inkDark}
        strokeWidth={4.5}
      />
      <ellipse
        cx={0}
        cy={0}
        rx={rx + 12}
        ry={ry + 10}
        fill={KURZGESAGT_COLORS.waterRim}
        stroke={KURZGESAGT_COLORS.inkDark}
        strokeWidth={4.5}
      />

      {/* لایه‌های عمق آب فلت-گرادیانی */}
      <ellipse cx={0} cy={4} rx={rx - 6} ry={ry - 6} fill={KURZGESAGT_COLORS.waterDeep} />
      <ellipse cx={0} cy={2} rx={rx - 22} ry={ry - 14} fill={KURZGESAGT_COLORS.waterMid} />
      <ellipse cx={0} cy={0} rx={rx - 44} ry={ry - 24} fill={KURZGESAGT_COLORS.waterSurface} opacity={0.9} />
      <ellipse cx={-60} cy={-26} rx={rx * 0.45} ry={ry * 0.34} fill="#A6FCFF" opacity={0.18} />

      {/* ۵ موج هم‌مرکز متوالی */}
      {Array.from({ length: rippleCount }, (_, idx) => {
        const progress = (ripplePhase + idx / rippleCount) % 1;
        const rX = lerp(24, rx - 16, progress);
        const rY = lerp(10, ry - 11, progress);
        const ringAlpha = Math.sin(progress * Math.PI) * 0.94;
        const sw = lerp(8.5, 3, progress);
        return (
          <ellipse
            key={idx}
            cx={0}
            cy={0}
            rx={rX}
            ry={rY}
            fill="none"
            stroke={KURZGESAGT_COLORS.waterHighlight}
            strokeWidth={sw}
            opacity={ringAlpha}
          />
        );
      })}

      {/* منبع لرزش در مرکز استخر با قطرات پاشش */}
      <ellipse
        cx={0}
        cy={0}
        rx={34 + Math.sin(ripplePhase * Math.PI * 4) * 5}
        ry={14 + Math.sin(ripplePhase * Math.PI * 4) * 2}
        fill={KURZGESAGT_COLORS.gold}
        stroke={KURZGESAGT_COLORS.cream}
        strokeWidth={3.5}
      />
    </g>
  );
};

/* ============================================================================
   ۵ب. بویه و قایق کاغذی شناور سبک Kurzgesagt برای استخر آب (Beat 08)
   ============================================================================ */

export const KurzgesagtFloatingBuoy: React.FC<{
  x: number;
  y: number;
  wavePhase: number;
  scale?: number;
  color?: string;
  opacity?: number;
}> = ({
  x,
  y,
  wavePhase,
  scale = 1,
  color = KURZGESAGT_COLORS.coral,
  opacity = 1,
}) => {
  if (opacity <= 0.01) {
    return null;
  }
  const bobY = Math.sin(wavePhase) * 12;
  const tilt = Math.cos(wavePhase) * 11;

  return (
    <g
      transform={`translate(${x.toFixed(1)} ${(y + bobY).toFixed(1)}) rotate(${tilt.toFixed(1)}) scale(${scale.toFixed(3)})`}
      opacity={opacity}
    >
      <ellipse
        cx={0}
        cy={22}
        rx={42 + Math.sin(wavePhase) * 5}
        ry={11}
        fill="none"
        stroke={KURZGESAGT_COLORS.waterHighlight}
        strokeWidth={3.5}
        opacity={0.85}
      />
      {/* بدنه راه‌راه بویه */}
      <path
        d="M -26 16 L -20 -26 Q 0 -36 20 -26 L 26 16 Q 0 26 -26 16 Z"
        fill={color}
        stroke={KURZGESAGT_COLORS.inkDark}
        strokeWidth={3.8}
        strokeLinejoin="round"
      />
      <path d="M -22 -4 L 22 -4 L 24 8 L -24 8 Z" fill={KURZGESAGT_COLORS.cream} />
      {/* چراغ طلایی بالای بویه */}
      <line x1={0} y1={-31} x2={0} y2={-52} stroke={KURZGESAGT_COLORS.inkDark} strokeWidth={5} strokeLinecap="round" />
      <circle cx={0} cy={-56} r={9} fill={KURZGESAGT_COLORS.goldLight} stroke={KURZGESAGT_COLORS.inkDark} strokeWidth={3} />
    </g>
  );
};

export const KurzgesagtToyBoat: React.FC<{
  x: number;
  y: number;
  wavePhase: number;
  scale?: number;
  opacity?: number;
}> = ({ x, y, wavePhase, scale = 1, opacity = 1 }) => {
  if (opacity <= 0.01) {
    return null;
  }
  const bobY = Math.sin(wavePhase) * 12;
  const tilt = Math.cos(wavePhase) * 10;

  return (
    <g
      transform={`translate(${x.toFixed(1)} ${(y + bobY).toFixed(1)}) rotate(${tilt.toFixed(1)}) scale(${scale.toFixed(3)})`}
      opacity={opacity}
    >
      <ellipse
        cx={0}
        cy={22}
        rx={54 + Math.sin(wavePhase) * 5}
        ry={12}
        fill="none"
        stroke={KURZGESAGT_COLORS.waterHighlight}
        strokeWidth={3.5}
        opacity={0.85}
      />
      {/* بدنه قایق */}
      <path
        d="M -46 2 L 46 2 L 32 22 L -32 22 Z"
        fill={KURZGESAGT_COLORS.gold}
        stroke={KURZGESAGT_COLORS.inkDark}
        strokeWidth={3.8}
        strokeLinejoin="round"
      />
      <line x1={-38} y1={10} x2={38} y2={10} stroke={KURZGESAGT_COLORS.copperDark} strokeWidth={4} />
      {/* دکل و بادبان دوپله */}
      <line x1={0} y1={2} x2={0} y2={-58} stroke={KURZGESAGT_COLORS.inkDark} strokeWidth={5} strokeLinecap="round" />
      <polygon
        points="2,-54 40,-6 2,-6"
        fill={KURZGESAGT_COLORS.cream}
        stroke={KURZGESAGT_COLORS.inkDark}
        strokeWidth={3.2}
        strokeLinejoin="round"
      />
      <polygon
        points="-2,-44 -28,-6 -2,-6"
        fill={KURZGESAGT_COLORS.coralLight}
        stroke={KURZGESAGT_COLORS.inkDark}
        strokeWidth={3.2}
        strokeLinejoin="round"
      />
    </g>
  );
};

/* ============================================================================
   ۶. حلقه آهن‌ربایی مگ‌سیف ۱۸تکه Kurzgesagt
   ============================================================================ */

export interface KurzgesagtMagSafeRingProps {
  cx: number;
  cy: number;
  radius?: number;
  reveal?: number;
  lockProgress?: number;
  phase?: number;
  opacity?: number;
}

export const KurzgesagtMagSafeRing: React.FC<KurzgesagtMagSafeRingProps> = ({
  cx,
  cy,
  radius = 166,
  reveal = 1,
  lockProgress = 0,
  phase = 0,
  opacity = 1,
}) => {
  if (opacity <= 0.01 || reveal <= 0.01) {
    return null;
  }

  const rev = clamp(reveal, 0, 1);
  const lock = clamp(lockProgress, 0, 1);
  const segments = 18;
  const ringColor =
    lock > 0.45 ? KURZGESAGT_COLORS.mint : KURZGESAGT_COLORS.turquoise;

  return (
    <g
      transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)})`}
      opacity={opacity * rev}
    >
      <circle
        cx={0}
        cy={0}
        r={radius + 28}
        fill="none"
        stroke={ringColor}
        strokeWidth={16}
        opacity={0.14 + lock * 0.18}
      />

      {Array.from({ length: segments }, (_, i) => {
        const deg = (i / segments) * 360 - 90;
        if (i === 9) {
          return null;
        }
        const segPop = clamp((rev * segments - i * 0.65) / 3.5, 0, 1);
        const rad = radius + lerp(28, 0, segPop);
        const isNorth = i % 2 === 0;
        const tipColor =
          lock > 0.55
            ? KURZGESAGT_COLORS.mintLight
            : isNorth
              ? KURZGESAGT_COLORS.magnetNorth
              : KURZGESAGT_COLORS.magnetSouth;

        return (
          <g
            key={i}
            transform={`rotate(${deg.toFixed(1)}) translate(${rad.toFixed(1)} 0)`}
            opacity={segPop}
          >
            <rect
              x={-11}
              y={-15}
              width={22}
              height={30}
              rx={7}
              fill={KURZGESAGT_COLORS.magnetSilver}
              stroke={KURZGESAGT_COLORS.inkDark}
              strokeWidth={3}
            />
            <rect x={-5} y={-10} width={10} height={20} rx={4} fill={tipColor} />
          </g>
        );
      })}

      {/* نوار تراز پایینی مگ‌سیف */}
      <g
        transform={`translate(0 ${(radius + 32).toFixed(1)})`}
        opacity={clamp(rev * 1.4 - 0.3, 0, 1)}
      >
        <rect
          x={-12}
          y={-22}
          width={24}
          height={48}
          rx={10}
          fill={KURZGESAGT_COLORS.magnetSilver}
          stroke={KURZGESAGT_COLORS.inkDark}
          strokeWidth={3.5}
        />
        <rect x={-5} y={-13} width={10} height={30} rx={5} fill={ringColor} />
      </g>

      {/* فلش‌های جذب مغناطیسی */}
      {lock > 0.05 && lock < 0.95 ? (
        <g opacity={Math.sin(lock * Math.PI)}>
          {[0, 90, 180, 270].map((ang) => {
            const dist = lerp(radius + 64, radius + 16, lock);
            return (
              <g
                key={ang}
                transform={`rotate(${ang}) translate(${dist.toFixed(1)} 0)`}
              >
                <path
                  d="M 14 -12 L -6 0 L 14 12"
                  fill="none"
                  stroke={KURZGESAGT_COLORS.goldLight}
                  strokeWidth={6.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            );
          })}
        </g>
      ) : null}

      {/* حلقه موج شوک قفل شدن */}
      {lock > 0.3 ? (
        <circle
          cx={0}
          cy={0}
          r={radius + lerp(4, 78, clamp((lock - 0.3) / 0.7, 0, 1))}
          fill="none"
          stroke={KURZGESAGT_COLORS.mintLight}
          strokeWidth={lerp(10, 2, clamp((lock - 0.3) / 0.7, 0, 1))}
          opacity={clamp(1 - (lock - 0.3) / 0.7, 0, 1) * 0.92}
        />
      ) : null}

      {/* هاله خط‌چین چرخان پس از قفل */}
      {lock > 0.65 ? (
        <circle
          cx={0}
          cy={0}
          r={radius + 14}
          fill="none"
          stroke={KURZGESAGT_COLORS.mintLight}
          strokeWidth={4.2}
          strokeDasharray="24 22"
          strokeDashoffset={-phase * 28}
          opacity={clamp((lock - 0.65) * 2.5, 0, 0.88)}
        />
      ) : null}
    </g>
  );
};
