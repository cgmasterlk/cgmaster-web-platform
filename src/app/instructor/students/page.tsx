import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import StudentsClient from "@/components/instructor/StudentsClient";

const connectionString = process.env.DATABASE_URL!;
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

export default async function InstructorStudentsPage() {
  const session = await auth();
  if (!session || session.user.role !== "INSTRUCTOR") redirect("/login");

  const instructorData = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      instructorCourses: {
        include: {
          course: {
            include: {
              enrollments: {
                include: {
                  user: {
                    select: {
                      id: true,
                      name: true,
                      email: true,
                      profilePicture: true,
                      createdAt: true,
                    },
                  },
                },
              },
              weeks: {
                include: {
                  days: {
                    include: {
                      assignments: {
                        include: {
                          submissions: {
                            include: { grade: true },
                          },
                        },
                      },
                      quizzes: {
                        include: {
                          submissions: {
                            include: { grade: true },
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

  // Build course -> student -> submissions structure
  const courseStudents: {
    courseId: string;
    courseTitle: string;
    students: {
      id: string;
      name: string;
      email: string;
      profilePicture: string | null;
      enrolledAt: string;
      totalAssignments: number;
      submittedAssignments: number;
      progressPercent: number;
      submissions: {
        id: string;
        fileUrl: string;
        submittedAt: string;
        type: "assignment" | "quiz";
        title: string;
        weekNumber: number;
        dayNumber: number;
        grade: { grade: number; feedback: string | null; gradedAt: string } | null;
      }[];
    }[];
  }[] = [];

  instructorData?.instructorCourses.forEach((ic) => {
    // Flatten every assignment + quiz for this course, tagged with week/day numbers
    const items: {
      id: string;
      title: string;
      type: "assignment" | "quiz";
      weekNumber: number;
      dayNumber: number;
      submissions: {
        id: string;
        userId: string;
        fileUrl: string;
        submittedAt: Date;
        grade: { grade: number; feedback: string | null; gradedAt: Date } | null;
      }[];
    }[] = [];

    ic.course.weeks.forEach((w) => {
      w.days.forEach((d) => {
        d.assignments.forEach((a) => {
          items.push({
            id: a.id,
            title: a.title,
            type: "assignment",
            weekNumber: w.weekNumber,
            dayNumber: d.dayNumber,
            submissions: a.submissions,
          });
        });
        d.quizzes.forEach((q) => {
          items.push({
            id: q.id,
            title: q.title,
            type: "quiz",
            weekNumber: w.weekNumber,
            dayNumber: d.dayNumber,
            submissions: q.submissions,
          });
        });
      });
    });

    const totalAssignments = items.length;

    const students = ic.course.enrollments.map((enrollment) => {
      const studentSubmissions = items
        .flatMap((item) =>
          item.submissions
            .filter((s) => s.userId === enrollment.user.id)
            .map((s) => ({
              id: s.id,
              fileUrl: s.fileUrl,
              submittedAt: s.submittedAt.toISOString(),
              type: item.type,
              title: item.title,
              weekNumber: item.weekNumber,
              dayNumber: item.dayNumber,
              grade: s.grade
                ? {
                    grade: s.grade.grade,
                    feedback: s.grade.feedback,
                    gradedAt: s.grade.gradedAt.toISOString(),
                  }
                : null,
            }))
        )
        .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());

      const submittedAssignments = studentSubmissions.length;
      const progressPercent =
        totalAssignments > 0 ? Math.round((submittedAssignments / totalAssignments) * 100) : 0;

      return {
        id: enrollment.user.id,
        name: enrollment.user.name,
        email: enrollment.user.email,
        profilePicture: enrollment.user.profilePicture,
        enrolledAt: enrollment.enrolledAt.toISOString(),
        totalAssignments,
        submittedAssignments,
        progressPercent,
        submissions: studentSubmissions,
      };
    });

    courseStudents.push({
      courseId: ic.course.id,
      courseTitle: ic.course.title,
      students,
    });
  });

  const totalStudents = courseStudents.reduce((acc, c) => acc + c.students.length, 0);

  return (
    <div className="min-h-screen" style={{ background: "linear-gradient(160deg, #f8f7ff 0%, #f0f4ff 100%)" }}>
      {/* Navbar */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-gray-100 px-6 py-3 flex items-center justify-between sticky top-0 z-50 shadow-sm">
        <a href="/instructor"
          className="flex items-center gap-2 text-violet-600 hover:text-violet-800 text-sm font-semibold transition-colors group">
          <div className="w-8 h-8 bg-violet-50 group-hover:bg-violet-100 rounded-xl flex items-center justify-center transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </div>
          <span className="hidden sm:inline">Dashboard</span>
        </a>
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
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Students</h1>
            <p className="text-gray-400 text-sm mt-1">
              {totalStudents} student{totalStudents !== 1 ? "s" : ""} enrolled across your courses
            </p>
          </div>
        </div>

        <StudentsClient courseStudents={courseStudents} totalStudents={totalStudents} />
      </div>
    </div>
  );
}