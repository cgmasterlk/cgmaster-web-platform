import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const connectionString = process.env.DATABASE_URL!;
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

export async function GET() {
  const session = await auth();
  if (!session || session.user.role !== "INSTRUCTOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();
  const in7Days = new Date();
  in7Days.setDate(now.getDate() - 7); // lookback window, not future

  const instructorCourses = await prisma.courseInstructor.findMany({
    where: { instructorId: session.user.id },
    include: {
      course: {
        include: {
          enrollments: {
            where: { enrolledAt: { gte: in7Days } },
            include: {
              user: { select: { id: true, name: true } },
            },
          },
          weeks: {
            include: {
              days: {
                include: {
                  assignments: {
                    include: {
                      submissions: {
                        where: { submittedAt: { gte: in7Days } },
                        include: {
                          user: { select: { id: true, name: true } },
                          grade: true,
                        },
                      },
                    },
                  },
                  quizzes: {
                    include: {
                      submissions: {
                        where: { submittedAt: { gte: in7Days } },
                        include: {
                          user: { select: { id: true, name: true } },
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
  });

  const notifications: {
    id: string;
    type: "new_submission" | "new_enrollment" | "graded_pending";
    title: string;
    message: string;
    courseTitle: string;
    courseId: string;
    studentId: string;
    timestamp: string;
    urgent: boolean;
  }[] = [];

  instructorCourses.forEach((ic) => {
    // New enrollments
    ic.course.enrollments.forEach((enrollment) => {
      notifications.push({
        id: `enroll-${enrollment.id}`,
        type: "new_enrollment",
        title: "New Student Enrolled",
        message: `${enrollment.user.name} enrolled in "${ic.course.title}"`,
        courseTitle: ic.course.title,
        courseId: ic.course.id,
        studentId: enrollment.user.id,
        timestamp: enrollment.enrolledAt.toString(),
        urgent: false,
      });
    });

    // New submissions (assignments + quizzes)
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
              timestamp: sub.submittedAt.toString(),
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
              timestamp: sub.submittedAt.toString(),
              urgent: !sub.grade,
            });
          });
        });
      });
    });
  });

  // Most recent first
  notifications.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  return NextResponse.json(notifications);
}