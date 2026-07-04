import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const connectionString = process.env.DATABASE_URL!;
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

export async function GET() {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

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
              days: {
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
      },
    },
  });

  const notifications: {
    id: string;
    type: "due_soon" | "overdue" | "new_assignment";
    title: string;
    message: string;
    courseTitle: string;
    courseId: string;
    dueDate: string | null;
    urgent: boolean;
  }[] = [];

  enrollments.forEach((enrollment) => {
    enrollment.course.weeks.forEach((week) => {
      week.days.forEach((day) => {
        day.assignments.forEach((assignment) => {
          const isSubmitted = assignment.submissions.length > 0;
          if (isSubmitted) return;
          if (!assignment.dueDate) return;

          const due = new Date(assignment.dueDate);

          if (due < now) {
            notifications.push({
              id: `overdue-${assignment.id}`,
              type: "overdue",
              title: "කාලය ඉකුත් වී ඇත!",
              message: `"${assignment.title}" submit කරලා නෑ!`,
              courseTitle: enrollment.course.title,
              courseId: enrollment.course.id,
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
              courseId: enrollment.course.id,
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
              courseId: enrollment.course.id,
              dueDate: assignment.dueDate.toString(),
              urgent: false,
            });
          }
        });
      });
    });
  });

  notifications.sort((a, b) => (b.urgent ? 1 : 0) - (a.urgent ? 1 : 0));

  return NextResponse.json(notifications);
}