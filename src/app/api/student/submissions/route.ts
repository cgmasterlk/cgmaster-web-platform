import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const connectionString = process.env.DATABASE_URL!;
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { assignmentId, quizId, fileUrl } = await req.json();

  if (!fileUrl) {
    return NextResponse.json({ error: "Missing fileUrl" }, { status: 400 });
  }

  if (!assignmentId && !quizId) {
    return NextResponse.json({ error: "Missing assignmentId or quizId" }, { status: 400 });
  }

  // Assignment submission
  if (assignmentId) {
    const submission = await prisma.submission.upsert({
      where: {
        assignmentId_userId: {
          assignmentId,
          userId: session.user.id,
        },
      },
      update: { fileUrl },
      create: {
        assignmentId,
        userId: session.user.id,
        fileUrl,
      },
    });
    return NextResponse.json({ success: true, submission });
  }

  // Quiz submission
  if (quizId) {
    const submission = await prisma.submission.upsert({
      where: {
        quizId_userId: {
          quizId,
          userId: session.user.id,
        },
      },
      update: { fileUrl },
      create: {
        quizId,
        userId: session.user.id,
        fileUrl,
      },
    });
    return NextResponse.json({ success: true, submission });
  }
}