import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import Link from "next/link";
import Image from "next/image";
import GradeForm from "@/components/instructor/GradeForm";

const connectionString = process.env.DATABASE_URL!;
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

export default async function InstructorSubmissionsPage() {
  const session = await auth();
  if (!session || session.user.role !== "INSTRUCTOR") redirect("/login");

  // Get all courses assigned to this instructor
  const instructorData = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      instructorCourses: {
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
                            include: {
                              user: {
                                select: {
                                  id: true,
                                  name: true,
                                  email: true,
                                  profilePicture: true,
                                },
                              },
                              grade: true,
                            },
                          },
                        },
                      },
                      quizzes: {
                        include: {
                          submissions: {
                            include: {
                              user: {
                                select: {
                                  id: true,
                                  name: true,
                                  email: true,
                                  profilePicture: true,
                                },
                              },
                              grade: true,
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
    },
  });

  // Flatten all submissions
  const allSubmissions: {
    id: string;
    type: "assignment" | "quiz";
    title: string;
    courseTitle: string;
    weekNumber: number;
    dayNumber: number;
    student: { id: string; name: string; email: string; profilePicture: string | null };
    fileUrl: string;
    submittedAt: Date;
    grade: { grade: number; feedback: string | null; gradedAt: Date } | null;
    dueDate: Date | null;
  }[] = [];

  instructorData?.instructorCourses.forEach((ic) => {
    ic.course.weeks.forEach((week) => {
      week.days.forEach((day) => {
        day.assignments.forEach((assignment) => {
          assignment.submissions.forEach((sub) => {
            allSubmissions.push({
              id: sub.id,
              type: "assignment",
              title: assignment.title,
              courseTitle: ic.course.title,
              weekNumber: week.weekNumber,
              dayNumber: day.dayNumber,
              student: sub.user,
              fileUrl: sub.fileUrl,
              submittedAt: sub.submittedAt,
              grade: sub.grade ? {
                grade: sub.grade.grade,
                feedback: sub.grade.feedback,
                gradedAt: sub.grade.gradedAt,
              } : null,
              dueDate: assignment.dueDate,
            });
          });
        });
        day.quizzes.forEach((quiz) => {
          quiz.submissions.forEach((sub) => {
            allSubmissions.push({
              id: sub.id,
              type: "quiz",
              title: quiz.title,
              courseTitle: ic.course.title,
              weekNumber: week.weekNumber,
              dayNumber: day.dayNumber,
              student: sub.user,
              fileUrl: sub.fileUrl,
              submittedAt: sub.submittedAt,
              grade: sub.grade ? {
                grade: sub.grade.grade,
                feedback: sub.grade.feedback,
                gradedAt: sub.grade.gradedAt,
              } : null,
              dueDate: null,
            });
          });
        });
      });
    });
  });

  // Sort by submittedAt desc
  allSubmissions.sort((a, b) => b.submittedAt.getTime() - a.submittedAt.getTime());

  const totalSubmissions = allSubmissions.length;
  const gradedCount = allSubmissions.filter(s => s.grade !== null).length;
  const pendingCount = totalSubmissions - gradedCount;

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

      <div className="max-w-6xl mx-auto px-6 py-8">

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Submissions & Grading</h1>
          <p className="text-gray-400 text-sm mt-1">Review and grade student submissions</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            {
              label: "Total Submissions",
              value: totalSubmissions,
              icon: (
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-purple-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" />
                </svg>
              ),
              bg: "from-purple-50 to-violet-50",
              border: "border-purple-100",
              iconBg: "bg-purple-100",
            },
            {
              label: "Graded",
              value: gradedCount,
              icon: (
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-green-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              ),
              bg: "from-green-50 to-emerald-50",
              border: "border-green-100",
              iconBg: "bg-green-100",
            },
            {
              label: "Pending Review",
              value: pendingCount,
              icon: (
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-orange-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
                </svg>
              ),
              bg: "from-orange-50 to-amber-50",
              border: "border-orange-100",
              iconBg: "bg-orange-100",
            },
          ].map((stat, i) => (
            <div key={i} className={`bg-gradient-to-br ${stat.bg} rounded-2xl p-5 border ${stat.border} shadow-sm`}>
              <div className={`w-10 h-10 ${stat.iconBg} rounded-xl flex items-center justify-center mb-3`}>
                {stat.icon}
              </div>
              <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-sm text-gray-500 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Submissions List */}
        {allSubmissions.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-16 text-center">
            <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-gray-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" />
              </svg>
            </div>
            <p className="text-gray-500 font-medium">No submissions yet</p>
            <p className="text-sm text-gray-400 mt-1">Students haven't submitted any work yet.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {allSubmissions.map((sub) => (
              <div key={sub.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

                {/* Submission Header */}
                <div className="flex items-start gap-4 p-5 border-b border-gray-50">

                  {/* Student avatar */}
                  <div className="flex-shrink-0">
                    {sub.student.profilePicture ? (
                      <img src={sub.student.profilePicture} alt={sub.student.name}
                        className="w-11 h-11 rounded-xl object-cover" />
                    ) : (
                      <div className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold text-sm"
                        style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}>
                        {sub.student.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <div>
                        <p className="font-bold text-gray-900">{sub.student.name}</p>
                        <p className="text-xs text-gray-400">{sub.student.email}</p>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        {/* Type badge */}
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg ${
                          sub.type === "assignment"
                            ? "bg-orange-100 text-orange-600"
                            : "bg-green-100 text-green-600"
                        }`}>
                          {sub.type === "assignment" ? "Assignment" : "Quiz"}
                        </span>
                        {/* Grade badge */}
                        {sub.grade ? (
                          <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-blue-100 text-blue-600">
                            Graded: {sub.grade.grade}/100
                          </span>
                        ) : (
                          <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-orange-100 text-orange-500">
                            Pending Review
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Assignment/Quiz info */}
                    <div className="flex flex-wrap items-center gap-3 mt-2">
                      <span className="text-sm font-semibold text-gray-700">{sub.title}</span>
                      <span className="text-xs text-gray-400">•</span>
                      <span className="text-xs text-gray-400">{sub.courseTitle}</span>
                      <span className="text-xs text-gray-400">•</span>
                      <span className="text-xs text-gray-400">Week {sub.weekNumber} · Day {sub.dayNumber}</span>
                    </div>

                    {/* Timestamps */}
                    <div className="flex flex-wrap items-center gap-4 mt-2">
                      <span className="flex items-center gap-1 text-xs text-gray-400">
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
                        </svg>
                        Submitted: {new Date(sub.submittedAt).toLocaleString("en-LK", {
                          day: "numeric", month: "short", year: "numeric",
                          hour: "2-digit", minute: "2-digit"
                        })}
                      </span>
                      {sub.dueDate && (
                        <span className={`flex items-center gap-1 text-xs ${
                          new Date(sub.submittedAt) > sub.dueDate ? "text-red-400" : "text-green-500"
                        }`}>
                          <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
                          </svg>
                          Due: {new Date(sub.dueDate).toLocaleString("en-LK", {
                            day: "numeric", month: "short", year: "numeric",
                            hour: "2-digit", minute: "2-digit"
                          })}
                          {new Date(sub.submittedAt) > sub.dueDate && " (Late)"}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Bottom section — file + grading */}
                <div className="p-5 flex flex-col sm:flex-row gap-5">

                  {/* Submitted file */}
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Submitted File</p>
                    <a
                      href={sub.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 bg-gray-50 hover:bg-purple-50 hover:border-purple-200 transition-all group"
                    >
                      <div className="w-9 h-9 bg-red-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-red-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" />
                        </svg>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-700 group-hover:text-purple-700 truncate">
                          {sub.student.name}'s submission
                        </p>
                        <p className="text-xs text-gray-400">Click to view / download</p>
                      </div>
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-400 group-hover:text-purple-500 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" />
                      </svg>
                    </a>

                    {/* Already graded info */}
                    {sub.grade && (
                      <div className="mt-3 p-3 rounded-xl bg-blue-50 border border-blue-100">
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-xs font-semibold text-blue-700">Grade Given</p>
                          <span className="text-sm font-black text-blue-700">{sub.grade.grade}/100</span>
                        </div>
                        {sub.grade.feedback && (
                          <p className="text-xs text-blue-600 mt-1">{sub.grade.feedback}</p>
                        )}
                        <p className="text-xs text-blue-400 mt-1">
                          Graded on {new Date(sub.grade.gradedAt).toLocaleString("en-LK", {
                            day: "numeric", month: "short", year: "numeric",
                            hour: "2-digit", minute: "2-digit"
                          })}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Grade Form */}
                  <div className="sm:w-72 flex-shrink-0">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                      {sub.grade ? "Update Grade" : "Give Grade"}
                    </p>
                    <GradeForm
                      submissionId={sub.id}
                      existingGrade={sub.grade?.grade ?? null}
                      existingFeedback={sub.grade?.feedback ?? null}
                    />
                  </div>

                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}