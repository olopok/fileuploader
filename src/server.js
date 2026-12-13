import "dotenv/config";
import app from "./app.js";
import { cleanupPendingFileDeletions } from "./services/fileCleanup.js";

const port = Number(process.env.PORT ?? 3000);

try {
  await cleanupPendingFileDeletions();
} catch (error) {
  console.error("Could not clean up pending uploaded files:", error);
}

const cleanupRetry = setInterval(() => {
  cleanupPendingFileDeletions().catch((error) => {
    console.error("Could not clean up pending uploaded files:", error);
  });
}, 60_000);
cleanupRetry.unref();

app.listen(port, () => {
  console.log(`File uploader app listening on http://localhost:${port}`);
});
