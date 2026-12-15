import { app } from "./app";
import { config } from "./config";
import { pool } from "./db/pool";
import { ensureFirstAdmin } from "./modules/auth/auth.service";

const server = app.listen(config.port, () => {
  console.log(`API http://localhost:${config.port}`);
  void ensureFirstAdmin().catch((error: unknown) => {
    console.error(error);
  });
});

async function shutdown() {
  server.close();
  await pool.end();
}

process.on("SIGINT", () => {
  void shutdown();
});

process.on("SIGTERM", () => {
  void shutdown();
});
