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
  if (!session || session.user.role !== "STUDENT") redirect("/login");

  const { id } = await params;

  const enrollment = await prisma.enrollment.findFirst({
    where: { userId: session.user.id, courseId: id },
    include: {
      course: {
        include: {
          weeks: {
            orderBy: { weekNumber: "asc" },
            include: {
              days: {
                orderBy: { dayNumber: "asc" },
                include: {
                  assignments: {
                    include: {
                      submissions: { where: { userId: session.user.id } },
                    },
                  },
                  quizzes: {
                    include: {
                      submissions: {
                        where: { userId: session.user.id },
                      },
                    },
                  },
                  recordings: true,
                },
              },
            },
          },
        },
      },
    },
  });

  if (!enrollment) notFound();

  const student = await prisma.user.findUnique({
    where: { id: session.user.id },
  });

  const weeks = enrollment.course.weeks;
  const totalWeeks = weeks.length;

  // Progress - day assignments complete වුණාම week complete
  const completedWeeks = weeks.filter((week) =>
    week.days.every((day) =>
      day.assignments.length === 0 || day.assignments.every((a) => a.submissions.length > 0)
    )
  ).length;

  const progressPercent = totalWeeks > 0 ? Math.round((completedWeeks / totalWeeks) * 100) : 0;

  const totalAssignments = weeks.reduce((acc, w) =>
    acc + w.days.reduce((a, d) => a + d.assignments.length, 0), 0);
  const totalRecordings = weeks.reduce((acc, w) =>
    acc + w.days.reduce((a, d) => a + d.recordings.length, 0), 0);
  const totalQuizzes = weeks.reduce((acc, w) =>
    acc + w.days.reduce((a, d) => a + d.quizzes.length, 0), 0);

  return (
    <div className="min-h-screen" style={{ background: "#f8f7ff" }}>

      {/* Navbar */}
      <nav className="bg-white border-b border-gray-100 px-6 py-3 flex items-center justify-between sticky top-0 z-50 shadow-sm">
        <Link href="/dashboard" className="flex items-center gap-2 text-purple-600 hover:text-purple-700 text-sm font-medium transition-colors group">
          <div className="w-8 h-8 bg-purple-50 group-hover:bg-purple-100 rounded-xl flex items-center justify-center transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </div>
          Dashboard
        </Link>
        <Link href="/profile" className="flex items-center gap-2 text-sm text-gray-600 hover:text-purple-600 transition-colors font-medium">
          {student?.profilePicture ? (
            <img src={student.profilePicture} alt="Profile" className="w-8 h-8 rounded-full object-cover ring-2 ring-purple-200" />
          ) : (
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center text-white font-bold text-xs ring-2 ring-purple-200">
              {student?.name?.charAt(0).toUpperCase() || session.user.name?.charAt(0).toUpperCase()}
            </div>
          )}
          <span>{student?.name || session.user.name}</span>
        </Link>
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-10">

        {/* Course Header */}
        <div className="relative rounded-3xl p-8 text-white mb-8 overflow-hidden"
          style={{ background: "linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)" }}>
          <div className="absolute top-0 right-0 w-64 h-64 rounded-full opacity-10 bg-white -translate-y-1/3 translate-x-1/3" />
          <div className="absolute bottom-0 left-1/4 w-48 h-48 rounded-full opacity-10 bg-white translate-y-1/2" />
          <div className="relative z-10">
            <span className="inline-block bg-white/20 text-white text-xs font-medium px-3 py-1 rounded-full mb-3">
              📚 පාඨමාලාව
            </span>
            <h1 className="text-3xl font-bold mb-2">{enrollment.course.title}</h1>
            {enrollment.course.description && (
              <p className="text-purple-200 text-sm">{enrollment.course.description}</p>
            )}
            <div className="flex items-center gap-6 mt-6">
              <div className="flex items-center gap-2 text-sm text-purple-200">
                <span>📅</span>
                <span>{totalWeeks} සති</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-purple-200">
                <span>📝</span>
                <span>{totalAssignments} Assignments</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-purple-200">
                <span>🎥</span>
                <span>{totalRecordings} Recordings</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-purple-200">
                <span>🧪</span>
                <span>{totalQuizzes} Quizzes</span>
              </div>
            </div>
          </div>
        </div>

        {/* Progress */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-gray-900">ප්‍රගතිය</h2>
              <p className="text-sm text-gray-400 mt-0.5">{completedWeeks} / {totalWeeks} සති සම්පූර්ණ කළා</p>
            </div>
            <div className="text-right">
              <span className="text-3xl font-bold text-purple-600">{progressPercent}%</span>
              <p className="text-xs text-gray-400">සම්පූර්ණ</p>
            </div>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-4 overflow-hidden">
            <div
              className="h-4 rounded-full transition-all duration-500"
              style={{
                width: `${progressPercent}%`,
                background: "linear-gradient(90deg, #7c3aed, #4f46e5)"
              }}
            />
          </div>
          {/* Week dots */}
          <div className="flex items-center gap-2 mt-4">
            {weeks.map((week) => {
              const isCompleted = week.days.every((day) =>
                day.assignments.length === 0 || day.assignments.every(a => a.submissions.length > 0)
              );
              return (
                <div key={week.id} className="flex flex-col items-center gap-1">
                  <div className={`w-3 h-3 rounded-full ${isCompleted ? "bg-purple-600" : "bg-gray-200"}`} />
                  <span className="text-xs text-gray-400">{week.weekNumber}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Weeks + Days */}
        <CourseWeeks weeks={weeks} userId={session.user.id} />

      </div>
    </div>
  );
}