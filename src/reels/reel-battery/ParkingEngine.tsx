import React, { useMemo } from 'react';
import { useCurrentFrame, interpolate, Easing } from 'remotion';
import { PALETTE } from './constants';
import {
  CarSvg,
  ParkingLotBoard,
  PARKING_LAYOUT,
  PARKING_SPOTS,
  ParkingSpotData,
} from './ParkingLotVector';

export type ParkingEngineMode =
  | 'preview'
  | 'fast-fill'
  | 'crowded-search'
  | 'overheat-rush';

interface Point {
  x: number;
  y: number;
}

interface CarSchedule {
  spot: ParkingSpotData;
  startFrame: number;
  duration: number;
  color: string;
}

/** تبدیل اعداد انگلیسی به فارسی برای برچسب وضعیت */
const toPersianDigits = (value: number | string): string => {
  const digits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return String(value).replace(/\d/g, (d) => digits[Number(d)]);
};

// ۱۶ جایگاه اول (۰ تا ۸۰ درصد) مرتب‌شده از نزدیک‌ترین ردیف به ورودی با تناوب چپ و راست
const FAST_FILL_SPOTS: ParkingSpotData[] = (() => {
  const firstSixteen = PARKING_SPOTS.filter((s) => !s.isFinalTwenty);
  const colOrder = [0, 3, 1, 2]; // تناوب راهروی چپ و راست برای جلوگیری از برخورد
  return [...firstSixteen].sort((a, b) => {
    if (b.row !== a.row) return b.row - a.row; // ابتدا ردیف‌های پایین‌تر (نزدیک به در)
    return colOrder.indexOf(a.col) - colOrder.indexOf(b.col);
  });
})();

// ۴ جایگاه پراکنده انتهایی (۸۰ تا ۱۰۰ درصد) با ترتیب ورود غیرمتداخل
const FINAL_FOUR_SPOTS: ParkingSpotData[] = [9, 7, 2, 0]
  .map((id) => PARKING_SPOTS.find((s) => s.id === id))
  .filter((s): s is ParkingSpotData => Boolean(s));

// ۳ جایگاه نمونه برای صحنه معرفی (صحنه ۲)
const PREVIEW_SPOTS: ParkingSpotData[] = [16, 19, 17]
  .map((id) => PARKING_SPOTS.find((s) => s.id === id))
  .filter((s): s is ParkingSpotData => Boolean(s));

// جدول زمان‌بندی ورود ماشین‌ها در حالت شارژ سریع (صحنه ۳ — ۱۶ ثانیه)
const FAST_FILL_SCHEDULE: CarSchedule[] = FAST_FILL_SPOTS.map(
  (spot, index) => ({
    spot,
    startFrame: 12 + index * 22,
    duration: 62,
    color: spot.carColor,
  })
);

// جدول زمان‌بندی جستجوی آهسته در پارکینگ شلوغ (صحنه ۴ — ۱۹ ثانیه)
const CROWDED_SEARCH_SCHEDULE: CarSchedule[] = [
  { spot: FINAL_FOUR_SPOTS[0], startFrame: 18, duration: 155, color: PALETTE.chargeSlow },
  { spot: FINAL_FOUR_SPOTS[1], startFrame: 115, duration: 165, color: PALETTE.accentGold },
  { spot: FINAL_FOUR_SPOTS[2], startFrame: 235, duration: 165, color: PALETTE.chargeSlow },
  { spot: FINAL_FOUR_SPOTS[3], startFrame: 355, duration: 170, color: PALETTE.accentGold },
];

// جدول زمان‌بندی نمونه برای صحنه ۲
const PREVIEW_SCHEDULE: CarSchedule[] = PREVIEW_SPOTS.map((spot, index) => ({
  spot,
  startFrame: 12 + index * 58,
  duration: 72,
  color: spot.carColor,
}));

/**
 * ساخت مسیر اصلی از درِ ورودی تا مرکز جایگاه پارک
 */
const buildBayWaypoints = (spot: ParkingSpotData): Point[] => [
  { x: PARKING_LAYOUT.centerX, y: PARKING_LAYOUT.entryY + 26 },
  { x: PARKING_LAYOUT.centerX, y: PARKING_LAYOUT.bottomLaneY },
  { x: spot.aisleX, y: PARKING_LAYOUT.bottomLaneY },
  { x: spot.aisleX, y: spot.y },
  { x: spot.x, y: spot.y },
];

/**
 * تبدیل گوشه‌های تیز ۹۰ درجه مسیر به قوس‌های نرم (Quadratic Bezier)
 * تا ماشین‌ها هنگام پیچیدن در راهرو و ورود به پارک، طبیعی فرمان بگیرند
 */
