-- AlterTable
ALTER TABLE "User" ADD COLUMN     "idDocumentUrl" TEXT,
ADD COLUMN     "idNumber" TEXT,
ADD COLUMN     "idType" TEXT,
ADD COLUMN     "profileCompleted" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "selfieUrl" TEXT;
