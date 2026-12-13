import assert from "node:assert/strict";
import { access, mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import {
  removeUploadedFile,
  resolveUploadedFilePath,
  uploadsDirectory,
} from "../src/services/uploadedFileStorage.js";

test("resolves stored upload paths within the uploads directory", () => {
  const filePath = path.join(uploadsDirectory, "stored-file.txt");
  assert.equal(resolveUploadedFilePath(filePath), filePath);
  assert.equal(resolveUploadedFilePath("uploads/stored-file.txt"), filePath);
});

test("rejects stored paths outside the uploads directory", () => {
  assert.throws(
    () => resolveUploadedFilePath("../README.md"),
    /outside the uploads directory/,
  );
});

test("removes an uploaded file from the uploads directory", async () => {
  await mkdir(uploadsDirectory, { recursive: true });
  const filePath = path.join(
    uploadsDirectory,
    `delete-test-${randomUUID()}.tmp`,
  );
  await writeFile(filePath, "test");

  try {
    await removeUploadedFile(filePath);
    await assert.rejects(access(filePath), { code: "ENOENT" });
  } finally {
    try {
      await unlink(filePath);
    } catch (error) {
      if (error?.code !== "ENOENT") throw error;
    }
  }
});

test("rejects paths outside the uploads directory", async () => {
  await assert.rejects(
    removeUploadedFile("../README.md"),
    /outside the uploads directory/,
  );
});
