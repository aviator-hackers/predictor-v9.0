// db.js
import pkg from "pg";
const { Pool } = pkg;

// Neon connection string (use env variable)
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

export default pool;
