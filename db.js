import pkg from "pg";
const { Pool } = pkg;

const pool = new Pool({
  user: "postgres",       // ← replace with your PG username
  host: "localhost",
  database: "hospital",   // ← replace with your DB name
  password: "Yurax*11",      // ← replace your password
  port: 5432,
});

export default pool;