"use client";

import { useUIStore } from "@/store/ui.store";
import { useEffect, useState } from "react";

export default function MainContent({ children }: { children: React.ReactNode }) {
  const { sidebarCollapsed } = useUIStore();
  const [isMobile, setIsMobile] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    setMounted(true);
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const marginLeft = !mounted || isMobile
    ? "0px"
    : sidebarCollapsed ? "64px" : "220px";

  return (
    <div
      className="flex-1 flex flex-col transition-all duration-200 min-w-0"
      style={{ marginLeft }}
    >
      {children}
    </div>
  );
}
