import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import indexRouter from "./routes/index.js";
import expressSession from "express-session";
import passport from "passport";
import { randomBytes } from "node:crypto";
import { MAX_UPLOAD_SIZE } from "./middleware/uploadFile.js";
import { PrismaSessionStore } from "@quixo3/prisma-session-store";
import { prisma } from "../lib/prisma.js";
import "./config/passport.js";

if (!process.env.SECRET_SESSION) {
  throw new Error("SECRET_SESSION must be set.");
}

const app = express();
const projectRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);

app.use(express.static(path.join(projectRoot, "public")));
app.use(
  expressSession({
    cookie: {
      maxAge: 7 * 24 * 60 * 60 * 1000, // ms
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    },
    secret: process.env.SECRET_SESSION,
    resave: false,
    saveUninitialized: false,
    store: new PrismaSessionStore(prisma, {
      checkPeriod: 2 * 60 * 1000, //ms
      dbRecordIdIsSessionId: true,
      dbRecordIdFunction: undefined,
    }),
  }),
);

app.set("view engine", "ejs");
app.set("views", path.join(projectRoot, "src", "views"));
app.use(express.urlencoded({ extended: false }));
app.use(passport.initialize());
app.use(passport.session());
app.use((req, res, next) => {
  req.session.csrfToken ??= randomBytes(32).toString("hex");
  res.locals.currentUser = req.user;
  res.locals.csrfToken = req.session.csrfToken;
  next();
});
app.use("/", indexRouter);
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error?.code === "LIMIT_FILE_SIZE") {
    const limitInMiB = MAX_UPLOAD_SIZE / 1024 / 1024;
    return res
      .status(413)
      .send(`File exceeds the ${limitInMiB} MiB upload limit.`);
  }
  if (error?.code?.startsWith("LIMIT_")) {
    return res.status(400).send("Invalid multipart form data.");
  }
  console.error(error);
  res.status(500).send("An unexpected error occurred.");
});

export default app;
