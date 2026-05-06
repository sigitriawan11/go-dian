"use client";

import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { Store, Plus, MoreHorizontal, Trash2, Pencil, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { VendorWithOrderCount } from "@/types";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createVendorSchema, CreateVendorInput } from "@/lib/validations/vendor.schema";
import { formatDate } from "@/lib/utils";

export default function VendorsTable({ refreshKey }: { refreshKey: number }) {
  const [vendors, setVendors] = useState<VendorWithOrderCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [editVendor, setEditVendor] = useState<VendorWithOrderCount | null>(null);
  const [createLoading, setCreateLoading] = useState(false);

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<CreateVendorInput>({
    resolver: zodResolver(createVendorSchema),
  });

  const fetchVendors = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/vendors");
      const result = await res.json();
      setVendors(result.data || []);
    } catch {
      toast.error("Failed to load vendors");
    } finally {
      setLoading(false);
    }
  }, [refreshKey]);

  useEffect(() => { fetchVendors(); }, [fetchVendors]);

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/vendors/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      toast.success("Vendor deleted");
      fetchVendors();
    } catch {
      toast.error("Failed to delete vendor");
    } finally {
      setDeleteId(null);
    }
  };

  const handleSave = async (data: CreateVendorInput) => {
    setCreateLoading(true);
    try {
      const url = editVendor ? `/api/vendors/${editVendor.id}` : "/api/vendors";
      const method = editVendor ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Failed");
      toast.success(editVendor ? "Vendor updated" : "Vendor created");
      reset();
      setCreateOpen(false);
      setEditVendor(null);
      fetchVendors();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save vendor");
    } finally {
      setCreateLoading(false);
    }
  };

  const openEdit = (vendor: VendorWithOrderCount) => {
    setEditVendor(vendor);
    setValue("name", vendor.name);
    setValue("location", vendor.location);
    setValue("phone", vendor.phone || "");
    setValue("address", vendor.address || "");
    setCreateOpen(true);
  };

  const inputStyle = {
    background: "#1C1C28",
    border: "1px solid rgba(255,255,255,0.09)",
    color: "#F0EFF8",
    borderRadius: "8px",
  };

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h1 className="text-lg md:text-xl font-bold" style={{ color: "#F0EFF8" }}>Vendors</h1>
          <p className="text-sm mt-0.5" style={{ color: "#9896B0" }}>Manage food vendors and locations</p>
        </div>
        <Button
          onClick={() => { reset(); setEditVendor(null); setCreateOpen(true); }}
          className="gap-2 text-sm font-semibold transition-all active:scale-[0.98] w-full sm:w-auto"
          style={{ background: "linear-gradient(135deg, #7C6FFF, #A855F7)", color: "white", border: "none", borderRadius: "8px" }}
        >
          <Plus className="w-4 h-4" />
          Add Vendor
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
                {["Name · Location", "Phone", "Address", "Total Orders", "Created", "Actions"].map((h, idx) => (
                  <th
                    key={h}
                    className={`px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider ${
                      idx === 1 ? "hidden sm:table-cell" :
                      idx === 2 ? "hidden md:table-cell" :
                      idx === 4 ? "hidden md:table-cell" : ""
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
                    {[200, 100, 150, 60, 80, 60].map((w, j) => (
                      <td key={j} className="px-5 py-4">
                        <Skeleton className="h-4 rounded" style={{ background: "#1C1C28", width: `${w}px` }} />
                      </td>
                    ))}
                  </tr>
                ))
              ) : vendors.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: "rgba(124,111,255,0.1)" }}>
                        <Store className="w-5 h-5" style={{ color: "#7C6FFF" }} />
                      </div>
                      <p className="text-sm font-medium" style={{ color: "#9896B0" }}>No vendors yet</p>
                    </div>
                  </td>
                </tr>
              ) : (
                vendors.map((v) => (
                  <tr key={v.id} className="transition-colors duration-150 hover:bg-white/[0.02]" style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0"
                          style={{ background: "rgba(56,189,248,0.1)", color: "#38BDF8", border: "1px solid rgba(56,189,248,0.2)" }}
                        >
                          {v.name.slice(0, 1).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium" style={{ color: "#F0EFF8" }}>{v.name}</p>
                          <p className="text-xs" style={{ color: "#5E5C72" }}>{v.location}</p>
                        </div>
                      </div>
                    </td>
                    <td className="hidden sm:table-cell px-5 py-3.5">
                      <span className="text-sm" style={{ color: v.phone ? "#9896B0" : "#5E5C72" }}>{v.phone || "—"}</span>
                    </td>
                    <td className="hidden md:table-cell px-5 py-3.5">
                      <span className="text-sm max-w-[200px] truncate block" style={{ color: v.address ? "#9896B0" : "#5E5C72" }}>{v.address || "—"}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="text-sm" style={{ fontFamily: "var(--font-jetbrains-mono)", color: "#9896B0" }}>
                        {v._count.orders}
                      </span>
                    </td>
                    <td className="hidden md:table-cell px-5 py-3.5">
                      <span className="text-xs" style={{ fontFamily: "var(--font-jetbrains-mono)", color: "#5E5C72" }}>
                        {formatDate(v.createdAt)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-7 w-7 hover:bg-white/10">
                            <MoreHorizontal className="w-4 h-4" style={{ color: "#9896B0" }} />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" style={{ background: "#1C1C28", border: "1px solid rgba(255,255,255,0.09)", borderRadius: "10px" }}>
                          <DropdownMenuItem onClick={() => openEdit(v)} className="text-sm cursor-pointer gap-2" style={{ color: "#F0EFF8" }}>
                            <Pencil className="w-3.5 h-3.5" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuSeparator style={{ background: "rgba(255,255,255,0.07)" }} />
                          <DropdownMenuItem onClick={() => setDeleteId(v.id)} className="text-sm cursor-pointer gap-2" style={{ color: "#F43F5E" }}>
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent style={{ background: "#16161F", border: "1px solid rgba(255,255,255,0.09)", borderRadius: "16px" }}>
          <AlertDialogHeader>
            <AlertDialogTitle style={{ color: "#F0EFF8" }}>Delete Vendor?</AlertDialogTitle>
            <AlertDialogDescription style={{ color: "#9896B0" }}>This will permanently delete the vendor.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel style={{ color: "#9896B0", background: "transparent", border: "1px solid rgba(255,255,255,0.09)", borderRadius: "8px" }}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteId && handleDelete(deleteId)} style={{ background: "#F43F5E", color: "white", border: "none", borderRadius: "8px" }}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Create/Edit Dialog */}
      <Dialog open={createOpen} onOpenChange={(o) => { if (!o) { reset(); setEditVendor(null); } setCreateOpen(o); }}>
        <DialogContent className="sm:max-w-sm animate-fade-in" style={{ background: "#16161F", border: "1px solid rgba(255,255,255,0.09)", borderRadius: "16px" }}>
          <DialogHeader>
            <DialogTitle className="text-base font-semibold" style={{ color: "#F0EFF8" }}>
              {editVendor ? "Edit Vendor" : "Add Vendor"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(handleSave)} className="flex flex-col gap-4 mt-2">
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs font-medium" style={{ color: "#9896B0" }}>Name *</Label>
              <Input placeholder="e.g. Warteg Bu Sari" {...register("name")} style={inputStyle} />
              {errors.name && <p className="text-xs" style={{ color: "#F43F5E" }}>{errors.name.message}</p>}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs font-medium" style={{ color: "#9896B0" }}>Location *</Label>
              <Input placeholder="e.g. Jakarta Selatan" {...register("location")} style={inputStyle} />
              {errors.location && <p className="text-xs" style={{ color: "#F43F5E" }}>{errors.location.message}</p>}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs font-medium" style={{ color: "#9896B0" }}>Phone <span style={{ color: "#5E5C72" }}>(optional)</span></Label>
              <Input placeholder="e.g. 0812345678" {...register("phone")} style={inputStyle} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs font-medium" style={{ color: "#9896B0" }}>Address <span style={{ color: "#5E5C72" }}>(optional)</span></Label>
              <Input placeholder="e.g. Jl. Sudirman No. 1" {...register("address")} style={inputStyle} />
            </div>
            <DialogFooter className="mt-1 gap-2">
              <Button type="button" variant="ghost" onClick={() => { reset(); setEditVendor(null); setCreateOpen(false); }} style={{ color: "#9896B0", borderRadius: "8px" }}>Cancel</Button>
              <Button type="submit" disabled={createLoading} className="transition-all active:scale-[0.98]" style={{ background: "linear-gradient(135deg, #7C6FFF, #A855F7)", color: "white", border: "none", borderRadius: "8px" }}>
                {createLoading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Saving...</> : (editVendor ? "Save Changes" : "Add Vendor")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
