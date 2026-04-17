/*
  Warnings:

  - You are about to drop the column `workerId` on the `Job` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[jobId,workerId]` on the table `Rating` will be added. If there are existing duplicate values, this will fail.

*/
-- DropForeignKey
ALTER TABLE "Job" DROP CONSTRAINT "Job_workerId_fkey";

-- DropIndex
DROP INDEX "Chat_jobId_key";

-- DropIndex
DROP INDEX "Rating_jobId_key";

-- AlterTable
ALTER TABLE "Chat" ADD COLUMN     "name" TEXT,
ADD COLUMN     "type" TEXT NOT NULL DEFAULT 'INDIVIDUAL',
ALTER COLUMN "workerId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "Job" DROP COLUMN "workerId",
ADD COLUMN     "currentWorkers" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "maxWorkers" INTEGER NOT NULL DEFAULT 1;

-- AlterTable
ALTER TABLE "JobApplication" ADD COLUMN     "actualHours" DOUBLE PRECISION,
ADD COLUMN     "endTime" TIMESTAMP(3),
ADD COLUMN     "startTime" TIMESTAMP(3),
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "User" ALTER COLUMN "updatedAt" SET DEFAULT CURRENT_TIMESTAMP;

-- CreateIndex
CREATE INDEX "Chat_jobId_idx" ON "Chat"("jobId");

-- CreateIndex
CREATE UNIQUE INDEX "Rating_jobId_workerId_key" ON "Rating"("jobId", "workerId");
