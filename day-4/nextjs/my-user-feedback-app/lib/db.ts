import { Pool, Client } from "pg";

const dbConfig = {
  user: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD || "1234",
  host: process.env.DB_HOST || "localhost",
  port: parseInt(process.env.DB_PORT || "5432"),
};

const targetDb = process.env.DB_NAME || "userfeedback";

let initPromise: Promise<void> | null = null;

async function ensureDatabaseAndTables(): Promise<void> {
  if (initPromise) return initPromise;

  initPromise = (async () => {
    // 1. Check if database exists, create if not
    const systemClient = new Client({
      ...dbConfig,
      database: "postgres", // default db that always exists
    });

    try {
      await systemClient.connect();
      const res = await systemClient.query(
        "SELECT 1 FROM pg_database WHERE datname = $1",
        [targetDb]
      );
      if (res.rowCount === 0) {
        console.log(`Database "${targetDb}" does not exist. Creating database...`);
        // Cannot execute CREATE DATABASE in a transaction block or parameterized query, 
        // so direct interpolation is used for the database name (which is safely from env/default config).
        await systemClient.query(`CREATE DATABASE "${targetDb.replace(/"/g, '""')}"`);
        console.log(`Database "${targetDb}" created successfully.`);
      }
    } catch (err) {
      console.error("Error checking/creating database:", err);
    } finally {
      await systemClient.end().catch(() => {});
    }

    // 2. Connect to the target database and ensure tables exist
    const testPool = new Pool({
      ...dbConfig,
      database: targetDb,
    });

    try {
      // Create feedbacks table if not exists
      await testPool.query(`
        CREATE TABLE IF NOT EXISTS feedbacks (
          id SERIAL PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          message TEXT NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
      `);

      // Create comments table if not exists
      await testPool.query(`
        CREATE TABLE IF NOT EXISTS comments (
          id SERIAL PRIMARY KEY,
          text TEXT NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
      `);

      // Create reviews table if not exists
      await testPool.query(`
        CREATE TABLE IF NOT EXISTS reviews (
          id SERIAL PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          email VARCHAR(255) NOT NULL,
          review TEXT NOT NULL,
          rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
      `);
      console.log("Database tables verified/created successfully.");
    } catch (err) {
      console.error("Error creating database tables:", err);
      throw err;
    } finally {
      await testPool.end().catch(() => {});
    }
  })();

  return initPromise;
}

// Global connection pool pointing to target database
const pool = new Pool({
  ...dbConfig,
  database: targetDb,
});

/**
 * Execute a query after ensuring database and tables exist.
 */
export async function query(text: string, params?: any[]) {
  await ensureDatabaseAndTables();
  return pool.query(text, params);
}

export { pool };