import React, { useMemo } from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { toPersianDigits } from '../../../engine';
import { KURZGESAGT_BATTERY_COLORS } from '../kurzgesagtTheme';
import {
  KurzgesagtCarSvg,
  KurzgesagtParkingLotBoard,
  PARKING_LAYOUT,
  PARKING_SPOTS,
  ParkingSpotData,
} from './KurzgesagtParkingLot';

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

const FAST_FILL_SPOTS: ParkingSpotData[] = (() => {
  const firstSixteen = PARKING_SPOTS.filter((s) => !s.isFinalTwenty);
  const colOrder = [0, 3, 1, 2];
  return [...firstSixteen].sort((a, b) => {
    if (b.row !== a.row) return b.row - a.row;
    return colOrder.indexOf(a.col) - colOrder.indexOf(b.col);
  });
})();

const FINAL_FOUR_SPOTS: ParkingSpotData[] = [9, 7, 2, 0]
  .map((id) => PARKING_SPOTS.find((s) => s.id === id))
  .filter((s): s is ParkingSpotData => Boolean(s));

const PREVIEW_SPOTS: ParkingSpotData[] = [16, 19, 17]
  .map((id) => PARKING_SPOTS.find((s) => s.id === id))
  .filter((s): s is ParkingSpotData => Boolean(s));

// حفظ دقیق زمان‌بندی ورود ماشین‌ها برای سینک ۱۰۰٪ با افکت‌های صوتی و ویس‌اور
const FAST_FILL_SCHEDULE: CarSchedule[] = FAST_FILL_SPOTS.map(
  (spot, index) => ({
    spot,
    startFrame: 12 + index * 22,
    duration: 62,
    color: spot.carColor,
  })
);

const CROWDED_SEARCH_SCHEDULE: CarSchedule[] = [
  {
    spot: FINAL_FOUR_SPOTS[0],
    startFrame: 18,
    duration: 155,
    color: KURZGESAGT_BATTERY_COLORS.amber,
  },
  {
    spot: FINAL_FOUR_SPOTS[1],
    startFrame: 115,
    duration: 165,
    color: KURZGESAGT_BATTERY_COLORS.gold,
  },
  {
    spot: FINAL_FOUR_SPOTS[2],
    startFrame: 235,
    duration: 165,
    color: KURZGESAGT_BATTERY_COLORS.amber,
  },
  {
    spot: FINAL_FOUR_SPOTS[3],
    startFrame: 355,
    duration: 170,
    color: KURZGESAGT_BATTERY_COLORS.gold,
  },
];

const PREVIEW_SCHEDULE: CarSchedule[] = PREVIEW_SPOTS.map((spot, index) => ({
  spot,
  startFrame: 12 + index * 58,
  duration: 72,
  color: spot.carColor,
}));

const buildBayWaypoints = (spot: ParkingSpotData): Point[] => [
  { x: PARKING_LAYOUT.centerX, y: PARKING_LAYOUT.entryY + 26 },
  { x: PARKING_LAYOUT.centerX, y: PARKING_LAYOUT.bottomLaneY },
  { x: spot.aisleX, y: PARKING_LAYOUT.bottomLaneY },
  { x: spot.aisleX, y: spot.y },
  { x: spot.x, y: spot.y },
];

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
  const angle = (Math.atan2(dx, -dy) * 180) / Math.PI;

  return { x: pos.x, y: pos.y, angle };
};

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

export interface KurzgesagtParkingEngineProps {
  mode: ParkingEngineMode;
  width?: number;
  showBatteryCap?: boolean;
  showLiveHeader?: boolean;
  customHeaderLabel?: string;
}

export const KurzgesagtParkingEngine: React.FC<
  KurzgesagtParkingEngineProps
