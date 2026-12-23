const path = require("node:path");
const fs = require("node:fs/promises");

require("dotenv").config({
    path: path.resolve(__dirname, "../.env")
});

const pool = require("./db");

async function initializeDatabase() {
    try {
        const schemaPath = path.resolve(
            __dirname,
            "../../database/schema.sql"
        );

        const schema = await fs.readFile(schemaPath, "utf8");

        await pool.query(schema);

        console.log("Database initialized successfully!");
        console.log("Tasks table is ready.");

    } catch (error) {
        console.error("Database initialization failed:", error.message);
        process.exitCode = 1;

    } finally {
        await pool.end();
    }
}

initializeDatabase();