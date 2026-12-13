-- DropForeignKey
ALTER TABLE "Files" DROP CONSTRAINT "Files_userId_fkey";

-- CreateTable
CREATE TABLE "Folders" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "userId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Folders_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Folders_userId_name_key" ON "Folders"("userId", "name");

-- Backfill existing files into a per-user folder before making folderId required.
INSERT INTO "Folders" ("name", "userId")
SELECT 'Imported files', "userId"
FROM "Files"
GROUP BY "userId";

-- AlterTable
ALTER TABLE "Files" ADD COLUMN "folderId" INTEGER;

UPDATE "Files"
SET "folderId" = "Folders"."id"
FROM "Folders"
WHERE "Folders"."userId" = "Files"."userId"
  AND "Folders"."name" = 'Imported files';

ALTER TABLE "Files" ALTER COLUMN "folderId" SET NOT NULL;

-- AddForeignKey
ALTER TABLE "Files" ADD CONSTRAINT "Files_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Files" ADD CONSTRAINT "Files_folderId_fkey" FOREIGN KEY ("folderId") REFERENCES "Folders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Folders" ADD CONSTRAINT "Folders_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
