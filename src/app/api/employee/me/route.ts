import { getSession } from "@/lib/session";
import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await getSession();
  if (!session.isLoggedIn || !session.employeeId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const employee = await prisma.employee.findUnique({
    where: { id: session.employeeId },
    include: { _count: { select: { orders: true } } },
  });
  return NextResponse.json({ data: employee });
}
