import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/db";
import { ShoppingBag } from "lucide-react";
import StatCard from "@/components/dashboard/StatCard";
import OrdersLineChart from "@/components/dashboard/OrdersLineChart";
import PaymentBarChart from "@/components/dashboard/PaymentBarChart";
import { formatRupiah, truncateId, formatDate } from "@/lib/utils";
import Link from "next/link";
import { OrderStatus, PayStatus } from "@prisma/client";

async function getDashboardData() {
  const [
    totalOrders,
    pendingOrders,
    unpaidOrders,
    totalBalanceResult,
    employeeCount,
    recentOrders,
    ordersPerDay,
    paymentDist,
  ] = await Promise.all([
    prisma.order.count(),
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.order.findMany({
      where: { paymentStatus: "UNPAID", price: { not: null } },
      select: { price: true },
    }),
    prisma.employee.aggregate({ _sum: { balance: true } }),
    prisma.employee.count(),
    prisma.order.findMany({
      take: 5,
      orderBy: { orderedAt: "desc" },
      include: {
        employee: { select: { name: true } },
        vendor: { select: { name: true, location: true } },
      },
    }),
    (async () => {
      const result = [];
      for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        date.setHours(0, 0, 0, 0);
        const nextDate = new Date(date);
        nextDate.setDate(nextDate.getDate() + 1);
        const count = await prisma.order.count({
          where: { orderedAt: { gte: date, lt: nextDate } },
        });
        result.push({
          day: date.toLocaleDateString("id-ID", { weekday: "short" }),
          count,
        });
      }
      return result;
    })(),
    Promise.all([
      prisma.order.count({ where: { paymentStatus: "PAID" } }),
      prisma.order.count({ where: { paymentStatus: "UNPAID" } }),
      prisma.payment.count({ where: { status: "PENDING" } }),
      prisma.payment.count({ where: { status: "VERIFIED" } }),
    ]),
  ]);

  const unpaidAmount = unpaidOrders.reduce(
    (sum, o) => sum + (o.price ? parseFloat(o.price.toString()) : 0),
    0
  );
  const totalBalance = totalBalanceResult._sum.balance
    ? parseFloat(totalBalanceResult._sum.balance.toString())
    : 0;

  return {
    totalOrders,
    pendingOrders,
    unpaidAmount,
    unpaidCount: unpaidOrders.length,
    totalBalance,
    employeeCount,
    recentOrders,
    ordersPerDay,
    paymentDist: {
      paid: paymentDist[0],
      unpaid: paymentDist[1],
      pending: paymentDist[2],
      verified: paymentDist[3],
    },
  };
}

const statusBadge = (status: OrderStatus) => {
  const map: Record<OrderStatus, { label: string; bg: string; color: string; border: string }> = {
    PENDING: { label: "Pending", bg: "rgba(245,158,11,0.1)", color: "#F59E0B", border: "rgba(245,158,11,0.25)" },
    COMPLETED: { label: "Completed", bg: "rgba(34,211,160,0.1)", color: "#22D3A0", border: "rgba(34,211,160,0.25)" },
    CANCELLED: { label: "Cancelled", bg: "rgba(244,63,94,0.1)", color: "#F43F5E", border: "rgba(244,63,94,0.25)" },
  };
  const cfg = map[status];
  return (
    <span
      className="text-[11px] font-semibold px-2 py-0.5 rounded-full"
      style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}` }}
    >
      {cfg.label}
    </span>
  );
};

const payStatusBadge = (status: PayStatus) => {
  const map: Record<PayStatus, { label: string; bg: string; color: string; border: string }> = {
    PAID: { label: "Paid", bg: "rgba(34,211,160,0.1)", color: "#22D3A0", border: "rgba(34,211,160,0.25)" },
    UNPAID: { label: "Unpaid", bg: "rgba(244,63,94,0.1)", color: "#F43F5E", border: "rgba(244,63,94,0.25)" },
  };
  const cfg = map[status];
  return (
    <span
      className="text-[11px] font-semibold px-2 py-0.5 rounded-full"
      style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}` }}
    >
      {cfg.label}
    </span>
  );
};

