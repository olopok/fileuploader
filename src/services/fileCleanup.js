import { prisma } from "../../lib/prisma.js";
import { removeUploadedFile } from "./uploadedFileStorage.js";

export async function cleanupPendingFileDeletions() {
  const pendingFiles = await prisma.fileCleanup.findMany({
    orderBy: { createdAt: "asc" },
  });

  for (const pendingFile of pendingFiles) {
    await removeUploadedFile(pendingFile.path);
    await prisma.fileCleanup.deleteMany({ where: { id: pendingFile.id } });
  }
}
