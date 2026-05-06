import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";
import { createOrderSchema } from "@/lib/validations/order.schema";

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session.isLoggedIn) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const search = searchParams.get("search") || "";
    const status = searchParams.get("status") || "";

    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};
    if (search) {
      where.employee = { name: { contains: search, mode: "insensitive" } };
    }
    if (status && status !== "ALL") {
      where.status = status;
    }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        skip,
        take: limit,
        orderBy: { orderedAt: "desc" },
        include: {
          employee: { select: { id: true, name: true, email: true } },
          vendor: { select: { id: true, name: true, location: true } },
          payment: {
            select: {
              id: true,
              proofUrl: true,
              status: true,
              amount: true,
            },
          },
        },
      }),
      prisma.order.count({ where }),
    ]);

    return NextResponse.json({
      data: orders.map((o) => ({
        ...o,
        price: o.price?.toString() ?? null,
        payment: o.payment
          ? { ...o.payment, amount: o.payment.amount.toString() }
          : null,
      })),
      meta: { total, page, limit },
    });
  } catch (error) {
    console.error("Orders GET error:", error);
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session.isLoggedIn) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0].message },
        { status: 400 }
      );
    }

    const { employeeId, vendorId, items, notes } = parsed.data;

    const order = await prisma.order.create({
      data: {
        employeeId,
        vendorId,
        items,
        notes,
        status: "PENDING",
        paymentStatus: "UNPAID",
      },
      include: {
        employee: { select: { id: true, name: true, email: true } },
        vendor: { select: { id: true, name: true, location: true } },
      },
    });

    return NextResponse.json({
      data: { ...order, price: order.price?.toString() ?? null },
    });
  } catch (error) {
    console.error("Orders POST error:", error);
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }
}
