import { prisma } from "../../lib/prisma.js";
import { removeUploadedFile } from "../services/uploadedFileStorage.js";

export async function createFolder(req, res, next) {
  try {
    const name = req.body.name?.trim();
    if (!name) {
      return res.status(400).send("Folder name is required.");
    }

    await prisma.folders.create({
      data: {
        name,
        user: { connect: { id: req.user.id } },
      },
    });

    res.redirect("/userPage");
  } catch (error) {
    if (error?.code === "P2002") {
      return res.status(409).send("A folder with that name already exists.");
    }
    next(error);
  }
}

export async function deleteFolder(req, res, next) {
  try {
    const folderId = Number(req.params.folderId);
    if (!Number.isSafeInteger(folderId) || folderId < 1) {
      return res.status(400).send("Invalid folder ID.");
    }

    const folder = await prisma.folders.findFirst({
      where: { id: folderId, userId: req.user.id },
      include: { file: { select: { path: true } } },
    });
    if (!folder) {
      return res.status(404).send("Folder not found.");
    }

    for (const file of folder.file) {
      await removeUploadedFile(file.path);
    }

    await prisma.folders.delete({ where: { id: folder.id } });

    res.redirect("/userPage");
  } catch (error) {
    next(error);
  }
}

export async function renameFolder(req, res, next) {
  try {
    const folderId = Number(req.params.folderId);
    if (!Number.isSafeInteger(folderId) || folderId < 1) {
      return res.status(400).send("Invalid folder ID.");
    }

    const name = req.body.name?.trim();
    if (!name) {
      return res.status(400).send("Folder name is required.");
    }

    const folder = await prisma.folders.findFirst({
      where: { id: folderId, userId: req.user.id },
    });
    if (!folder) {
      return res.status(404).send("Folder not found.");
    }

    await prisma.folders.update({
      where: { id: folder.id },
      data: { name },
    });

    res.redirect("/userPage");
  } catch (error) {
    if (error?.code === "P2002") {
      return res.status(409).send("A folder with that name already exists.");
    }
    next(error);
  }
}
