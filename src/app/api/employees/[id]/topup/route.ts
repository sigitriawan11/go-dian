import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";
import { topUpSchema } from "@/lib/validations/employee.schema";

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session.isLoggedIn) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const parsed = topUpSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });

    const employee = await prisma.employee.update({
      where: { id: params.id },
      data: { balance: { increment: parsed.data.amount } },
    });

    return NextResponse.json({ data: { ...employee, balance: employee.balance.toString() } });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to top up balance" }, { status: 500 });
  }
}
