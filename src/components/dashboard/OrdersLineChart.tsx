"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts";

interface DataPoint {
  day: string;
  count: number;
}

interface OrdersLineChartProps {
  data: DataPoint[];
}

const CustomTooltip = ({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
}) => {
  if (active && payload && payload.length) {
    return (
      <div
        className="px-3 py-2 rounded-lg text-sm"
        style={{
          background: "#1C1C28",
          border: "1px solid rgba(255,255,255,0.12)",
          boxShadow: "0 4px 24px rgba(0,0,0,0.4)",
        }}
      >
        <p className="font-medium mb-1" style={{ color: "#9896B0", fontSize: "11px" }}>
          {label}
        </p>
        <p
          className="font-bold"
          style={{ fontFamily: "var(--font-jetbrains-mono)", color: "#7C6FFF" }}
        >
          {payload[0].value} orders
        </p>
      </div>
    );
  }
  return null;
};

export default function OrdersLineChart({ data }: OrdersLineChartProps) {
  return (
    <div
      className="rounded-xl p-5 flex flex-col gap-4"
      style={{
        background: "#16161F",
        border: "1px solid rgba(255,255,255,0.07)",
        boxShadow: "0 0 0 1px rgba(255,255,255,0.04), 0 4px 24px rgba(0,0,0,0.4)",
      }}
    >
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold" style={{ color: "#F0EFF8" }}>
            Orders per Day
          </h3>
          <p className="text-xs mt-0.5" style={{ color: "#5E5C72" }}>
            Last 7 days activity
          </p>
        </div>
        <div
          className="text-xs px-2.5 py-1 rounded-full font-medium"
          style={{
            background: "rgba(124,111,255,0.1)",
            border: "1px solid rgba(124,111,255,0.2)",
            color: "#7C6FFF",
          }}
        >
          7 days
        </div>
      </div>

      <ResponsiveContainer width="100%" height={200}>
        <AreaChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="ordersGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#7C6FFF" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#7C6FFF" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="rgba(255,255,255,0.05)"
            vertical={false}
          />
          <XAxis
            dataKey="day"
            tick={{ fill: "#5E5C72", fontSize: 11, fontFamily: "var(--font-jetbrains-mono)" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "#5E5C72", fontSize: 11, fontFamily: "var(--font-jetbrains-mono)" }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="count"
            stroke="#7C6FFF"
            strokeWidth={2}
            fill="url(#ordersGradient)"
            dot={{ fill: "#7C6FFF", strokeWidth: 0, r: 3 }}
            activeDot={{ r: 5, fill: "#7C6FFF", stroke: "#A855F7", strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
