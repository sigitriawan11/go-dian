"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const schema = z.object({
  employeeId: z.string().min(1, "Select an employee"),
  vendorId: z.string().min(1, "Select a vendor"),
  items: z.string().optional(),
  notes: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface Employee {
  id: string;
  name: string;
  email: string;
}

interface Vendor {
  id: string;
  name: string;
  location: string;
}

interface CreateOrderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export default function CreateOrderDialog({
  open,
  onOpenChange,
  onSuccess,
}: CreateOrderDialogProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    if (open) {
      fetch("/api/employees")
        .then((r) => r.json())
        .then((res) => setEmployees(res.data || []));
      fetch("/api/vendors")
        .then((r) => r.json())
        .then((res) => setVendors(res.data || []));
    }
  }, [open]);

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Failed to create order");

      toast.success("Order created successfully!");
      reset();
      onOpenChange(false);
      onSuccess();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create order");
    } finally {
      setIsLoading(false);
    }
  };

  const inputStyle = {
    background: "#1C1C28",
    border: "1px solid rgba(255,255,255,0.09)",
    color: "#F0EFF8",
    borderRadius: "8px",
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-md animate-fade-in"
        style={{
          background: "#16161F",
          border: "1px solid rgba(255,255,255,0.09)",
          borderRadius: "16px",
        }}
      >
        <DialogHeader>
          <DialogTitle className="text-base font-semibold" style={{ color: "#F0EFF8" }}>
            New Order
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4 mt-2">
          {/* Employee */}
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs font-medium" style={{ color: "#9896B0" }}>
              Employee
            </Label>
            <Select onValueChange={(v) => setValue("employeeId", v)}>
              <SelectTrigger style={{ ...inputStyle, height: "40px" }}>
                <SelectValue placeholder="Select employee..." />
              </SelectTrigger>
              <SelectContent
                style={{
                  background: "#1C1C28",
                  border: "1px solid rgba(255,255,255,0.09)",
                  borderRadius: "8px",
                }}
              >
                {employees.map((e) => (
                  <SelectItem
                    key={e.id}
                    value={e.id}
                    style={{ color: "#F0EFF8" }}
                  >
                    {e.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.employeeId && (
              <p className="text-xs" style={{ color: "#F43F5E" }}>
                {errors.employeeId.message}
              </p>
            )}
          </div>

          {/* Vendor */}
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs font-medium" style={{ color: "#9896B0" }}>
              Vendor
            </Label>
            <Select onValueChange={(v) => setValue("vendorId", v)}>
              <SelectTrigger style={{ ...inputStyle, height: "40px" }}>
                <SelectValue placeholder="Select vendor..." />
              </SelectTrigger>
              <SelectContent
                style={{
                  background: "#1C1C28",
                  border: "1px solid rgba(255,255,255,0.09)",
                  borderRadius: "8px",
                }}
              >
                {vendors.map((v) => (
                  <SelectItem
                    key={v.id}
                    value={v.id}
                    style={{ color: "#F0EFF8" }}
                  >
                    {v.name} · {v.location}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.vendorId && (
              <p className="text-xs" style={{ color: "#F43F5E" }}>
                {errors.vendorId.message}
              </p>
            )}
          </div>

          {/* Items */}
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs font-medium" style={{ color: "#9896B0" }}>
              Items <span style={{ color: "#5E5C72" }}>(optional)</span>
            </Label>
            <Textarea
              placeholder="e.g. Nasi goreng + es teh"
              rows={2}
              {...register("items")}
              style={inputStyle}
            />
          </div>

          {/* Notes */}
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs font-medium" style={{ color: "#9896B0" }}>
              Notes <span style={{ color: "#5E5C72" }}>(optional)</span>
            </Label>
            <Textarea
              placeholder="Any special notes..."
              rows={2}
              {...register("notes")}
              style={inputStyle}
            />
          </div>

          <DialogFooter className="mt-2 gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => { reset(); onOpenChange(false); }}
              style={{ color: "#9896B0", borderRadius: "8px" }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="transition-all active:scale-[0.98]"
              style={{
                background: "linear-gradient(135deg, #7C6FFF, #A855F7)",
                color: "white",
                border: "none",
                borderRadius: "8px",
              }}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                "Create Order"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
