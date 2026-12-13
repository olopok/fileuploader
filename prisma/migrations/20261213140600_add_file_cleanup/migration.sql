CREATE TABLE "FileCleanup" (
    "id" SERIAL NOT NULL,
    "path" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FileCleanup_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "FileCleanup_path_key" ON "FileCleanup"("path");
