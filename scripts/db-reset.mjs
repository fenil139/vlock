/**
 * Resets the embedded PGlite database (./data/vlock-db and any corrupt backups).
 * The database is recreated and reseeded automatically on the next app start.
 * Run with: npm run db:reset
 */
import { readdirSync, rmSync, existsSync } from "node:fs";

const dataDir = "./data";
if (!existsSync(dataDir)) {
  console.log("No data directory found — nothing to reset.");
  process.exit(0);
}

let removed = 0;
for (const entry of readdirSync(dataDir)) {
  if (entry.startsWith("vlock-db")) {
    rmSync(`${dataDir}/${entry}`, { recursive: true, force: true });
    console.log(`Removed ${entry}`);
    removed += 1;
  }
}

if (removed === 0) {
  console.log("No embedded database found — nothing to reset.");
} else {
  console.log("Embedded database reset. It will be recreated + reseeded on next start.");
}
