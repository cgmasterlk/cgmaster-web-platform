import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const connectionString = process.env.DATABASE_URL!;
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  // ✅ Admin (existing data keep කරනවා)
  const adminEmail = "admin@cgmaster.lk";
  const adminPassword = "ChangeMe123!";
  const hashedAdmin = await bcrypt.hash(adminPassword, 10);
  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: "Admin",
      email: adminEmail,
      password: hashedAdmin,
      role: "ADMIN",
    },
  });
  console.log("✅ Admin user created:");
  console.log(`   Email: ${admin.email}`);
  console.log(`   Password: ${adminPassword}`);

  
  // ✅ Student
  const studentPassword = "Student123!";
  const hashedStudent = await bcrypt.hash(studentPassword, 10);
  const student = await prisma.user.upsert({
    where: { email: "student@cgmaster.lk" },
    update: {},
    create: {
      name: "Hirushan",
      email: "student@cgmaster.lk",
      password: hashedStudent,
      role: "STUDENT",
      phone: "0771234567",
      bio: "Software engineering student",
    },
  });
  console.log("✅ Student:", student.email);

  // ✅ Course
  const course = await prisma.course.upsert({
    where: { id: "course-java-001" },
    update: {},
    create: {
      id: "course-java-001",
      title: "Java Programming",
      description: "Java programming සිංහලෙන් ඉගෙනගනිමු",
      price: 5000,
      status: "active",
    },
  });
  console.log("✅ Course:", course.title);

  // ✅ Instructor
  const instructorPassword = "Instructor123!";
  const hashedInstructor = await bcrypt.hash(instructorPassword, 10);
  const instructor = await prisma.user.upsert({
    where: { email: "instructor@cgmaster.lk" },
    update: {},
    create: {
      name: "Instructor",
      email: "instructor@cgmaster.lk",
      password: hashedInstructor,
      role: "INSTRUCTOR",
      phone: "0712345678",
      bio: "CGMaster Lead Instructor",
    },
  });
  console.log("✅ Instructor:", instructor.email);

  // ✅ Assign instructor to course
  await prisma.courseInstructor.upsert({
    where: {
      courseId_instructorId: {
        courseId: course.id,
        instructorId: instructor.id,
      },
    },
    update: {},
    create: {
      courseId: course.id,
      instructorId: instructor.id,
    },
  });
  console.log("✅ Instructor assigned to course");

  // ✅ Enrollment
  await prisma.enrollment.upsert({
    where: {
      userId_courseId: {
        userId: student.id,
        courseId: course.id,
      },
    },
    update: {},
    create: {
      userId: student.id,
      courseId: course.id,
    },
  });
  console.log("✅ Enrollment created");

  // ✅ Weeks
  const week1 = await prisma.week.upsert({
    where: { courseId_weekNumber: { courseId: course.id, weekNumber: 1 } },
    update: {},
    create: { courseId: course.id, weekNumber: 1, title: "Java Introduction" },
  });

  const week2 = await prisma.week.upsert({
    where: { courseId_weekNumber: { courseId: course.id, weekNumber: 2 } },
    update: {},
    create: { courseId: course.id, weekNumber: 2, title: "Variables & Data Types" },
  });

  const week3 = await prisma.week.upsert({
    where: { courseId_weekNumber: { courseId: course.id, weekNumber: 3 } },
    update: {},
    create: { courseId: course.id, weekNumber: 3, title: "Loops & Conditions" },
  });

  console.log("✅ Weeks created");

  // ✅ Days
  const week1day1 = await prisma.day.upsert({
    where: { weekId_dayNumber: { weekId: week1.id, dayNumber: 1 } },
    update: {},
    create: { weekId: week1.id, dayNumber: 1, title: "Java Setup & Installation" },
  });

  const week1day2 = await prisma.day.upsert({
    where: { weekId_dayNumber: { weekId: week1.id, dayNumber: 2 } },
    update: {},
    create: { weekId: week1.id, dayNumber: 2, title: "First Java Program" },
  });

  const week2day1 = await prisma.day.upsert({
    where: { weekId_dayNumber: { weekId: week2.id, dayNumber: 1 } },
    update: {},
    create: { weekId: week2.id, dayNumber: 1, title: "Variables & Types" },
  });

  const week2day2 = await prisma.day.upsert({
    where: { weekId_dayNumber: { weekId: week2.id, dayNumber: 2 } },
    update: {},
    create: { weekId: week2.id, dayNumber: 2, title: "Operators & Expressions" },
  });

  const week3day1 = await prisma.day.upsert({
    where: { weekId_dayNumber: { weekId: week3.id, dayNumber: 1 } },
    update: {},
    create: { weekId: week3.id, dayNumber: 1, title: "For & While Loops" },
  });

  const week3day2 = await prisma.day.upsert({
    where: { weekId_dayNumber: { weekId: week3.id, dayNumber: 2 } },
    update: {},
    create: { weekId: week3.id, dayNumber: 2, title: "If/Else Conditions" },
  });

  console.log("✅ Days created");

  // ✅ Assignments
  await prisma.assignment.createMany({
    skipDuplicates: true,
    data: [
      {
        id: "assign-001",
        dayId: week1day1.id,
        title: "Java Install කරන්න",
        description: "Java JDK install කරලා screenshot එකක් දාන්න",
        dueDate: new Date("2026-07-10"),
      },
      {
        id: "assign-002",
        dayId: week2day1.id,
        title: "Variables Practice",
        description: "int, String, boolean variables declare කරලා program එකක් ලියන්න",
        dueDate: new Date("2026-07-17"),
      },
      {
        id: "assign-003",
        dayId: week3day1.id,
        title: "Loop Program",
        description: "for loop use කරලා 1-10 print කරන program එකක් ලියන්න",
        dueDate: new Date("2026-07-24"),
      },
    ],
  });
  console.log("✅ Assignments created");

  // ✅ Quizzes
  await prisma.quiz.createMany({
    skipDuplicates: true,
    data: [
      {
        id: "quiz-001",
        dayId: week1day2.id,
        title: "Week 1 Quiz - Java Basics",
      },
      {
        id: "quiz-002",
        dayId: week2day2.id,
        title: "Week 2 Quiz - Data Types",
      },
    ],
  });
  console.log("✅ Quizzes created");

  // ✅ Recordings
  await prisma.recording.createMany({
    skipDuplicates: true,
    data: [
      {
        id: "rec-001",
        dayId: week1day1.id,
        title: "Week 1 Day 1 - Java Introduction Recording",
        videoUrl: "https://www.youtube.com/watch?v=eIrMbAQSU34",
      },
      {
        id: "rec-002",
        dayId: week1day2.id,
        title: "Week 1 Day 2 - First Java Program Recording",
        videoUrl: "https://www.youtube.com/watch?v=eIrMbAQSU34",
      },
      {
        id: "rec-003",
        dayId: week2day1.id,
        title: "Week 2 Day 1 - Variables Recording",
        videoUrl: "https://www.youtube.com/watch?v=eIrMbAQSU34",
      },
      {
        id: "rec-004",
        dayId: week3day1.id,
        title: "Week 3 Day 1 - Loops Recording",
        videoUrl: "https://www.youtube.com/watch?v=eIrMbAQSU34",
      },
    ],
  });
  console.log("Recordings created");

  console.log("\n🎉 සියල්ල හරියටම seed වුණා!");
  console.log("\n📋 Login Details:");
  console.log("👤 Student Email: student@cgmaster.lk");
  console.log("🔑 Student Password: Student123!");
  console.log("👤 Admin Email: admin@cgmaster.lk");
  console.log("🔑 Admin Password: ChangeMe123!");
  console.log("👤 Instructor Email: instructor@cgmaster.lk");
  console.log("🔑 Instructor Password: Instructor123!");
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });