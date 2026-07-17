import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import Link from "next/link";
import Image from "next/image";
import InstructorNotificationBell from "@/components/instructor/InstructorNotificationBell";

const connectionString = process.env.DATABASE_URL!;
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

export default async function InstructorDashboard() {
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
                                include: {
                                    days: {
                                        include: {
                                            assignments: {
                                                include: {
                                                    submissions: true,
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

    const totalCourses = instructor?.instructorCourses.length || 0;
    const totalStudents = instructor?.instructorCourses.reduce((acc, ic) =>
        acc + ic.course.enrollments.length, 0) || 0;
    const totalSubmissions = instructor?.instructorCourses.reduce((acc, ic) =>
        acc + ic.course.weeks.reduce((a, w) =>
            a + w.days.reduce((b, d) =>
                b + d.assignments.reduce((c, a) =>
                    c + a.submissions.length, 0), 0), 0), 0) || 0;
    const pendingGrades = instructor?.instructorCourses.reduce((acc, ic) =>
        acc + ic.course.weeks.reduce((a, w) =>
            a + w.days.reduce((b, d) =>
                b + d.assignments.reduce((c, a) =>
                    c + a.submissions.filter(s => !s.grade).length, 0), 0), 0), 0) || 0;

    return (
        <div className="min-h-screen" style={{ background: "linear-gradient(160deg, #f8f7ff 0%, #f0f4ff 100%)" }}>

            {/* Navbar */}
            <nav className="bg-white/80 backdrop-blur-md border-b border-gray-100 px-6 py-3 flex items-center justify-between sticky top-0 z-50 shadow-sm">
                <Link href="/">
                    <Image src="/logo.png" alt="CG Master" width={130} height={31} className="object-contain" />
                </Link>
                <div className="flex items-center gap-3">
                    {/* <span className="flex items-center gap-1.5 text-xs bg-purple-100 text-purple-700 px-3 py-1 rounded-full font-semibold">
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                            <circle cx="12" cy="7" r="4" />
                            <path d="M12 11v4" />
                            <path d="M9 14h6" />
                        </svg>
                        Instructor
                    </span> */}
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-purple-50 rounded-xl">
                        {instructor?.profilePicture ? (
                            <img src={instructor.profilePicture} alt="Profile" className="w-7 h-7 rounded-full object-cover" />
                        ) : (
                            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center text-white font-bold text-xs">
                                {instructor?.name?.charAt(0).toUpperCase()}
                            </div>
                        )}
                        <span className="text-sm text-purple-700 font-medium">{instructor?.name}</span>
                    </div>
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-purple-50 rounded-xl">
                        <InstructorNotificationBell />
                    </div>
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

                {/* Welcome Banner */}
                <div className="relative rounded-3xl p-8 text-white mb-6 overflow-hidden"
                    style={{ background: "linear-gradient(135deg, #6d28d9 0%, #4f46e5 50%, #3b82f6 100%)" }}>
                    <div className="absolute inset-0 overflow-hidden">
                        <div className="absolute top-0 right-0 w-96 h-96 rounded-full opacity-10 bg-white -translate-y-1/2 translate-x-1/4" />
                        <div className="absolute bottom-0 left-1/4 w-64 h-64 rounded-full opacity-10 bg-white translate-y-1/2" />
                    </div>
                    <div className="relative z-10 flex items-center justify-between">
                        <div className="flex items-center gap-5">
                            {instructor?.profilePicture ? (
                                <img src={instructor.profilePicture} alt="Profile" className="w-20 h-20 rounded-2xl object-cover ring-4 ring-white/30 shadow-xl" />
                            ) : (
                                <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-3xl font-bold ring-4 ring-white/30 shadow-xl">
                                    {instructor?.name?.charAt(0).toUpperCase()}
                                </div>
                            )}
                            <div>
                                <p className="text-blue-200 text-sm mb-1 font-medium">සාදරයෙන් පිළිගනිමු</p>
                                <h1 className="text-3xl font-bold">{instructor?.name}</h1>
                                <p className="text-blue-200 text-sm mt-1">CGMaster Instructor</p>
                            </div>
                        </div>
                        {pendingGrades > 0 && (
                            <div className="hidden md:flex flex-col items-center justify-center w-28 h-28 rounded-2xl bg-white/15 backdrop-blur-sm border border-white/20">
                                <p className="text-3xl font-bold text-yellow-300">{pendingGrades}</p>
                                <p className="text-blue-200 text-xs mt-1 text-center">Grade කරන්න</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    {[
                        {
                            icon: (
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-purple-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                                    <path d="M6 12v5c3 3 9 3 12 0v-5" />
                                </svg>
                            ),
                            value: totalCourses,
                            label: "Courses",
                            bg: "from-purple-50 to-violet-50",
                            border: "border-purple-100",
                            iconBg: "bg-purple-100",
                        },
                        {
                            icon: (
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                                    <circle cx="9" cy="7" r="4" />
                                    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                                </svg>
                            ),
                            value: totalStudents,
                            label: "Students",
                            bg: "from-blue-50 to-sky-50",
                            border: "border-blue-100",
                            iconBg: "bg-blue-100",
                        },
                        {
                            icon: (
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-green-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                    <polyline points="14 2 14 8 20 8" />
                                </svg>
                            ),
                            value: totalSubmissions,
                            label: "Submissions",
                            bg: "from-green-50 to-emerald-50",
                            border: "border-green-100",
                            iconBg: "bg-green-100",
                        },
                        {
                            icon: (
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-orange-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <circle cx="12" cy="12" r="10" />
                                    <polyline points="12 6 12 12 16 14" />
                                </svg>
                            ),
                            value: pendingGrades,
                            label: "Pending Grades",
                            bg: "from-orange-50 to-amber-50",
                            border: "border-orange-100",
                            iconBg: "bg-orange-100",
                        },
                    ].map((stat, i) => (
                        <div key={i} className={`bg-gradient-to-br ${stat.bg} rounded-2xl p-5 border ${stat.border} shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5`}>
                            <div className="flex items-start justify-between mb-4">
                                <div className={`w-12 h-12 ${stat.iconBg} rounded-xl flex items-center justify-center`}>
                                    {stat.icon}
                                </div>
                            </div>
                            <p className="text-4xl font-bold text-gray-900 mb-1">{stat.value}</p>
                            <p className="text-gray-500 text-sm">{stat.label}</p>
                        </div>
                    ))}
                </div>

                {/* Quick Links */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    {[
                        {
                            href: "/instructor/courses",
                            icon: (
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-purple-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                                    <path d="M6 12v5c3 3 9 3 12 0v-5" />
                                </svg>
                            ),
                            title: "My Courses",
                            description: "Course content manage කරන්න",
                            color: "from-purple-500 to-indigo-500",
                        },
                        {
                            href: "/instructor/students",
                            icon: (
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                                    <circle cx="9" cy="7" r="4" />
                                    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                                </svg>
                            ),
                            title: "My Students",
                            description: "Student progress බලන්න",
                            color: "from-blue-500 to-cyan-500",
                        },
                        {
                            href: "/instructor/submissions",
                            icon: (
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-green-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                    <polyline points="14 2 14 8 20 8" />
                                    <line x1="16" y1="13" x2="8" y2="13" />
                                    <line x1="16" y1="17" x2="8" y2="17" />
                                </svg>
                            ),
                            title: "Submissions",
                            description: "Grade assignments & quizzes",
                            color: "from-green-500 to-emerald-500",
                        },
                    ].map((link) => (
                        <Link key={link.href} href={link.href}
                            className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition-all hover:-translate-y-1 group">
                            <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${link.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-md`}>
                                {link.icon}
                            </div>
                            <h3 className="font-bold text-gray-900 mb-1">{link.title}</h3>
                            <p className="text-sm text-gray-400">{link.description}</p>
                        </Link>
                    ))}
                </div>

                {/* My Courses List */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                    <div className="flex items-center justify-between mb-5">
                        <h2 className="text-lg font-bold text-gray-900">මගේ Courses</h2>
                        <Link href="/instructor/courses"
                            className="text-xs text-purple-600 bg-purple-50 px-3 py-1.5 rounded-lg font-medium hover:bg-purple-100 transition-colors">
                            සියල්ල බලන්න →
                        </Link>
                    </div>

                    {!instructor?.instructorCourses.length ? (
                        <div className="text-center py-12">
                            <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-gray-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                                </svg>
                            </div>
                            <p className="text-gray-500 font-medium">Courses assign කරලා නෑ</p>
                            <p className="text-sm text-gray-400 mt-1">Admin ගෙන් course assign කරගන්න</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {instructor.instructorCourses.map((ic) => {
                                const totalStudents = ic.course.enrollments.length;
                                const totalSubmissions = ic.course.weeks.reduce((a, w) =>
                                    a + w.days.reduce((b, d) =>
                                        b + d.assignments.reduce((c, a) =>
                                            c + a.submissions.length, 0), 0), 0);
                                const pendingGrades = ic.course.weeks.reduce((a, w) =>
                                    a + w.days.reduce((b, d) =>
                                        b + d.assignments.reduce((c, a) =>
                                            c + a.submissions.filter(s => !s.grade).length, 0), 0), 0);

                                return (
                                    <div key={ic.id}
                                        className="flex items-center gap-4 p-4 rounded-2xl border border-gray-100 hover:border-purple-200 hover:shadow-md transition-all group bg-gray-50/50">
                                        <div className="w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0"
                                            style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}>
                                            {ic.course.thumbnail ? (
                                                <img src={ic.course.thumbnail} alt={ic.course.title} className="w-full h-full object-cover rounded-xl" />
                                            ) : (
                                                <svg xmlns="http://www.w3.org/2000/svg" className="w-7 h-7 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                                    <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
                                                    <line x1="8" y1="21" x2="16" y2="21" />
                                                    <line x1="12" y1="17" x2="12" y2="21" />
                                                </svg>
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h3 className="font-bold text-gray-900 truncate">{ic.course.title}</h3>
                                            <div className="flex items-center gap-4 mt-1">
                                                <span className="text-xs text-gray-400 flex items-center gap-1">
                                                    <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
                                                    </svg>
                                                    {totalStudents} Students
                                                </span>
                                                <span className="text-xs text-gray-400 flex items-center gap-1">
                                                    <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" />
                                                    </svg>
                                                    {totalSubmissions} Submissions
                                                </span>
                                                {pendingGrades > 0 && (
                                                    <span className="text-xs bg-orange-100 text-orange-600 px-2 py-0.5 rounded-lg font-medium">
                                                        {pendingGrades} Pending
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        <Link href={`/instructor/courses/${ic.course.id}`}
                                            className="flex-shrink-0 flex items-center gap-1.5 text-white text-xs font-medium px-4 py-2 rounded-xl transition-all hover:opacity-90 group-hover:scale-105"
                                            style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}>
                                            Manage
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
        </div>
    );
}