import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";
import { writeFile } from "fs/promises";
import path from "path";

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session.isLoggedIn) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) return NextResponse.json({ error: "No file provided" }, { status: 400 });

    // Validate file type
    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ error: "Only JPEG, PNG, and WebP images are allowed" }, { status: 400 });
    }

    // Save file locally
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const filename = `proof_${params.id}_${Date.now()}${path.extname(file.name)}`;
    const uploadDir = path.join(process.cwd(), "public", "uploads");

    try {
      const { mkdir } = await import("fs/promises");
      await mkdir(uploadDir, { recursive: true });
    } catch {}

    await writeFile(path.join(uploadDir, filename), buffer);
    const proofUrl = `/uploads/${filename}`;

    const payment = await prisma.payment.update({
      where: { id: params.id },
      data: { proofUrl, status: "PENDING" },
    });

    return NextResponse.json({ data: { ...payment, amount: payment.amount.toString() } });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to upload proof" }, { status: 500 });
  }
}
