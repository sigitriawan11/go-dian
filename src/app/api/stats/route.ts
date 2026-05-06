import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";

export async function GET() {
  const session = await getSession();
  if (!session.isLoggedIn) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const [
      totalOrders,
      pendingOrders,
      unpaidOrders,
      totalBalance,
      employeeCount,
    ] = await Promise.all([
      prisma.order.count(),
      prisma.order.count({ where: { status: "PENDING" } }),
      prisma.order.findMany({
        where: { paymentStatus: "UNPAID", price: { not: null } },
        select: { price: true },
      }),
      prisma.employee.aggregate({ _sum: { balance: true } }),
      prisma.employee.count(),
    ]);

    const unpaidAmount = unpaidOrders.reduce((sum, o) => {
      return sum + (o.price ? parseFloat(o.price.toString()) : 0);
    }, 0);

    return NextResponse.json({
      data: {
        totalOrders,
        pendingOrders,
        unpaidAmount,
        unpaidCount: unpaidOrders.length,
        totalBalance: totalBalance._sum.balance
          ? parseFloat(totalBalance._sum.balance.toString())
          : 0,
        employeeCount,
      },
    });
  } catch (error) {
    console.error("Stats error:", error);
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}
