"use client";

import { TrendingUp, TrendingDown, ShoppingBag, Wallet, Users, AlertCircle, CreditCard, BarChart2 } from "lucide-react";

type AccentColor = "green" | "amber" | "purple" | "blue";

const iconMap = {
  ShoppingBag,
  Wallet,
  Users,
  AlertCircle,
  CreditCard,
  BarChart2,
} as const;

type IconName = keyof typeof iconMap;

interface StatCardProps {
  title: string;
  value: string;
  subtext: string;
  trend?: { value: number; positive: boolean };
  iconName: IconName;
  accentColor: AccentColor;
}

const accentConfig: Record<AccentColor, { glow: string; iconBg: string; iconColor: string; trendColor: string }> = {
  green: {
    glow: "rgba(34,211,160,0.08)",
    iconBg: "rgba(34,211,160,0.12)",
    iconColor: "#22D3A0",
    trendColor: "#22D3A0",
  },
  amber: {
    glow: "rgba(245,158,11,0.08)",
    iconBg: "rgba(245,158,11,0.12)",
    iconColor: "#F59E0B",
    trendColor: "#F59E0B",
  },
  purple: {
    glow: "rgba(124,111,255,0.08)",
    iconBg: "rgba(124,111,255,0.12)",
    iconColor: "#7C6FFF",
    trendColor: "#7C6FFF",
  },
  blue: {
    glow: "rgba(56,189,248,0.08)",
    iconBg: "rgba(56,189,248,0.12)",
    iconColor: "#38BDF8",
    trendColor: "#38BDF8",
  },
};

export default function StatCard({ title, value, subtext, trend, iconName, accentColor }: StatCardProps) {
  const cfg = accentConfig[accentColor];
  const Icon = iconMap[iconName];

  return (
    <div
      className="relative rounded-xl p-5 flex flex-col gap-3 group cursor-default transition-all duration-150 hover:-translate-y-px"
      style={{
        background: "#16161F",
        border: "1px solid rgba(255,255,255,0.07)",
        boxShadow: "0 0 0 1px rgba(255,255,255,0.04), 0 4px 24px rgba(0,0,0,0.4)",
      }}
      onMouseEnter={(e) => {
        const el = e.currentTarget;
        el.style.borderColor = "rgba(255,255,255,0.12)";
        el.style.boxShadow = `0 0 0 1px ${cfg.glow}, 0 8px 32px rgba(0,0,0,0.5)`;
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget;
        el.style.borderColor = "rgba(255,255,255,0.07)";
        el.style.boxShadow = "0 0 0 1px rgba(255,255,255,0.04), 0 4px 24px rgba(0,0,0,0.4)";
      }}
    >
      {/* Radial glow background */}
      <div
        className="absolute top-0 right-0 w-32 h-32 rounded-full pointer-events-none opacity-30 blur-3xl"
        style={{ background: `radial-gradient(circle, ${cfg.glow.replace("0.08", "0.4")}, transparent)` }}
      />

      {/* Header: title + icon */}
      <div className="flex items-start justify-between relative z-10">
        <span className="text-xs font-medium tracking-wide uppercase" style={{ color: "#9896B0" }}>
          {title}
        </span>
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: cfg.iconBg }}
        >
          <Icon className="w-4 h-4" style={{ color: cfg.iconColor }} />
        </div>
      </div>

      {/* Value */}
      <div className="relative z-10">
        <p
          className="text-2xl font-bold tracking-tight"
          style={{ fontFamily: "var(--font-jetbrains-mono)", color: "#F0EFF8" }}
        >
          {value}
        </p>
      </div>

      {/* Subtext + trend */}
      <div className="flex items-center gap-2 relative z-10">
        <span className="text-xs" style={{ color: "#5E5C72" }}>
          {subtext}
        </span>
        {trend && (
          <span
            className="flex items-center gap-0.5 text-[11px] font-semibold"
            style={{ color: trend.positive ? "#22D3A0" : "#F43F5E" }}
          >
            {trend.positive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {trend.positive ? "+" : "-"}{Math.abs(trend.value)}%
          </span>
        )}
      </div>
    </div>
  );
}

