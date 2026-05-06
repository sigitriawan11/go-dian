"use client";

import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { Plus, ClipboardList } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatRupiah, truncateId, formatDate } from "@/lib/utils";
import { OrderWithRelations, OrderStatus, PayStatus } from "@/types";
import CreateMyOrderDialog from "./CreateMyOrderDialog";

const orderStatusBadge = (status: OrderStatus) => {
  const map = {
    PENDING: { label: "Pending", bg: "rgba(245,158,11,0.1)", color: "#F59E0B", border: "rgba(245,158,11,0.25)" },
    COMPLETED: { label: "Completed", bg: "rgba(34,211,160,0.1)", color: "#22D3A0", border: "rgba(34,211,160,0.25)" },
    CANCELLED: { label: "Cancelled", bg: "rgba(244,63,94,0.1)", color: "#F43F5E", border: "rgba(244,63,94,0.25)" },
  };
  const cfg = map[status];
  return (
    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full whitespace-nowrap" style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}` }}>
      {cfg.label}
    </span>
  );
};

const payStatusBadge = (status: PayStatus) => {
  const map = {
    PAID: { label: "Paid", bg: "rgba(34,211,160,0.1)", color: "#22D3A0", border: "rgba(34,211,160,0.25)" },
    UNPAID: { label: "Unpaid", bg: "rgba(244,63,94,0.1)", color: "#F43F5E", border: "rgba(244,63,94,0.25)" },
  };
  const cfg = map[status];
  return (
    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full whitespace-nowrap" style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}` }}>
      {cfg.label}
    </span>
  );
};

export default function MyOrdersTable() {
  const [orders, setOrders] = useState<OrderWithRelations[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/employee/my-orders");
      const result = await res.json();
      setOrders(result.data || []);
    } catch {
      toast.error("Failed to load orders");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h1 className="text-lg md:text-xl font-bold" style={{ color: "#F0EFF8" }}>My Orders</h1>
          <p className="text-sm mt-0.5" style={{ color: "#9896B0" }}>View and manage your food orders</p>
        </div>
        <Button
          size="sm"
          onClick={() => setCreateOpen(true)}
          className="h-9 text-xs font-semibold gap-1.5 transition-all duration-150 active:scale-[0.98]"
          style={{ background: "linear-gradient(135deg, #7C6FFF, #A855F7)", color: "white", border: "none", borderRadius: "8px" }}
        >
          <Plus className="w-3.5 h-3.5" />
          New Order
        </Button>
      </div>

      <div
        className="rounded-xl overflow-hidden"
        style={{ background: "#16161F", border: "1px solid rgba(255,255,255,0.07)", boxShadow: "0 0 0 1px rgba(255,255,255,0.04), 0 4px 24px rgba(0,0,0,0.4)" }}
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                {["Order ID", "Vendor", "Items", "Price", "Status", "Payment", "Date"].map((h, idx) => (
                  <th
                    key={h}
                    className={`px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider ${idx === 0 ? "hidden sm:table-cell" : idx === 6 ? "hidden md:table-cell" : ""}`}
                    style={{ color: "#5E5C72", background: "#13131A" }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                    {[80, 140, 180, 100, 100, 100, 80].map((w, j) => (
                      <td key={j} className="px-5 py-4">
                        <Skeleton className="h-4 rounded" style={{ background: "#1C1C28", width: `${w}px` }} />
                      </td>
                    ))}
                  </tr>
                ))
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: "rgba(124,111,255,0.1)" }}>
                        <ClipboardList className="w-5 h-5" style={{ color: "#7C6FFF" }} />
                      </div>
                      <p className="text-sm font-medium" style={{ color: "#9896B0" }}>No orders yet</p>
                      <p className="text-xs" style={{ color: "#5E5C72" }}>Click &quot;New Order&quot; to place your first order</p>
                    </div>
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id} className="transition-colors duration-150 hover:bg-white/[0.02]" style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                    <td className="hidden sm:table-cell px-5 py-3.5">
                      <span className="text-xs font-medium" style={{ fontFamily: "var(--font-jetbrains-mono)", color: "#7C6FFF" }}>
                        {truncateId(order.id)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div>
                        <p className="text-sm font-medium" style={{ color: "#F0EFF8" }}>{order.vendor.name}</p>
                        <p className="text-[11px]" style={{ color: "#5E5C72" }}>{order.vendor.location}</p>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="text-sm max-w-[200px] truncate" style={{ color: "#9896B0" }}>{order.items || "—"}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="text-sm font-semibold" style={{ fontFamily: "var(--font-jetbrains-mono)", color: "#F0EFF8" }}>
                        {order.price ? formatRupiah(parseFloat(String(order.price))) : "—"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">{orderStatusBadge(order.status)}</td>
                    <td className="px-5 py-3.5">{payStatusBadge(order.paymentStatus)}</td>
                    <td className="hidden md:table-cell px-5 py-3.5">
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

      <CreateMyOrderDialog open={createOpen} onOpenChange={setCreateOpen} onSuccess={fetchOrders} />
    </>
  );
}
