import React, { useId } from 'react';
import { useCurrentFrame } from 'remotion';
import { KURZGESAGT_BATTERY_COLORS } from '../kurzgesagtTheme';

export interface ParkingSpotData {
  id: number;
  row: number;
  col: number;
  x: number;
  y: number;
  aisleX: number;
  parkAngle: number;
  isFinalTwenty: boolean;
  carColor: string;
}

/**
 * ابعاد دقیق صفحه پارکینگ (بوم داخلی 820×770، کاملاً هم‌تراز با مسیرهای بدون برخورد)
 */
export const PARKING_LAYOUT = {
  viewWidth: 820,
  viewHeight: 770,
  leftAisleX: 256,
  rightAisleX: 564,
  centerX: 410,
  bottomLaneY: 660,
  entryY: 734,
  bayWidth: 118,
  bayHeight: 76,
};

const ROW_Y = [138, 240, 342, 444, 546];
const COL_X = [124, 348, 472, 696];
const FINAL_TWENTY_IDS = new Set([0, 2, 7, 9]);

export const PARKING_SPOTS: ParkingSpotData[] = (() => {
  const spots: ParkingSpotData[] = [];
  let id = 0;

  for (let row = 0; row < ROW_Y.length; row++) {
    for (let col = 0; col < COL_X.length; col++) {
      const isLeftHalf = col <= 1;
      const aisleX = isLeftHalf
        ? PARKING_LAYOUT.leftAisleX
        : PARKING_LAYOUT.rightAisleX;
      const parkAngle = col === 0 || col === 2 ? -90 : 90;

      spots.push({
        id,
        row,
        col,
        x: COL_X[col],
        y: ROW_Y[row],
        aisleX,
        parkAngle,
        isFinalTwenty: FINAL_TWENTY_IDS.has(id),
        carColor:
          KURZGESAGT_BATTERY_COLORS.carPalette[
            id % KURZGESAGT_BATTERY_COLORS.carPalette.length
          ],
      });
      id++;
    }
  }
  return spots;
})();

/* ============================================================================
   ۱. ماشین برقی نئونی سبک Kurzgesagt (KurzgesagtCarSvg)
   ============================================================================ */

export interface KurzgesagtCarSvgProps {
  x: number;
  y: number;
  angle: number;
  color: string;
  scale?: number;
  headlightsOn?: boolean;
  braking?: boolean;
  showBolt?: boolean;
  opacity?: number;
}

