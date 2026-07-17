import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import Link from "next/link";
import Image from "next/image";

const connectionString = process.env.DATABASE_URL!;
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

export default async function InstructorCoursesPage() {
  const session = await auth();
  if (!session || session.user.role !== "INSTRUCTOR") redirect("/login");

  const instructor = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      instructorCourses: {
        include: {
          course: {
            include: {
              enrollments: true,
              weeks: {
                orderBy: { weekNumber: "asc" },
                include: {
                  days: {
                    orderBy: { dayNumber: "asc" },
                    include: {
                      assignments: {
                        include: {
                          submissions: true,
                        },
                      },
                      quizzes: true,
                      recordings: true,
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  });

  return (
    <div className="min-h-screen" style={{ background: "linear-gradient(160deg, #f8f7ff 0%, #f0f4ff 100%)" }}>

      {/* Navbar */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-gray-100 px-6 py-3 flex items-center justify-between sticky top-0 z-50 shadow-sm">
        <Link href="/instructor">
          <Image src="/logo.png" alt="CG Master" width={130} height={31} className="object-contain" />
        </Link>
        <div className="flex items-center gap-3">
          <Link href="/instructor" className="flex items-center gap-2 text-sm text-purple-600 hover:text-purple-700 font-medium px-3 py-1.5 rounded-xl hover:bg-purple-50 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            Dashboard
          </Link>
          <a href="/api/auth/signout"
            className="flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-xl text-red-500 hover:bg-red-50 border border-red-100 transition-all">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            Sign Out
          </a>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-6 py-8">

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">මගේ Courses</h1>
          <p className="text-sm text-gray-400 mt-1">Course content manage කරන්න</p>
        </div>

        {/* Courses */}
        {!instructor?.instructorCourses.length ? (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-16 text-center">
            <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-gray-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
              </svg>
            </div>
            <p className="text-gray-500 font-medium">Courses assign කරලා නෑ</p>
            <p className="text-sm text-gray-400 mt-1">Admin ගෙන් course assign කරගන්න</p>
          </div>
        ) : (
          <div className="space-y-6">
            {instructor.instructorCourses.map((ic) => {
              const course = ic.course;
              const totalStudents = course.enrollments.length;
              const totalWeeks = course.weeks.length;
              const totalDays = course.weeks.reduce((a, w) => a + w.days.length, 0);
              const totalAssignments = course.weeks.reduce((a, w) =>
                a + w.days.reduce((b, d) => b + d.assignments.length, 0), 0);
              const totalQuizzes = course.weeks.reduce((a, w) =>
                a + w.days.reduce((b, d) => b + d.quizzes.length, 0), 0);
              const totalRecordings = course.weeks.reduce((a, w) =>
                a + w.days.reduce((b, d) => b + d.recordings.length, 0), 0);
              const pendingGrades = course.weeks.reduce((a, w) =>
                a + w.days.reduce((b, d) =>
                  b + d.assignments.reduce((c, a) =>
                    c + a.submissions.filter(s => !s.grade).length, 0), 0), 0);

              return (
                <div key={ic.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

                  {/* Course Header */}
                  <div className="relative p-6 text-white overflow-hidden"
                    style={{ background: "linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)" }}>
                    <div className="absolute top-0 right-0 w-48 h-48 rounded-full opacity-10 bg-white -translate-y-1/2 translate-x-1/4" />
                    <div className="relative z-10 flex items-center justify-between">
                      <div>
                        <h2 className="text-xl font-bold">{course.title}</h2>
                        {course.description && (
                          <p className="text-purple-200 text-sm mt-1">{course.description}</p>
                        )}
                        <div className="flex items-center gap-4 mt-3">
                          <span className="flex items-center gap-1 text-xs text-purple-200">
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
                            </svg>
                            {totalStudents} Students
                          </span>
                          <span className="flex items-center gap-1 text-xs text-purple-200">
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
                            </svg>
                            {totalWeeks} Weeks · {totalDays} Days
                          </span>
                        </div>
                      </div>
                      <Link href={`/instructor/courses/${course.id}`}
                        className="flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white text-sm font-medium px-4 py-2 rounded-xl transition-all backdrop-blur-sm">
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                        Manage
                      </Link>
                    </div>
                  </div>

                  {/* Course Stats */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6 border-b border-gray-50">
                    {[
                      { label: "Assignments", value: totalAssignments, color: "text-orange-600", bg: "bg-orange-50" },
                      { label: "Quizzes", value: totalQuizzes, color: "text-green-600", bg: "bg-green-50" },
                      { label: "Recordings", value: totalRecordings, color: "text-blue-600", bg: "bg-blue-50" },
                      { label: "Pending Grades", value: pendingGrades, color: "text-red-600", bg: "bg-red-50" },
                    ].map((stat) => (
                      <div key={stat.label} className={`${stat.bg} rounded-xl p-3 text-center`}>
                        <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{stat.label}</p>
                      </div>
                    ))}
                  </div>

                  {/* Weeks Preview */}
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-sm font-bold text-gray-700">Weeks & Days</h3>
                      <Link href={`/instructor/courses/${course.id}`}
                        className="text-xs text-purple-600 hover:text-purple-700 font-medium">
                        සියල්ල manage කරන්න →
                      </Link>
                    </div>
                    {course.weeks.length === 0 ? (
                      <div className="text-center py-6 text-gray-400">
                        <p className="text-sm">Weeks add කරලා නෑ</p>
                        <Link href={`/instructor/courses/${course.id}`}
                          className="inline-block mt-2 text-xs text-purple-600 hover:underline">
                          + Week add කරන්න
                        </Link>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {course.weeks.slice(0, 3).map((week) => (
                          <div key={week.id}
                            className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center text-xs font-bold text-purple-600">
                                {week.weekNumber}
                              </div>
                              <div>
                                <p className="text-sm font-medium text-gray-800">{week.title}</p>
                                <p className="text-xs text-gray-400">{week.days.length} days</p>
                              </div>
                            </div>
                            <Link href={`/instructor/courses/${course.id}?week=${week.id}`}
                              className="text-xs text-purple-600 hover:text-purple-700 font-medium">
                              Edit →
                            </Link>
                          </div>
                        ))}
                        {course.weeks.length > 3 && (
                          <p className="text-xs text-gray-400 text-center pt-1">
                            + {course.weeks.length - 3} more weeks
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}