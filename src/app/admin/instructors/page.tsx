import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import Link from "next/link";
import InstructorsClient from "@/components/admin/InstructorsClient";

const connectionString = process.env.DATABASE_URL!;
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

export default async function AdminInstructorsPage() {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") redirect("/login");

  const instructors = await prisma.user.findMany({
    where: { role: "INSTRUCTOR" },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      profilePicture: true,
      bio: true,
      createdAt: true,
      instructorCourses: {
        select: {
          assignedAt: true,
          course: { select: { id: true, title: true, thumbnail: true, status: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const allCourses = await prisma.course.findMany({
    select: { id: true, title: true, thumbnail: true, status: true },
    orderBy: { title: "asc" },
  });

  // Serialize dates for client component
  const serializedInstructors = instructors.map((i) => ({
    ...i,
    createdAt: i.createdAt.toISOString(),
    instructorCourses: i.instructorCourses.map((ic) => ({
      ...ic,
      assignedAt: ic.assignedAt.toISOString(),
    })),
  }));

  return (
    <div className="min-h-screen" style={{ background: "linear-gradient(160deg, #f8f7ff 0%, #f0f4ff 100%)" }}>

      {/* Navbar */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-gray-100 px-6 py-3 flex items-center justify-between sticky top-0 z-50 shadow-sm">
        <Link href="/admin"
          className="flex items-center gap-2 text-violet-600 hover:text-violet-800 text-sm font-semibold transition-colors group">
          <div className="w-8 h-8 bg-violet-50 group-hover:bg-violet-100 rounded-xl flex items-center justify-center transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </div>
          <span className="hidden sm:inline">Dashboard</span>
        </Link>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 text-xs bg-purple-100 text-purple-700 px-3 py-1 rounded-full font-semibold">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
            </svg>
            Admin
          </span>
          <a href="/api/auth/signout"
            className="flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-xl text-red-500 hover:bg-red-50 border border-red-100 transition-all">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            Sign Out
          </a>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-6 py-8">
        <InstructorsClient instructors={serializedInstructors} allCourses={allCourses} />
      </div>
    </div>
  );
}