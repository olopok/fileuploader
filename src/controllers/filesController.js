import { prisma } from "../../lib/prisma.js";
import {
  removeUploadedFile,
  resolveUploadedFilePath,
} from "../services/uploadedFileStorage.js";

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
  try {
    if (!req.file) {
      return res.status(400).send("Please select a file to upload.");
    }

    if (!req.user) {
      return res.sendStatus(401);
    }

    const folderId = Number(req.body.folderId);
    if (!Number.isSafeInteger(folderId) || folderId < 1) {
      return res.status(400).send("Please select a valid folder.");
    }

    const folder = await prisma.folders.findFirst({
      where: { id: folderId, userId: req.user.id },
    });
    if (!folder) {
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

    res.redirect("/userPage");
  } catch (error) {
    next(error);
  }
}

export async function deleteFile(req, res, next) {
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

    await removeUploadedFile(file.path);
    await prisma.files.delete({ where: { id: file.id } });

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
