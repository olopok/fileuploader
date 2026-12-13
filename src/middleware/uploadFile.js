import multer from "multer";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { uploadsDirectory } from "../services/uploadedFileStorage.js";

export const MAX_UPLOAD_SIZE = 2 * 1024 * 1024;

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDirectory);
  },
  filename: (req, file, cb) => {
    cb(null, `${randomUUID()}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_UPLOAD_SIZE, files: 1, fields: 2, parts: 3 },
});

export default upload;
