-- DropIndex
DROP INDEX "submissions_assignmentId_userId_key";

-- AlterTable
ALTER TABLE "submissions" ADD COLUMN     "quizId" TEXT,
ALTER COLUMN "assignmentId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "submissions" ADD CONSTRAINT "submissions_quizId_fkey" FOREIGN KEY ("quizId") REFERENCES "quizzes"("id") ON DELETE CASCADE ON UPDATE CASCADE;
