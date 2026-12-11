import { prisma } from "../../lib/prisma.js";

export async function uploadFile(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).send("Please select a file to upload.");
    }

    if (!req.user) {
      return res.sendStatus(401);
    }

    await prisma.files.create({
      data: {
        filename: req.file.filename,
        path: req.file.path,
        size: req.file.size,
        filetype: req.file.mimetype,
        userId: req.user.id,
      },
    });

    res.redirect("/userPage");
  } catch (error) {
    next(error);
  }
}