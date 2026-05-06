"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { VendorWithOrderCount } from "@/types";

interface CreateMyOrderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export default function CreateMyOrderDialog({ open, onOpenChange, onSuccess }: CreateMyOrderDialogProps) {
  const [vendors, setVendors] = useState<VendorWithOrderCount[]>([]);
  const [vendorId, setVendorId] = useState("");
  const [items, setItems] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [vendorsLoading, setVendorsLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setVendorsLoading(true);
      fetch("/api/vendors")
        .then((r) => r.json())
        .then((result) => setVendors(result.data || []))
        .catch(() => toast.error("Failed to load vendors"))
        .finally(() => setVendorsLoading(false));
    }
  }, [open]);

  const handleSubmit = async () => {
    if (!vendorId) { toast.error("Please select a vendor"); return; }
    setLoading(true);
    try {
      const res = await fetch("/api/employee/my-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vendorId, items, notes }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Failed to create order");
      toast.success("Order created successfully!");
      setVendorId("");
      setItems("");
      setNotes("");
      onOpenChange(false);
      onSuccess();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create order");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setVendorId("");
    setItems("");
    setNotes("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent
        className="sm:max-w-md"
        style={{ background: "#16161F", border: "1px solid rgba(255,255,255,0.09)", borderRadius: "16px" }}
      >
        <DialogHeader>
          <DialogTitle className="text-base font-semibold" style={{ color: "#F0EFF8" }}>
            New Order
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-4 py-2">
          <div className="flex flex-col gap-2">
            <Label className="text-xs font-medium" style={{ color: "#9896B0" }}>Vendor</Label>
            <Select value={vendorId} onValueChange={setVendorId} disabled={vendorsLoading}>
              <SelectTrigger
                className="h-10"
                style={{
                  background: "#1C1C28",
                  border: "1px solid rgba(255,255,255,0.09)",
                  color: vendorId ? "#F0EFF8" : "#5E5C72",
                  borderRadius: "8px",
                }}
              >
                <SelectValue placeholder={vendorsLoading ? "Loading vendors..." : "Select vendor"} />
              </SelectTrigger>
              <SelectContent style={{ background: "#1C1C28", border: "1px solid rgba(255,255,255,0.09)", borderRadius: "8px" }}>
                {vendors.map((v) => (
                  <SelectItem key={v.id} value={v.id} style={{ color: "#F0EFF8" }}>
                    {v.name} — {v.location}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-2">
            <Label className="text-xs font-medium" style={{ color: "#9896B0" }}>Items</Label>
            <Textarea
              placeholder="e.g. Nasi goreng + es teh manis"
              value={items}
              onChange={(e) => setItems(e.target.value)}
              rows={3}
              style={{
                background: "#1C1C28",
                border: "1px solid rgba(255,255,255,0.09)",
                color: "#F0EFF8",
                borderRadius: "8px",
                resize: "none",
              }}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label className="text-xs font-medium" style={{ color: "#9896B0" }}>Notes (optional)</Label>
            <Textarea
              placeholder="e.g. No spicy"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              style={{
                background: "#1C1C28",
                border: "1px solid rgba(255,255,255,0.09)",
                color: "#F0EFF8",
                borderRadius: "8px",
                resize: "none",
              }}
            />
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            type="button"
            variant="ghost"
            onClick={handleClose}
            style={{ color: "#9896B0", borderRadius: "8px" }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!vendorId || loading}
            className="transition-all active:scale-[0.98]"
            style={{ background: "linear-gradient(135deg, #7C6FFF, #A855F7)", color: "white", border: "none", borderRadius: "8px" }}
          >
            {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Creating...</> : "Create Order"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
