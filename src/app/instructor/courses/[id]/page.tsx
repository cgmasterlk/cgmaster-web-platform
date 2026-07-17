import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import Link from "next/link";
import Image from "next/image";
import CourseContentManager from "@/components/instructor/CourseContentManager";

const connectionString = process.env.DATABASE_URL!;
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

export default async function InstructorCourseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session || session.user.role !== "INSTRUCTOR") redirect("/login");

  const { id } = await params;

  // Check instructor owns this course
  const courseInstructor = await prisma.courseInstructor.findFirst({
    where: {
      courseId: id,
      instructorId: session.user.id,
    },
  });

  if (!courseInstructor) redirect("/instructor/courses");

  const course = await prisma.course.findUnique({
    where: { id },
    include: {
      weeks: {
        orderBy: { weekNumber: "asc" },
        include: {
          days: {
            orderBy: { dayNumber: "asc" },
            include: {
              assignments: true,
              quizzes: true,
              recordings: true,
            },
          },
        },
      },
      enrollments: true,
    },
  });

  if (!course) redirect("/instructor/courses");

  return (
    <div className="min-h-screen" style={{ background: "linear-gradient(160deg, #f8f7ff 0%, #f0f4ff 100%)" }}>

      {/* Navbar */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-gray-100 px-6 py-3 flex items-center justify-between sticky top-0 z-50 shadow-sm">
        <Link href="/instructor/courses">
          <Image src="/logo.png" alt="CG Master" width={130} height={31} className="object-contain" />
        </Link>
        <div className="flex items-center gap-3">
          <Link href="/instructor/courses"
            className="flex items-center gap-2 text-sm text-purple-600 hover:text-purple-700 font-medium px-3 py-1.5 rounded-xl hover:bg-purple-50 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            My Courses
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

      <div className="max-w-5xl mx-auto px-6 py-8">

        {/* Course Header */}
        <div className="relative rounded-3xl p-8 text-white mb-8 overflow-hidden"
          style={{ background: "linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)" }}>
          <div className="absolute top-0 right-0 w-64 h-64 rounded-full opacity-10 bg-white -translate-y-1/2 translate-x-1/4" />
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs bg-white/20 text-white px-3 py-1 rounded-full">Course</span>
              <span className={`text-xs px-3 py-1 rounded-full ${
                course.status === "active" ? "bg-green-500/30 text-green-200" : "bg-gray-500/30 text-gray-200"
              }`}>
                {course.status}
              </span>
            </div>
            <h1 className="text-2xl font-bold mb-1">{course.title}</h1>
            {course.description && (
              <p className="text-purple-200 text-sm">{course.description}</p>
            )}
            <div className="flex items-center gap-5 mt-4">
              <span className="flex items-center gap-1.5 text-sm text-purple-200">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
                </svg>
                {course.enrollments.length} Students
              </span>
              <span className="flex items-center gap-1.5 text-sm text-purple-200">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                {course.weeks.length} Weeks
              </span>
              <span className="flex items-center gap-1.5 text-sm text-purple-200">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
                </svg>
                {course.weeks.reduce((a, w) => a + w.days.length, 0)} Days
              </span>
            </div>
          </div>
        </div>

        {/* Content Manager */}
        <CourseContentManager course={course} />

      </div>
    </div>
  );
}