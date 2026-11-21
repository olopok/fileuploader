import { Router } from "express";
import { signUpValidation } from "../middleware/inputValidation.js";
import { showHomePage } from "../controllers/homeController.js";
import { signUpUser } from "../controllers/usersController.js";

const router = Router();

router.get("/", showHomePage);
router.post("/newUser", signUpValidation, signUpUser);

export default router;
