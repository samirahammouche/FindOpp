import { buildViewsChart } from "../../utils/chart";

/** "Views over 30 days": SVG line chart (no chart library). */
export default function ViewsChart({ data }) {
  const chart = buildViewsChart(data);
  if (!chart) return <p className="empty">No views yet. They will appear here once your publications are online.</p>;

  return (
    <>
      <p className="muted small">{chart.period}</p>
      <svg className="chart" viewBox={`-60 -20 ${chart.width + 80} ${chart.height + 60}`} role="img" aria-label={`${chart.total} views over 30 days`}>
        <defs>
          <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1E4E8C" stopOpacity=".16" />
            <stop offset="1" stopColor="#1E4E8C" stopOpacity="0" />
          </linearGradient>
        </defs>
        {chart.ticks.map((tick) => (
          <g key={tick.value}>
            <line x1="0" x2={chart.width} y1={tick.y} y2={tick.y} className="chart__grid" />
            <text x="-14" y={tick.y} className="chart__label" textAnchor="end" dominantBaseline="middle">
              {tick.value}
            </text>
          </g>
        ))}
        <polygon points={chart.area} fill="url(#area)" className="chart__area" />
        <polyline points={chart.line} className="chart__line" pathLength="1" />
        {chart.labels.map((label) => (
          <text key={label.x} x={label.x} y={chart.height + 32} className="chart__label" textAnchor="middle">
            {label.text}
          </text>
        ))}
      </svg>
    </>
  );
}
