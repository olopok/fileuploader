import { body } from "express-validator";

export const signUpValidation = [
  body("username")
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage("Name must be between 2 and 50 characters."),

  body("email")
    .trim()
    .isEmail()
    .withMessage("Enter a valid email address.")
    .normalizeEmail(),

  body("pass")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters."),

  body("confirmpass")
    .custom((value, { req }) => value === req.body.pass)
    .withMessage("Passwords do not match."),
];
