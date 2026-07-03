import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import Image from "next/image";
import Link from "next/link";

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
  });

  const totalCourses = student?.enrollments.length || 0;
  const totalAssignments = student?.enrollments.reduce((acc, e) =>
    acc + e.course.weeks.reduce((a, w) => a + w.assignments.length, 0), 0) || 0;
  const completedAssignments = student?.enrollments.reduce((acc, e) =>
    acc + e.course.weeks.reduce((a, w) =>
      a + w.assignments.filter(a => a.submissions.length > 0).length, 0), 0) || 0;

  return (
    <div className="min-h-screen" style={{ background: "#f8f7ff" }}>

      {/* Navbar */}
      <nav className="bg-white border-b border-gray-100 px-6 py-3 flex items-center justify-between sticky top-0 z-50 shadow-sm">
        <Link href="/">
          <Image src="/logo.png" alt="CG Master" width={130} height={31} className="object-contain" />
        </Link>
        <div className="flex items-center gap-4">
          <Link href="/profile" className="flex items-center gap-2 text-sm text-gray-600 hover:text-purple-600 transition-colors font-medium">
            {student?.profilePicture ? (
              <img src={student.profilePicture} alt="Profile" className="w-9 h-9 rounded-full object-cover ring-2 ring-purple-200" />
            ) : (
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center text-white font-bold text-sm ring-2 ring-purple-200">
                {session.user.name?.charAt(0).toUpperCase()}
              </div>
            )}
            <span>{session.user.name}</span>
          </Link>
          <a href="/api/auth/signout" className="bg-red-500 hover:bg-red-600 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors">
            Sign Out
          </a>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-6 py-10">

        {/* Welcome Banner */}
        <div className="relative rounded-3xl p-8 text-white mb-8 overflow-hidden"
          style={{ background: "linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)" }}>
          <div className="absolute top-0 right-0 w-72 h-72 rounded-full opacity-10 bg-white -translate-y-1/3 translate-x-1/3" />
          <div className="absolute bottom-0 left-1/3 w-48 h-48 rounded-full opacity-10 bg-white translate-y-1/2" />
          <div className="relative z-10 flex items-center gap-5">
            {student?.profilePicture ? (
              <img src={student.profilePicture} alt="Profile" className="w-16 h-16 rounded-2xl object-cover ring-4 ring-white/30" />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center text-3xl font-bold ring-4 ring-white/30">
                {session.user.name?.charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <p className="text-purple-200 text-sm mb-1">සාදරයෙන් පිළිගනිමු</p>
              <h1 className="text-2xl font-bold">{session.user.name}! 👋</h1>
              <p className="text-purple-200 text-sm mt-1">ඔබේ ඉගෙනීමේ ගමන දිගටම කරගෙන යන්න. 🚀</p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
          <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl"
                style={{ background: "linear-gradient(135deg, #ede9fe, #ddd6fe)" }}>
                🎓
              </div>
              <div>
                <p className="text-3xl font-bold text-gray-900">{totalCourses}</p>
                <p className="text-gray-500 text-sm">ලියාපදිංචි පාඨමාලා</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-blue-100 shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl"
                style={{ background: "linear-gradient(135deg, #dbeafe, #bfdbfe)" }}>
                📋
              </div>
              <div>
                <p className="text-3xl font-bold text-gray-900">{totalAssignments}</p>
                <p className="text-gray-500 text-sm">සම්පූර්ණ පැවරුම්</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-green-100 shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl"
                style={{ background: "linear-gradient(135deg, #dcfce7, #bbf7d0)" }}>
                🏆
              </div>
              <div>
                <p className="text-3xl font-bold text-gray-900">{completedAssignments}</p>
                <p className="text-gray-500 text-sm">සම්පූර්ණ කළ පැවරුම්</p>
              </div>
            </div>
          </div>
        </div>

        {/* My Courses */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-gray-900">🎯 මගේ පාඨමාලා</h2>
            <span className="text-xs text-purple-600 bg-purple-50 px-3 py-1 rounded-full font-medium">{totalCourses} courses</span>
          </div>

          {!student?.enrollments.length ? (
            <div className="text-center py-16 text-gray-400">
              <div className="text-6xl mb-4">📭</div>
              <p className="font-medium text-gray-500 mb-1">තවම courses නෑ</p>
              <p className="text-sm mb-6">ඔබ තවම කිසිම පාඨමාලාවකට ලියාපදිංචි වී නැත.</p>
              <Link href="/#courses" className="inline-block bg-purple-600 hover:bg-purple-700 text-white text-sm font-medium px-6 py-3 rounded-xl transition-colors">
                පාඨමාලා බලන්න →
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {student.enrollments.map(enrollment => {
                const totalWeeks = enrollment.course.weeks.length;
                const completedWeeks = enrollment.course.weeks.filter(w =>
                  w.assignments.length > 0 && w.assignments.every(a => a.submissions.length > 0)
                ).length;
                const progress = totalWeeks > 0 ? Math.round((completedWeeks / totalWeeks) * 100) : 0;

                return (
                  <div key={enrollment.id} className="rounded-2xl overflow-hidden border border-gray-100 hover:shadow-lg transition-all hover:-translate-y-1 bg-white">
                    {enrollment.course.thumbnail ? (
                      <img src={enrollment.course.thumbnail} alt={enrollment.course.title} className="w-full h-36 object-cover" />
                    ) : (
                      <div className="w-full h-36 flex items-center justify-center text-5xl"
                        style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}>
                        💻
                      </div>
                    )}
                    <div className="p-5">
                      <h3 className="font-bold text-gray-900 mb-1">{enrollment.course.title}</h3>
                      <p className="text-gray-400 text-xs mb-4">
                        📅 {new Date(enrollment.enrolledAt).toLocaleDateString("si-LK")}
                      </p>
                      <div className="mb-4">
                        <div className="flex justify-between text-xs text-gray-500 mb-1.5">
                          <span>ප්‍රගතිය</span>
                          <span className="font-semibold text-purple-600">{progress}%</span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-2">
                          <div
                            className="h-2 rounded-full transition-all"
                            style={{
                              width: `${progress}%`,
                              background: "linear-gradient(90deg, #7c3aed, #4f46e5)"
                            }}
                          />
                        </div>
                        <p className="text-xs text-gray-400 mt-1">{completedWeeks}/{totalWeeks} සති සම්පූර්ණ කළා</p>
                      </div>
                      <Link
                        href={`/dashboard/courses/${enrollment.course.id}`}
                        className="block text-center text-white text-sm font-medium py-2.5 rounded-xl transition-all hover:opacity-90"
                        style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}
                      >
                        පාඨමාලාව බලන්න →
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Profile Card */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold text-gray-900">👤 මගේ ගිණුම</h2>
            <Link href="/profile" className="text-sm text-purple-600 hover:text-purple-700 font-medium bg-purple-50 px-3 py-1.5 rounded-lg transition-colors">
              Edit කරන්න →
            </Link>
          </div>
          <div className="flex items-center gap-5">
            {student?.profilePicture ? (
              <img src={student.profilePicture} alt="Profile" className="w-20 h-20 rounded-2xl object-cover ring-4 ring-purple-100" />
            ) : (
              <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-3xl font-bold text-white ring-4 ring-purple-100"
                style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}>
                {student?.name?.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="space-y-2">
              <p className="font-bold text-gray-900 text-lg">{student?.name}</p>
              <p className="text-sm text-gray-500 flex items-center gap-1.5">✉️ {student?.email}</p>
              <p className="text-sm text-gray-500 flex items-center gap-1.5">📞 {student?.phone || "දුරකථන නෑ"}</p>
              {student?.bio && <p className="text-sm text-gray-400 italic">"{student.bio}"</p>}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}