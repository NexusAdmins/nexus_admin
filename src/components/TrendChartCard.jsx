import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

import OperatorPanel from "./OperatorPanel";

const strokePalette = ["#b78337", "#0f766e", "#2563eb", "#dc2626"];

export default function TrendChartCard({
  title,
  subtitle,
  data,
  lines,
  type = "line"
}) {
  const Chart = type === "area" ? AreaChart : LineChart;
  const Series = type === "area" ? Area : Line;

  return (
    <OperatorPanel title={title} subtitle={subtitle}>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <Chart data={data}>
            <defs>
              {lines.map((line, index) => (
                <linearGradient key={line.key} id={`fill-${line.key}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={line.color || strokePalette[index % strokePalette.length]} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={line.color || strokePalette[index % strokePalette.length]} stopOpacity={0.02} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid stroke="#e7ddc4" vertical={false} />
            <XAxis dataKey="time" tick={{ fill: "#6b675d", fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#6b675d", fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{
                borderRadius: "18px",
                border: "1px solid #eadfca",
                background: "rgba(255,255,255,0.96)",
                boxShadow: "0 18px 42px rgba(36, 28, 10, 0.08)"
              }}
            />
            <Legend />
            {lines.map((line, index) => (
              <Series
                key={line.key}
                type="monotone"
                dataKey={line.key}
                name={line.label}
                stroke={line.color || strokePalette[index % strokePalette.length]}
                fill={type === "area" ? `url(#fill-${line.key})` : undefined}
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 4 }}
              />
            ))}
          </Chart>
        </ResponsiveContainer>
      </div>
    </OperatorPanel>
  );
}
