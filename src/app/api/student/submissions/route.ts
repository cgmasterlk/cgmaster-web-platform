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

  const { assignmentId, fileUrl } = await req.json();

  if (!assignmentId || !fileUrl) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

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