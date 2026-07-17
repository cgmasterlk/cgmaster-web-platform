import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import { auth } from "@/lib/auth";

const connectionString = process.env.DATABASE_URL!;
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

// Update instructor details
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const { name, email, phone, bio, password } = await req.json();

  if (email) {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing && existing.id !== id) {
      return NextResponse.json({ error: "මේ email එක දැනටමත් use වෙනවා!" }, { status: 400 });
    }
  }

  const data: {
    name?: string;
    email?: string;
    phone?: string | null;
    bio?: string | null;
    password?: string;
  } = {
    name,
    email,
    phone: phone || null,
    bio: bio || null,
  };

  if (password && password.trim().length > 0) {
    data.password = await bcrypt.hash(password, 10);
  }

  const updated = await prisma.user.update({
    where: { id },
    data,
  });

  return NextResponse.json(updated);
}

// Delete instructor
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const instructor = await prisma.user.findUnique({
    where: { id },
    select: { id: true, role: true },
  });

  if (!instructor || instructor.role !== "INSTRUCTOR") {
    return NextResponse.json({ error: "Instructor not found" }, { status: 404 });
  }

  await prisma.user.delete({ where: { id } });

  return NextResponse.json({ success: true });
}