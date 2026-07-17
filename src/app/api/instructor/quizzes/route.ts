import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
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

  const { dayId, title, fileUrl } = await req.json();

  const quiz = await prisma.quiz.create({
    data: {
      dayId,
      title,
      fileUrl: fileUrl || null,
    },
  });

  return NextResponse.json(quiz);
}