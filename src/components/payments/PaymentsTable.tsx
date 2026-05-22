"use client";

import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { CreditCard, Upload, CheckCircle, XCircle, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { formatRupiah, truncateId, formatDate, normalizeProofUrl } from "@/lib/utils";
import { PaymentWithRelations, PaymentStatus } from "@/types";
import UploadProofDialog from "./UploadProofDialog";

const statusBadge = (status: PaymentStatus) => {
  const map: Record<PaymentStatus, { label: string; bg: string; color: string; border: string }> = {
    PENDING: { label: "Awaiting Proof", bg: "rgba(245,158,11,0.1)", color: "#F59E0B", border: "rgba(245,158,11,0.25)" },
    VERIFIED: { label: "Verified", bg: "rgba(34,211,160,0.1)", color: "#22D3A0", border: "rgba(34,211,160,0.25)" },
    REJECTED: { label: "Rejected", bg: "rgba(244,63,94,0.1)", color: "#F43F5E", border: "rgba(244,63,94,0.25)" },
  };
  const cfg = map[status];
  return (
    <span
      className="text-[11px] font-semibold px-2 py-0.5 rounded-full whitespace-nowrap"
      style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}` }}
    >
      {cfg.label}
    </span>
  );
};

export default function PaymentsTable({ refreshKey }: { refreshKey: number }) {
  const [payments, setPayments] = useState<PaymentWithRelations[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadPayment, setUploadPayment] = useState<PaymentWithRelations | null>(null);
  const [verifyId, setVerifyId] = useState<string | null>(null);
  const [rejectId, setRejectId] = useState<string | null>(null);

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/payments");
      const result = await res.json();
      setPayments(result.data || []);
    } catch {
      toast.error("Failed to load payments");
    } finally {
      setLoading(false);
    }
  }, [refreshKey]);

  useEffect(() => { fetchPayments(); }, [fetchPayments]);

  const handleVerify = async (id: string) => {
    try {
      const res = await fetch(`/api/payments/${id}/verify`, { method: "POST" });
      if (!res.ok) throw new Error();
      toast.success("Payment verified successfully");
      fetchPayments();
    } catch {
      toast.error("Failed to verify payment");
    } finally {
      setVerifyId(null);
    }
  };

  const handleReject = async (id: string) => {
    try {
      const res = await fetch(`/api/payments/${id}/reject`, { method: "POST" });
      if (!res.ok) throw new Error();
      toast.success("Payment rejected");
      fetchPayments();
    } catch {
      toast.error("Failed to reject payment");
    } finally {
      setRejectId(null);
    }
  };

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h1 className="text-lg md:text-xl font-bold" style={{ color: "#F0EFF8" }}>Payments</h1>
          <p className="text-sm mt-0.5" style={{ color: "#9896B0" }}>Track and verify payment proofs</p>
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
                {["Order ID", "Employee", "Amount", "Status", "Proof", "Date", "Actions"].map((h, idx) => (
                  <th
                    key={h}
                    className={`px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider ${
                      idx === 0 ? "hidden sm:table-cell" :
                      idx === 5 ? "hidden md:table-cell" : ""
                    }`}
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
                      <p className="text-xs" style={{ color: "#5E5C72" }}>Payments will appear here when orders are completed with unpaid balance</p>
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
                      <div className="flex items-center gap-2">
                        <div
                          className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0"
                          style={{ background: "linear-gradient(135deg, rgba(124,111,255,0.2), rgba(168,85,247,0.2))", color: "#7C6FFF" }}
                        >
                          {payment.order.employee.name.slice(0, 1)}
                        </div>
                        <span className="text-sm" style={{ color: "#F0EFF8" }}>{payment.order.employee.name}</span>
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
                        <a
                          href={normalizeProofUrl(payment.proofUrl) ?? "#"}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 text-xs transition-colors hover:opacity-80"
                          style={{ color: "#38BDF8" }}
                        >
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
                      <div className="flex items-center gap-2">
                        {!payment.proofUrl && (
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
                        {payment.proofUrl && payment.status === "PENDING" && (
                          <>
                            <Button
                              size="sm"
                              onClick={() => setVerifyId(payment.id)}
                              className="h-7 text-xs gap-1.5 transition-all active:scale-[0.98]"
                              style={{ background: "rgba(34,211,160,0.1)", color: "#22D3A0", border: "1px solid rgba(34,211,160,0.2)", borderRadius: "6px" }}
                            >
                              <CheckCircle className="w-3 h-3" />
                              Verify
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => setRejectId(payment.id)}
                              className="h-7 text-xs gap-1.5 transition-all active:scale-[0.98]"
                              style={{ background: "rgba(244,63,94,0.1)", color: "#F43F5E", border: "1px solid rgba(244,63,94,0.2)", borderRadius: "6px" }}
                            >
                              <XCircle className="w-3 h-3" />
                              Reject
                            </Button>
                          </>
                        )}
                        {payment.status === "VERIFIED" && (
                          <span className="text-xs" style={{ color: "#22D3A0" }}>
                            ✓ {payment.verifiedAt ? formatDate(payment.verifiedAt) : "Verified"}
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Upload Dialog */}
      <UploadProofDialog
        payment={uploadPayment ? {
          id: uploadPayment.id,
          orderId: uploadPayment.orderId,
          employeeName: uploadPayment.order.employee.name,
          amount: formatRupiah(parseFloat(uploadPayment.amount)),
        } : null}
        open={!!uploadPayment}
        onOpenChange={(o) => { if (!o) setUploadPayment(null); }}
        onSuccess={() => fetchPayments()}
      />

      {/* Verify Confirmation */}
      <AlertDialog open={!!verifyId} onOpenChange={() => setVerifyId(null)}>
        <AlertDialogContent style={{ background: "#16161F", border: "1px solid rgba(255,255,255,0.09)", borderRadius: "16px" }}>
          <AlertDialogHeader>
            <AlertDialogTitle style={{ color: "#F0EFF8" }}>Verify Payment?</AlertDialogTitle>
            <AlertDialogDescription style={{ color: "#9896B0" }}>
              This will mark the payment as verified and the order as paid.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel style={{ color: "#9896B0", background: "transparent", border: "1px solid rgba(255,255,255,0.09)", borderRadius: "8px" }}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => verifyId && handleVerify(verifyId)} style={{ background: "#22D3A0", color: "#0A0A0F", border: "none", borderRadius: "8px", fontWeight: 600 }}>Verify</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Reject Confirmation */}
      <AlertDialog open={!!rejectId} onOpenChange={() => setRejectId(null)}>
        <AlertDialogContent style={{ background: "#16161F", border: "1px solid rgba(255,255,255,0.09)", borderRadius: "16px" }}>
          <AlertDialogHeader>
            <AlertDialogTitle style={{ color: "#F0EFF8" }}>Reject Payment?</AlertDialogTitle>
            <AlertDialogDescription style={{ color: "#9896B0" }}>
              The payment proof will be marked as rejected.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel style={{ color: "#9896B0", background: "transparent", border: "1px solid rgba(255,255,255,0.09)", borderRadius: "8px" }}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => rejectId && handleReject(rejectId)} style={{ background: "#F43F5E", color: "white", border: "none", borderRadius: "8px" }}>Reject</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
