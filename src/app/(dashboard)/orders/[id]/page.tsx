import { redirect, notFound } from "next/navigation";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/db";
import { formatRupiah, formatDateTime, truncateId } from "@/lib/utils";
import { formatRupiah, formatDateTime, normalizeProofUrl } from "@/lib/utils";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { OrderStatus, PayStatus, PaymentStatus } from "@prisma/client";

export default async function OrderDetailPage({ params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session.isLoggedIn) redirect("/login");

  const order = await prisma.order.findUnique({
    where: { id: params.id },
    include: {
      employee: true,
      vendor: true,
      payment: true,
    },
  });

  if (!order) notFound();

  const statusMap: Record<OrderStatus, { label: string; color: string; bg: string; border: string }> = {
    PENDING: { label: "Pending", color: "#F59E0B", bg: "rgba(245,158,11,0.1)", border: "rgba(245,158,11,0.25)" },
    COMPLETED: { label: "Completed", color: "#22D3A0", bg: "rgba(34,211,160,0.1)", border: "rgba(34,211,160,0.25)" },
    CANCELLED: { label: "Cancelled", color: "#F43F5E", bg: "rgba(244,63,94,0.1)", border: "rgba(244,63,94,0.25)" },
  };

  const payMap: Record<PayStatus, { label: string; color: string; bg: string; border: string }> = {
    PAID: { label: "Paid", color: "#22D3A0", bg: "rgba(34,211,160,0.1)", border: "rgba(34,211,160,0.25)" },
    UNPAID: { label: "Unpaid", color: "#F43F5E", bg: "rgba(244,63,94,0.1)", border: "rgba(244,63,94,0.25)" },
  };

  const paymentStatusMap: Record<PaymentStatus, { label: string; color: string; bg: string; border: string }> = {
    PENDING: { label: "Awaiting Proof", color: "#F59E0B", bg: "rgba(245,158,11,0.1)", border: "rgba(245,158,11,0.25)" },
    VERIFIED: { label: "Verified", color: "#22D3A0", bg: "rgba(34,211,160,0.1)", border: "rgba(34,211,160,0.25)" },
    REJECTED: { label: "Rejected", color: "#F43F5E", bg: "rgba(244,63,94,0.1)", border: "rgba(244,63,94,0.25)" },
  };

  const statusCfg = statusMap[order.status];
  const payCfg = payMap[order.paymentStatus];

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <Link
          href="/orders"
          className="flex items-center gap-1.5 text-sm transition-colors hover:opacity-80"
          style={{ color: "#7C6FFF" }}
        >
          <ChevronLeft className="w-4 h-4" />
          Back to Orders
        </Link>
      </div>

      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold" style={{ color: "#F0EFF8" }}>Order Details</h1>
          <p className="text-sm mt-0.5 font-mono" style={{ color: "#5E5C72", fontFamily: "var(--font-jetbrains-mono)" }}>
            {truncateId(order.id, 12)}
          </p>
        </div>
        <div className="flex gap-2">
          <span
            className="text-xs font-semibold px-2.5 py-1 rounded-full"
            style={{ background: statusCfg.bg, color: statusCfg.color, border: `1px solid ${statusCfg.border}` }}
          >
            {statusCfg.label}
          </span>
          <span
            className="text-xs font-semibold px-2.5 py-1 rounded-full"
            style={{ background: payCfg.bg, color: payCfg.color, border: `1px solid ${payCfg.border}` }}
          >
            {payCfg.label}
          </span>
        </div>
      </div>

      <div
        className="rounded-xl p-5 flex flex-col gap-4"
        style={{ background: "#16161F", border: "1px solid rgba(255,255,255,0.07)" }}
      >
        <h3 className="text-sm font-semibold" style={{ color: "#9896B0" }}>Order Info</h3>
        <div className="grid grid-cols-2 gap-4">
          {[
            { label: "Employee", value: order.employee.name },
            { label: "Vendor", value: `${order.vendor.name} · ${order.vendor.location}` },
            { label: "Price", value: order.price ? formatRupiah(parseFloat(order.price.toString())) : "—", mono: true },
            { label: "Ordered At", value: formatDateTime(order.orderedAt), mono: true },
          ].map(({ label, value, mono }) => (
            <div key={label}>
              <p className="text-xs mb-1" style={{ color: "#5E5C72" }}>{label}</p>
              <p
                className="text-sm font-medium"
                style={{ color: "#F0EFF8", fontFamily: mono ? "var(--font-jetbrains-mono)" : undefined }}
              >
                {value}
              </p>
            </div>
          ))}
        </div>
        {order.items && (
          <div>
            <p className="text-xs mb-1" style={{ color: "#5E5C72" }}>Items</p>
            <p className="text-sm" style={{ color: "#F0EFF8" }}>{order.items}</p>
          </div>
        )}
        {order.notes && (
          <div>
            <p className="text-xs mb-1" style={{ color: "#5E5C72" }}>Notes</p>
            <p className="text-sm" style={{ color: "#9896B0" }}>{order.notes}</p>
          </div>
        )}
      </div>

      {order.payment && (
        <div
          className="rounded-xl p-5 flex flex-col gap-4"
          style={{ background: "#16161F", border: "1px solid rgba(255,255,255,0.07)" }}
        >
          <h3 className="text-sm font-semibold" style={{ color: "#9896B0" }}>Payment</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs mb-1" style={{ color: "#5E5C72" }}>Amount</p>
              <p className="text-sm font-medium" style={{ color: "#F0EFF8", fontFamily: "var(--font-jetbrains-mono)" }}>
                {formatRupiah(parseFloat(order.payment.amount.toString()))}
              </p>
            </div>
            <div>
              <p className="text-xs mb-1" style={{ color: "#5E5C72" }}>Status</p>
              <span
                className="text-xs font-semibold px-2 py-0.5 rounded-full"
                style={{
                  background: paymentStatusMap[order.payment.status].bg,
                  color: paymentStatusMap[order.payment.status].color,
                  border: `1px solid ${paymentStatusMap[order.payment.status].border}`,
                }}
              >
                {paymentStatusMap[order.payment.status].label}
              </span>
            </div>
          </div>
          {normalizeProofUrl(order.payment.proofUrl) && (
            <div>
              <p className="text-xs mb-2" style={{ color: "#5E5C72" }}>Transfer Proof</p>
                  <a href={normalizeProofUrl(order.payment.proofUrl) ?? "#"} target="_blank" rel="noopener noreferrer">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={normalizeProofUrl(order.payment.proofUrl) ?? ""} alt="Payment proof" className="max-h-48 rounded-lg object-contain" />
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
