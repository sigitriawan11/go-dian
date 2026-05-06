import { getSession } from "@/lib/session";
import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session.isLoggedIn || !session.employeeId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get("page") || "1");
  const limit = 10;
  const skip = (page - 1) * limit;

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where: { employeeId: session.employeeId },
      include: { vendor: true, payment: true },
      orderBy: { orderedAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.order.count({ where: { employeeId: session.employeeId } }),
  ]);
  return NextResponse.json({ data: orders, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } });
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session.isLoggedIn || !session.employeeId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await request.json();
  const { vendorId, items, notes } = body;
  if (!vendorId) return NextResponse.json({ error: "Vendor is required" }, { status: 400 });

  const order = await prisma.order.create({
    data: { employeeId: session.employeeId, vendorId, items, notes, status: "PENDING", paymentStatus: "UNPAID" },
    include: { vendor: true },
  });
  return NextResponse.json({ data: order }, { status: 201 });
}
