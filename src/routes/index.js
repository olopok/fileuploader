import { Router } from "express";
import { signUpValidation } from "../middleware/inputValidation.js";
import { showHomePage } from "../controllers/homeController.js";
import {
  signUpUser,
  userSigIn,
  userLogOut,
} from "../controllers/usersController.js";
import passport from "passport";
import { verifyCsrfToken } from "../middleware/csrfProtection.js";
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

const router = Router();

function ensureAuthenticated(req, res, next) {
  if (!req.isAuthenticated()) return res.redirect("/newUser");
  next();
}

router.get("/", showHomePage);
router.get("/newUser", (req, res) => {
  res.render("newUser", { message: req.session.messages?.pop() ?? "" });
});
router.post("/newUser", verifyCsrfToken, signUpValidation, signUpUser);
router.post(
  "/userPage",
  verifyCsrfToken,
  passport.authenticate("local", {
    successRedirect: "/userPage",
    failureRedirect: "/newUser",
    failureMessage: true,
  }),
);
router.get("/userPage", userSigIn);
router.post("/log-out", ensureAuthenticated, verifyCsrfToken, userLogOut);
router.post("/folders", ensureAuthenticated, verifyCsrfToken, createFolder);
router.post(
  "/folders/:folderId/delete",
  ensureAuthenticated,
  verifyCsrfToken,
  deleteFolder,
);
router.post(
  "/folders/:folderId/rename",
  ensureAuthenticated,
  verifyCsrfToken,
  renameFolder,
);
router.get("/files/:fileId", ensureAuthenticated, showFileDetails);
router.get("/files/:fileId/download", ensureAuthenticated, downloadFile);
router.post(
  "/files/:fileId/delete",
  ensureAuthenticated,
  verifyCsrfToken,
  deleteFile,
);
router.post(
  "/files/:fileId/rename",
  ensureAuthenticated,
  verifyCsrfToken,
  renameFile,
);
router.post(
  "/upload",
  ensureAuthenticated,
  upload.single("avatar"),
  verifyCsrfToken,
  uploadFile,
);

export default router;
