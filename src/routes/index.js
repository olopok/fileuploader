import { Router } from "express";
import { signUpValidation } from "../middleware/inputValidation.js";
import { showHomePage } from "../controllers/homeController.js";
import {
  signUpUser,
  userSigIn,
  userLogOut,
} from "../controllers/usersController.js";
import passport from "passport";
const router = Router();
import upload from "../middleware/uploadFile.js";
import {
  deleteFile,
  downloadFile,
  renameFile,
  showFileDetails,
  uploadFile,
} from "../controllers/filesController.js";
import {
  createFolder,
  deleteFolder,
  renameFolder,
} from "../controllers/foldersController.js";

function ensureAuthenticated(req, res, next) {
  if (!req.isAuthenticated()) return res.redirect("/newUser");
  next();
}

router.get("/", showHomePage);
router.get("/newUser", (req, res) => {
  res.render("newUser", { message: req.session.messages?.pop() ?? "" });
});
router.post("/newUser", signUpValidation, signUpUser);
router.post(
  "/userPage",
  passport.authenticate("local", {
    successRedirect: "/userPage",
    failureRedirect: "/newUser",
    failureMessage: true,
  }),
);
router.get("/userPage", userSigIn);
router.get("/log-out", userLogOut);
router.post("/folders", ensureAuthenticated, createFolder);
router.post("/folders/:folderId/delete", ensureAuthenticated, deleteFolder);
router.post("/folders/:folderId/rename", ensureAuthenticated, renameFolder);
router.get("/files/:fileId", ensureAuthenticated, showFileDetails);
router.get("/files/:fileId/download", ensureAuthenticated, downloadFile);
router.post("/files/:fileId/delete", ensureAuthenticated, deleteFile);
router.post("/files/:fileId/rename", ensureAuthenticated, renameFile);
router.post(
  "/upload",
  ensureAuthenticated,
  upload.single("avatar"),
  uploadFile,
);

export default router;
