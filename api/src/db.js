
const { Pool } = require("pg");

// Use Neon when DATABASE_URL is provided.
// Otherwise, connect to the local PostgreSQL container.
const poolConfig = process.env.DATABASE_URL
    ? {
        connectionString: process.env.DATABASE_URL
    }
    : {
        host: process.env.PGHOST || "localhost",
        port: Number(process.env.PGPORT || 5432),
        user: process.env.PGUSER,
        password: process.env.PGPASSWORD,
        database: process.env.PGDATABASE
    };

const pool = new Pool(poolConfig);

module.exports = pool;
