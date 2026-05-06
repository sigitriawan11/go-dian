"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  ClipboardList,
  Users,
  Store,
  CreditCard,
  ChefHat,
  LogOut,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/store/ui.store";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  badge?: number;
}

interface NavSection {
  section: string;
  items: NavItem[];
}

const navSections: NavSection[] = [
  {
    section: "OVERVIEW",
    items: [{ label: "Dashboard", href: "/", icon: LayoutDashboard }],
  },
  {
    section: "MANAGEMENT",
    items: [
      { label: "Orders", href: "/orders", icon: ClipboardList },
      { label: "Employees", href: "/employees", icon: Users },
      { label: "Vendors", href: "/vendors", icon: Store },
    ],
  },
  {
    section: "FINANCE",
    items: [{ label: "Payments", href: "/payments", icon: CreditCard }],
  },
];

interface SidebarProps {
  pendingOrders?: number;
  pendingPayments?: number;
  userName?: string;
  userEmail?: string;
}

export default function Sidebar({
  pendingOrders = 0,
  pendingPayments = 0,
  userName = "Admin",
  userEmail = "admin@godian.com",
}: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { sidebarCollapsed, toggleSidebar, mobileMenuOpen, setMobileMenuOpen } = useUIStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname, setMobileMenuOpen]);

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

  const getBadge = (href: string): number => {
    if (href === "/orders") return pendingOrders;
    if (href === "/payments") return pendingPayments;
    return 0;
  };

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  if (!mounted) return null;

  const sidebarContent = (isMobile: boolean) => (
    <aside
      className="flex flex-col h-full"
      style={{
        background: "#111118",
        width: !isMobile && sidebarCollapsed ? "64px" : "220px",
      }}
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
        {(isMobile || !sidebarCollapsed) && (
          <span
            className="text-base font-bold flex-1"
            style={{ fontFamily: "var(--font-sora)", color: "#F0EFF8" }}
          >
            Go Dian
          </span>
        )}
        {/* Close button on mobile */}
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
            {(isMobile || !sidebarCollapsed) && (
              <p
                className="text-[10px] font-semibold mb-2 px-2 tracking-wider"
                style={{ color: "#5E5C72" }}
              >
                {section.section}
              </p>
            )}
            <div className="flex flex-col gap-0.5">
              {section.items.map((item) => {
                const active = isActive(item.href);
                const badge = getBadge(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 px-2 py-2 rounded-lg text-sm font-medium transition-all duration-150 relative group",
                      active ? "nav-active" : "hover:bg-white/5 text-text2 hover:text-text1"
                    )}
                    title={!isMobile && sidebarCollapsed ? item.label : undefined}
                  >
                    <item.icon
                      className="w-4 h-4 flex-shrink-0"
                      style={{ color: active ? "#7C6FFF" : undefined }}
                    />
                    {(isMobile || !sidebarCollapsed) && (
                      <>
                        <span className="flex-1 truncate">{item.label}</span>
                        {badge > 0 && (
                          <span
                            className="flex-shrink-0 text-[10px] font-semibold px-1.5 py-0.5 rounded-full min-w-[18px] text-center"
                            style={{
                              background: "rgba(124,111,255,0.15)",
                              border: "1px solid rgba(124,111,255,0.3)",
                              color: "#7C6FFF",
                            }}
                          >
                            {badge}
                          </span>
                        )}
                      </>
                    )}
                    {!isMobile && sidebarCollapsed && badge > 0 && (
                      <span
                        className="absolute top-0.5 right-0.5 w-2 h-2 rounded-full"
                        style={{ background: "#7C6FFF" }}
                      />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* User info + collapse button */}
      <div
        className="px-3 py-4 flex flex-col gap-2"
        style={{ borderTop: "1px solid rgba(255,255,255,0.07)" }}
      >
        {/* Collapse toggle — desktop only */}
        {!isMobile && (
          <button
            onClick={toggleSidebar}
            className="flex items-center gap-2 px-2 py-2 rounded-lg text-sm transition-all duration-150 hover:bg-white/5 w-full"
            style={{ color: "#5E5C72" }}
          >
            {sidebarCollapsed ? (
              <ChevronRight className="w-4 h-4 flex-shrink-0" />
            ) : (
              <>
                <ChevronLeft className="w-4 h-4 flex-shrink-0" />
                <span className="text-xs">Collapse</span>
              </>
            )}
          </button>
        )}

        {(isMobile || !sidebarCollapsed) && (
          <div
            className="flex items-center gap-3 px-2 py-2.5 rounded-lg"
            style={{
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold"
              style={{
                background: "linear-gradient(135deg, #7C6FFF, #A855F7)",
                color: "white",
              }}
            >
              {userName.slice(0, 1).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold truncate" style={{ color: "#F0EFF8" }}>
                {userName}
              </p>
              <p className="text-[10px] truncate" style={{ color: "#5E5C72" }}>
                {userEmail}
              </p>
            </div>
            <button
              onClick={handleLogout}
              className="flex-shrink-0 p-1 rounded-md transition-all duration-150 hover:bg-white/10"
              title="Logout"
            >
              <LogOut className="w-3.5 h-3.5" style={{ color: "#5E5C72" }} />
            </button>
          </div>
        )}
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <div
        className="hidden md:flex fixed left-0 top-0 h-screen z-40 flex-col transition-all duration-200"
        style={{
          width: sidebarCollapsed ? "64px" : "220px",
          borderRight: "1px solid rgba(255,255,255,0.07)",
        }}
      >
        {sidebarContent(false)}
      </div>

      {/* Mobile overlay backdrop */}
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
        style={{
          width: "220px",
          borderRight: "1px solid rgba(255,255,255,0.07)",
        }}
      >
        {sidebarContent(true)}
      </div>
    </>
  );
}
