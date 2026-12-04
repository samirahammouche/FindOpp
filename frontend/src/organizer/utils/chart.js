// Turns the 30-day series of the API into the coordinates of an SVG line chart (no chart library).
const WIDTH = 1000;
const HEIGHT = 260;   // drawing area of the SVG

/** Round step for 3 grid intervals: 233 -> 250, 410 -> 500, 7 -> 10. */
function niceStep(value) {
  if (value <= 0) return 10;
  const power = 10 ** Math.floor(Math.log10(value));
  for (const factor of [1, 2, 2.5, 5, 10]) {
    if (value <= factor * power) return Math.floor(factor * power) || 1;
  }
  return Math.floor(10 * power);
}

const parse = (iso) => new Date(`${String(iso).slice(0, 10)}T00:00:00`);
const label = (day) => `${day.getDate()} ${day.toLocaleString("en-GB", { month: "short" })}`;

/** chart = {"from": "2026-10-12", "to": "2026-11-10", "points": [{"date": ..., "views": 12}, ...]} */
export function buildViewsChart(chart) {
  const points = chart?.points || [];
  if (!points.length) return null;
  const days = points.map((p) => parse(p.date));
  const values = points.map((p) => p.views);

  const step = niceStep(Math.max(...values) / 3);
  const top = step * 3;
  const stepX = WIDTH / Math.max(values.length - 1, 1);
  const round1 = (n) => Math.round(n * 10) / 10;
  const coords = values.map((v, i) => [round1(i * stepX), round1(HEIGHT - (v * HEIGHT) / top)]);
  const line = coords.map(([x, y]) => `${x},${y}`).join(" ");

  const ticks = [0, 1, 2, 3].map((i) => ({ value: step * i, y: round1(HEIGHT - (HEIGHT * i) / 3) }));
  const last = days.length - 1;
  const indexes = [...new Set([0, Math.floor(days.length / 3), Math.floor((2 * days.length) / 3), last])].sort((a, b) => a - b);
  const labels = indexes.map((i) => ({ text: label(days[i]), x: coords[i][0] }));

  const start = days[0];
  const end = days[last];
  const month = (d) => d.toLocaleString("en-GB", { month: "long" });
  return {
    width: WIDTH,
    height: HEIGHT,
    line,
    area: `0,${HEIGHT} ${line} ${WIDTH},${HEIGHT}`,
    ticks,
    labels,
    period: `${start.getDate()} ${month(start)} – ${end.getDate()} ${month(end)} ${end.getFullYear()}`,
    total: values.reduce((a, b) => a + b, 0),
  };
}
