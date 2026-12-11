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
import { uploadFile } from "../controllers/filesController.js";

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

// router.post("/upload", upload.single("avatar"), function (req, res, next) {
//   console.log(req.file);
//   console.log(req.body);
//   res.redirect("/userPage");
// });
router.post(
  "/upload",
  (req, res, next) => {
    if (!req.isAuthenticated()) return res.redirect("/newUser");
    next();
  },
  upload.single("avatar"),
  uploadFile,
);

export default router;
