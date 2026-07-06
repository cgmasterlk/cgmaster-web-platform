import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const connectionString = process.env.DATABASE_URL!;
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

export default async function NotificationsPage() {
  const session = await auth();
  if (!session) redirect("/login");

  const student = await prisma.user.findUnique({
    where: { id: session.user.id },
  });

  const now = new Date();
  const in7Days = new Date();
  in7Days.setDate(now.getDate() + 7);

  const enrollments = await prisma.enrollment.findMany({
    where: { userId: session.user.id },
    include: {
      course: {
        include: {
          weeks: {
            include: {
              assignments: {
                include: {
                  submissions: { where: { userId: session.user.id } },
                },
              },
            },
          },
        },
      },
    },
  });

  const notifications: {
    id: string;
    type: "overdue" | "due_soon" | "new_assignment";
    title: string;
    message: string;
    courseTitle: string;
    dueDate: string | null;
    urgent: boolean;
  }[] = [];

  enrollments.forEach((enrollment) => {
    enrollment.course.weeks.forEach((week) => {
      week.assignments.forEach((assignment) => {
        const isSubmitted = assignment.submissions.length > 0;
        if (isSubmitted) return;

        if (assignment.dueDate) {
          const due = new Date(assignment.dueDate);

          if (due < now) {
            notifications.push({
              id: `overdue-${assignment.id}`,
              type: "overdue",
              title: "කාලය ඉකුත් වී ඇත!",
              message: `"${assignment.title}" submit කරලා නෑ!`,
              courseTitle: enrollment.course.title,
              dueDate: assignment.dueDate.toString(),
              urgent: true,
            });
          } else if (due <= in7Days) {
            const daysLeft = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
            notifications.push({
              id: `due-soon-${assignment.id}`,
              type: "due_soon",
              title: "Due Date ළඟයි!",
              message: `"${assignment.title}" - දින ${daysLeft}කින් submit කරන්න!`,
              courseTitle: enrollment.course.title,
              dueDate: assignment.dueDate.toString(),
              urgent: daysLeft <= 2,
            });
          } else {
            notifications.push({
              id: `new-${assignment.id}`,
              type: "new_assignment",
              title: "අලුත් Assignment!",
              message: `"${assignment.title}" add කරලා තියෙනවා`,
              courseTitle: enrollment.course.title,
              dueDate: assignment.dueDate.toString(),
              urgent: false,
            });
          }
        }
      });
    });
  });

  notifications.sort((a, b) => (b.urgent ? 1 : 0) - (a.urgent ? 1 : 0));

  const typeStyles = {
    overdue: {
      bg: "bg-red-50",
      border: "border-red-200",
      icon: "⚠️",
      badge: "bg-red-100 text-red-600",
      label: "Overdue",
    },
    due_soon: {
      bg: "bg-orange-50",
      border: "border-orange-200",
      icon: "⏰",
      badge: "bg-orange-100 text-orange-600",
      label: "Due Soon",
    },
    new_assignment: {
      bg: "bg-blue-50",
      border: "border-blue-200",
      icon: "📝",
      badge: "bg-blue-100 text-blue-600",
      label: "New",
    },
  };

  return (
    <div className="min-h-screen" style={{ background: "#f8f7ff" }}>

      {/* Navbar */}
      <nav className="bg-white border-b border-gray-100 px-6 py-3 flex items-center justify-between sticky top-0 z-50 shadow-sm">
        <Link href="/dashboard" className="flex items-center gap-2 text-purple-600 hover:text-purple-700 text-sm font-medium transition-colors">
          ← Dashboard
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

      <div className="max-w-3xl mx-auto px-6 py-10">

        {/* Header */}
        <div className="relative rounded-3xl p-8 text-white mb-8 overflow-hidden"
          style={{ background: "linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)" }}>
          <div className="absolute top-0 right-0 w-64 h-64 rounded-full opacity-10 bg-white -translate-y-1/3 translate-x-1/3" />
          <div className="relative z-10">
            <span className="inline-block bg-white/20 text-white text-xs font-medium px-3 py-1 rounded-full mb-3">
              🔔 Notifications
            </span>
            <h1 className="text-2xl font-bold mb-1">දැනුම්දීම්</h1>
            <p className="text-purple-200 text-sm">ඔබේ assignments සහ due dates ගැන updates</p>
          </div>
          {notifications.length > 0 && (
            <div className="absolute top-6 right-6 w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <span className="text-white font-bold">{notifications.length}</span>
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-2xl p-4 border border-red-100 shadow-sm text-center">
            <p className="text-2xl font-bold text-red-500">
              {notifications.filter(n => n.type === "overdue").length}
            </p>
            <p className="text-xs text-gray-500 mt-1">Overdue</p>
          </div>
          <div className="bg-white rounded-2xl p-4 border border-orange-100 shadow-sm text-center">
            <p className="text-2xl font-bold text-orange-500">
              {notifications.filter(n => n.type === "due_soon").length}
            </p>
            <p className="text-xs text-gray-500 mt-1">Due Soon</p>
          </div>
          <div className="bg-white rounded-2xl p-4 border border-blue-100 shadow-sm text-center">
            <p className="text-2xl font-bold text-blue-500">
              {notifications.filter(n => n.type === "new_assignment").length}
            </p>
            <p className="text-xs text-gray-500 mt-1">New</p>
          </div>
        </div>

        {/* Notifications List */}
        {notifications.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center">
            <div className="text-6xl mb-4">🎉</div>
            <p className="font-bold text-gray-700 text-lg mb-1">සියල්ල හරි!</p>
            <p className="text-gray-400 text-sm">දැනට notifications නෑ. සියල්ල submit කරලා!</p>
            <Link href="/dashboard"
              className="inline-block mt-6 text-white text-sm font-medium px-6 py-2.5 rounded-xl transition-all hover:opacity-90"
              style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}
            >
              Dashboard එකට යන්න
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((notification) => {
              const style = typeStyles[notification.type];
              return (
                <div key={notification.id}
                  className={`${style.bg} rounded-2xl border ${style.border} p-5 transition-all hover:shadow-md`}
                >
                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 rounded-xl bg-white flex items-center justify-center text-xl flex-shrink-0 shadow-sm">
                      {style.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-bold text-gray-900 text-sm">{notification.title}</p>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${style.badge}`}>
                          {style.label}
                        </span>
                        {notification.urgent && (
                          <span className="text-xs bg-red-500 text-white px-2 py-0.5 rounded-full font-medium animate-pulse">
                            Urgent!
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600">{notification.message}</p>
                      <div className="flex items-center gap-3 mt-2">
                        <span className="text-xs text-gray-400">📚 {notification.courseTitle}</span>
                        {notification.dueDate && (
                          <span className="text-xs text-gray-400">
                            📅 {new Date(notification.dueDate).toLocaleDateString("si-LK")}
                          </span>
                        )}
                      </div>
                    </div>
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