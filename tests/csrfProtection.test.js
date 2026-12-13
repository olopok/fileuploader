import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { access, mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { test } from "node:test";
import {
  isValidCsrfToken,
  verifyCsrfToken,
} from "../src/middleware/csrfProtection.js";
import { uploadsDirectory } from "../src/services/uploadedFileStorage.js";

test("accepts a matching CSRF token", () => {
  assert.equal(isValidCsrfToken("expected-token", "expected-token"), true);
});

test("rejects missing or mismatched CSRF tokens", () => {
  assert.equal(isValidCsrfToken("expected-token", undefined), false);
  assert.equal(isValidCsrfToken("expected-token", "different-token"), false);
  assert.equal(isValidCsrfToken("expected-token", "short"), false);
});

test("removes an uploaded file when its CSRF token is invalid", async () => {
  await mkdir(uploadsDirectory, { recursive: true });
  const filePath = path.join(uploadsDirectory, `csrf-test-${randomUUID()}`);
  await writeFile(filePath, "test");

  const req = {
    session: { csrfToken: "expected-token" },
    body: { _csrf: "invalid-token" },
    file: { path: filePath },
  };
  const res = {
    statusCode: 0,
    body: "",
    status(code) {
      this.statusCode = code;
      return this;
    },
    send(body) {
      this.body = body;
    },
  };
  let nextError;

  try {
    await verifyCsrfToken(req, res, (error) => {
      nextError = error;
    });
    await assert.rejects(access(filePath), { code: "ENOENT" });
    assert.equal(res.statusCode, 403);
    assert.equal(nextError, undefined);
  } finally {
    try {
      await unlink(filePath);
    } catch (error) {
      if (error?.code !== "ENOENT") throw error;
    }
  }
});
