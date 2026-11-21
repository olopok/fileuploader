import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import indexRouter from "./routes/index.js";

const app = express();
const projectRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);

app.set("view engine", "ejs");
app.set("views", path.join(projectRoot, "src", "views"));
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(projectRoot, "public")));
// app.use("newUser", indexRouter);
app.use("/", indexRouter);

export default app;
