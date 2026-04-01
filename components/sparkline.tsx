"use client";

type SparklineProps = {
  data: number[];
  direction: "up" | "down" | "flat";
};

export function Sparkline({ data, direction }: SparklineProps) {
  if (data.length < 2) {
    return <div className="loading-text">Waiting for enough live ticks to draw the last 60 seconds.</div>;
  }

  const width = 600;
  const height = 160;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  const points = data.map((value, index) => {
    const x = (index / (data.length - 1)) * width;
    const y = height - ((value - min) / range) * height;
    return `${x},${y}`;
  });

  const lineColor =
    direction === "up" ? "var(--positive)" : direction === "down" ? "var(--negative)" : "var(--neutral)";
  const areaPoints = [`0,${height}`, ...points, `${width},${height}`].join(" ");

  return (
    <svg
      className="sparkline-svg"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="BTC price sparkline showing the last 60 updates"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="spark-fill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={lineColor} stopOpacity="0.28" />
          <stop offset="100%" stopColor={lineColor} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <polyline points={areaPoints} fill="url(#spark-fill)" stroke="none" />
      <polyline
        points={points.join(" ")}
        fill="none"
        stroke={lineColor}
        strokeWidth="4"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}
