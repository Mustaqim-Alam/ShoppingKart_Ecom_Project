import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  ChartOptions,
  Filler,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from "chart.js";
import { Bar, Line } from "react-chartjs-2";
import { useTheme } from "../../hooks";
import { CHART_INK, SERIES } from "../../lib/chartTheme";

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, Filler, Tooltip);

type Format = (n: number) => string;
const plain: Format = (n) => n.toLocaleString("en-IN");

/** Shared axes/tooltip styling: hairline y grid, no x grid, index tooltip. */
const useBaseOptions = (format: Format) => {
  const { theme } = useTheme();
  const ink = CHART_INK[theme];
  return {
    theme,
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index" as const, intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: ink.tooltipBg,
          titleColor: ink.tooltipText,
          bodyColor: ink.tooltipText,
          padding: 10,
          cornerRadius: 8,
          boxPadding: 4,
          usePointStyle: true,
          callbacks: {
            label: (ctx: { dataset: { label?: string }; parsed: { y: number } }) =>
              ` ${ctx.dataset.label}: ${format(ctx.parsed.y)}`,
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          border: { color: ink.grid },
          ticks: { color: ink.text, font: { size: 11 } },
        },
        y: {
          beginAtZero: true,
          grid: { color: ink.grid },
          border: { display: false },
          ticks: { color: ink.text, font: { size: 11 }, precision: 0, callback: (v: string | number) => format(Number(v)), maxTicksLimit: 5 },
        },
      },
    },
  };
};

type Series = { label: string; data: number[] };

/** Bars for one or more series that share a unit (counts, or rupees). Series take palette slots in order. */
export const BarChart = ({
  labels,
  series,
  format = plain,
  height = 260,
}: {
  labels: string[];
  series: Series[];
  format?: Format;
  height?: number;
}) => {
  const { theme, options } = useBaseOptions(format);
  return (
    <div style={{ height }}>
      <Bar
        options={options as ChartOptions<"bar">}
        data={{
          labels,
          datasets: series.map((s, i) => ({
            label: s.label,
            data: s.data,
            backgroundColor: SERIES[theme][i],
            borderRadius: 4,
            borderSkipped: "start",
            maxBarThickness: 20,
            categoryPercentage: 0.6,
            barPercentage: 0.9,
          })),
        }}
      />
    </div>
  );
};

/** One series over time: 2px line with a soft fill and a hover point. */
export const AreaChart = ({
  labels,
  data,
  label,
  format = plain,
  height = 260,
}: {
  labels: string[];
  data: number[];
  label: string;
  format?: Format;
  height?: number;
}) => {
  const { theme, options } = useBaseOptions(format);
  const color = SERIES[theme][0];
  return (
    <div style={{ height }}>
      <Line
        options={options as ChartOptions<"line">}
        data={{
          labels,
          datasets: [
            {
              label,
              data,
              borderColor: color,
              backgroundColor: color + (theme === "dark" ? "26" : "1a"),
              borderWidth: 2,
              fill: true,
              tension: 0.35,
              pointRadius: 0,
              pointHoverRadius: 5,
              pointHoverBackgroundColor: color,
              pointHoverBorderColor: theme === "dark" ? "#18181b" : "#ffffff",
              pointHoverBorderWidth: 2,
            },
          ],
        }}
      />
    </div>
  );
};
