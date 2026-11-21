import { validationResult } from "express-validator";
import bcrypt from "bcryptjs";
import { newUser } from "../config/createuser.js";

async function signUpUser(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).render("index", {
      errors: errors.array().map(({ msg }) => msg),
      formData: {
        name: req.body.username,
        email: req.body.email,
        password: req.body.pass,
      },
    });
  }

  try {
    const hashedPassword = await bcrypt.hash(req.body.pass, 10);
    await newUser(req.body.username, req.body.email, hashedPassword);
    res.render("newUser", {
      welcomeMessage: `Registration succesfull ${req.body.username}!!!`,
    });
  } catch (error) {
    console.error(error);
    next(error);
  }
}

export { signUpUser };
