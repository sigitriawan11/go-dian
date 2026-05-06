"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { LayoutDashboard, ClipboardList, CreditCard, ChefHat, LogOut, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/store/ui.store";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
}

interface NavSection {
  section: string;
  items: NavItem[];
}

const navSections: NavSection[] = [
  {
    section: "MENU",
    items: [
      { label: "Dashboard", href: "/employee", icon: LayoutDashboard },
      { label: "My Orders", href: "/employee/my-orders", icon: ClipboardList },
      { label: "My Payments", href: "/employee/my-payments", icon: CreditCard },
    ],
  },
];

interface EmployeeSidebarProps {
  userName?: string;
  userEmail?: string;
}

export default function EmployeeSidebar({
  userName = "Employee",
  userEmail = "",
}: EmployeeSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { mobileMenuOpen, setMobileMenuOpen } = useUIStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);
  useEffect(() => { setMobileMenuOpen(false); }, [pathname, setMobileMenuOpen]);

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

  const isActive = (href: string) => {
    if (href === "/employee") return pathname === "/employee";
    return pathname.startsWith(href);
  };

  if (!mounted) return null;

  const sidebarContent = (isMobile: boolean) => (
    <aside
      className="flex flex-col h-full"
      style={{ background: "#111118", width: "220px" }}
    >
      {/* Logo */}
      <div
        className="flex items-center gap-3 px-4 py-5"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}
      >
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: "linear-gradient(135deg, #7C6FFF, #A855F7)" }}
        >
          <ChefHat className="w-4 h-4 text-white" />
        </div>
        <span
          className="text-base font-bold flex-1"
          style={{ fontFamily: "var(--font-sora)", color: "#F0EFF8" }}
        >
          Go Dian
        </span>
        {isMobile && (
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="p-1 rounded-lg transition-colors hover:bg-white/10"
            style={{ color: "#5E5C72" }}
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 flex flex-col gap-5 overflow-y-auto">
        {navSections.map((section) => (
          <div key={section.section}>
            <p className="text-[10px] font-semibold mb-2 px-2 tracking-wider" style={{ color: "#5E5C72" }}>
              {section.section}
            </p>
            <div className="flex flex-col gap-0.5">
              {section.items.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 px-2 py-2 rounded-lg text-sm font-medium transition-all duration-150",
                      active ? "nav-active" : "hover:bg-white/5 text-text2 hover:text-text1"
                    )}
                  >
                    <item.icon className="w-4 h-4 flex-shrink-0" style={{ color: active ? "#7C6FFF" : undefined }} />
                    <span className="flex-1 truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* User info */}
      <div className="px-3 py-4 flex flex-col gap-2" style={{ borderTop: "1px solid rgba(255,255,255,0.07)" }}>
        <div
          className="flex items-center gap-3 px-2 py-2.5 rounded-lg"
          style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}
        >
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold"
            style={{ background: "linear-gradient(135deg, #7C6FFF, #A855F7)", color: "white" }}
          >
            {userName.slice(0, 1).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold truncate" style={{ color: "#F0EFF8" }}>{userName}</p>
            <p className="text-[10px] truncate" style={{ color: "#5E5C72" }}>{userEmail}</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex-shrink-0 p-1 rounded-md transition-all duration-150 hover:bg-white/10"
            title="Logout"
          >
            <LogOut className="w-3.5 h-3.5" style={{ color: "#5E5C72" }} />
          </button>
        </div>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <div
        className="hidden md:flex fixed left-0 top-0 h-screen z-40 flex-col"
        style={{ width: "220px", borderRight: "1px solid rgba(255,255,255,0.07)" }}
      >
        {sidebarContent(false)}
      </div>

      {/* Mobile overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 md:hidden"
          style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)" }}
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Mobile drawer */}
      <div
        className={cn(
          "fixed left-0 top-0 h-screen z-50 md:hidden transition-transform duration-200 flex flex-col",
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        )}
        style={{ width: "220px", borderRight: "1px solid rgba(255,255,255,0.07)" }}
      >
        {sidebarContent(true)}
      </div>
    </>
  );
}
