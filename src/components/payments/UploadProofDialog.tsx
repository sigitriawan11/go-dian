"use client";

import { useState, useRef } from "react";
import { toast } from "sonner";
import { Upload, Loader2, X } from "lucide-react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface UploadProofDialogProps {
  payment: { id: string; orderId: string; employeeName: string; amount: string } | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export default function UploadProofDialog({ payment, open, onOpenChange, onSuccess }: UploadProofDialogProps) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (f: File) => {
    setFile(f);
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target?.result as string);
    reader.readAsDataURL(f);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  };

  const handleSubmit = async () => {
    if (!file || !payment) return;
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch(`/api/payments/${payment.id}/upload`, { method: "POST", body: formData });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Upload failed");
      toast.success("Payment proof uploaded successfully");
      setFile(null);
      setPreview(null);
      onOpenChange(false);
      onSuccess();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  const close = () => {
    setFile(null);
    setPreview(null);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent
        className="sm:max-w-md animate-fade-in"
        style={{ background: "#16161F", border: "1px solid rgba(255,255,255,0.09)", borderRadius: "16px" }}
      >
        <DialogHeader>
          <DialogTitle className="text-base font-semibold" style={{ color: "#F0EFF8" }}>
            Upload Payment Proof
          </DialogTitle>
        </DialogHeader>

        {payment && (
          <div
            className="flex items-center gap-3 p-3 rounded-xl"
            style={{ background: "rgba(124,111,255,0.06)", border: "1px solid rgba(124,111,255,0.15)" }}
          >
            <div>
              <p className="text-xs font-medium" style={{ color: "#9896B0" }}>Order</p>
              <p className="text-sm font-semibold" style={{ color: "#F0EFF8" }}>
                {payment.employeeName} — <span style={{ fontFamily: "var(--font-jetbrains-mono)", color: "#22D3A0" }}>{payment.amount}</span>
              </p>
            </div>
          </div>
        )}

        <div className="mt-2">
          {!preview ? (
            <div
              className="flex flex-col items-center justify-center gap-3 p-8 rounded-xl cursor-pointer transition-all duration-150"
              style={{
                border: `2px dashed ${dragging ? "#7C6FFF" : "rgba(255,255,255,0.12)"}`,
                background: dragging ? "rgba(124,111,255,0.05)" : "rgba(255,255,255,0.02)",
              }}
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              onClick={() => inputRef.current?.click()}
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center"
                style={{ background: "rgba(124,111,255,0.1)" }}
              >
                <Upload className="w-5 h-5" style={{ color: "#7C6FFF" }} />
              </div>
              <div className="text-center">
                <p className="text-sm font-medium" style={{ color: "#F0EFF8" }}>
                  Drop image here or click to upload
                </p>
                <p className="text-xs mt-1" style={{ color: "#5E5C72" }}>
                  JPEG, PNG, or WebP • Max 10MB
                </p>
              </div>
              <input
                ref={inputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
              />
            </div>
          ) : (
            <div className="relative rounded-xl overflow-hidden" style={{ background: "#1C1C28" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={preview} alt="Preview" className="w-full max-h-64 object-contain" />
              <button
                onClick={() => { setFile(null); setPreview(null); }}
                className="absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center transition-all hover:opacity-80"
                style={{ background: "rgba(0,0,0,0.6)" }}
              >
                <X className="w-3.5 h-3.5 text-white" />
              </button>
            </div>
          )}
        </div>

        <DialogFooter className="mt-2 gap-2">
          <Button type="button" variant="ghost" onClick={close} style={{ color: "#9896B0", borderRadius: "8px" }}>Cancel</Button>
          <Button
            onClick={handleSubmit}
            disabled={!file || loading}
            className="transition-all active:scale-[0.98]"
            style={{ background: "linear-gradient(135deg, #7C6FFF, #A855F7)", color: "white", border: "none", borderRadius: "8px" }}
          >
            {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Uploading...</> : "Submit Proof"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