const buildRoundedPolyline = (
  waypoints: Point[],
  cornerRadius = 32,
  arcSteps = 8
): Point[] => {
  if (waypoints.length < 3) return waypoints;

  const result: Point[] = [waypoints[0]];

  for (let i = 1; i < waypoints.length - 1; i++) {
    const prev = waypoints[i - 1];
    const curr = waypoints[i];
    const next = waypoints[i + 1];

    const v1x = curr.x - prev.x;
    const v1y = curr.y - prev.y;
    const len1 = Math.hypot(v1x, v1y);

    const v2x = next.x - curr.x;
    const v2y = next.y - curr.y;
    const len2 = Math.hypot(v2x, v2y);

    if (len1 < 1 || len2 < 1) {
      result.push(curr);
      continue;
    }

    const r = Math.min(cornerRadius, len1 * 0.45, len2 * 0.45);
    const startPt: Point = {
      x: curr.x - (v1x / len1) * r,
      y: curr.y - (v1y / len1) * r,
    };
    const endPt: Point = {
      x: curr.x + (v2x / len2) * r,
      y: curr.y + (v2y / len2) * r,
    };

    result.push(startPt);

    for (let step = 1; step <= arcSteps; step++) {
      const u = step / arcSteps;
      const inv = 1 - u;
      result.push({
        x: inv * inv * startPt.x + 2 * inv * u * curr.x + u * u * endPt.x,
        y: inv * inv * startPt.y + 2 * inv * u * curr.y + u * u * endPt.y,
      });
    }
  }

  result.push(waypoints[waypoints.length - 1]);
  return result;
};

/**
 * محاسبه دقیق مختصات (x, y) و زاویه فرمان ماشین در هر نقطه از مسیر (t بین ۰ تا ۱)
 */
const samplePolyline = (
  poly: Point[],
  t: number
): { x: number; y: number; angle: number } => {
  const clampedT = Math.max(0, Math.min(1, t));
  const cumDist: number[] = [0];

  for (let i = 1; i < poly.length; i++) {
    const d = Math.hypot(poly[i].x - poly[i - 1].x, poly[i].y - poly[i - 1].y);
    cumDist.push(cumDist[i - 1] + d);
  }

  const totalLen = cumDist[cumDist.length - 1] || 1;

  const pointAt = (dist: number): Point => {
    const clampedD = Math.max(0, Math.min(totalLen, dist));
    for (let i = 1; i < cumDist.length; i++) {
      if (clampedD <= cumDist[i]) {
        const segLen = cumDist[i] - cumDist[i - 1] || 1;
        const ratio = (clampedD - cumDist[i - 1]) / segLen;
        return {
          x: poly[i - 1].x + (poly[i].x - poly[i - 1].x) * ratio,
          y: poly[i - 1].y + (poly[i].y - poly[i - 1].y) * ratio,
        };
      }
    }
    return poly[poly.length - 1];
  };

  const targetDist = clampedT * totalLen;
  const pos = pointAt(targetDist);
  const back = pointAt(Math.max(0, targetDist - 8));
  const ahead = pointAt(Math.min(totalLen, targetDist + 8));

  const dx = ahead.x - back.x;
  const dy = ahead.y - back.y;
  // در وکتور ماشین، زاویه ۰ رو به بالا (0, -1) است
  const angle = (Math.atan2(dx, -dy) * 180) / Math.PI;

  return { x: pos.x, y: pos.y, angle };
};

/**
 * منحنی حرکت محتاطانه برای ۲۰ درصد آخر:
 * ماشین حین عبور از ردیف‌های پر سرعتش را کم می‌کند (ترمز و جستجو) و هیچ‌وقت عقب نمی‌رود
 */
const cautiousProgress = (
  rawT: number
): { progress: number; isBraking: boolean } => {
  const clamped = Math.max(0, Math.min(1, rawT));
  const progress =
    clamped + (0.62 / (6 * Math.PI)) * Math.sin(6 * Math.PI * clamped);
  const speedDerivative = 1 + 0.62 * Math.cos(6 * Math.PI * clamped);
  const isBraking = speedDerivative < 0.7 || clamped > 0.86;
  return {
    progress: Math.max(0, Math.min(1, progress)),
    isBraking,
  };
};

/**
 * تابع کمکی برای دریافت درصد دقیق پر شدن پارکینگ در هر فریم
 * (برای هماهنگ کردن عدد درصد یا نوار شارژ در صحنه‌های ۳ و ۴)
 */
