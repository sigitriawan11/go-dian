"use client";

import { useState } from "react";
import PaymentsTable from "@/components/payments/PaymentsTable";

export default function PaymentsPage() {
  const [refreshKey] = useState(0);
  return (
    <div className="max-w-[1400px] mx-auto">
      <PaymentsTable refreshKey={refreshKey} />
    </div>
  );
}
