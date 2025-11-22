import Database from "better-sqlite3";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { existsSync, mkdirSync } from "fs";
import { config } from "./env.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const dbPath = join(process.cwd(), config.dbPath);
const dbDir = dirname(dbPath);

// Ensure database directory exists
if (!existsSync(dbDir)) {
  mkdirSync(dbDir, { recursive: true });
}
// Initialize database with better-sqlite3 (synchronous, faster)
const db = new Database(dbPath, {
  verbose: config.nodeEnv === "development" ? console.log : null,
});

// Enable foreign keys
db.pragma("foreign_keys = ON");

// Set WAL mode for better performance
db.pragma("journal_mode = WAL");

console.log("✅ Connected to SQLite database");

export default db;
