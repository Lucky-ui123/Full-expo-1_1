/*
  Warnings:

  - You are about to drop the column `idDocumentUrl` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `idNumber` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `idType` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `kycStatus` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `selfieUrl` on the `User` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "MessageStatus" AS ENUM ('SENT', 'DELIVERED', 'READ');

-- AlterTable
ALTER TABLE "Message" ADD COLUMN     "isDeleted" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "status" "MessageStatus" NOT NULL DEFAULT 'SENT';

-- AlterTable
ALTER TABLE "User" DROP COLUMN "idDocumentUrl",
DROP COLUMN "idNumber",
DROP COLUMN "idType",
DROP COLUMN "kycStatus",
DROP COLUMN "selfieUrl",
ADD COLUMN     "availability" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "isVerified" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "jobAlertsEnabled" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "profileImage" TEXT,
ADD COLUMN     "travelDistance" TEXT;