export default async function DashboardPage() {
  const session = await getSession();
  if (!session.isLoggedIn) redirect("/login");

  const data = await getDashboardData();

  return (
    <div className="flex flex-col gap-6 max-w-[1400px] mx-auto">
      {/* Welcome */}
      <div>
        <h1 className="text-xl font-bold" style={{ color: "#F0EFF8" }}>
          Good day, {session.name} 👋
        </h1>
        <p className="text-sm mt-1" style={{ color: "#9896B0" }}>
          Here&apos;s what&apos;s happening with your team&apos;s orders today.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          title="Total Orders"
          value={data.totalOrders.toString()}
          subtext={`${data.pendingOrders} pending`}
          trend={{ value: 12, positive: true }}
          iconName="ShoppingBag"
          accentColor="purple"
        />
        <StatCard
          title="Unpaid Amount"
          value={formatRupiah(data.unpaidAmount)}
          subtext={`${data.unpaidCount} orders unpaid`}
          iconName="AlertCircle"
          accentColor="amber"
        />
        <StatCard
          title="Employee Balance"
          value={formatRupiah(data.totalBalance)}
          subtext={`${data.employeeCount} employees`}
          iconName="Users"
          accentColor="green"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        <div className="lg:col-span-3">
          <OrdersLineChart data={data.ordersPerDay} />
        </div>
        <div className="lg:col-span-2">
          <PaymentBarChart data={data.paymentDist} />
        </div>
      </div>

      {/* Recent Orders */}
      <div
        className="rounded-xl overflow-hidden"
        style={{
          background: "#16161F",
          border: "1px solid rgba(255,255,255,0.07)",
          boxShadow: "0 0 0 1px rgba(255,255,255,0.04), 0 4px 24px rgba(0,0,0,0.4)",
        }}
      >
        <div
          className="flex items-center justify-between px-5 py-4"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}
        >
          <div>
            <h3 className="text-sm font-semibold" style={{ color: "#F0EFF8" }}>
              Recent Orders
            </h3>
            <p className="text-xs mt-0.5" style={{ color: "#5E5C72" }}>
              Latest 5 orders placed
            </p>
          </div>
          <Link
            href="/orders"
            className="text-xs font-medium transition-colors duration-150 hover:underline"
            style={{ color: "#7C6FFF" }}
          >
            View all →
          </Link>
        </div>

        {data.recentOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center"
              style={{ background: "rgba(124,111,255,0.1)" }}
            >
              <ShoppingBag className="w-5 h-5" style={{ color: "#7C6FFF" }} />
            </div>
            <p className="text-sm font-medium" style={{ color: "#9896B0" }}>
              No orders yet
            </p>
            <p className="text-xs" style={{ color: "#5E5C72" }}>
              Create your first order to get started
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                  {["Employee", "Vendor", "Amount", "Status", "Payment", "Date"].map((h) => (
                    <th
                      key={h}
                      className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider"
                      style={{ color: "#5E5C72" }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.recentOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="transition-colors duration-150 hover:bg-white/[0.02] cursor-pointer"
                    style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold flex-shrink-0"
                          style={{
                            background: "linear-gradient(135deg, #7C6FFF22, #A855F722)",
                            color: "#7C6FFF",
                            border: "1px solid rgba(124,111,255,0.2)",
                          }}
                        >
                          {order.employee.name.slice(0, 1).toUpperCase()}
                        </div>
                        <span className="text-sm font-medium" style={{ color: "#F0EFF8" }}>
                          {order.employee.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="text-sm" style={{ color: "#9896B0" }}>
                        {order.vendor.name}
                        <span className="text-text3"> · {order.vendor.location}</span>
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className="text-sm font-medium"
                        style={{
                          fontFamily: "var(--font-jetbrains-mono)",
                          color: order.price ? "#F0EFF8" : "#5E5C72",
                        }}
                      >
                        {order.price ? formatRupiah(parseFloat(order.price.toString())) : "—"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">{statusBadge(order.status)}</td>
                    <td className="px-5 py-3.5">{payStatusBadge(order.paymentStatus)}</td>
                    <td className="px-5 py-3.5">
                      <span
                        className="text-xs"
                        style={{ fontFamily: "var(--font-jetbrains-mono)", color: "#5E5C72" }}
                      >
                        {formatDate(order.orderedAt)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
