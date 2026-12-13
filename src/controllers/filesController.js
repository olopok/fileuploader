import { prisma } from "../../lib/prisma.js";
import {
  removeUploadedFile,
  resolveUploadedFilePath,
} from "../services/uploadedFileStorage.js";
import { cleanupPendingFileDeletions } from "../services/fileCleanup.js";

export async function showFileDetails(req, res, next) {
  try {
    const fileId = Number(req.params.fileId);
    if (!Number.isSafeInteger(fileId) || fileId < 1) {
      return res.status(400).send("Invalid file ID.");
    }

    const file = await prisma.files.findFirst({
      where: { id: fileId, userId: req.user.id },
      include: { folder: true },
    });
    if (!file) {
      return res.status(404).send("File not found.");
    }

    res.render("fileDetails", { file });
  } catch (error) {
    next(error);
  }
}

export async function downloadFile(req, res, next) {
  try {
    const fileId = Number(req.params.fileId);
    if (!Number.isSafeInteger(fileId) || fileId < 1) {
      return res.status(400).send("Invalid file ID.");
    }

    const file = await prisma.files.findFirst({
      where: { id: fileId, userId: req.user.id },
    });
    if (!file) {
      return res.status(404).send("File not found.");
    }

    const filePath = resolveUploadedFilePath(file.path);
    res.download(filePath, file.filename, (error) => {
      if (!error) return;
      if (!res.headersSent && error.code === "ENOENT") {
        return res.status(404).send("File not found.");
      }
      next(error);
    });
  } catch (error) {
    next(error);
  }
}

export async function uploadFile(req, res, next) {
  let fileRecorded = false;
  try {
    if (!req.file) {
      return res.status(400).send("Please select a file to upload.");
    }

    if (!req.user) {
      await removeUploadedFile(req.file.path);
      return res.sendStatus(401);
    }

    const folderId = Number(req.body.folderId);
    if (!Number.isSafeInteger(folderId) || folderId < 1) {
      await removeUploadedFile(req.file.path);
      return res.status(400).send("Please select a valid folder.");
    }

    const folder = await prisma.folders.findFirst({
      where: { id: folderId, userId: req.user.id },
    });
    if (!folder) {
      await removeUploadedFile(req.file.path);
      return res.status(404).send("Folder not found.");
    }

    await prisma.files.create({
      data: {
        filename: req.file.filename,
        path: req.file.path,
        size: req.file.size,
        filetype: req.file.mimetype,
        user: { connect: { id: req.user.id } },
        folder: { connect: { id: folder.id } },
      },
    });
    fileRecorded = true;

    res.redirect("/userPage");
  } catch (error) {
    if (req.file?.path && !fileRecorded) {
      try {
        await removeUploadedFile(req.file.path);
      } catch (cleanupError) {
        return next(
          new AggregateError(
            [error, cleanupError],
            "Upload failed and its temporary file could not be removed.",
          ),
        );
      }
    }
    next(error);
  }
}

export async function deleteFile(req, res, next) {
  try {
    const fileId = Number(req.params.fileId);
    if (!Number.isSafeInteger(fileId) || fileId < 1) {
      return res.status(400).send("Invalid file ID.");
    }

    const deleted = await prisma.$transaction(async (transaction) => {
      const file = await transaction.files.findFirst({
        where: { id: fileId, userId: req.user.id },
        select: { id: true, path: true },
      });
      if (!file) return false;

      await transaction.fileCleanup.create({ data: { path: file.path } });
      await transaction.files.delete({ where: { id: file.id } });
      return true;
    });
    if (!deleted) {
      return res.status(404).send("File not found.");
    }

    await cleanupPendingFileDeletions();

    res.redirect("/userPage");
  } catch (error) {
    next(error);
  }
}

export async function renameFile(req, res, next) {
  try {
    const fileId = Number(req.params.fileId);
    if (!Number.isSafeInteger(fileId) || fileId < 1) {
      return res.status(400).send("Invalid file ID.");
    }

    const filename = req.body.name?.trim();
    if (!filename) {
      return res.status(400).send("File name is required.");
    }

    const file = await prisma.files.findFirst({
      where: { id: fileId, userId: req.user.id },
    });
    if (!file) {
      return res.status(404).send("File not found.");
    }

    await prisma.files.update({
      where: { id: file.id },
      data: { filename },
    });

    res.redirect("/userPage");
  } catch (error) {
    if (error?.code === "P2002") {
      return res.status(409).send("A file with that name already exists.");
    }
    next(error);
  }
}
