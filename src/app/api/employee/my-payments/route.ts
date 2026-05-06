import { getSession } from "@/lib/session";
import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await getSession();
  if (!session.isLoggedIn || !session.employeeId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const payments = await prisma.payment.findMany({
    where: { order: { employeeId: session.employeeId } },
    include: { order: { include: { vendor: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ data: payments });
}
