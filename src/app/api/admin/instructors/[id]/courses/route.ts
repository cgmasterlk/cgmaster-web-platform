import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { auth } from "@/lib/auth";

const connectionString = process.env.DATABASE_URL!;
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

// Assign a course to this instructor
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const { courseId } = await req.json();

  const existing = await prisma.courseInstructor.findUnique({
    where: { courseId_instructorId: { courseId, instructorId: id } },
  });
  if (existing) {
    return NextResponse.json({ error: "මේ course එක දැනටමත් assign කරලා තියෙනවා!" }, { status: 400 });
  }

  const assignment = await prisma.courseInstructor.create({
    data: { courseId, instructorId: id },
    include: { course: { select: { id: true, title: true, thumbnail: true, status: true } } },
  });

  return NextResponse.json(assignment, { status: 201 });
}

// Unassign a course from this instructor
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const { searchParams } = new URL(req.url);
  const courseId = searchParams.get("courseId");

  if (!courseId) {
    return NextResponse.json({ error: "courseId is required" }, { status: 400 });
  }

  await prisma.courseInstructor.delete({
    where: { courseId_instructorId: { courseId, instructorId: id } },
  });

  return NextResponse.json({ success: true });
}