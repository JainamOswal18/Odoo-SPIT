import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import db from "../config/database.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export const initializeDatabase = () => {
    try {
        const schemaPath = join(__dirname, "schema.sql");
        const schema = readFileSync(schemaPath, "utf8");

        // Execute schema in a transaction
        db.exec(schema);

        // Insert default warehouse and location if not exists
        const insertWarehouse = db.prepare(`
        INSERT OR IGNORE INTO warehouses (id, name, short_code, address)
        VALUES (?, ?, ?, ?)
        `);
        insertWarehouse.run(1, "Main Warehouse", "WH", "Default Location");

        const insertLocation = db.prepare(`
        INSERT OR IGNORE INTO locations (id, warehouse_id, name)
        VALUES (?, ?, ?)
        `);
        insertLocation.run(1, 1, "Stock1");

        console.log("✅ Database initialized successfully");
    } catch (error) {
        console.error("❌ Database initialization error:", error);
        throw error;
    }
};
