import { timingSafeEqual } from "node:crypto";
import { removeUploadedFile } from "../services/uploadedFileStorage.js";

export function isValidCsrfToken(expected, provided) {
  if (typeof expected !== "string" || typeof provided !== "string") {
    return false;
  }

  const expectedBuffer = Buffer.from(expected);
  const providedBuffer = Buffer.from(provided);
  return (
    expectedBuffer.length === providedBuffer.length &&
    timingSafeEqual(expectedBuffer, providedBuffer)
  );
}

export async function verifyCsrfToken(req, res, next) {
  if (isValidCsrfToken(req.session.csrfToken, req.body?._csrf)) {
    return next();
  }

  try {
    if (req.file?.path) {
      await removeUploadedFile(req.file.path);
    }
    return res.status(403).send("Invalid CSRF token.");
  } catch (error) {
    next(error);
  }
}
