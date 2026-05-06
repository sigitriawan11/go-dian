import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import EmployeeSidebar from "@/components/employee/EmployeeSidebar";
import EmployeeTopbar from "@/components/employee/EmployeeTopbar";
import MainContent from "@/components/layout/MainContent";

export default async function EmployeeLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session.isLoggedIn) redirect("/login");
  if (session.role !== "EMPLOYEE") redirect("/");

  return (
    <div className="flex min-h-screen" style={{ background: "#0A0A0F" }}>
      <EmployeeSidebar userName={session.name} userEmail={session.email} />
      <MainContent>
        <EmployeeTopbar userName={session.name} userEmail={session.email} />
        <main className="flex-1 pt-16 md:pt-20 p-4 md:p-6 min-h-screen">{children}</main>
      </MainContent>
    </div>
  );
}
