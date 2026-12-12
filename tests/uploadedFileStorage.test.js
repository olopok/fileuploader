import assert from "node:assert/strict";
import { access, mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import {
  removeUploadedFile,
  uploadsDirectory,
} from "../src/services/uploadedFileStorage.js";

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
