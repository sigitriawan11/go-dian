import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/db";
import { formatRupiah, formatDate } from "@/lib/utils";
import { ClipboardList, CreditCard, Clock, Wallet } from "lucide-react";

export default async function EmployeeDashboardPage() {
  const session = await getSession();
  if (!session.isLoggedIn || !session.employeeId) redirect("/login");

  const [employee, recentOrders] = await Promise.all([
    prisma.employee.findUnique({
      where: { id: session.employeeId },
      include: { _count: { select: { orders: true } } },
    }),
    prisma.order.findMany({
      where: { employeeId: session.employeeId },
      include: { vendor: true, payment: true },
      orderBy: { orderedAt: "desc" },
      take: 5,
    }),
  ]);

  if (!employee) redirect("/login");

  const pendingOrders = await prisma.order.count({
    where: { employeeId: session.employeeId, status: "PENDING" },
  });

  const unpaidPayments = await prisma.payment.findMany({
    where: { order: { employeeId: session.employeeId }, status: { in: ["PENDING"] } },
  });
  const unpaidAmount = unpaidPayments.reduce((sum, p) => sum + parseFloat(p.amount.toString()), 0);

  const stats = [
    {
      label: "Balance",
      value: formatRupiah(parseFloat(employee.balance.toString())),
      icon: Wallet,
      color: "#22D3A0",
      bg: "rgba(34,211,160,0.1)",
      border: "rgba(34,211,160,0.15)",
    },
    {
      label: "Total Orders",
      value: employee._count.orders.toString(),
      icon: ClipboardList,
      color: "#7C6FFF",
      bg: "rgba(124,111,255,0.1)",
      border: "rgba(124,111,255,0.15)",
    },
    {
      label: "Pending Orders",
      value: pendingOrders.toString(),
      icon: Clock,
      color: "#F59E0B",
      bg: "rgba(245,158,11,0.1)",
      border: "rgba(245,158,11,0.15)",
    },
    {
      label: "Unpaid Amount",
      value: formatRupiah(unpaidAmount),
      icon: CreditCard,
      color: "#F43F5E",
      bg: "rgba(244,63,94,0.1)",
      border: "rgba(244,63,94,0.15)",
    },
  ];

  const orderStatusBadge = (status: string) => {
    const map: Record<string, { label: string; color: string; bg: string }> = {
      PENDING: { label: "Pending", color: "#F59E0B", bg: "rgba(245,158,11,0.1)" },
      COMPLETED: { label: "Completed", color: "#22D3A0", bg: "rgba(34,211,160,0.1)" },
      CANCELLED: { label: "Cancelled", color: "#F43F5E", bg: "rgba(244,63,94,0.1)" },
    };
    const cfg = map[status] || map.PENDING;
    return (
      <span
        className="text-[11px] font-semibold px-2 py-0.5 rounded-full"
        style={{ background: cfg.bg, color: cfg.color }}
      >
        {cfg.label}
      </span>
    );
  };

  const payStatusBadge = (status: string) => {
    const map: Record<string, { label: string; color: string; bg: string }> = {
      PAID: { label: "Paid", color: "#22D3A0", bg: "rgba(34,211,160,0.1)" },
      UNPAID: { label: "Unpaid", color: "#F43F5E", bg: "rgba(244,63,94,0.1)" },
    };
    const cfg = map[status] || map.UNPAID;
    return (
      <span
        className="text-[11px] font-semibold px-2 py-0.5 rounded-full"
        style={{ background: cfg.bg, color: cfg.color }}
      >
        {cfg.label}
      </span>
    );
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Welcome */}
      <div>
        <h1 className="text-xl md:text-2xl font-bold" style={{ color: "#F0EFF8", fontFamily: "var(--font-sora)" }}>
          Selamat datang, {employee.name}!
        </h1>
        <p className="text-sm mt-1" style={{ color: "#9896B0" }}>
          Here&apos;s an overview of your orders and balance.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl p-4"
            style={{ background: "#16161F", border: "1px solid rgba(255,255,255,0.07)" }}
          >
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-medium" style={{ color: "#9896B0" }}>{stat.label}</p>
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ background: stat.bg, border: `1px solid ${stat.border}` }}
              >
                <stat.icon className="w-4 h-4" style={{ color: stat.color }} />
              </div>
            </div>
            <p className="text-lg font-bold" style={{ color: "#F0EFF8", fontFamily: "var(--font-jetbrains-mono)" }}>
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Recent Orders */}
      <div
        className="rounded-xl overflow-hidden"
        style={{ background: "#16161F", border: "1px solid rgba(255,255,255,0.07)" }}
      >
        <div className="px-5 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <h2 className="text-sm font-semibold" style={{ color: "#F0EFF8" }}>Recent Orders</h2>
          <p className="text-xs mt-0.5" style={{ color: "#9896B0" }}>Your last 5 orders</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                {["Vendor", "Items", "Status", "Payment", "Date"].map((h) => (
                  <th
                    key={h}
                    className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider"
                    style={{ color: "#5E5C72", background: "#13131A" }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recentOrders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-sm" style={{ color: "#5E5C72" }}>
                    No orders yet
                  </td>
                </tr>
              ) : (
                recentOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="transition-colors duration-150 hover:bg-white/[0.02]"
                    style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}
                  >
                    <td className="px-5 py-3.5">
                      <div>
                        <p className="text-sm font-medium" style={{ color: "#F0EFF8" }}>{order.vendor.name}</p>
                        <p className="text-[11px]" style={{ color: "#5E5C72" }}>{order.vendor.location}</p>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="text-sm max-w-[200px] truncate" style={{ color: "#9896B0" }}>
                        {order.items || "—"}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">{orderStatusBadge(order.status)}</td>
                    <td className="px-5 py-3.5">{payStatusBadge(order.paymentStatus)}</td>
                    <td className="px-5 py-3.5">
                      <span className="text-xs" style={{ fontFamily: "var(--font-jetbrains-mono)", color: "#5E5C72" }}>
                        {formatDate(order.orderedAt)}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
