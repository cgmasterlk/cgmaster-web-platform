/*
  Warnings:

  - A unique constraint covering the columns `[assignmentId,userId]` on the table `submissions` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[quizId,userId]` on the table `submissions` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "submissions_assignmentId_userId_key" ON "submissions"("assignmentId", "userId");

-- CreateIndex
CREATE UNIQUE INDEX "submissions_quizId_userId_key" ON "submissions"("quizId", "userId");