export const getParkingChargePercent = (
  mode: ParkingEngineMode,
  frame: number
): number => {
  if (mode === 'preview') {
    const parked = PREVIEW_SCHEDULE.filter(
      (item) => frame >= item.startFrame + item.duration * 0.85
    ).length;
    return parked * 5;
  }

  if (mode === 'fast-fill') {
    let total = 0;
    for (const item of FAST_FILL_SCHEDULE) {
      const local = interpolate(
        frame,
        [item.startFrame, item.startFrame + item.duration],
        [0, 1],
        { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
      );
      total += local * 5;
    }
    return Math.min(80, Math.round(total));
  }

  if (mode === 'crowded-search') {
    let extra = 0;
    for (const item of CROWDED_SEARCH_SCHEDULE) {
      const local = interpolate(
        frame,
        [item.startFrame + item.duration * 0.7, item.startFrame + item.duration],
        [0, 1],
        { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
      );
      extra += local * 5;
    }
    return Math.min(100, Math.round(80 + extra));
  }

  return 80;
};

interface ParkingEngineProps {
  mode: ParkingEngineMode;
  width?: number;
  showBatteryCap?: boolean;
  /** نمایش خودکار برچسب درصد شارژ روی بالای پارکینگ */
  showLiveHeader?: boolean;
  /** متن دلخواه جایگزین برچسب بالا */
  customHeaderLabel?: string;
}

/**
 * موتور کامل انیمیشن پارکینگ و ماشین‌ها (قابل استفاده مستقیم در صحنه‌های ۲ تا ۵)
 */
export const ParkingEngine: React.FC<ParkingEngineProps> = ({
  mode,
  width = 820,
  showBatteryCap = true,
  showLiveHeader = true,
  customHeaderLabel,
}) => {
  const frame = useCurrentFrame();

  // کش کردن مسیرهای نرم‌شده برای عملکرد روان در پیش‌نمایش و رندر
  const spotPaths = useMemo(() => {
    const map = new Map<number, Point[]>();
    for (const spot of PARKING_SPOTS) {
      map.set(spot.id, buildRoundedPolyline(buildBayWaypoints(spot), 32, 8));
    }
    return map;
  }, []);

  const currentPercent = getParkingChargePercent(mode, frame);
  const pulse = (Math.sin(frame * 0.22) + 1) / 2;

  // تعیین جایگاه‌های خالی چشمک‌زن در حالت پارکینگ شلوغ
  const highlightSpotIds =
    mode === 'crowded-search'
      ? CROWDED_SEARCH_SCHEDULE.filter(
          (item) => frame < item.startFrame + item.duration * 0.92
        ).map((item) => item.spot.id)
      : mode === 'overheat-rush'
      ? FINAL_FOUR_SPOTS.map((s) => s.id)
      : [];

  const headerLabel =
    customHeaderLabel ??
    (showLiveHeader
      ? mode === 'overheat-rush'
        ? 'ترافیک و فشار بالا!'
        : `ظرفیت پُر شده: ${toPersianDigits(currentPercent)}٪`
      : undefined);

  // رندر ماشین‌ها بر اساس حالت انتخاب‌شده
  const renderCars = () => {
    // حالت ۱: معرفی استعاره (صحنه ۲)
    if (mode === 'preview') {
      return PREVIEW_SCHEDULE.map((item) => {
        if (frame < item.startFrame) return null;
        const rawT = Math.min(1, (frame - item.startFrame) / item.duration);
        const easedT = Easing.inOut(Easing.cubic)(rawT);
        const path = spotPaths.get(item.spot.id)!;
        const pose = samplePolyline(path, easedT);
        const isParked = rawT >= 1;

        return (
          <CarSvg
            key={`preview-${item.spot.id}`}
            x={isParked ? item.spot.x : pose.x}
            y={isParked ? item.spot.y : pose.y}
            angle={isParked ? item.spot.parkAngle : pose.angle}
            color={item.color}
            headlightsOn={!isParked}
            braking={!isParked && rawT > 0.85}
          />
        );
      });
    }

    // حالت ۲: پارکینگ خالی و شارژ سریع تا ۸۰٪ (صحنه ۳)
    if (mode === 'fast-fill') {
      return FAST_FILL_SCHEDULE.map((item) => {
        if (frame < item.startFrame) return null;
        const rawT = Math.min(1, (frame - item.startFrame) / item.duration);
        const easedT = Easing.out(Easing.cubic)(rawT);
        const path = spotPaths.get(item.spot.id)!;
        const pose = samplePolyline(path, easedT);
        const isParked = rawT >= 1;

        return (
          <CarSvg
            key={`fast-${item.spot.id}`}
            x={isParked ? item.spot.x : pose.x}
            y={isParked ? item.spot.y : pose.y}
            angle={isParked ? item.spot.parkAngle : pose.angle}
            color={item.color}
            headlightsOn={!isParked}
            braking={!isParked && rawT > 0.9}
          />
        );
      });
    }

    // حالت ۳: پارکینگ شلوغ و ورود با احتیاط در ۲۰٪ آخر (صحنه ۴)
    if (mode === 'crowded-search') {
      return (
        <>
          {/* ۱۶ ماشین از قبل پارک‌شده (۸۰ درصد اول) */}
          {FAST_FILL_SPOTS.map((spot) => (
            <CarSvg
              key={`static-${spot.id}`}
              x={spot.x}
              y={spot.y}
              angle={spot.parkAngle}
              color={spot.carColor}
              headlightsOn={false}
              braking={false}
              opacity={0.92}
            />
          ))}

          {/* ۴ ماشین جدید در حال جستجو و حرکت محتاطانه */}
          {CROWDED_SEARCH_SCHEDULE.map((item) => {
            if (frame < item.startFrame) return null;
            const rawT = Math.min(1, (frame - item.startFrame) / item.duration);
            const { progress, isBraking } = cautiousProgress(rawT);
            const path = spotPaths.get(item.spot.id)!;
            const pose = samplePolyline(path, progress);
            const isParked = rawT >= 1;

            return (
              <g key={`search-${item.spot.id}`}>
                {/* حلقه راهنمای توجه دور ماشینِ در حال جستجو */}
                {!isParked && (
                  <circle
                    cx={pose.x}
                    cy={pose.y}
                    r={44 + pulse * 10}
                    fill="none"
                    stroke={PALETTE.accentGold}
                    strokeWidth="3.5"
                    strokeDasharray="8 6"
                    opacity={0.7}
                  />
                )}
                <CarSvg
                  x={isParked ? item.spot.x : pose.x}
                  y={isParked ? item.spot.y : pose.y}
                  angle={isParked ? item.spot.parkAngle : pose.angle}
                  color={item.color}
                  headlightsOn={!isParked}
                  braking={!isParked && isBraking}
                />
              </g>
            );
          })}
        </>
      );
    }

    // حالت ۴: هجوم سریع به پارکینگ پُر (نمایش تنش و داغ شدن در صحنه ۵)
    const rushCycle = (frame % 48) / 48;
    const rushEased = Easing.out(Easing.quad)(rushCycle);
    const jitterX = Math.sin(frame * 1.8) * 3;
    const jitterY = Math.cos(frame * 2.1) * 2.5;

    return (
      <>
        {/* ۱۶ ماشین پارک‌شده */}
        {FAST_FILL_SPOTS.map((spot) => (
          <CarSvg
            key={`rush-static-${spot.id}`}
            x={spot.x}
            y={spot.y}
            angle={spot.parkAngle}
            color={spot.carColor}
            opacity={0.82}
          />
        ))}

        {/* ماشین‌های مهاجم در راهرو و ورودی با ترمز شدید و تنش */}
        <CarSvg
          x={PARKING_LAYOUT.leftAisleX + jitterX}
          y={interpolate(rushEased, [0, 1], [635, 420]) + jitterY}
          angle={0}
          color={PALETTE.accentRed}
          headlightsOn
          braking
        />
        <CarSvg
          x={PARKING_LAYOUT.rightAisleX - jitterX}
          y={interpolate(rushEased, [0, 1], [650, 470]) - jitterY}
          angle={0}
          color={PALETTE.accentRed}
          headlightsOn
          braking
        />
        <CarSvg
          x={PARKING_LAYOUT.centerX + jitterY}
          y={interpolate(rushEased, [0, 1], [760, 654])}
          angle={0}
          color={PALETTE.accentRed}
          headlightsOn
          braking
        />

        {/* هاله قرمز تنش و گرما روی محوطه شلوغ */}
        <rect
          x="46"
          y="48"
          width="736"
          height="668"
          rx="22"
          fill={PALETTE.accentRed}
          opacity={0.08 + pulse * 0.14}
        />
      </>
    );
  };

  return (
    <ParkingLotBoard
      width={width}
      showBatteryCap={showBatteryCap}
      highlightSpotIds={highlightSpotIds}
      highlightPulse={pulse}
      headerLabel={headerLabel}
    >
      {renderCars()}
    </ParkingLotBoard>
  );
};