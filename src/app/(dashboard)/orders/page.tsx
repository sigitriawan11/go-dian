"use client";

import { useState, useEffect } from "react";
import CreateOrderDialog from "@/components/orders/CreateOrderDialog";
import OrdersTable from "@/components/orders/OrdersTable";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function OrdersPage() {
  const [createOpen, setCreateOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const handler = () => setCreateOpen(true);
    window.addEventListener("open-create-order", handler);
    return () => window.removeEventListener("open-create-order", handler);
  }, []);

  return (
    <div className="flex flex-col gap-5 max-w-[1400px] mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg md:text-xl font-bold" style={{ color: "#F0EFF8" }}>
            Orders
          </h1>
          <p className="text-sm mt-0.5" style={{ color: "#9896B0" }}>
            Manage and track all team meal orders
          </p>
        </div>
        <Button
          onClick={() => setCreateOpen(true)}
          className="gap-2 text-sm font-semibold transition-all active:scale-[0.98] w-full sm:w-auto"
          style={{
            background: "linear-gradient(135deg, #7C6FFF, #A855F7)",
            color: "white",
            border: "none",
            borderRadius: "8px",
          }}
        >
          <Plus className="w-4 h-4" />
          New Order
        </Button>
      </div>

      <OrdersTable refreshKey={refreshKey} />

      <CreateOrderDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSuccess={() => setRefreshKey((k) => k + 1)}
      />
    </div>
  );
}
