"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

interface PaymentDistribution {
  paid: number;
  unpaid: number;
  pending: number;
  verified: number;
}

interface PaymentBarChartProps {
  data: PaymentDistribution;
}

const CustomTooltip = ({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ value: number; name: string; color: string }>;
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
        <p className="font-medium mb-2" style={{ color: "#9896B0", fontSize: "11px" }}>
          {label}
        </p>
        {payload.map((entry) => (
          <div key={entry.name} className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full" style={{ background: entry.color }} />
            <p
              className="font-bold text-xs"
              style={{ fontFamily: "var(--font-jetbrains-mono)", color: "#F0EFF8" }}
            >
              {entry.value}
            </p>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

const CustomLegend = () => (
  <div className="flex items-center gap-4 mt-2 justify-center flex-wrap">
    {[
      { label: "Paid", color: "#22D3A0" },
      { label: "Pending", color: "#F59E0B" },
      { label: "Unpaid", color: "#F43F5E" },
      { label: "Verified", color: "#38BDF8" },
    ].map((item) => (
      <div key={item.label} className="flex items-center gap-1.5">
        <div
          className="w-2.5 h-2.5 rounded-sm"
          style={{ background: item.color }}
        />
        <span className="text-xs" style={{ color: "#9896B0" }}>
          {item.label}
        </span>
      </div>
    ))}
  </div>
);

export default function PaymentBarChart({ data }: PaymentBarChartProps) {
  const chartData = [
    {
      name: "Distribution",
      Paid: data.paid,
      Pending: data.pending,
      Unpaid: data.unpaid,
      Verified: data.verified,
    },
  ];

  return (
    <div
      className="rounded-xl p-5 flex flex-col gap-4"
      style={{
        background: "#16161F",
        border: "1px solid rgba(255,255,255,0.07)",
        boxShadow: "0 0 0 1px rgba(255,255,255,0.04), 0 4px 24px rgba(0,0,0,0.4)",
      }}
    >
      <div>
        <h3 className="text-sm font-semibold" style={{ color: "#F0EFF8" }}>
          Payment Overview
        </h3>
        <p className="text-xs mt-0.5" style={{ color: "#5E5C72" }}>
          Distribution by status
        </p>
      </div>

      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="rgba(255,255,255,0.05)"
            vertical={false}
          />
          <XAxis
            dataKey="name"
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
          <Bar dataKey="Paid" fill="#22D3A0" radius={[4, 4, 0, 0]} maxBarSize={40} />
          <Bar dataKey="Pending" fill="#F59E0B" radius={[4, 4, 0, 0]} maxBarSize={40} />
          <Bar dataKey="Unpaid" fill="#F43F5E" radius={[4, 4, 0, 0]} maxBarSize={40} />
          <Bar dataKey="Verified" fill="#38BDF8" radius={[4, 4, 0, 0]} maxBarSize={40} />
        </BarChart>
      </ResponsiveContainer>

      <CustomLegend />
    </div>
  );
}
