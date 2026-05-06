import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/db";
import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";
import MainContent from "@/components/layout/MainContent";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session.isLoggedIn) {
    redirect("/login");
  }

  // Employees have their own dashboard
  if (session.role === "EMPLOYEE") {
    redirect("/employee");
  }

  // Get badge counts
  const [pendingOrders, pendingPayments] = await Promise.all([
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.payment.count({ where: { status: "PENDING" } }),
  ]);

  return (
    <div className="flex min-h-screen" style={{ background: "#0A0A0F" }}>
      <Sidebar
        pendingOrders={pendingOrders}
        pendingPayments={pendingPayments}
        userName={session.name}
        userEmail={session.email}
      />
      <MainContent>
        <Topbar userName={session.name} userEmail={session.email} />
        <main className="flex-1 pt-16 md:pt-20 p-4 md:p-6 min-h-screen">{children}</main>
      </MainContent>
    </div>
  );
}
