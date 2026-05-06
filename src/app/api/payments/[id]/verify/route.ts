import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";

export async function POST(_: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session.isLoggedIn) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const payment = await prisma.payment.update({
      where: { id: params.id },
      data: { status: "VERIFIED", verifiedAt: new Date() },
    });
    // Update order payment status
    await prisma.order.update({
      where: { id: payment.orderId },
      data: { paymentStatus: "PAID" },
    });
    return NextResponse.json({ data: { ...payment, amount: payment.amount.toString() } });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to verify payment" }, { status: 500 });
  }
}
