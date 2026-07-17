import { auth } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const connectionString = process.env.DATABASE_URL!;
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session || session.user.role !== "INSTRUCTOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { submissionId, grade, feedback } = await req.json();

  if (!submissionId || typeof grade !== "number" || grade < 0 || grade > 100) {
    return NextResponse.json({ error: "Invalid data" }, { status: 400 });
  }

  try {
    // Upsert grade — create or update
    const result = await prisma.grade.upsert({
      where: { submissionId },
      update: {
        grade,
        feedback: feedback || null,
        gradedAt: new Date(),
        instructorId: session.user.id,
      },
      create: {
        submissionId,
        instructorId: session.user.id,
        grade,
        feedback: feedback || null,
      },
    });

    return NextResponse.json({ success: true, grade: result });
  } catch (error) {
    console.error("Grade save error:", error);
    return NextResponse.json({ error: "Failed to save grade" }, { status: 500 });
  }
}