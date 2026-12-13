import { unlink } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = fileURLToPath(new URL("../../", import.meta.url));
export const uploadsDirectory = path.join(projectRoot, "uploads");

export function resolveUploadedFilePath(storedPath) {
  if (typeof storedPath !== "string" || storedPath.length === 0) {
    throw new TypeError("Stored upload path must be a non-empty string.");
  }

  const filePath = path.isAbsolute(storedPath)
    ? path.resolve(storedPath)
    : path.resolve(projectRoot, storedPath);
  const relativePath = path.relative(uploadsDirectory, filePath);

  if (
    relativePath === "" ||
    relativePath === ".." ||
    relativePath.startsWith(`..${path.sep}`) ||
    path.isAbsolute(relativePath)
  ) {
    throw new Error("Stored upload path is outside the uploads directory.");
  }

  return filePath;
}

export async function removeUploadedFile(storedPath) {
  const filePath = resolveUploadedFilePath(storedPath);

  try {
    await unlink(filePath);
  } catch (error) {
    if (error?.code !== "ENOENT") throw error;
  }
}
