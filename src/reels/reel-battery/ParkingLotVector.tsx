import React from 'react';
import { PALETTE, TYPOGRAPHY } from './constants';

export interface ParkingSpotData {
  /** شناسه جایگاه از ۰ تا ۱۹ */
  id: number;
  /** ردیف از ۰ (بالاترین/ته‌ترین ردیف) تا ۴ (نزدیک‌ترین به ورودی) */
  row: number;
  /** ستون از ۰ تا ۳ (چپ به راست) */
  col: number;
  /** مختصات مرکز جایگاه پارک */
  x: number;
  y: number;
  /** مختصات افقی راهروی متصل به این جایگاه */
  aisleX: number;
  /** زاویه نهایی ماشین پس از پارک (۰ رو به بالا، ۹۰ رو به راست، -۹۰ رو به چپ) */
  parkAngle: number;
  /** آیا جزو ۴ جایگاه پراکنده و انتهایی (۲۰ درصد آخر) است؟ */
  isFinalTwenty: boolean;
  /** رنگ ثابت ماشین اختصاص‌یافته به این جایگاه */
  carColor: string;
}

// مختصات استاندارد بوم پارکینگ (سازگار با منطقه امن اینستاگرام)
export const PARKING_LAYOUT = {
  viewBoxWidth: 840,
  viewBoxHeight: 780,
  centerX: 414,
  leftAisleX: 228,
  rightAisleX: 600,
  entryY: 748,
  bottomLaneY: 654,
  topLaneY: 78,
  bayWidth: 114,
  bayHeight: 84,
  rowHeight: 96,
  firstRowTopY: 116,
};

// شناسه ۴ جایگاه پراکنده انتهایی (نماینده ۲۰ درصد آخر باتری)
const FINAL_TWENTY_IDS = new Set([0, 2, 7, 9]);

const COL_CENTERS = [113, 343, 485, 715];
const COL_AISLES = [
  PARKING_LAYOUT.leftAisleX,
  PARKING_LAYOUT.leftAisleX,
  PARKING_LAYOUT.rightAisleX,
  PARKING_LAYOUT.rightAisleX,
];
// ماشین از راهرو وارد جایگاه می‌شود: ستون ۰ و ۲ رو به چپ/راستِ بیرون، ستون ۱ و ۳ برعکس
const COL_PARK_ANGLES = [-90, 90, -90, 90];

/**
 * لیست کامل ۲۰ جایگاه پارکینگ با مختصات دقیق برای موتور حرکت (قدم ۷)
 */
export const PARKING_SPOTS: ParkingSpotData[] = (() => {
  const spots: ParkingSpotData[] = [];
  let id = 0;

  for (let row = 0; row < 5; row++) {
    const centerY =
      PARKING_LAYOUT.firstRowTopY +
      row * PARKING_LAYOUT.rowHeight +
      PARKING_LAYOUT.rowHeight / 2;

    for (let col = 0; col < 4; col++) {
      spots.push({
        id,
        row,
        col,
        x: COL_CENTERS[col],
        y: centerY,
        aisleX: COL_AISLES[col],
        parkAngle: COL_PARK_ANGLES[col],
        isFinalTwenty: FINAL_TWENTY_IDS.has(id),
        carColor: PALETTE.carColors[(id * 5 + row) % PALETTE.carColors.length],
      });
      id++;
    }
  }

  return spots;
})();

export interface CarSvgProps {
  x: number;
  y: number;
  /** زاویه حرکت به درجه (۰ = رو به بالا، ۹۰ = رو به راست، -۹۰ = رو به چپ) */
  angle?: number;
  color?: string;
  scale?: number;
  /** روشن بودن نور چراغ جلو (هنگام جستجوی جای خالی) */
  headlightsOn?: boolean;
  /** روشن بودن چراغ ترمز قرمز (هنگام کاهش سرعت و احتیاط) */
  braking?: boolean;
  /** نمایش رعدوبرق کوچک روی سقف (تاکید بر استعاره برق = ماشین) */
  showBolt?: boolean;
  opacity?: number;
}

/**
 * وکتور ماشین مینیمال از نمای بالا (قابل استفاده داخل SVG پارکینگ)
 * ابعاد استاندارد: عرض ۴۸ و طول ۸۲ پیکسل، مرکز روی (0, 0)
 */
