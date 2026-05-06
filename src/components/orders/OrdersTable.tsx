"use client";

import { useState, useCallback } from "react";
import { useEffect } from "react";
import { toast } from "sonner";
import {
  MoreHorizontal,
  Pencil,
  Trash2,
  CheckCircle,
  Search,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input as ShadInput } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { formatRupiah, truncateId, formatDate } from "@/lib/utils";
import { OrderWithRelations, OrderStatus, PayStatus } from "@/types";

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

export default function OrdersTable({ refreshKey }: { refreshKey: number }) {
  const [orders, setOrders] = useState<OrderWithRelations[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editOrder, setEditOrder] = useState<OrderWithRelations | null>(null);
  const [editPrice, setEditPrice] = useState("");
  const [editLoading, setEditLoading] = useState(false);
  const limit = 10;

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        search,
        status: statusFilter,
      });
      const res = await fetch(`/api/orders?${params}`);
      const result = await res.json();
      setOrders(result.data || []);
      setTotal(result.meta?.total || 0);
    } catch {
      toast.error("Failed to load orders");
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, refreshKey]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/orders/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      toast.success("Order deleted");
      fetchOrders();
    } catch {
      toast.error("Failed to delete order");
    } finally {
      setDeleteId(null);
    }
  };

  const handleMarkComplete = async (id: string) => {
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "COMPLETED" }),
      });
      if (!res.ok) throw new Error();
      toast.success("Order marked as completed");
      fetchOrders();
    } catch {
      toast.error("Failed to update order");
    }
  };

  const handleEditPrice = async () => {
    if (!editOrder || !editPrice) return;
    setEditLoading(true);
    try {
      const res = await fetch(`/api/orders/${editOrder.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ price: parseFloat(editPrice), status: "COMPLETED" }),
      });
      if (!res.ok) throw new Error();
      toast.success("Price updated and order completed");
      setEditOrder(null);
      setEditPrice("");
      fetchOrders();
    } catch {
      toast.error("Failed to update price");
    } finally {
      setEditLoading(false);
    }
  };

  const totalPages = Math.ceil(total / limit);

  const inputStyle = {
    background: "#16161F",
    border: "1px solid rgba(255,255,255,0.09)",
    color: "#F0EFF8",
    borderRadius: "8px",
    height: "36px",
  };

  return (
    <>
      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
        <div className="relative flex-1 min-w-0 sm:max-w-[320px]">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5"
            style={{ color: "#5E5C72" }}
          />
          <Input
            placeholder="Search by employee..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            style={{ ...inputStyle, paddingLeft: "32px" }}
          />
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {["ALL", "PENDING", "COMPLETED", "CANCELLED"].map((s) => (
            <button
              key={s}
              onClick={() => { setStatusFilter(s); setPage(1); }}
              className="text-xs font-medium px-3 py-1.5 rounded-lg transition-all duration-150"
              style={{
                background: statusFilter === s ? "rgba(124,111,255,0.15)" : "rgba(255,255,255,0.04)",
                border: `1px solid ${statusFilter === s ? "rgba(124,111,255,0.3)" : "rgba(255,255,255,0.07)"}`,
                color: statusFilter === s ? "#7C6FFF" : "#9896B0",
              }}
            >
              {s === "ALL" ? "All" : s.charAt(0) + s.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div
        className="rounded-xl overflow-hidden"
        style={{
          background: "#16161F",
          border: "1px solid rgba(255,255,255,0.07)",
          boxShadow: "0 0 0 1px rgba(255,255,255,0.04), 0 4px 24px rgba(0,0,0,0.4)",
        }}
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                {[
                    { label: "ID",       hidden: "hidden md:table-cell" },
                    { label: "Employee", hidden: "" },
                    { label: "Vendor",   hidden: "hidden sm:table-cell" },
                    { label: "Items",    hidden: "hidden lg:table-cell" },
                    { label: "Price",    hidden: "" },
                    { label: "Status",   hidden: "" },
                    { label: "Payment",  hidden: "hidden sm:table-cell" },
                    { label: "Date",     hidden: "hidden md:table-cell" },
                    { label: "Actions",  hidden: "" },
                  ].map(({ label, hidden }) => (
                  <th
                    key={label}
                    className={`px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-wider whitespace-nowrap ${hidden}`}
                    style={{ color: "#5E5C72", background: "#13131A" }}
                  >
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                    <td className="hidden md:table-cell px-4 py-3.5"><Skeleton className="h-4 rounded" style={{ background: "#1C1C28", width: "60px" }} /></td>
                    <td className="px-4 py-3.5"><Skeleton className="h-4 rounded" style={{ background: "#1C1C28", width: "100px" }} /></td>
                    <td className="hidden sm:table-cell px-4 py-3.5"><Skeleton className="h-4 rounded" style={{ background: "#1C1C28", width: "80px" }} /></td>
                    <td className="hidden lg:table-cell px-4 py-3.5"><Skeleton className="h-4 rounded" style={{ background: "#1C1C28", width: "80px" }} /></td>
                    <td className="px-4 py-3.5"><Skeleton className="h-4 rounded" style={{ background: "#1C1C28", width: "80px" }} /></td>
                    <td className="px-4 py-3.5"><Skeleton className="h-4 rounded" style={{ background: "#1C1C28", width: "70px" }} /></td>
                    <td className="hidden sm:table-cell px-4 py-3.5"><Skeleton className="h-4 rounded" style={{ background: "#1C1C28", width: "70px" }} /></td>
                    <td className="hidden md:table-cell px-4 py-3.5"><Skeleton className="h-4 rounded" style={{ background: "#1C1C28", width: "80px" }} /></td>
                    <td className="px-4 py-3.5"><Skeleton className="h-4 rounded" style={{ background: "#1C1C28", width: "30px" }} /></td>
                  </tr>
                ))
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center"
                        style={{ background: "rgba(124,111,255,0.1)" }}
                      >
                        <ShoppingBag className="w-5 h-5" style={{ color: "#7C6FFF" }} />
                      </div>
                      <p className="text-sm font-medium" style={{ color: "#9896B0" }}>
                        No orders found
                      </p>
                      <p className="text-xs" style={{ color: "#5E5C72" }}>
                        Try adjusting your search or filters
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr
                    key={order.id}
                    className="transition-colors duration-150 hover:bg-white/[0.02]"
                    style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}
                  >
                    <td className="hidden md:table-cell px-4 py-3.5">
                      <span
                        className="text-xs font-medium"
                        style={{ fontFamily: "var(--font-jetbrains-mono)", color: "#7C6FFF" }}
                      >
                        {truncateId(order.id)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0"
                          style={{
                            background: "linear-gradient(135deg, rgba(124,111,255,0.2), rgba(168,85,247,0.2))",
                            color: "#7C6FFF",
                          }}
                        >
                          {order.employee.name.slice(0, 1)}
                        </div>
                        <span className="text-sm whitespace-nowrap" style={{ color: "#F0EFF8" }}>
                          {order.employee.name}
                        </span>
                      </div>
                    </td>
                    <td className="hidden sm:table-cell px-4 py-3.5">
                      <span className="text-sm whitespace-nowrap" style={{ color: "#9896B0" }}>
                        {order.vendor.name}
                        <span style={{ color: "#5E5C72" }}> · {order.vendor.location}</span>
                      </span>
                    </td>
                    <td className="hidden lg:table-cell px-4 py-3.5">
                      <span className="text-xs max-w-[120px] truncate block" style={{ color: "#9896B0" }}>
                        {order.items || <span style={{ color: "#5E5C72" }}>—</span>}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className="text-sm font-medium whitespace-nowrap"
                        style={{
                          fontFamily: "var(--font-jetbrains-mono)",
                          color: order.price ? "#F0EFF8" : "#5E5C72",
                        }}
                      >
                        {order.price ? formatRupiah(parseFloat(order.price)) : "—"}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">{statusBadge(order.status)}</td>
                    <td className="hidden sm:table-cell px-4 py-3.5">{payStatusBadge(order.paymentStatus)}</td>
                    <td className="hidden md:table-cell px-4 py-3.5">
                      <span
                        className="text-xs whitespace-nowrap"
                        style={{ fontFamily: "var(--font-jetbrains-mono)", color: "#5E5C72" }}
                      >
                        {formatDate(order.orderedAt)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      {order.status === "COMPLETED" && order.paymentStatus === "PAID" ? (
                        <span className="text-xs" style={{ color: "#5E5C72" }}>—</span>
                      ) : (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 transition-all duration-150 hover:bg-white/10"
                            >
                              <MoreHorizontal className="w-4 h-4" style={{ color: "#9896B0" }} />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent
                            align="end"
                            style={{
                              background: "#1C1C28",
                              border: "1px solid rgba(255,255,255,0.09)",
                              borderRadius: "10px",
                            }}
                          >
                            <DropdownMenuItem
                              onClick={() => {
                                setEditOrder(order);
                                setEditPrice(order.price || "");
                              }}
                              className="text-sm cursor-pointer gap-2"
                              style={{ color: "#F0EFF8" }}
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              Edit Price
                            </DropdownMenuItem>
                            {order.status !== "COMPLETED" && order.status !== "CANCELLED" && (
                              <DropdownMenuItem
                                onClick={() => handleMarkComplete(order.id)}
                                className="text-sm cursor-pointer gap-2"
                                style={{ color: "#22D3A0" }}
                              >
                                <CheckCircle className="w-3.5 h-3.5" />
                                Mark Complete
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuSeparator style={{ background: "rgba(255,255,255,0.07)" }} />
                            <DropdownMenuItem
                              onClick={() => setDeleteId(order.id)}
                              className="text-sm cursor-pointer gap-2"
                              style={{ color: "#F43F5E" }}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {!loading && total > limit && (
          <div
            className="flex items-center justify-between px-4 py-3"
            style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
          >
            <span className="text-xs" style={{ color: "#5E5C72", fontFamily: "var(--font-jetbrains-mono)" }}>
              {(page - 1) * limit + 1}–{Math.min(page * limit, total)} of {total}
            </span>
            <div className="flex items-center gap-1.5">
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
                style={{ color: "#9896B0" }}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <span className="text-xs px-2" style={{ color: "#9896B0", fontFamily: "var(--font-jetbrains-mono)" }}>
                {page} / {totalPages}
              </span>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                disabled={page === totalPages}
                onClick={() => setPage((p) => p + 1)}
                style={{ color: "#9896B0" }}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent
          style={{
            background: "#16161F",
            border: "1px solid rgba(255,255,255,0.09)",
            borderRadius: "16px",
          }}
        >
          <AlertDialogHeader>
            <AlertDialogTitle style={{ color: "#F0EFF8" }}>Delete Order?</AlertDialogTitle>
            <AlertDialogDescription style={{ color: "#9896B0" }}>
              This action cannot be undone. The order and any associated payment records will be permanently deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel style={{ color: "#9896B0", background: "transparent", border: "1px solid rgba(255,255,255,0.09)", borderRadius: "8px" }}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteId && handleDelete(deleteId)}
              style={{ background: "#F43F5E", color: "white", border: "none", borderRadius: "8px" }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Edit Price Dialog */}
      <Dialog open={!!editOrder} onOpenChange={() => { setEditOrder(null); setEditPrice(""); }}>
        <DialogContent
          className="sm:max-w-sm animate-fade-in"
          style={{
            background: "#16161F",
            border: "1px solid rgba(255,255,255,0.09)",
            borderRadius: "16px",
          }}
        >
          <DialogHeader>
            <DialogTitle className="text-base font-semibold" style={{ color: "#F0EFF8" }}>
              Set Order Price
            </DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-3 mt-2">
            <p className="text-xs" style={{ color: "#9896B0" }}>
              Setting price will mark the order as{" "}
              <span style={{ color: "#22D3A0" }}>Completed</span> and
              auto-deduct from employee balance if sufficient.
            </p>
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs font-medium" style={{ color: "#9896B0" }}>
                Price (Rp)
              </Label>
              <ShadInput
                type="number"
                placeholder="e.g. 25000"
                value={editPrice}
                onChange={(e) => setEditPrice(e.target.value)}
                style={{
                  background: "#1C1C28",
                  border: "1px solid rgba(255,255,255,0.09)",
                  color: "#F0EFF8",
                  borderRadius: "8px",
                  fontFamily: "var(--font-jetbrains-mono)",
                }}
              />
            </div>
          </div>
          <DialogFooter className="mt-2 gap-2">
            <Button
              variant="ghost"
              onClick={() => { setEditOrder(null); setEditPrice(""); }}
              style={{ color: "#9896B0", borderRadius: "8px" }}
            >
              Cancel
            </Button>
            <Button
              disabled={editLoading || !editPrice}
              onClick={handleEditPrice}
              className="transition-all active:scale-[0.98]"
              style={{
                background: "linear-gradient(135deg, #7C6FFF, #A855F7)",
                color: "white",
                border: "none",
                borderRadius: "8px",
              }}
            >
              {editLoading ? "Saving..." : "Save Price"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
