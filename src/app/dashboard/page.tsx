import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import Image from "next/image";
import Link from "next/link";
import NotificationBell from "@/components/NotificationBell";

const connectionString = process.env.DATABASE_URL!;
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

export default async function DashboardPage() {
  const session = await auth();

  if (!session) redirect("/login");
  if (session.user.role === "ADMIN") redirect("/admin");
  if (session.user.role === "INSTRUCTOR") redirect("/instructor");

  const student = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      enrollments: {
        include: {
          course: {
            include: {
              weeks: {
                include: {
                  days: {
                    include: {
                      assignments: {
                        include: {
                          submissions: {
                            where: { userId: session.user.id },
                          },
                        },
                      },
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

  const totalCourses = student?.enrollments.length || 0;
  const totalAssignments = student?.enrollments.reduce((acc, e) =>
    acc + e.course.weeks.reduce((a, w) =>
      a + w.days.reduce((b, d) => b + d.assignments.length, 0), 0), 0) || 0;
  const completedAssignments = student?.enrollments.reduce((acc, e) =>
    acc + e.course.weeks.reduce((a, w) =>
      a + w.days.reduce((b, d) =>
        b + d.assignments.filter(a => a.submissions.length > 0).length, 0), 0), 0) || 0;
  const completionRate = totalAssignments > 0 ? Math.round((completedAssignments / totalAssignments) * 100) : 0;

  return (
    <div className="min-h-screen" style={{ background: "linear-gradient(160deg, #f8f7ff 0%, #f0f4ff 100%)" }}>

      {/* Navbar */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-gray-100 px-6 py-3 flex items-center justify-between sticky top-0 z-50 shadow-sm">
        <Link href="/">
          <Image src="/logo.png" alt="CG Master" width={130} height={31} className="object-contain" />
        </Link>
        <div className="flex items-center gap-3">
          <NotificationBell />
          <div className="w-px h-6 bg-gray-200" />
          <Link href="/profile" className="flex items-center gap-2 text-sm text-gray-600 hover:text-purple-600 transition-colors font-medium px-3 py-1.5 rounded-xl hover:bg-purple-50">
            {student?.profilePicture ? (
              <img src={student.profilePicture} alt="Profile" className="w-8 h-8 rounded-full object-cover ring-2 ring-purple-200" />
            ) : (
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center text-white font-bold text-xs ring-2 ring-purple-200">
                {student?.name?.charAt(0).toUpperCase() || session.user.name?.charAt(0).toUpperCase()}
              </div>
            )}
            <span className="hidden sm:block">{student?.name || session.user.name}</span>
          </Link>
          <a href="/api/auth/signout"
            className="flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-xl transition-all text-red-500 hover:bg-red-50 border border-red-100 hover:border-red-200">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            <span className="hidden sm:block">Sign Out</span>
          </a>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-6 py-8">

        {/* Welcome Banner */}
        <div className="relative rounded-3xl p-8 text-white mb-6 overflow-hidden"
          style={{ background: "linear-gradient(135deg, #6d28d9 0%, #4f46e5 50%, #3b82f6 100%)" }}>
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute top-0 right-0 w-96 h-96 rounded-full opacity-10 bg-white -translate-y-1/2 translate-x-1/4" />
            <div className="absolute bottom-0 left-1/4 w-64 h-64 rounded-full opacity-10 bg-white translate-y-1/2" />
            <div className="absolute top-1/2 right-1/4 w-32 h-32 rounded-full opacity-5 bg-white" />
          </div>
          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center gap-5">
              {student?.profilePicture ? (
                <img src={student.profilePicture} alt="Profile" className="w-20 h-20 rounded-2xl object-cover ring-4 ring-white/30 shadow-xl" />
              ) : (
                <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-3xl font-bold ring-4 ring-white/30 shadow-xl">
                  {student?.name?.charAt(0).toUpperCase() || session.user.name?.charAt(0).toUpperCase()}
                </div>
              )}
              <div>
                <p className="text-blue-200 text-sm mb-1 font-medium">සාදරයෙන් පිළිගනිමු 👋</p>
                <h1 className="text-3xl font-bold">{student?.name || session.user.name}</h1>
                <p className="text-blue-200 text-sm mt-1.5 flex items-center gap-2">
                  <span className="inline-block w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                  ඔබේ ඉගෙනීමේ ගමන දිගටම කරගෙන යන්න 🚀
                </p>
              </div>
            </div>
            <div className="hidden md:flex flex-col items-center justify-center w-28 h-28 rounded-2xl bg-white/15 backdrop-blur-sm border border-white/20">
              <p className="text-3xl font-bold">{completionRate}%</p>
              <p className="text-blue-200 text-xs mt-1 text-center">සම්පූර්ණ</p>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {[
            {
              icon: (
                <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-purple-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                  <path d="M6 12v5c3 3 9 3 12 0v-5" />
                </svg>
              ),
              value: totalCourses,
              label: "ලියාපදිංචි පාඨමාලා",
              sublabel: "Enrolled Courses",
              bg: "from-purple-50 to-violet-50",
              border: "border-purple-100",
              iconBg: "bg-purple-100",
            },
            {
              icon: (
                <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                  <polyline points="10 9 9 9 8 9" />
                </svg>
              ),
              value: totalAssignments,
              label: "සම්පූර්ණ පැවරුම්",
              sublabel: "Total Assignments",
              bg: "from-blue-50 to-sky-50",
              border: "border-blue-100",
              iconBg: "bg-blue-100",
            },
            {
              icon: (
                <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-green-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              ),
              value: completedAssignments,
              label: "සම්පූර්ණ කළ පැවරුම්",
              sublabel: "Completed",
              bg: "from-green-50 to-emerald-50",
              border: "border-green-100",
              iconBg: "bg-green-100",
            },
          ].map((stat, i) => (
            <div key={i} className={`bg-gradient-to-br ${stat.bg} rounded-2xl p-5 border ${stat.border} shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5`}>
              <div className="flex items-start justify-between mb-4">
                <div className={`w-12 h-12 ${stat.iconBg} rounded-xl flex items-center justify-center`}>
                  {stat.icon}
                </div>
                <span className="text-xs text-gray-400 font-medium">{stat.sublabel}</span>
              </div>
              <p className="text-4xl font-bold text-gray-900 mb-1">{stat.value}</p>
              <p className="text-gray-500 text-sm">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* My Courses */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-lg font-bold text-gray-900">මගේ පාඨමාලා</h2>
                  <p className="text-xs text-gray-400 mt-0.5">ඔබේ enrolled courses</p>
                </div>
                <span className="text-xs text-purple-600 bg-purple-50 px-3 py-1.5 rounded-full font-semibold border border-purple-100">
                  {totalCourses} courses
                </span>
              </div>

              {!student?.enrollments.length ? (
                <div className="text-center py-16">
                  <div className="w-20 h-20 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 text-gray-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M22 12h-6l-2 3h-4l-2-3H2" />
                      <path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
                    </svg>
                  </div>
                  <p className="font-semibold text-gray-600 mb-1">තවම courses නෑ</p>
                  <p className="text-sm text-gray-400 mb-5">ඔබ තවම කිසිම පාඨමාලාවකට ලියාපදිංචි වී නැත.</p>
                  <Link href="/#courses"
                    className="inline-block text-white text-sm font-medium px-6 py-2.5 rounded-xl transition-all hover:opacity-90 hover:shadow-lg"
                    style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}>
                    පාඨමාලා බලන්න →
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {student.enrollments.map(enrollment => {
                    const totalWeeks = enrollment.course.weeks.length;
                    const completedWeeks = enrollment.course.weeks.filter(w =>
                      w.days.every(d =>
                        d.assignments.length === 0 || d.assignments.every(a => a.submissions.length > 0)
                      )
                    ).length;
                    const progress = totalWeeks > 0 ? Math.round((completedWeeks / totalWeeks) * 100) : 0;

                    return (
                      <div key={enrollment.id}
                        className="flex items-center gap-4 p-4 rounded-2xl border border-gray-100 hover:border-purple-200 hover:shadow-md transition-all group bg-gray-50/50">
                        <div className="flex-shrink-0">
                          {enrollment.course.thumbnail ? (
                            <img src={enrollment.course.thumbnail} alt={enrollment.course.title} className="w-16 h-16 object-cover rounded-xl" />
                          ) : (
                            <div className="w-16 h-16 rounded-xl flex items-center justify-center flex-shrink-0"
                              style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}>
                              <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
                                <line x1="8" y1="21" x2="16" y2="21" />
                                <line x1="12" y1="17" x2="12" y2="21" />
                              </svg>
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-gray-900 mb-0.5 truncate">{enrollment.course.title}</h3>
                          <p className="text-xs text-gray-400 mb-2 flex items-center gap-1">
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                              <line x1="16" y1="2" x2="16" y2="6" />
                              <line x1="8" y1="2" x2="8" y2="6" />
                              <line x1="3" y1="10" x2="21" y2="10" />
                            </svg>
                            {new Date(enrollment.enrolledAt).toLocaleDateString("si-LK")}
                          </p>
                          <div className="flex items-center gap-3">
                            <div className="flex-1 bg-gray-200 rounded-full h-1.5">
                              <div className="h-1.5 rounded-full transition-all"
                                style={{ width: `${progress}%`, background: "linear-gradient(90deg, #7c3aed, #4f46e5)" }} />
                            </div>
                            <span className="text-xs font-semibold text-purple-600 flex-shrink-0">{progress}%</span>
                          </div>
                          <p className="text-xs text-gray-400 mt-1">{completedWeeks}/{totalWeeks} සති</p>
                        </div>
                        <Link href={`/dashboard/courses/${enrollment.course.id}`}
                          className="flex-shrink-0 flex items-center gap-1.5 text-white text-xs font-medium px-4 py-2 rounded-xl transition-all hover:opacity-90 hover:shadow-md group-hover:scale-105"
                          style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}>
                          බලන්න
                          <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="9 18 15 12 9 6" />
                          </svg>
                        </Link>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-bold text-gray-900">මගේ ගිණුම</h2>
                <Link href="/profile"
                  className="text-xs text-purple-600 hover:text-purple-700 font-medium bg-purple-50 px-2.5 py-1 rounded-lg transition-colors">
                  Edit →
                </Link>
              </div>
              <div className="flex flex-col items-center text-center">
                {student?.profilePicture ? (
                  <img src={student.profilePicture} alt="Profile" className="w-20 h-20 rounded-2xl object-cover ring-4 ring-purple-100 mb-3" />
                ) : (
                  <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-3xl font-bold text-white ring-4 ring-purple-100 mb-3"
                    style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}>
                    {student?.name?.charAt(0).toUpperCase()}
                  </div>
                )}
                <p className="font-bold text-gray-900">{student?.name}</p>
                <p className="text-xs text-gray-400 mt-1">{student?.email}</p>
                {student?.phone && <p className="text-xs text-gray-400">{student?.phone}</p>}
                {student?.bio && (
                  <p className="text-xs text-gray-400 italic mt-2 px-2">"{student.bio}"</p>
                )}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}