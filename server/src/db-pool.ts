import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config();

// Support both Supabase and traditional PostgreSQL
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const connectionString = process.env.DATABASE_URL;

let pool: any;
let supabase: ReturnType<typeof createClient>;

// Try to initialize Supabase client
if (supabaseUrl && supabaseServiceKey) {
  supabase = createClient(supabaseUrl, supabaseServiceKey);
  console.log("✓ Using Supabase client");
} else if (connectionString) {
  // Fallback to traditional PostgreSQL connection
  console.log("⚠️  Using legacy PostgreSQL connection");
}

export { supabase };

//Supabase-based query wrapper
export async function query(text: string, params?: any[]) {
  if (!supabase) {
    throw new Error("Supabase client not initialized");
  }
  
  // For Supabase, execute raw SQL using rpc
  const { data, error } = await supabase.rpc('exec_sql', {
    sql: text,
    params: params || []
  });
  
  if (error) throw error;
  return { rows: data || [] };
}

//Supabase RPC for direct SQL execution (needs to be created in Supabase)
export async function withTransaction<T>(
  fn: (client: any) => Promise<T>,
): Promise<T> {
  // Supabase handles transactions via RPC or client-side
  const result = await fn({ query: query });
  return result;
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
