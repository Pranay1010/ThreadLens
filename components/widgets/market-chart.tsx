import { useId } from "react";

import type { MarketDataPoint } from "@/types/market";

interface MarketChartProps {
  data: MarketDataPoint[];
  isPositive: boolean;
  assetName: string;
}

const WIDTH = 360;
const HEIGHT = 32;
const PADDING = 3;

function getCoordinates(data: MarketDataPoint[]) {
  const values = data.map(({ value }) => value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;

  return data.map(({ value }, index) => ({
    x: PADDING + (index / Math.max(data.length - 1, 1)) * (WIDTH - PADDING * 2),
    y: PADDING + ((max - value) / range) * (HEIGHT - PADDING * 2),
  }));
}

export function MarketChart({ data, isPositive, assetName }: MarketChartProps) {
  const gradientId = useId().replaceAll(":", "");
  const coordinates = getCoordinates(data);
  const linePath = coordinates
    .map(({ x, y }, index) => `${index === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`)
    .join(" ");
  const first = coordinates[0];
  const last = coordinates.at(-1);
  const areaPath =
    first && last
      ? `${linePath} L${last.x.toFixed(2)},${HEIGHT} L${first.x.toFixed(2)},${HEIGHT} Z`
      : "";
  const color = isPositive ? "#16a36a" : "#e05265";

  return (
    <svg
      role="img"
      aria-label={`${assetName} seven-day price trend`}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className="h-8 w-full overflow-visible"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.22" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#${gradientId})`} />
      <path
        d={linePath}
        fill="none"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
      />
      {last ? (
        <>
          <circle cx={last.x} cy={last.y} r="4" fill={color} opacity="0.18" />
          <circle cx={last.x} cy={last.y} r="2" fill={color} />
        </>
      ) : null}
    </svg>
  );
}
