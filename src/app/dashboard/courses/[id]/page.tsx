import { auth } from "@/lib/auth";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import CourseWeeks from "@/components/CourseWeeks";

const connectionString = process.env.DATABASE_URL!;
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

export default async function StudentCoursePage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session || session.user.role !== "STUDENT") {
    redirect("/login");
  }

  const { id } = await params;

  const enrollment = await prisma.enrollment.findFirst({
    where: {
      userId: session.user.id,
      courseId: id,
    },
    include: {
      course: {
        include: {
          weeks: {
            orderBy: { weekNumber: "asc" },
            include: {
              assignments: {
                include: {
                  submissions: {
                    where: { userId: session.user.id },
                  },
                },
              },
              quizzes: true,
              recordings: true,
            },
          },
        },
      },
    },
  });

  if (!enrollment) notFound();

  const weeks = enrollment.course.weeks;
  const totalWeeks = weeks.length;
  const completedWeeks = weeks.filter(
    (week) => week.assignments.every((a) => a.submissions.length > 0)
  ).length;
  const progressPercent = totalWeeks > 0 ? Math.round((completedWeeks / totalWeeks) * 100) : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between sticky top-0 z-50">
        <Link href="/dashboard" className="text-purple-600 hover:text-purple-700 text-sm font-medium">
          ← Dashboard
        </Link>
        <Link href="/profile" className="text-sm text-gray-600 hover:text-purple-600">
          👤 Profile
        </Link>
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-10">

        {/* Course Header */}
        <div className="bg-gradient-to-r from-purple-600 to-purple-800 rounded-2xl p-8 text-white mb-8">
          <p className="text-purple-200 text-sm mb-1">පාඨමාලාව</p>
          <h1 className="text-2xl font-bold">{enrollment.course.title}</h1>
          {enrollment.course.description && (
            <p className="text-purple-200 mt-2 text-sm">{enrollment.course.description}</p>
          )}
        </div>

        {/* Progress */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 mb-8">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-bold text-gray-900">ප්‍රගතිය</h2>
            <span className="text-purple-600 font-bold">{progressPercent}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="bg-purple-600 h-3 rounded-full transition-all"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <p className="text-sm text-gray-500 mt-2">
            {completedWeeks} / {totalWeeks} සති සම්පූර්ණ කළා
          </p>
        </div>

        {/* Weeks */}
        <CourseWeeks weeks={weeks} userId={session.user.id} />

      </div>
    </div>
  );
}