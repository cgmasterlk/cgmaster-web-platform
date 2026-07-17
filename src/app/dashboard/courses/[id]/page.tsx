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
                      submissions: {
                        where: { userId: session.user.id },
                        include: {
                          grade: {
                            select: {
                              grade: true,
                              feedback: true,
                              gradedAt: true,
                            },
                          },
                        },
                      },
                    },
                  },
                  quizzes: {
                    include: {
                      submissions: { where: { userId: session.user.id } },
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
  const submittedAssignments = weeks.reduce((acc, w) =>
    acc + w.days.reduce((a, d) =>
      a + d.assignments.filter((a2) => a2.submissions.length > 0).length, 0), 0);

  const progressColor =
    progressPercent === 100 ? "from-emerald-500 to-green-400"
      : progressPercent >= 60 ? "from-violet-600 to-indigo-500"
        : progressPercent >= 30 ? "from-blue-500 to-violet-500"
          : "from-violet-400 to-purple-500";

  return (
    <div className="min-h-screen" style={{ background: "linear-gradient(160deg, #f5f3ff 0%, #ede9fe 40%, #e0e7ff 100%)" }}>

      {/* Navbar */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-violet-100 px-4 sm:px-6 py-3 flex items-center justify-between sticky top-0 z-50 shadow-sm">
        <Link href="/dashboard"
          className="flex items-center gap-2 text-violet-600 hover:text-violet-800 text-sm font-semibold transition-colors group">
          <div className="w-8 h-8 bg-violet-50 group-hover:bg-violet-100 rounded-xl flex items-center justify-center transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </div>
          <span className="hidden sm:inline">Dashboard</span>
        </Link>

        <p className="text-sm font-bold text-gray-800 truncate max-w-[160px] sm:hidden">
          {enrollment.course.title}
        </p>

        <Link href="/profile" className="flex items-center gap-2 text-sm text-gray-600 hover:text-violet-600 transition-colors font-medium">
          {student?.profilePicture ? (
            <img src={student.profilePicture} alt="Profile" className="w-8 h-8 rounded-full object-cover ring-2 ring-violet-200" />
          ) : (
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-xs ring-2 ring-violet-200"
              style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}>
              {(student?.name || session.user.name || "?").charAt(0).toUpperCase()}
            </div>
          )}
          <span className="hidden sm:inline">{student?.name || session.user.name}</span>
        </Link>
      </nav>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-5">

        {/* Hero Card */}
        <div className="relative rounded-3xl overflow-hidden shadow-xl" style={{ background: "linear-gradient(135deg, #6d28d9 0%, #4f46e5 55%, #3b82f6 100%)" }}>

          {/* SVG grid pattern overlay */}
          <div className="absolute inset-0 opacity-10"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            }}
          />

          {/* Glowing orbs */}
          <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full opacity-20 blur-3xl bg-blue-400" />
          <div className="absolute -bottom-16 left-1/4 w-56 h-56 rounded-full opacity-15 blur-3xl bg-purple-300" />

          {/* Course thumbnail faint overlay */}
          {enrollment.course.thumbnail && (
            <div className="absolute inset-0">
              <img src={enrollment.course.thumbnail} alt="" className="w-full h-full object-cover opacity-[0.07]" />
            </div>
          )}

          <div className="relative z-10 p-6 sm:p-8">
            {/* Badges */}
            <div className="flex items-center gap-2 mb-4">
              <span className="flex items-center gap-1.5 bg-white/15 backdrop-blur-sm text-white/90 text-xs font-semibold px-3 py-1.5 rounded-full border border-white/20">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                  <path d="M6 12v5c3 3 9 3 12 0v-5" />
                </svg>
                Course
              </span>
              {progressPercent === 100 && (
                <span className="flex items-center gap-1.5 bg-emerald-400/20 text-emerald-300 text-xs font-semibold px-3 py-1.5 rounded-full border border-emerald-400/30">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  Completed
                </span>
              )}
              {progressPercent > 0 && progressPercent < 100 && (
                <span className="flex items-center gap-1.5 bg-blue-400/20 text-blue-200 text-xs font-semibold px-3 py-1.5 rounded-full border border-blue-400/30">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                  </svg>
                  In Progress — {progressPercent}%
                </span>
              )}
            </div>

            {/* Title */}
            <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2 leading-tight">
              {enrollment.course.title}
            </h1>
            {enrollment.course.description && (
              <p className="text-white/55 text-sm mb-6 leading-relaxed max-w-lg">
                {enrollment.course.description}
              </p>
            )}

            {/* Stats pills */}
            <div className="flex flex-wrap gap-2 mt-2">
              {[
                {
                  icon: <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>,
                  label: `${totalWeeks} Weeks`,
                },
                {
                  icon: <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>,
                  label: `${totalAssignments} Assignments`,
                },
                {
                  icon: <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><polygon points="10 8 16 12 10 16 10 8" /></svg>,
                  label: `${totalRecordings} Recordings`,
                },
                {
                  icon: <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>,
                  label: `${totalQuizzes} Quizzes`,
                },
              ].map((stat, i) => (
                <div key={i} className="flex items-center gap-1.5 bg-white/10 backdrop-blur-sm text-white/80 text-xs font-medium px-3 py-1.5 rounded-xl border border-white/10">
                  {stat.icon}
                  {stat.label}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Progress Card */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-violet-100 shadow-sm p-5 sm:p-6">
          <div className="flex items-start justify-between mb-5">
            <div>
              <h2 className="text-base font-bold text-gray-900">Your Progress</h2>
              <p className="text-xs text-gray-400 mt-0.5">
                {completedWeeks} / {totalWeeks} weeks complete · {submittedAssignments} / {totalAssignments} assignments submitted
              </p>
            </div>
            <div className="text-right">
              <span className={`text-3xl font-black bg-gradient-to-r ${progressColor} bg-clip-text text-transparent`}>
                {progressPercent}%
              </span>
              <p className="text-xs text-gray-400 mt-0.5">
                {progressPercent === 100 ? "All done!" : progressPercent === 0 ? "Get started" : "Keep going"}
              </p>
            </div>
          </div>

          {/* Progress bar */}
          <div className="relative w-full bg-gray-100 rounded-full h-3 overflow-hidden mb-5">
            <div
              className={`h-3 rounded-full bg-gradient-to-r ${progressColor} transition-all duration-700`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* Week indicators */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {weeks.map((week, i) => {
              const isCompleted = week.days.every((day) =>
                day.assignments.length === 0 || day.assignments.every(a => a.submissions.length > 0)
              );
              const isActive = !isCompleted && (i === 0 || weeks[i - 1].days.every((day) =>
                day.assignments.length === 0 || day.assignments.every(a => a.submissions.length > 0)
              ));
              return (
                <div key={week.id} className="flex flex-col items-center gap-1">
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold transition-all ${isCompleted ? "text-white shadow-sm"
                    : isActive ? "border-2 border-violet-400 text-violet-600 bg-violet-50"
                      : "bg-gray-100 text-gray-400"
                    }`}
                    style={isCompleted ? { background: "linear-gradient(135deg, #7c3aed, #4f46e5)" } : {}}>
                    {isCompleted ? (
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    ) : week.weekNumber}
                  </div>
                  <span className="text-xs text-gray-400">W{week.weekNumber}</span>
                </div>
              );
            })}

            {/* Summary pill */}
            <div className="ml-auto flex items-center gap-1.5 text-xs text-violet-600 bg-violet-50 border border-violet-100 px-3 py-1.5 rounded-xl font-medium">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
              </svg>
              {completedWeeks === totalWeeks
                ? "All complete"
                : `${totalWeeks - completedWeeks} week${totalWeeks - completedWeeks > 1 ? "s" : ""} remaining`}
            </div>
          </div>
        </div>

        {/* Course Content */}
        <CourseWeeks weeks={weeks} userId={session.user.id} />

      </div>
    </div>
  );
}