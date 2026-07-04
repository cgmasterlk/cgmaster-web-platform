/*
  Warnings:

  - You are about to drop the column `weekId` on the `assignments` table. All the data in the column will be lost.
  - You are about to drop the column `weekId` on the `quizzes` table. All the data in the column will be lost.
  - You are about to drop the column `weekId` on the `recordings` table. All the data in the column will be lost.
  - Added the required column `dayId` to the `assignments` table without a default value. This is not possible if the table is not empty.
  - Added the required column `dayId` to the `quizzes` table without a default value. This is not possible if the table is not empty.
  - Added the required column `dayId` to the `recordings` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "assignments" DROP CONSTRAINT "assignments_weekId_fkey";

-- DropForeignKey
ALTER TABLE "quizzes" DROP CONSTRAINT "quizzes_weekId_fkey";

-- DropForeignKey
ALTER TABLE "recordings" DROP CONSTRAINT "recordings_weekId_fkey";

-- AlterTable
ALTER TABLE "assignments" DROP COLUMN "weekId",
ADD COLUMN     "dayId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "quizzes" DROP COLUMN "weekId",
ADD COLUMN     "dayId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "recordings" DROP COLUMN "weekId",
ADD COLUMN     "dayId" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "days" (
    "id" TEXT NOT NULL,
    "weekId" TEXT NOT NULL,
    "dayNumber" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "days_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "days_weekId_dayNumber_key" ON "days"("weekId", "dayNumber");

-- AddForeignKey
ALTER TABLE "days" ADD CONSTRAINT "days_weekId_fkey" FOREIGN KEY ("weekId") REFERENCES "weeks"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assignments" ADD CONSTRAINT "assignments_dayId_fkey" FOREIGN KEY ("dayId") REFERENCES "days"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quizzes" ADD CONSTRAINT "quizzes_dayId_fkey" FOREIGN KEY ("dayId") REFERENCES "days"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recordings" ADD CONSTRAINT "recordings_dayId_fkey" FOREIGN KEY ("dayId") REFERENCES "days"("id") ON DELETE CASCADE ON UPDATE CASCADE;
