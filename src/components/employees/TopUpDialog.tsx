"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Loader2, Wallet } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatRupiah } from "@/lib/utils";

const schema = z.object({
  amount: z.coerce.number().positive("Amount must be greater than 0"),
  note: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface Employee {
  id: string;
  name: string;
  balance: string;
}

interface TopUpDialogProps {
  employee: Employee | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export default function TopUpDialog({ employee, open, onOpenChange, onSuccess }: TopUpDialogProps) {
  const [isLoading, setIsLoading] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    if (!employee) return;
    setIsLoading(true);
    try {
      const res = await fetch(`/api/employees/${employee.id}/topup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Top up failed");

      toast.success(`Balance topped up by ${formatRupiah(data.amount)}`);
      reset();
      onOpenChange(false);
      onSuccess();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Top up failed");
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
    <Dialog open={open} onOpenChange={(o) => { if (!o) reset(); onOpenChange(o); }}>
      <DialogContent
        className="sm:max-w-sm animate-fade-in"
        style={{ background: "#16161F", border: "1px solid rgba(255,255,255,0.09)", borderRadius: "16px" }}
      >
        <DialogHeader>
          <DialogTitle className="text-base font-semibold flex items-center gap-2" style={{ color: "#F0EFF8" }}>
            <Wallet className="w-4 h-4" style={{ color: "#7C6FFF" }} />
            Top Up Balance
          </DialogTitle>
        </DialogHeader>

        {employee && (
          <div
            className="flex items-center gap-3 p-3 rounded-xl mt-2"
            style={{ background: "rgba(124,111,255,0.06)", border: "1px solid rgba(124,111,255,0.15)" }}
          >
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold"
              style={{ background: "linear-gradient(135deg, #7C6FFF, #A855F7)", color: "white" }}
            >
              {employee.name.slice(0, 1)}
            </div>
            <div>
              <p className="text-sm font-semibold" style={{ color: "#F0EFF8" }}>{employee.name}</p>
              <p className="text-xs" style={{ color: "#9896B0" }}>
                Current balance:{" "}
                <span style={{ fontFamily: "var(--font-jetbrains-mono)", color: "#22D3A0" }}>
                  {formatRupiah(parseFloat(employee.balance))}
                </span>
              </p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4 mt-2">
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs font-medium" style={{ color: "#9896B0" }}>
              Top Up Amount (Rp)
            </Label>
            <Input
              type="number"
              placeholder="e.g. 100000"
              {...register("amount")}
              style={{ ...inputStyle, fontFamily: "var(--font-jetbrains-mono)" }}
            />
            {errors.amount && (
              <p className="text-xs" style={{ color: "#F43F5E" }}>{errors.amount.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label className="text-xs font-medium" style={{ color: "#9896B0" }}>
              Note <span style={{ color: "#5E5C72" }}>(optional)</span>
            </Label>
            <Input
              placeholder="e.g. Monthly top-up"
              {...register("note")}
              style={inputStyle}
            />
          </div>

          <DialogFooter className="mt-1 gap-2">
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
              style={{ background: "linear-gradient(135deg, #7C6FFF, #A855F7)", color: "white", border: "none", borderRadius: "8px" }}
            >
              {isLoading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Processing...</> : "Top Up"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
