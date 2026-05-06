"use client";

import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { Users, Plus, Wallet, MoreHorizontal, Trash2, Pencil, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatRupiah } from "@/lib/utils";
import { EmployeeWithOrderCount } from "@/types";
import TopUpDialog from "./TopUpDialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createEmployeeSchema, CreateEmployeeInput } from "@/lib/validations/employee.schema";

function getBalanceColor(balance: number): string {
  if (balance >= 50000) return "#22D3A0";
  if (balance >= 10000) return "#F59E0B";
  return "#F43F5E";
}

function getBalanceBg(balance: number): string {
  if (balance >= 50000) return "rgba(34,211,160,0.1)";
  if (balance >= 10000) return "rgba(245,158,11,0.1)";
  return "rgba(244,63,94,0.1)";
}

export default function EmployeesTable({ refreshKey }: { refreshKey: number }) {
  const [employees, setEmployees] = useState<EmployeeWithOrderCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [topUpEmployee, setTopUpEmployee] = useState<EmployeeWithOrderCount | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [innerRefresh, setInnerRefresh] = useState(0);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<CreateEmployeeInput>({
    resolver: zodResolver(createEmployeeSchema),
  });

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/employees");
      const result = await res.json();
      setEmployees(result.data || []);
    } catch {
      toast.error("Failed to load employees");
    } finally {
      setLoading(false);
    }
  }, [refreshKey, innerRefresh]);

  useEffect(() => { fetchEmployees(); }, [fetchEmployees]);

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/employees/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      toast.success("Employee deleted");
      fetchEmployees();
    } catch {
      toast.error("Failed to delete employee");
    } finally {
      setDeleteId(null);
    }
  };

  const handleCreate = async (data: CreateEmployeeInput) => {
    setCreateLoading(true);
    try {
      const res = await fetch("/api/employees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Failed to create");
      toast.success("Employee created");
      reset();
      setCreateOpen(false);
      fetchEmployees();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create employee");
    } finally {
      setCreateLoading(false);
    }
  };

  const inputStyle = {
    background: "#1C1C28",
    border: "1px solid rgba(255,255,255,0.09)",
    color: "#F0EFF8",
    borderRadius: "8px",
  };

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-3">
        <div>
          <h1 className="text-lg md:text-xl font-bold" style={{ color: "#F0EFF8" }}>Employees</h1>
          <p className="text-sm mt-0.5" style={{ color: "#9896B0" }}>
            Manage team members and their balances
          </p>
        </div>
        <Button
          onClick={() => setCreateOpen(true)}
          className="gap-2 text-sm font-semibold transition-all active:scale-[0.98] w-full sm:w-auto"
          style={{ background: "linear-gradient(135deg, #7C6FFF, #A855F7)", color: "white", border: "none", borderRadius: "8px" }}
        >
          <Plus className="w-4 h-4" />
          Add Employee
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
                {["Name", "Email", "Phone", "Balance", "Orders", "Actions"].map((h) => {
                    const hiddenClass =
                      h === "Phone" ? "hidden md:table-cell" :
                      h === "Orders" ? "hidden sm:table-cell" : "";
                    return (
                      <th key={h} className={`px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider whitespace-nowrap ${hiddenClass}`} style={{ color: "#5E5C72", background: "#13131A" }}>
                        {h}
                      </th>
                    );
                  })}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                    {[160, 200, 100, 100, 60, 60].map((w, j) => (
                      <td key={j} className="px-5 py-4">
                        <Skeleton className="h-4 rounded" style={{ background: "#1C1C28", width: `${w}px` }} />
                      </td>
                    ))}
                  </tr>
                ))
              ) : employees.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: "rgba(124,111,255,0.1)" }}>
                        <Users className="w-5 h-5" style={{ color: "#7C6FFF" }} />
                      </div>
                      <p className="text-sm font-medium" style={{ color: "#9896B0" }}>No employees yet</p>
                      <p className="text-xs" style={{ color: "#5E5C72" }}>Add your first team member to get started</p>
                    </div>
                  </td>
                </tr>
              ) : (
                employees.map((emp) => {
                  const balance = parseFloat(emp.balance);
                  return (
                    <tr key={emp.id} className="transition-colors duration-150 hover:bg-white/[0.02]" style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div
                            className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                            style={{ background: "linear-gradient(135deg, #7C6FFF, #A855F7)", color: "white" }}
                          >
                            {emp.name.slice(0, 1).toUpperCase()}
                          </div>
                          <span className="text-sm font-medium" style={{ color: "#F0EFF8" }}>{emp.name}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="text-sm" style={{ color: "#9896B0" }}>{emp.email}</span>
                      </td>
                      <td className="hidden md:table-cell px-5 py-3.5">
                        <span className="text-sm" style={{ color: emp.phone ? "#9896B0" : "#5E5C72" }}>
                          {emp.phone || "—"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className="text-sm font-semibold px-2.5 py-1 rounded-lg"
                          style={{
                            background: getBalanceBg(balance),
                            color: getBalanceColor(balance),
                            fontFamily: "var(--font-jetbrains-mono)",
                            border: `1px solid ${getBalanceColor(balance)}33`,
                          }}
                        >
                          {formatRupiah(balance)}
                        </span>
                      </td>
                      <td className="hidden sm:table-cell px-5 py-3.5">
                        <span
                          className="text-sm"
                          style={{ fontFamily: "var(--font-jetbrains-mono)", color: "#9896B0" }}
                        >
                          {emp._count.orders}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            onClick={() => setTopUpEmployee(emp)}
                            className="h-7 text-xs gap-1.5 transition-all active:scale-[0.98]"
                            style={{ background: "rgba(34,211,160,0.1)", color: "#22D3A0", border: "1px solid rgba(34,211,160,0.2)", borderRadius: "6px" }}
                          >
                            <Wallet className="w-3 h-3" />
                            Top Up
                          </Button>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-7 w-7 hover:bg-white/10">
                                <MoreHorizontal className="w-4 h-4" style={{ color: "#9896B0" }} />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" style={{ background: "#1C1C28", border: "1px solid rgba(255,255,255,0.09)", borderRadius: "10px" }}>
                              <DropdownMenuSeparator style={{ background: "rgba(255,255,255,0.07)" }} />
                              <DropdownMenuItem onClick={() => setDeleteId(emp.id)} className="text-sm cursor-pointer gap-2" style={{ color: "#F43F5E" }}>
                                <Trash2 className="w-3.5 h-3.5" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Top Up Dialog */}
      <TopUpDialog
        employee={topUpEmployee}
        open={!!topUpEmployee}
        onOpenChange={(o) => { if (!o) setTopUpEmployee(null); }}
        onSuccess={() => fetchEmployees()}
      />

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent style={{ background: "#16161F", border: "1px solid rgba(255,255,255,0.09)", borderRadius: "16px" }}>
          <AlertDialogHeader>
            <AlertDialogTitle style={{ color: "#F0EFF8" }}>Delete Employee?</AlertDialogTitle>
            <AlertDialogDescription style={{ color: "#9896B0" }}>
              This will permanently delete the employee and cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel style={{ color: "#9896B0", background: "transparent", border: "1px solid rgba(255,255,255,0.09)", borderRadius: "8px" }}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteId && handleDelete(deleteId)} style={{ background: "#F43F5E", color: "white", border: "none", borderRadius: "8px" }}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Create Employee Dialog */}
      <Dialog open={createOpen} onOpenChange={(o) => { if (!o) reset(); setCreateOpen(o); }}>
        <DialogContent className="sm:max-w-sm animate-fade-in" style={{ background: "#16161F", border: "1px solid rgba(255,255,255,0.09)", borderRadius: "16px" }}>
          <DialogHeader>
            <DialogTitle className="text-base font-semibold" style={{ color: "#F0EFF8" }}>Add Employee</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(handleCreate)} className="flex flex-col gap-4 mt-2">
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs font-medium" style={{ color: "#9896B0" }}>Name</Label>
              <Input placeholder="e.g. Andi Saputra" {...register("name")} style={inputStyle} />
              {errors.name && <p className="text-xs" style={{ color: "#F43F5E" }}>{errors.name.message}</p>}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs font-medium" style={{ color: "#9896B0" }}>Email</Label>
              <Input type="email" placeholder="andi@company.com" {...register("email")} style={inputStyle} />
              {errors.email && <p className="text-xs" style={{ color: "#F43F5E" }}>{errors.email.message}</p>}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs font-medium" style={{ color: "#9896B0" }}>Phone <span style={{ color: "#5E5C72" }}>(optional)</span></Label>
              <Input placeholder="e.g. 08123456789" {...register("phone")} style={inputStyle} />
            </div>
            <DialogFooter className="mt-1 gap-2">
              <Button type="button" variant="ghost" onClick={() => { reset(); setCreateOpen(false); }} style={{ color: "#9896B0", borderRadius: "8px" }}>Cancel</Button>
              <Button type="submit" disabled={createLoading} className="transition-all active:scale-[0.98]" style={{ background: "linear-gradient(135deg, #7C6FFF, #A855F7)", color: "white", border: "none", borderRadius: "8px" }}>
                {createLoading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Creating...</> : "Add Employee"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