> = ({
  mode,
  width = 650,
  showBatteryCap = true,
  showLiveHeader = true,
  customHeaderLabel,
}) => {
  const frame = useCurrentFrame();

  const spotPaths = useMemo(() => {
    const map = new Map<number, Point[]>();
    for (const spot of PARKING_SPOTS) {
      map.set(spot.id, buildRoundedPolyline(buildBayWaypoints(spot), 32, 8));
    }
    return map;
  }, []);

  const currentPercent = getParkingChargePercent(mode, frame);
  const pulse = (Math.sin(frame * 0.22) + 1) / 2;

  const highlightSpotIds =
    mode === 'crowded-search'
      ? CROWDED_SEARCH_SCHEDULE.filter(
          (item) => frame < item.startFrame + item.duration * 0.92
        ).map((item) => item.spot.id)
      : mode === 'overheat-rush'
      ? FINAL_FOUR_SPOTS.map((s) => s.id)
      : [];

  const accentColor =
    mode === 'overheat-rush'
      ? KURZGESAGT_BATTERY_COLORS.heatRed
      : mode === 'crowded-search'
      ? KURZGESAGT_BATTERY_COLORS.amber
      : KURZGESAGT_BATTERY_COLORS.cyan;

  const headerLabel =
    customHeaderLabel ??
    (showLiveHeader
      ? mode === 'overheat-rush'
        ? 'ترافیک و فشار بالا!'
        : `ظرفیت پُر شده: ${toPersianDigits(currentPercent)}٪`
      : undefined);

  const renderCars = () => {
    if (mode === 'preview') {
      return PREVIEW_SCHEDULE.map((item) => {
        if (frame < item.startFrame) return null;
        const rawT = Math.min(1, (frame - item.startFrame) / item.duration);
        const easedT = Easing.inOut(Easing.cubic)(rawT);
        const path = spotPaths.get(item.spot.id)!;
        const pose = samplePolyline(path, easedT);
        const isParked = rawT >= 1;

        return (
          <KurzgesagtCarSvg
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

    if (mode === 'fast-fill') {
      return FAST_FILL_SCHEDULE.map((item) => {
        if (frame < item.startFrame) return null;
        const rawT = Math.min(1, (frame - item.startFrame) / item.duration);
        const easedT = Easing.out(Easing.cubic)(rawT);
        const path = spotPaths.get(item.spot.id)!;
        const pose = samplePolyline(path, easedT);
        const isParked = rawT >= 1;

        return (
          <KurzgesagtCarSvg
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

    if (mode === 'crowded-search') {
      return (
        <>
          {FAST_FILL_SPOTS.map((spot) => (
            <KurzgesagtCarSvg
              key={`static-${spot.id}`}
              x={spot.x}
              y={spot.y}
              angle={spot.parkAngle}
              color={spot.carColor}
              headlightsOn={false}
              braking={false}
              opacity={0.86}
            />
          ))}

          {CROWDED_SEARCH_SCHEDULE.map((item) => {
            if (frame < item.startFrame) return null;
            const rawT = Math.min(1, (frame - item.startFrame) / item.duration);
            const { progress, isBraking } = cautiousProgress(rawT);
            const path = spotPaths.get(item.spot.id)!;
            const pose = samplePolyline(path, progress);
            const isParked = rawT >= 1;

            return (
              <g key={`search-${item.spot.id}`}>
                {!isParked ? (
                  <>
                    <circle
                      cx={pose.x}
                      cy={pose.y}
                      r={48 + pulse * 14}
                      fill="none"
                      stroke={KURZGESAGT_BATTERY_COLORS.gold}
                      strokeWidth={4}
                      strokeDasharray="9 7"
                      opacity={0.78}
                    />
                    <circle
                      cx={pose.x}
                      cy={pose.y}
                      r={32 + pulse * 8}
                      fill={KURZGESAGT_BATTERY_COLORS.amber}
                      opacity={0.18}
                    />
                  </>
                ) : null}
                <KurzgesagtCarSvg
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

    // حالت ۴: هجوم سریع به پارکینگ پُر (تنش، جرقه و داغ شدن در صحنه ۵)
    const rushCycle = (frame % 48) / 48;
    const rushEased = Easing.out(Easing.quad)(rushCycle);
    const jitterX = Math.sin(frame * 1.8) * 3.5;
    const jitterY = Math.cos(frame * 2.1) * 2.8;

    return (
      <>
        {FAST_FILL_SPOTS.map((spot) => (
          <KurzgesagtCarSvg
            key={`rush-static-${spot.id}`}
            x={spot.x}
            y={spot.y}
            angle={spot.parkAngle}
            color={spot.carColor}
            opacity={0.78}
          />
        ))}

        <KurzgesagtCarSvg
          x={PARKING_LAYOUT.leftAisleX + jitterX}
          y={interpolate(rushEased, [0, 1], [635, 415]) + jitterY}
          angle={0}
          color={KURZGESAGT_BATTERY_COLORS.heatRed}
          headlightsOn
          braking
        />
        <KurzgesagtCarSvg
          x={PARKING_LAYOUT.rightAisleX - jitterX}
          y={interpolate(rushEased, [0, 1], [650, 465]) - jitterY}
          angle={0}
          color={KURZGESAGT_BATTERY_COLORS.heatRed}
          headlightsOn
          braking
        />
        <KurzgesagtCarSvg
          x={PARKING_LAYOUT.centerX + jitterY}
          y={interpolate(rushEased, [0, 1], [760, 650])}
          angle={0}
          color={KURZGESAGT_BATTERY_COLORS.amber}
          headlightsOn
          braking
        />

        {/* جرقه‌های تنش حرارتی در راهروها */}
        <circle
          cx={PARKING_LAYOUT.leftAisleX}
          cy={385}
          r={18 + pulse * 14}
          fill={KURZGESAGT_BATTERY_COLORS.gold}
          opacity={0.35 + pulse * 0.35}
        />
        <circle
          cx={PARKING_LAYOUT.rightAisleX}
          cy={430}
          r={16 + pulse * 12}
          fill={KURZGESAGT_BATTERY_COLORS.heatRed}
          opacity={0.4 + pulse * 0.3}
        />

        {/* هاله قرمز تنش و گرما روی محوطه شلوغ */}
        <rect
          x={38}
          y={54}
          width={744}
          height={666}
          rx={26}
          fill={KURZGESAGT_BATTERY_COLORS.heatRed}
          opacity={0.1 + pulse * 0.16}
        />
      </>
    );
  };

  return (
    <KurzgesagtParkingLotBoard
      width={width}
      showBatteryCap={showBatteryCap}
      highlightSpotIds={highlightSpotIds}
      highlightPulse={pulse}
      headerLabel={headerLabel}
      accentColor={accentColor}
    >
      {renderCars()}
    </KurzgesagtParkingLotBoard>
  );
};
