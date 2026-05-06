import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";
import { createVendorSchema } from "@/lib/validations/vendor.schema";

export async function GET() {
  const session = await getSession();
  if (!session.isLoggedIn) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const vendors = await prisma.vendor.findMany({
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { orders: true } } },
    });
    return NextResponse.json({ data: vendors });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to fetch vendors" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session.isLoggedIn) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const parsed = createVendorSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });

    const existing = await prisma.vendor.findUnique({
      where: { name_location: { name: parsed.data.name, location: parsed.data.location } },
    });
    if (existing) return NextResponse.json({ error: "A vendor with this name and location already exists" }, { status: 409 });

    const vendor = await prisma.vendor.create({ data: parsed.data });
    return NextResponse.json({ data: vendor });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to create vendor" }, { status: 500 });
  }
}
