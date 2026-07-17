import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import Link from "next/link";
import InstructorNotificationBell from "@/components/instructor/InstructorNotificationBell";

const connectionString = process.env.DATABASE_URL!;
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

type NotificationItem = {
  id: string;
  type: "new_submission" | "new_enrollment" | "graded_pending";
  title: string;
  message: string;
  courseTitle: string;
  courseId: string;
  studentId: string;
  timestamp: string;
  urgent: boolean;
};

export default async function InstructorNotificationsPage() {
  const session = await auth();
  if (!session || session.user.role !== "INSTRUCTOR") redirect("/login");

  const in30Days = new Date();
  in30Days.setDate(in30Days.getDate() - 30);

  const instructorCourses = await prisma.courseInstructor.findMany({
    where: { instructorId: session.user.id },
    include: {
      course: {
        include: {
          enrollments: {
            where: { enrolledAt: { gte: in30Days } },
            include: { user: { select: { id: true, name: true } } },
          },
          weeks: {
            include: {
              days: {
                include: {
                  assignments: {
                    include: {
                      submissions: {
                        where: { submittedAt: { gte: in30Days } },
                        include: { user: { select: { id: true, name: true } }, grade: true },
                      },
                    },
                  },
                  quizzes: {
                    include: {
                      submissions: {
                        where: { submittedAt: { gte: in30Days } },
                        include: { user: { select: { id: true, name: true } }, grade: true },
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

  const notifications: NotificationItem[] = [];

  instructorCourses.forEach((ic) => {
    ic.course.enrollments.forEach((enrollment) => {
      notifications.push({
        id: `enroll-${enrollment.id}`,
        type: "new_enrollment",
        title: "New Student Enrolled",
        message: `${enrollment.user.name} enrolled in "${ic.course.title}"`,
        courseTitle: ic.course.title,
        courseId: ic.course.id,
        studentId: enrollment.user.id,
        timestamp: enrollment.enrolledAt.toISOString(),
        urgent: false,
      });
    });

    ic.course.weeks.forEach((week) => {
      week.days.forEach((day) => {
        day.assignments.forEach((assignment) => {
          assignment.submissions.forEach((sub) => {
            notifications.push({
              id: `sub-${sub.id}`,
              type: sub.grade ? "graded_pending" : "new_submission",
              title: sub.grade ? "Submission Graded" : "New Assignment Submission",
              message: `${sub.user.name} submitted "${assignment.title}"`,
              courseTitle: ic.course.title,
              courseId: ic.course.id,
              studentId: sub.user.id,
              timestamp: sub.submittedAt.toISOString(),
              urgent: !sub.grade,
            });
          });
        });
        day.quizzes.forEach((quiz) => {
          quiz.submissions.forEach((sub) => {
            notifications.push({
              id: `sub-${sub.id}`,
              type: sub.grade ? "graded_pending" : "new_submission",
              title: sub.grade ? "Submission Graded" : "New Quiz Submission",
              message: `${sub.user.name} submitted "${quiz.title}"`,
              courseTitle: ic.course.title,
              courseId: ic.course.id,
              studentId: sub.user.id,
              timestamp: sub.submittedAt.toISOString(),
              urgent: !sub.grade,
            });
          });
        });
      });
    });
  });

  notifications.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const typeConfig = {
    new_submission: { bg: "bg-orange-50", border: "border-orange-100", iconBg: "bg-orange-500", label: "New Submission" },
    new_enrollment: { bg: "bg-indigo-50", border: "border-indigo-100", iconBg: "bg-indigo-500", label: "New Student" },
    graded_pending: { bg: "bg-emerald-50", border: "border-emerald-100", iconBg: "bg-emerald-500", label: "Graded" },
  };

  const icons = {
    new_submission: (
      <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" />
      </svg>
    ),
    new_enrollment: (
      <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
      </svg>
    ),
    graded_pending: (
      <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 6 9 17 4 12" />
      </svg>
    ),
  };

  return (
    <div className="min-h-screen" style={{ background: "linear-gradient(160deg, #f8f7ff 0%, #f0f4ff 100%)" }}>

      {/* Navbar */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-gray-100 px-6 py-3 flex items-center justify-between sticky top-0 z-50 shadow-sm">
        <Link href="/instructor"
          className="flex items-center gap-2 text-violet-600 hover:text-violet-800 text-sm font-semibold transition-colors group">
          <div className="w-8 h-8 bg-violet-50 group-hover:bg-violet-100 rounded-xl flex items-center justify-center transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </div>
          <span className="hidden sm:inline">Dashboard</span>
        </Link>
        <div className="flex items-center gap-3">
          <InstructorNotificationBell />
          <span className="flex items-center gap-1.5 text-xs bg-purple-100 text-purple-700 px-3 py-1 rounded-full font-semibold">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
            </svg>
            Instructor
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

      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
          <p className="text-gray-400 text-sm mt-1">
            {notifications.length} event{notifications.length !== 1 ? "s" : ""} in the last 30 days
          </p>
        </div>

        {notifications.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-16 text-center">
            <div className="w-16 h-16 bg-green-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-green-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <p className="text-gray-600 font-semibold">All caught up!</p>
            <p className="text-sm text-gray-400 mt-1">No recent activity from your courses.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((n) => {
              const config = typeConfig[n.type];
              return (
                <Link
                  key={n.id}
                  href={`/instructor/students?student=${n.studentId}&course=${n.courseId}`}
                  className={`flex items-start gap-4 p-4 rounded-2xl border shadow-sm hover:shadow-md transition-all bg-white`}
                >
                  <div className={`w-11 h-11 ${config.iconBg} rounded-xl flex items-center justify-center flex-shrink-0 text-white`}>
                    {icons[n.type]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className="text-sm font-bold text-gray-900">{n.title}</p>
                      {n.urgent && (
                        <span className={`text-xs ${config.bg} ${config.border} border text-red-500 px-2 py-0.5 rounded-full font-semibold`}>
                          Needs review
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-500">{n.message}</p>
                    <div className="flex items-center gap-3 mt-2">
                      <span className="text-xs bg-purple-50 text-purple-600 px-2.5 py-1 rounded-full font-medium">
                        {n.courseTitle}
                      </span>
                      <span className="text-xs text-gray-400">
                        {new Date(n.timestamp).toLocaleDateString("en-LK", {
                          day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-300 flex-shrink-0 mt-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}