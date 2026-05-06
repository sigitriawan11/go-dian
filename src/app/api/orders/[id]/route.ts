import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";
import { updateOrderSchema } from "@/lib/validations/order.schema";

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getSession();
  if (!session.isLoggedIn) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const order = await prisma.order.findUnique({
      where: { id: params.id },
      include: {
        employee: true,
        vendor: true,
        payment: true,
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    return NextResponse.json({
      data: {
        ...order,
        price: order.price?.toString() ?? null,
        payment: order.payment
          ? { ...order.payment, amount: order.payment.amount.toString() }
          : null,
      },
    });
  } catch (error) {
    console.error("Order GET error:", error);
    return NextResponse.json({ error: "Failed to fetch order" }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getSession();
  if (!session.isLoggedIn) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = updateOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0].message },
        { status: 400 }
      );
    }

    const { price, status, items, notes } = parsed.data;

    // Get current order
    const currentOrder = await prisma.order.findUnique({
      where: { id: params.id },
      include: { employee: true },
    });

    if (!currentOrder) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    let paymentStatus = currentOrder.paymentStatus;
    let updatedOrder;

    // Business logic: when completing order with price
    if (status === "COMPLETED" && price !== undefined) {
      const employee = currentOrder.employee;
      const employeeBalance = parseFloat(employee.balance.toString());

      if (employeeBalance >= price) {
        // Deduct balance and mark as PAID
        await prisma.employee.update({
          where: { id: employee.id },
          data: { balance: { decrement: price } },
        });
        paymentStatus = "PAID";
      } else {
        // Insufficient balance — mark UNPAID and create Payment record
        paymentStatus = "UNPAID";

        // Create payment record if it doesn't exist
        const existingPayment = await prisma.payment.findUnique({
          where: { orderId: params.id },
        });

        if (!existingPayment) {
          await prisma.payment.create({
            data: {
              orderId: params.id,
              amount: price,
              status: "PENDING",
            },
          });
        }
      }
    } else if (status === "COMPLETED" && currentOrder.price) {
      // Status changed to COMPLETED but price already set
      const employee = currentOrder.employee;
      const employeeBalance = parseFloat(employee.balance.toString());
      const existingPrice = parseFloat(currentOrder.price.toString());

      if (employeeBalance >= existingPrice && currentOrder.paymentStatus !== "PAID") {
        await prisma.employee.update({
          where: { id: employee.id },
          data: { balance: { decrement: existingPrice } },
        });
        paymentStatus = "PAID";
      }
    }

    updatedOrder = await prisma.order.update({
      where: { id: params.id },
      data: {
        ...(price !== undefined && { price }),
        ...(status && { status }),
        ...(items !== undefined && { items }),
        ...(notes !== undefined && { notes }),
        paymentStatus,
      },
      include: {
        employee: { select: { id: true, name: true, email: true } },
        vendor: { select: { id: true, name: true, location: true } },
        payment: true,
      },
    });

    return NextResponse.json({
      data: {
        ...updatedOrder,
        price: updatedOrder.price?.toString() ?? null,
        payment: updatedOrder.payment
          ? { ...updatedOrder.payment, amount: updatedOrder.payment.amount.toString() }
          : null,
      },
    });
  } catch (error) {
    console.error("Order PUT error:", error);
    return NextResponse.json({ error: "Failed to update order" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getSession();
  if (!session.isLoggedIn) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Delete payment first if exists
    await prisma.payment.deleteMany({ where: { orderId: params.id } });

    await prisma.order.delete({ where: { id: params.id } });

    return NextResponse.json({ data: { success: true } });
  } catch (error) {
    console.error("Order DELETE error:", error);
    return NextResponse.json({ error: "Failed to delete order" }, { status: 500 });
  }
}
