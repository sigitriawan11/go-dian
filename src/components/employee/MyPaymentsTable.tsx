"use client";

import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { CreditCard, Upload, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatRupiah, truncateId, formatDate, normalizeProofUrl } from "@/lib/utils";
import { PaymentStatus } from "@/types";
import UploadProofDialog from "@/components/payments/UploadProofDialog";

interface MyPayment {
  id: string;
  orderId: string;
  proofUrl: string | null;
  status: PaymentStatus;
  amount: string;
  verifiedAt: string | null;
  createdAt: string;
  order: {
    id: string;
    vendor: { name: string; location: string };
  };
}

const statusBadge = (status: PaymentStatus) => {
  const map: Record<PaymentStatus, { label: string; bg: string; color: string; border: string }> = {
    PENDING: { label: "Awaiting Proof", bg: "rgba(245,158,11,0.1)", color: "#F59E0B", border: "rgba(245,158,11,0.25)" },
    VERIFIED: { label: "Verified", bg: "rgba(34,211,160,0.1)", color: "#22D3A0", border: "rgba(34,211,160,0.25)" },
    REJECTED: { label: "Rejected", bg: "rgba(244,63,94,0.1)", color: "#F43F5E", border: "rgba(244,63,94,0.25)" },
  };
  const cfg = map[status];
  return (
    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full whitespace-nowrap" style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}` }}>
      {cfg.label}
    </span>
  );
};

export default function MyPaymentsTable() {
  const [payments, setPayments] = useState<MyPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadPayment, setUploadPayment] = useState<MyPayment | null>(null);

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/employee/my-payments");
      const result = await res.json();
      setPayments(result.data || []);
    } catch {
      toast.error("Failed to load payments");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchPayments(); }, [fetchPayments]);

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h1 className="text-lg md:text-xl font-bold" style={{ color: "#F0EFF8" }}>My Payments</h1>
          <p className="text-sm mt-0.5" style={{ color: "#9896B0" }}>View payment status and upload proof</p>
        </div>
      </div>

      <div
        className="rounded-xl overflow-hidden"
        style={{ background: "#16161F", border: "1px solid rgba(255,255,255,0.07)", boxShadow: "0 0 0 1px rgba(255,255,255,0.04), 0 4px 24px rgba(0,0,0,0.4)" }}
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                {["Order ID", "Vendor", "Amount", "Status", "Proof", "Date", "Actions"].map((h, idx) => (
                  <th
                    key={h}
                    className={`px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider ${idx === 0 ? "hidden sm:table-cell" : idx === 5 ? "hidden md:table-cell" : ""}`}
                    style={{ color: "#5E5C72", background: "#13131A" }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <tr key={i} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                    {[80, 140, 100, 120, 60, 80, 120].map((w, j) => (
                      <td key={j} className="px-5 py-4">
                        <Skeleton className="h-4 rounded" style={{ background: "#1C1C28", width: `${w}px` }} />
                      </td>
                    ))}
                  </tr>
                ))
              ) : payments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: "rgba(124,111,255,0.1)" }}>
                        <CreditCard className="w-5 h-5" style={{ color: "#7C6FFF" }} />
                      </div>
                      <p className="text-sm font-medium" style={{ color: "#9896B0" }}>No payments yet</p>
                      <p className="text-xs" style={{ color: "#5E5C72" }}>Payments appear here when your orders are completed</p>
                    </div>
                  </td>
                </tr>
              ) : (
                payments.map((payment) => (
                  <tr key={payment.id} className="transition-colors duration-150 hover:bg-white/[0.02]" style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                    <td className="hidden sm:table-cell px-5 py-3.5">
                      <span className="text-xs font-medium" style={{ fontFamily: "var(--font-jetbrains-mono)", color: "#7C6FFF" }}>
                        {truncateId(payment.orderId)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div>
                        <p className="text-sm font-medium" style={{ color: "#F0EFF8" }}>{payment.order.vendor.name}</p>
                        <p className="text-[11px]" style={{ color: "#5E5C72" }}>{payment.order.vendor.location}</p>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="text-sm font-semibold" style={{ fontFamily: "var(--font-jetbrains-mono)", color: "#F0EFF8" }}>
                        {formatRupiah(parseFloat(payment.amount))}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">{statusBadge(payment.status)}</td>
                    <td className="px-5 py-3.5">
                      {normalizeProofUrl(payment.proofUrl) ? (
                        <a href={normalizeProofUrl(payment.proofUrl) ?? "#"} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-xs transition-colors hover:opacity-80" style={{ color: "#38BDF8" }}>
                          <ExternalLink className="w-3 h-3" />
                          View
                        </a>
                      ) : (
                        <span className="text-xs" style={{ color: "#5E5C72" }}>No proof</span>
                      )}
                    </td>
                    <td className="hidden md:table-cell px-5 py-3.5">
                      <span className="text-xs" style={{ fontFamily: "var(--font-jetbrains-mono)", color: "#5E5C72" }}>
                        {formatDate(payment.createdAt)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      {!payment.proofUrl && payment.status === "PENDING" && (
                        <Button
                          size="sm"
                          onClick={() => setUploadPayment(payment)}
                          className="h-7 text-xs gap-1.5 transition-all active:scale-[0.98]"
                          style={{ background: "rgba(56,189,248,0.1)", color: "#38BDF8", border: "1px solid rgba(56,189,248,0.2)", borderRadius: "6px" }}
                        >
                          <Upload className="w-3 h-3" />
                          Upload
                        </Button>
                      )}
                      {payment.status === "VERIFIED" && (
                        <span className="text-xs" style={{ color: "#22D3A0" }}>
                          ✓ {payment.verifiedAt ? formatDate(payment.verifiedAt) : "Verified"}
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <UploadProofDialog
        payment={uploadPayment ? {
          id: uploadPayment.id,
          orderId: uploadPayment.orderId,
          employeeName: uploadPayment.order.vendor.name,
          amount: formatRupiah(parseFloat(uploadPayment.amount)),
        } : null}
        open={!!uploadPayment}
        onOpenChange={(o) => { if (!o) setUploadPayment(null); }}
        onSuccess={() => fetchPayments()}
      />
    </>
  );
}
