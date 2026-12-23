import { useState } from "react";
import {
  BarController, BarElement, CategoryScale, Chart as ChartJS,
  LinearScale, LineController, LineElement, PointElement, Tooltip,
  type ChartData, type ChartOptions,
} from "chart.js";
import { Chart } from "react-chartjs-2";
import { ChevronDown } from "lucide-react";
import styles from "../styles/dashboard.module.css";

ChartJS.register(
  BarController, BarElement, CategoryScale, LinearScale,
  LineController, LineElement, PointElement, Tooltip,
);

const metrics = [
  { key: "total_tokens", label: "Total", color: "#201f1b" },
  { key: "input_tokens", label: "Input", color: "#327566" },
  { key: "output_tokens", label: "Output", color: "#bc5735" },
] as const;

type Tokens = Record<(typeof metrics)[number]["key"], number>;
export type ConvexUsageData = {
  daily: (Tokens & { _id: string; day_key: string })[];
  lifetime: Tokens;
  _error?: string;
};
export type TimePeriod = "7days" | "30days" | "90days" | "all";
type ChartMode = "bar" | "line";

const quantity = new Intl.NumberFormat();
const compactQuantity = new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 });
const day = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", timeZone: "UTC" });
const formatDay = (value: string) => {
  const timestamp = new Date(value + "T00:00:00Z");
  return Number.isNaN(timestamp.getTime()) ? value : day.format(timestamp);
};

const chartOptions: ChartOptions<ChartMode> = {
  responsive: true,
  maintainAspectRatio: false,
  animation: false,
  interaction: { mode: "index", intersect: false },
  scales: {
    x: { grid: { display: false }, ticks: { color: "#55534d", maxTicksLimit: 7, maxRotation: 0, autoSkipPadding: 18 } },
    y: { beginAtZero: true, grid: { color: "#ddd9ce" }, ticks: {
      color: "#55534d", maxTicksLimit: 6, precision: 0,
      callback: (value) => compactQuantity.format(Number(value)),
    } },
  },
  plugins: { legend: { display: false } },
};

type Series = keyof Tokens;
type Legend = { hidden: Series[]; toggle: (key: Series) => void };

function Trend({ rows, series }: { rows: Tokens[]; series: Series }) {
  if (rows.length < 2) return null;
  const peak = Math.max(1, ...rows.map(row => row.total_tokens));
  const points = rows.map((row, i) =>
    `${100 * i / (rows.length - 1)},${30 - 28 * row[series] / peak}`
  ).join(" ");
  return <svg className={styles.trend} viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true">
    <polyline points={points} fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
  </svg>;
}

function Totals({ tokens, legend, rows, lifetime = false }: {
  rows?: Tokens[];
  tokens: Tokens;
  legend?: Legend;
  lifetime?: boolean;
}) {
  const large = quantity.format(tokens.total_tokens).length > 8;
  return (
    <dl className={`${styles.metrics} ${lifetime ? styles.lifetime : ""} ${large ? styles.largeTotals : ""}`}
      aria-label={lifetime ? "Lifetime totals" : "Selected period totals"}>
      {metrics.map(({ key, label, color }) => (
        <div key={key}>
          <dt>
            {legend ? (
              <button type="button" aria-pressed={!legend.hidden.includes(key)}
                aria-label={`Show ${label.toLowerCase()} on chart`} onClick={() => legend.toggle(key)}>
                <i style={{ backgroundColor: color }} />{label}
              </button>
            ) : label}
          </dt>
          <dd style={{ color }}>
            {quantity.format(tokens[key])}
            {rows && <Trend rows={rows} series={key} />}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export default function UsageCard({ usageData, timePeriod }: {
  usageData: ConvexUsageData;
  timePeriod: TimePeriod;
}) {
  const [mode, setMode] = useState<ChartMode>("line");
  const [hidden, setHidden] = useState<Series[]>([]);
  function toggle(key: Series) {
    setHidden((keys) => {
      if (keys.includes(key)) return keys.filter((item) => item !== key);
      return keys.length === metrics.length - 1 ? [] : [...keys, key];
    });
  }
  const cutoff = new Date();
  const days = timePeriod === "7days" ? 7 : timePeriod === "30days" ? 30 : 90;
  cutoff.setUTCDate(cutoff.getUTCDate() - (days - 1));
  const firstDate = cutoff.toISOString().slice(0, 10);
  const rows = usageData.daily.filter((row) => timePeriod === "all" || row.day_key >= firstDate)
    .sort((a, b) => a.day_key.localeCompare(b.day_key));
  const totals = rows.reduce<Tokens>((sum, row) => ({
    input_tokens: sum.input_tokens + row.input_tokens,
    output_tokens: sum.output_tokens + row.output_tokens,
    total_tokens: sum.total_tokens + row.total_tokens,
  }), { input_tokens: 0, output_tokens: 0, total_tokens: 0 });

  const chart: ChartData<ChartMode> = {
    labels: rows.map((row) => formatDay(row.day_key)),
    datasets: metrics.map(({ key, label, color }) => ({
      label,
      hidden: hidden.includes(key),
      data: rows.map((row) => row[key]),
      borderColor: color,
      backgroundColor: color,
      borderWidth: 2,
      cubicInterpolationMode: "monotone",
      pointRadius: rows.length > 14 ? 0 : 2,
    })),
  };

  return (
    <div>
      {usageData._error && <p role="status">Some usage data is unavailable.</p>}
      <Totals tokens={totals} rows={rows} legend={rows.length ? { hidden, toggle } : undefined} />
      {rows.length ? (
        <>
          <div className={styles.panelHeader}>
            <h3>Daily activity</h3>
            <div className={styles.filters} role="group" aria-label="Chart type">
              <button type="button" aria-pressed={mode === "bar"} onClick={() => setMode("bar")}>Bars</button>
              <button type="button" aria-pressed={mode === "line"} onClick={() => setMode("line")}>Lines</button>
            </div>
          </div>
          <div className={styles.chart}>
            <Chart type={mode} data={chart} options={chartOptions} role="img" aria-label="Daily input, output, and total token usage. See the daily breakdown below." />
          </div>
          <details className={styles.breakdown}>
            <summary>Daily breakdown <ChevronDown size={17} aria-hidden="true" /></summary>
            <div className={styles.tableBox} tabIndex={0} role="region" aria-label="Daily token breakdown">
              <table>
                <caption className="sr-only">Daily token breakdown</caption>
                <thead><tr><th scope="col">Date</th>{metrics.map(({ key, label }) => <th scope="col" key={key}>{label}</th>)}</tr></thead>
                <tbody>{rows.slice().reverse().map((row) => (
                  <tr key={row._id}>
                    <th scope="row"><time dateTime={row.day_key}>{formatDay(row.day_key)}</time></th>
                    {metrics.map(({ key }) => <td key={key}>{quantity.format(row[key])}</td>)}
                  </tr>
                ))}</tbody>
              </table>
            </div>
          </details>
        </>
      ) : <p className={styles.status}>No usage in this period. Activity appears here after you use the Aetheria app.</p>}
      <h3>Lifetime usage</h3>
      <Totals tokens={usageData.lifetime} lifetime />
    </div>
  );
}
