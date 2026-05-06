import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";

export async function POST(_: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session.isLoggedIn) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const payment = await prisma.payment.update({
      where: { id: params.id },
      data: { status: "REJECTED" },
    });
    return NextResponse.json({ data: { ...payment, amount: payment.amount.toString() } });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to reject payment" }, { status: 500 });
  }
}