export const KurzgesagtCarSvg: React.FC<KurzgesagtCarSvgProps> = ({
  x,
  y,
  angle,
  color,
  scale = 1,
  headlightsOn = false,
  braking = false,
  showBolt = true,
  opacity = 1,
}) => {
  return (
    <g
      transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${angle.toFixed(
        1
      )}) scale(${scale.toFixed(3)})`}
      opacity={opacity}
    >
      {/* مخروط نور جلو (Headlight Energy Beams) */}
      {headlightsOn ? (
        <g opacity={0.42}>
          <polygon
            points="-15,-34 -34,-86 -4,-86 -8,-34"
            fill={KURZGESAGT_BATTERY_COLORS.goldLight}
          />
          <polygon
            points="8,-34 4,-86 34,-86 15,-34"
            fill={KURZGESAGT_BATTERY_COLORS.goldLight}
          />
        </g>
      ) : null}

      {/* هاله قرمز چراغ ترمز */}
      {braking ? (
        <g>
          <ellipse
            cx={-13}
            cy={39}
            rx={11}
            ry={6}
            fill={KURZGESAGT_BATTERY_COLORS.heatRed}
            opacity={0.72}
          />
          <ellipse
            cx={13}
            cy={39}
            rx={11}
            ry={6}
            fill={KURZGESAGT_BATTERY_COLORS.heatRed}
            opacity={0.72}
          />
        </g>
      ) : null}

      {/* سایه سخت سل‌شیدینگ زیر ماشین */}
      <rect
        x={-21}
        y={-31}
        width={48}
        height={72}
        rx={15}
        fill={KURZGESAGT_BATTERY_COLORS.plateShadow}
        opacity={0.58}
      />

      {/* چهار چرخ مشکی */}
      <rect x={-26} y={-24} width={7} height={15} rx={3} fill="#080B21" />
      <rect x={19} y={-24} width={7} height={15} rx={3} fill="#080B21" />
      <rect x={-26} y={12} width={7} height={15} rx={3} fill="#080B21" />
      <rect x={19} y={12} width={7} height={15} rx={3} fill="#080B21" />

      {/* بدنه اصلی ماشین با کنتراست بالا */}
      <rect
        x={-23}
        y={-35}
        width={46}
        height={70}
        rx={15}
        fill={color}
        stroke={KURZGESAGT_BATTERY_COLORS.plateBg}
        strokeWidth={4}
      />

      {/* هایلایت براق کناری سل‌شیدینگ */}
      <rect
        x={-18}
        y={-28}
        width={7}
        height={56}
        rx={3.5}
        fill="#FFFFFF"
        opacity={0.28}
      />

      {/* شیشه جلو */}
      <rect
        x={-16}
        y={-20}
        width={32}
        height={14}
        rx={6}
        fill="#0F1842"
        stroke="rgba(255,255,255,0.28)"
        strokeWidth={1.6}
      />
      {/* شیشه عقب */}
      <rect
        x={-14}
        y={14}
        width={28}
        height={10}
        rx={5}
        fill="#0F1842"
        opacity={0.9}
      />

      {/* سقف ماشین */}
      <rect
        x={-14}
        y={-5}
        width={28}
        height={19}
        rx={7}
        fill="#FFFFFF"
        opacity={0.34}
      />

      {/* چراغ‌های جلو */}
      <rect
        x={-17}
        y={-35}
        width={9}
        height={4.5}
        rx={2}
        fill={KURZGESAGT_BATTERY_COLORS.goldLight}
      />
      <rect
        x={8}
        y={-35}
        width={9}
        height={4.5}
        rx={2}
        fill={KURZGESAGT_BATTERY_COLORS.goldLight}
      />

      {/* چراغ‌های عقب */}
      <rect
        x={-17}
        y={31}
        width={9}
        height={4.5}
        rx={2}
        fill={
          braking
            ? KURZGESAGT_BATTERY_COLORS.heatRed
            : KURZGESAGT_BATTERY_COLORS.coral
        }
      />
      <rect
        x={8}
        y={31}
        width={9}
        height={4.5}
        rx={2}
        fill={
          braking
            ? KURZGESAGT_BATTERY_COLORS.heatRed
            : KURZGESAGT_BATTERY_COLORS.coral
        }
      />

      {/* نشان رعدوبرق برقی روی سقف */}
      {showBolt ? (
        <path
          d="M 1 -3 L -5 5 H 0 L -2 12 L 6 3 H 1 Z"
          fill={KURZGESAGT_BATTERY_COLORS.plateBg}
          opacity={0.85}
        />
      ) : null}
    </g>
  );
};

/* ============================================================================
   ۲. ماشین مستقل برای کارت معادله «برق = ماشین‌ها»
   ============================================================================ */

export const KurzgesagtStandaloneCar: React.FC<{
  width?: number;
  color?: string;
  angle?: number;
  headlightsOn?: boolean;
  showBolt?: boolean;
}> = ({
  width = 86,
  color = KURZGESAGT_BATTERY_COLORS.cyan,
  angle = -14,
  headlightsOn = true,
  showBolt = true,
}) => {
  const height = width * 1.15;
  return (
    <svg
      width={width}
      height={height}
      viewBox="-52 -66 104 120"
      style={{ overflow: 'visible' }}
    >
      <KurzgesagtCarSvg
        x={0}
        y={4}
        angle={angle}
        color={color}
        scale={1.06}
        headlightsOn={headlightsOn}
        showBolt={showBolt}
      />
    </svg>
  );
};

/* ============================================================================
   ۳. صفحه پارکینگ اتمی نئونی داخل باتری (KurzgesagtParkingLotBoard)
   ============================================================================ */

export interface KurzgesagtParkingLotBoardProps {
  width?: number;
  showBatteryCap?: boolean;
  highlightSpotIds?: number[];
  highlightPulse?: number;
  headerLabel?: string;
  accentColor?: string;
  children?: React.ReactNode;
}

export const KurzgesagtParkingLotBoard: React.FC<
  KurzgesagtParkingLotBoardProps
> = ({
  width = 650,
  showBatteryCap = true,
  highlightSpotIds = [],
  highlightPulse = 0.5,
  headerLabel,
  accentColor = KURZGESAGT_BATTERY_COLORS.cyan,
  children,
}) => {
  const frame = useCurrentFrame();
  const uid = useId().replace(/:/g, '');
  const { viewWidth, viewHeight, bayWidth, bayHeight } = PARKING_LAYOUT;
  const height = (width * viewHeight) / viewWidth;
  const highlightSet = new Set(highlightSpotIds);
  const laneDash = -(frame * 2.2) % 36;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${viewWidth} ${viewHeight}`}
      style={{ overflow: 'visible' }}
    >
      <defs>
        <linearGradient id={`lot-shell-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1B2763" />
          <stop offset="52%" stopColor="#101740" />
          <stop offset="100%" stopColor="#080C26" />
        </linearGradient>
        <linearGradient id={`lot-deck-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#121B4D" />
          <stop offset="100%" stopColor="#0C1236" />
        </linearGradient>
        <pattern
          id={`lot-hex-${uid}`}
          width={36}
          height={32}
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 18 2 L 32 10 L 32 24 L 18 30 L 4 24 L 4 10 Z"
            fill="none"
            stroke="#5CF7EB"
            strokeWidth={1}
            opacity={0.07}
          />
        </pattern>
      </defs>

      {/* ترمینال بالای باتری (یادآور یکپارچگی پارکینگ و سلول باتری) */}
      {showBatteryCap ? (
        <g>
          <rect
            x={306}
            y={4}
            width={208}
            height={38}
            rx={14}
            fill="#485CB3"
            stroke={accentColor}
            strokeWidth={4}
          />
          <rect
            x={340}
            y={12}
            width={140}
            height={14}
            rx={7}
            fill={accentColor}
            opacity={0.7}
          />
        </g>
      ) : null}

      {/* سایه سخت کل محفظه */}
      <rect
        x={24}
        y={42}
        width={784}
        height={714}
        rx={42}
        fill={KURZGESAGT_BATTERY_COLORS.plateShadow}
      />

      {/* پوسته بیرونی سلول-پارکینگ */}
      <rect
        x={14}
        y={30}
        width={792}
        height={714}
        rx={42}
        fill={`url(#lot-shell-${uid})`}
        stroke={accentColor}
        strokeWidth={6}
      />

      {/* کف عرشه پارکینگ اتمی با بافت شش‌ضلعی گرافیت */}
      <rect
        x={38}
        y={54}
        width={744}
        height={666}
        rx={26}
        fill={`url(#lot-deck-${uid})`}
      />
      <rect
        x={38}
        y={54}
        width={744}
        height={666}
        rx={26}
        fill={`url(#lot-hex-${uid})`}
      />

      {/* مسیرهای حرکت (راهروی چپ، راهروی راست و محور پایین) */}
      <rect
        x={208}
        y={92}
        width={96}
        height={604}
        rx={16}
        fill="#192561"
        stroke="rgba(92,247,235,0.18)"
        strokeWidth={2}
      />
      <rect
        x={516}
        y={92}
        width={96}
        height={604}
        rx={16}
        fill="#192561"
        stroke="rgba(92,247,235,0.18)"
        strokeWidth={2}
      />
      <rect
        x={116}
        y={618}
        width={588}
        height={84}
        rx={16}
        fill="#192561"
        stroke="rgba(92,247,235,0.18)"
        strokeWidth={2}
      />

      {/* خطوط خط‌چین متحرک داخل راهروها */}
      <line
        x1={PARKING_LAYOUT.leftAisleX}
        y1={114}
        x2={PARKING_LAYOUT.leftAisleX}
        y2={610}
        stroke={accentColor}
        strokeWidth={3.5}
        strokeDasharray="16 20"
        strokeDashoffset={laneDash}
        opacity={0.48}
      />
      <line
        x1={PARKING_LAYOUT.rightAisleX}
        y1={114}
        x2={PARKING_LAYOUT.rightAisleX}
        y2={610}
        stroke={accentColor}
        strokeWidth={3.5}
        strokeDasharray="16 20"
        strokeDashoffset={laneDash}
        opacity={0.48}
      />

      {/* فلش‌های جهت حرکت رو به بالا در راهروها */}
      {[240, 444].map((yPos) => (
        <g key={`arrow-${yPos}`} opacity={0.45}>
          <path
            d={`M ${PARKING_LAYOUT.leftAisleX - 11} ${yPos + 10} L ${
              PARKING_LAYOUT.leftAisleX
            } ${yPos - 6} L ${PARKING_LAYOUT.leftAisleX + 11} ${yPos + 10}`}
            fill="none"
            stroke={KURZGESAGT_BATTERY_COLORS.cyanLight}
            strokeWidth={4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={`M ${PARKING_LAYOUT.rightAisleX - 11} ${yPos + 10} L ${
              PARKING_LAYOUT.rightAisleX
            } ${yPos - 6} L ${PARKING_LAYOUT.rightAisleX + 11} ${yPos + 10}`}
            fill="none"
            stroke={KURZGESAGT_BATTERY_COLORS.cyanLight}
            strokeWidth={4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      ))}

      {/* دیواره میانی جداکننده ستون ۲ و ۳ */}
      <line
        x1={410}
        y1={98}
        x2={410}
        y2={588}
        stroke={accentColor}
        strokeWidth={3}
        opacity={0.35}
      />

      {/* ۲۰ جایگاه پارک (هر جایگاه = ۵ درصد ظرفیت باتری) */}
      {PARKING_SPOTS.map((spot) => {
        const isHighlighted = highlightSet.has(spot.id);
        const left = spot.x - bayWidth / 2;
        const top = spot.y - bayHeight / 2;

        return (
          <g key={spot.id}>
            {/* پس‌زمینه جایگاه */}
            <rect
              x={left + 3}
              y={top + 3}
              width={bayWidth - 6}
              height={bayHeight - 6}
              rx={12}
              fill={
                isHighlighted
                  ? KURZGESAGT_BATTERY_COLORS.gold
                  : '#0E153D'
              }
              opacity={isHighlighted ? 0.22 + highlightPulse * 0.28 : 0.85}
            />

            {/* دورخط جایگاه */}
            <rect
              x={left}
              y={top}
              width={bayWidth}
              height={bayHeight}
              rx={13}
              fill="none"
              stroke={
                isHighlighted
                  ? KURZGESAGT_BATTERY_COLORS.gold
                  : 'rgba(130, 170, 255, 0.34)'
              }
              strokeWidth={isHighlighted ? 4.5 : 2.5}
              strokeDasharray={isHighlighted ? '10 6' : undefined}
            />

            {/* نشانگر مرکزی P یا رادار چشمک‌زن */}
            {isHighlighted ? (
              <circle
                cx={spot.x}
                cy={spot.y}
                r={10 + highlightPulse * 7}
                fill={KURZGESAGT_BATTERY_COLORS.gold}
                opacity={0.85}
              />
            ) : (
              <circle
                cx={spot.x}
                cy={spot.y}
                r={4.5}
                fill={accentColor}
                opacity={0.28}
              />
            )}
          </g>
        );
      })}

      {/* دروازه ورودی برق (شارژر) در پایین صفحه */}
      <g>
        <rect
          x={338}
          y={704}
          width={144}
          height={50}
          rx={14}
          fill="#192561"
          stroke={KURZGESAGT_BATTERY_COLORS.gold}
          strokeWidth={4}
        />
        <text
          x={410}
          y={737}
          textAnchor="middle"
          fill={KURZGESAGT_BATTERY_COLORS.goldLight}
          fontSize={22}
          fontWeight={900}
          fontFamily="Vazirmatn, sans-serif"
        >
          ورودی برق
        </text>
      </g>

      {/* برچسب وضعیت زنده بالای پارکینگ */}
      {headerLabel ? (
        <g>
          <rect
            x={224}
            y={50}
            width={372}
            height={46}
            rx={16}
            fill={KURZGESAGT_BATTERY_COLORS.plateBg}
            stroke={accentColor}
            strokeWidth={3.2}
          />
          <text
            x={410}
            y={81}
            textAnchor="middle"
            fill={KURZGESAGT_BATTERY_COLORS.textPrimary}
            fontSize={24}
            fontWeight={900}
            fontFamily="Vazirmatn, sans-serif"
          >
            {headerLabel}
          </text>
        </g>
      ) : null}

      {/* لایه ماشین‌های متحرک و پارک‌شده */}
      {children}
    </svg>
  );
};