export const CarSvg: React.FC<CarSvgProps> = ({
  x,
  y,
  angle = 0,
  color = PALETTE.chargeFast,
  scale = 1,
  headlightsOn = false,
  braking = false,
  showBolt = true,
  opacity = 1,
}) => {
  return (
    <g
      transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${angle.toFixed(1)}) scale(${scale})`}
      opacity={opacity}
    >
      {/* مخروط نور چراغ جلو در حالت حرکت یا جستجو */}
      {headlightsOn && (
        <g opacity="0.26">
          <path d="M -15 -41 L -30 -92 L -4 -92 Z" fill={PALETTE.accentGold} />
          <path d="M 15 -41 L 4 -92 L 30 -92 Z" fill={PALETTE.accentGold} />
        </g>
      )}

      {/* سایه کاغذی نرم زیر بدنه ماشین */}
      <rect
        x="-21"
        y="-36"
        width="48"
        height="82"
        rx="14"
        fill="#11151A"
        opacity="0.48"
      />

      {/* آینه‌های بغل */}
      <rect
        x="-29"
        y="-14"
        width="8"
        height="11"
        rx="3"
        fill={color}
        stroke={PALETTE.ink}
        strokeWidth="3"
      />
      <rect
        x="21"
        y="-14"
        width="8"
        height="11"
        rx="3"
        fill={color}
        stroke={PALETTE.ink}
        strokeWidth="3"
      />

      {/* بدنه اصلی ماشین */}
      <rect
        x="-24"
        y="-41"
        width="48"
        height="82"
        rx="14"
        fill={color}
        stroke={PALETTE.ink}
        strokeWidth="4.5"
      />

      {/* شیشه جلو */}
      <path
        d="M -16 -22 Q 0 -28 16 -22 L 14 -9 Q 0 -13 -14 -9 Z"
        fill={PALETTE.ink}
      />
      {/* انعکاس نور روی شیشه جلو */}
      <line
        x1="-10"
        y1="-19"
        x2="6"
        y2="-19"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.35"
      />

      {/* شیشه عقب */}
      <path
        d="M -14 17 Q 0 21 14 17 L 15 26 Q 0 30 -15 26 Z"
        fill={PALETTE.ink}
      />

      {/* سقف ماشین */}
      <rect
        x="-14"
        y="-7"
        width="28"
        height="22"
        rx="6"
        fill="#FFFFFF"
        opacity="0.24"
      />

      {/* آیکون رعد و برق ظریف روی سقف (برق = ماشین) */}
      {showBolt && (
        <path
          d="M 2 -5 L -5 4 H 0 L -2 12 L 5 3 H 0 L 2 -5 Z"
          fill={PALETTE.cardBg}
          stroke={PALETTE.ink}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      )}

      {/* چراغ‌های جلو */}
      <rect
        x="-17"
        y="-41"
        width="9"
        height="4.5"
        rx="2"
        fill={headlightsOn ? '#FFF3B0' : PALETTE.cardBg}
      />
      <rect
        x="8"
        y="-41"
        width="9"
        height="4.5"
        rx="2"
        fill={headlightsOn ? '#FFF3B0' : PALETTE.cardBg}
      />

      {/* چراغ‌های عقب / ترمز */}
      <rect
        x="-17"
        y="36.5"
        width="10"
        height="4.5"
        rx="2"
        fill={braking ? '#FF3B30' : '#9E2A2B'}
      />
      <rect
        x="7"
        y="36.5"
        width="10"
        height="4.5"
        rx="2"
        fill={braking ? '#FF3B30' : '#9E2A2B'}
      />

      {/* هاله قرمز هنگام ترمز گرفتن */}
      {braking && (
        <g opacity="0.45">
          <circle cx="-12" cy="43" r="8" fill="#FF3B30" />
          <circle cx="12" cy="43" r="8" fill="#FF3B30" />
        </g>
      )}
    </g>
  );
};

interface StandaloneCarProps {
  width?: number;
  color?: string;
  angle?: number;
  headlightsOn?: boolean;
  showBolt?: boolean;
}

/**
 * نسخه مستقل وکتور ماشین برای استفاده در کارت‌های توضیحی (مثل صحنه ۲)
 */
export const StandaloneCar: React.FC<StandaloneCarProps> = ({
  width = 120,
  color = PALETTE.chargeFast,
  angle = 0,
  headlightsOn = false,
  showBolt = true,
}) => {
  const height = Math.round(width * 1.25);
  return (
    <div
      style={{
        width,
        height,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        direction: 'ltr',
      }}
    >
      <svg width={width} height={height} viewBox="-60 -75 120 150" fill="none">
        <CarSvg
          x={0}
          y={0}
          angle={angle}
          color={color}
          scale={1.2}
          headlightsOn={headlightsOn}
          showBolt={showBolt}
        />
      </svg>
    </div>
  );
};

interface ParkingLotBoardProps {
  /** عرض نمایشی نقشه پارکینگ */
  width?: number;
  /** نمایش سرِ باتری در بالای نقشه برای تاکید بر استعاره «باتری = پارکینگ» */
  showBatteryCap?: boolean;
  /** شناسه جایگاه‌هایی که باید با رنگ طلایی چشمک‌زن برجسته شوند (جاهای خالی باقیمانده) */
  highlightSpotIds?: number[];
  /** میزان شفافیت ضربان هایلایت (بین ۰ تا ۱) */
  highlightPulse?: number;
  /** برچسب بالای پارکینگ (اختیاری) */
  headerLabel?: string;
  /** لایه ماشین‌های متحرک که از قدم ۷ (ParkingEngine) درون SVG تزریق می‌شوند */
  children?: React.ReactNode;
}

/**
 * نقشه دید از بالای پارکینگ ۲۰ ظرفیتی با سبک کاغذی استودیویی
 */
export const ParkingLotBoard: React.FC<ParkingLotBoardProps> = ({
  width = 820,
  showBatteryCap = true,
  highlightSpotIds = [],
  highlightPulse = 0.7,
  headerLabel,
  children,
}) => {
  const highlightSet = new Set(highlightSpotIds);
  const aspectHeight = Math.round(
    (width * PARKING_LAYOUT.viewBoxHeight) / PARKING_LAYOUT.viewBoxWidth
  );

  return (
    <div
      style={{
        width,
        height: aspectHeight,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        direction: 'ltr',
      }}
    >
      <svg
        width={width}
        height={aspectHeight}
        viewBox={`0 0 ${PARKING_LAYOUT.viewBoxWidth} ${PARKING_LAYOUT.viewBoxHeight}`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* سرِ باتری بالای قاب پارکینگ (پیوند بصری باتری و پارکینگ) */}
        {showBatteryCap && (
          <g>
            <rect
              x="346"
              y="10"
              width="154"
              height="30"
              rx="10"
              fill={PALETTE.shadowHard}
            />
            <rect
              x="338"
              y="4"
              width="152"
              height="30"
              rx="10"
              fill={PALETTE.cardBg}
              stroke={PALETTE.ink}
              strokeWidth="6"
            />
          </g>
        )}

        {/* سایه سخت استودیویی کل قاب پارکینگ */}
        <rect
          x="36"
          y="38"
          width="780"
          height="712"
          rx="34"
          fill={PALETTE.shadowHard}
        />

        {/* قاب کاغذی بیرونی پارکینگ */}
        <rect
          x="24"
          y="26"
          width="780"
          height="712"
          rx="34"
          fill={PALETTE.cardBg}
          stroke={PALETTE.ink}
          strokeWidth="7"
        />

        {/* کف آسفالت داخل پارکینگ */}
        <rect
          x="44"
          y="46"
          width="740"
          height="672"
          rx="24"
          fill={PALETTE.asphalt}
          stroke={PALETTE.ink}
          strokeWidth="4"
        />

        {/* مسیرهای حرکت (دو راهرو عمودی + مسیر ارتباطی بالا و پایین) */}
        <g fill={PALETTE.asphaltLight}>
          {/* راهروی چپ */}
          <rect x="176" y="64" width="104" height="632" rx="14" />
          {/* راهروی راست */}
          <rect x="548" y="64" width="104" height="632" rx="14" />
          {/* مسیر اتصال پایینی نزدیک ورودی */}
          <rect x="176" y="612" width="476" height="84" rx="16" />
          {/* مسیر دوربرگردان بالایی */}
          <rect x="176" y="58" width="476" height="48" rx="14" />
        </g>

        {/* خط‌چین وسط راهروها برای حس جاده واقعی */}
        <g
          stroke={PALETTE.laneLine}
          strokeWidth="3"
          strokeDasharray="14 14"
          strokeLinecap="round"
          opacity="0.3"
        >
          <line x1={PARKING_LAYOUT.leftAisleX} y1="114" x2={PARKING_LAYOUT.leftAisleX} y2="610" />
          <line x1={PARKING_LAYOUT.rightAisleX} y1="114" x2={PARKING_LAYOUT.rightAisleX} y2="610" />
          <line x1="250" y1={PARKING_LAYOUT.bottomLaneY} x2="578" y2={PARKING_LAYOUT.bottomLaneY} />
        </g>

        {/* فلش‌های جهت حرکت روی آسفالت */}
        <g fill={PALETTE.laneLine} opacity="0.22">
          <path d="M 228 240 L 216 260 H 240 Z" />
          <path d="M 228 480 L 216 500 H 240 Z" />
          <path d="M 600 240 L 588 260 H 612 Z" />
          <path d="M 600 480 L 588 500 H 612 Z" />
        </g>

        {/* جدول میانی جداکننده دو ستون داخلی */}
        <rect
          x="404"
          y="120"
          width="20"
          height="472"
          rx="10"
          fill="#4A5462"
          stroke={PALETTE.ink}
          strokeWidth="3"
        />

        {/* خط‌کشی تمام ۲۰ جایگاه پارکینگ */}
        {PARKING_SPOTS.map((spot) => {
          const left = spot.x - PARKING_LAYOUT.bayWidth / 2;
          const top = spot.y - PARKING_LAYOUT.bayHeight / 2;
          const right = left + PARKING_LAYOUT.bayWidth;
          const bottom = top + PARKING_LAYOUT.bayHeight;
          const isHighlighted = highlightSet.has(spot.id);
          // خط جلو که باز است (سمت راهرو)
          const openRight = spot.col === 0 || spot.col === 2;

          return (
            <g key={spot.id}>
              {/* هایلایت چشمک‌زن برای جاهای خالی باقی‌مانده در ۲۰ درصد آخر */}
              {isHighlighted && (
                <rect
                  x={left + 4}
                  y={top + 4}
                  width={PARKING_LAYOUT.bayWidth - 8}
                  height={PARKING_LAYOUT.bayHeight - 8}
                  rx="10"
                  fill={PALETTE.accentGold}
                  opacity={0.18 + highlightPulse * 0.28}
                  stroke={PALETTE.accentGold}
                  strokeWidth="3"
                  strokeDasharray="8 6"
                />
              )}

              {/* خطوط سفید U شکل هر جایگاه */}
              <path
                d={
                  openRight
                    ? `M ${right} ${top} H ${left} V ${bottom} H ${right}`
                    : `M ${left} ${top} H ${right} V ${bottom} H ${left}`
                }
                stroke={isHighlighted ? PALETTE.accentGold : PALETTE.laneLine}
                strokeWidth={isHighlighted ? '4' : '3.2'}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={isHighlighted ? 0.95 : 0.62}
              />

              {/* علامت کوچک P محو وسط جایگاه خالی */}
              <text
                x={spot.x}
                y={spot.y + 8}
                textAnchor="middle"
                fill={isHighlighted ? PALETTE.accentGold : PALETTE.laneLine}
                fontSize="22"
                fontWeight="800"
                opacity={isHighlighted ? 0.8 : 0.16}
                fontFamily="sans-serif"
              >
                P
              </text>
            </g>
          );
        })}

        {/* دروازه ورودی پایین پارکینگ (محل ورود جریان برق/ماشین‌ها) */}
        <g>
          {/* شکاف ورودی روی کادر پایین */}
          <rect x="358" y="694" width="112" height="58" fill={PALETTE.asphaltLight} />
          <line x1="358" y1="696" x2="358" y2="744" stroke={PALETTE.ink} strokeWidth="6" />
          <line x1="470" y1="696" x2="470" y2="744" stroke={PALETTE.ink} strokeWidth="6" />
          {/* فلش ورودی طلایی */}
          <path
            d="M 414 706 L 398 726 H 408 V 742 H 420 V 726 H 430 Z"
            fill={PALETTE.accentGold}
            stroke={PALETTE.ink}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </g>

        {/* برچسب بالای پارکینگ در صورت ارسال */}
        {headerLabel && (
          <g>
            <rect
              x="274"
              y="56"
              width="280"
              height="44"
              rx="14"
              fill={PALETTE.cardBg}
              stroke={PALETTE.ink}
              strokeWidth="4"
            />
            <text
              x="414"
              y="86"
              textAnchor="middle"
              fill={PALETTE.ink}
              fontSize="24"
              fontWeight="900"
              fontFamily={TYPOGRAPHY.fontFamily}
            >
              {headerLabel}
            </text>
          </g>
        )}

        {/* لایه ماشین‌ها و انیمیشن‌های داخلی (از ParkingEngine رندر می‌شوند) */}
        {children}
      </svg>
    </div>
  );
};