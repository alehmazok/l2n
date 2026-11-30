/**
 * CLI: export a character to a JSON file and import it into an account, on
 * this server or another one. See src/transfer.ts and README, "Moving characters".
 *
 *   pnpm --filter @l2n/server character export <Name> [file]
 *   pnpm --filter @l2n/server character import <file> --account <email> [--name <Name>]
 */
import { loadConfig } from "./config.js";
import { createPool } from "./db.js";
import { PgStore } from "./store/index.js";
import { runCharacterCli } from "./transfer.js";

// pnpm runs scripts inside packages/server; read and write files where the command was typed.
if (process.env.INIT_CWD) process.chdir(process.env.INIT_CWD);

const { databaseUrl } = loadConfig();
if (!databaseUrl) {
  console.error("DATABASE_URL is not set. Copy .env.example to .env.");
  process.exit(1);
}

const pool = createPool(databaseUrl);
try {
  process.exitCode = await runCharacterCli(process.argv.slice(2), {
    store: new PgStore(pool),
    out: (t) => process.stdout.write(t),
    err: (t) => console.error(t),
  });
} finally {
  await pool.end();
}
