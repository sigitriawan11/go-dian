"use client";

import { useState } from "react";
import VendorsTable from "@/components/vendors/VendorsTable";

export default function VendorsPage() {
  const [refreshKey] = useState(0);
  return (
    <div className="max-w-[1400px] mx-auto">
      <VendorsTable refreshKey={refreshKey} />
    </div>
  );
}
