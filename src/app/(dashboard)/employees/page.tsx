"use client";

import { useState } from "react";
import EmployeesTable from "@/components/employees/EmployeesTable";

export default function EmployeesPage() {
  const [refreshKey] = useState(0);
  return (
    <div className="max-w-[1400px] mx-auto">
      <EmployeesTable refreshKey={refreshKey} />
    </div>
  );
}
