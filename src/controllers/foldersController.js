import { prisma } from "../../lib/prisma.js";
import { cleanupPendingFileDeletions } from "../services/fileCleanup.js";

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

    const deleted = await prisma.$transaction(async (transaction) => {
      const folder = await transaction.folders.findFirst({
        where: { id: folderId, userId: req.user.id },
        include: { file: { select: { path: true } } },
      });
      if (!folder) return false;

      if (folder.file.length > 0) {
        await transaction.fileCleanup.createMany({
          data: folder.file.map(({ path }) => ({ path })),
        });
      }
      await transaction.folders.delete({ where: { id: folder.id } });
      return true;
    });
    if (!deleted) {
      return res.status(404).send("Folder not found.");
    }

    await cleanupPendingFileDeletions();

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
