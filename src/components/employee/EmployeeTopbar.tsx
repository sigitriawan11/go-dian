"use client";

import { Bell, Menu } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useUIStore } from "@/store/ui.store";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

const pageConfig: Record<string, { title: string; breadcrumb: string[] }> = {
  "/employee": { title: "Dashboard", breadcrumb: ["Go Dian", "Employee", "Dashboard"] },
  "/employee/my-orders": { title: "My Orders", breadcrumb: ["Go Dian", "Employee", "My Orders"] },
  "/employee/my-payments": { title: "My Payments", breadcrumb: ["Go Dian", "Employee", "My Payments"] },
};

interface EmployeeTopbarProps {
  userName?: string;
  userEmail?: string;
}

export default function EmployeeTopbar({
  userName = "Employee",
  userEmail = "",
}: EmployeeTopbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { toggleMobileMenu } = useUIStore();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const config = pageConfig[pathname] || pageConfig["/employee"];

  const handleLogout = async () => {
    try {
      await fetch("/api/auth", { method: "DELETE" });
      toast.success("Logged out successfully");
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Logout failed");
    }
  };

  const leftOffset = isMobile ? "0px" : "220px";

  return (
    <header
      className="fixed top-0 right-0 h-14 flex items-center justify-between px-4 md:px-6 z-30 transition-all duration-200"
      style={{
        left: leftOffset,
        background: "rgba(17,17,24,0.8)",
        borderBottom: "1px solid rgba(255,255,255,0.07)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
      }}
    >
      {/* Left */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          className="md:hidden flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-lg transition-colors hover:bg-white/8"
          style={{ color: "#9896B0" }}
          onClick={toggleMobileMenu}
          aria-label="Open menu"
        >
          <Menu className="w-4 h-4" />
        </button>
        <div className="flex flex-col gap-0.5 min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-sm font-semibold" style={{ color: "#F0EFF8" }}>{config.title}</h1>
            <span
              className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full"
              style={{ background: "rgba(124,111,255,0.15)", color: "#7C6FFF", border: "1px solid rgba(124,111,255,0.25)" }}
            >
              Employee
            </span>
          </div>
          <div
            className="hidden sm:flex items-center gap-1 text-[11px]"
            style={{ fontFamily: "var(--font-jetbrains-mono)", color: "#5E5C72" }}
          >
            {config.breadcrumb.map((crumb, i) => (
              <span key={i} className="flex items-center gap-1">
                {i > 0 && <span>/</span>}
                <span className={i === config.breadcrumb.length - 1 ? "text-[#7C6FFF]" : ""}>{crumb}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2 md:gap-3 flex-shrink-0">
        <button
          className="w-8 h-8 flex items-center justify-center rounded-lg transition-all duration-150 hover:bg-white/8 relative"
          style={{ color: "#9896B0" }}
        >
          <Bell className="w-4 h-4" />
        </button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-2 px-2 py-1.5 rounded-lg transition-all duration-150 hover:bg-white/5">
              <Avatar className="w-7 h-7">
                <AvatarFallback
                  className="text-xs font-bold"
                  style={{ background: "linear-gradient(135deg, #7C6FFF, #A855F7)", color: "white" }}
                >
                  {userName.slice(0, 1).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span className="text-sm font-medium hidden sm:block" style={{ color: "#F0EFF8" }}>{userName}</span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-48"
            style={{ background: "#16161F", border: "1px solid rgba(255,255,255,0.09)", borderRadius: "12px" }}
          >
            <div className="px-3 py-2.5">
              <p className="text-sm font-semibold" style={{ color: "#F0EFF8" }}>{userName}</p>
              <p className="text-xs" style={{ color: "#5E5C72" }}>{userEmail}</p>
            </div>
            <DropdownMenuSeparator style={{ background: "rgba(255,255,255,0.07)" }} />
            <DropdownMenuItem
              onClick={handleLogout}
              className="text-sm cursor-pointer"
              style={{ color: "#F43F5E" }}
            >
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
