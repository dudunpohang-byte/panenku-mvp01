import { Pool, PoolClient } from "pg";
import dotenv from "dotenv";

dotenv.config();

const connectionString = process.env.DATABASE_URL;
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

let pool: Pool | null = null;
let supabaseFallback = false;

if (connectionString) {
  pool = new Pool({ connectionString });
  console.log("✓ Using Supabase Postgres via DATABASE_URL");
} else if (supabaseUrl && supabaseServiceKey) {
  console.warn(
    "⚠️ SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set, but the server uses DATABASE_URL for SQL transactions. Please set DATABASE_URL to your Supabase Postgres connection string.",
  );
} else {
  throw new Error(
    "Database configuration missing. Set DATABASE_URL to your Supabase Postgres connection string.",
  );
}

export { pool };

export async function getClient(): Promise<PoolClient> {
  if (!pool) {
    throw new Error("Database pool is not initialized");
  }
  return await pool.connect();
}

export async function query(text: string, params?: any[]) {
  if (!pool) {
    throw new Error("Database pool is not initialized");
  }
  return pool.query(text, params);
}

export async function withTransaction<T>(
  fn: (client: PoolClient) => Promise<T>,
): Promise<T> {
  const client = await getClient();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries = 3,
): Promise<T> {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error: any) {
      if (error.message === "CONCURRENT_MODIFICATION_RETRY" && i < maxRetries - 1) {
        await new Promise((r) => setTimeout(r, Math.random() * 100));
        continue;
      }
      throw error;
    }
  }
  throw new Error("Max retries exceeded");
}
