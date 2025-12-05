import { Pool, neonConfig } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import ws from "ws";
import * as schema from "@shared/schema";

neonConfig.webSocketConstructor = ws;

// function getDatabaseUrl(): string {
//   if (process.env.DATABASE_URL) {
//     return process.env.DATABASE_URL;
//   }

//   const { PGHOST, PGPORT, PGUSER, PGPASSWORD, PGDATABASE } = process.env;
//   if (PGHOST && PGPORT && PGUSER && PGPASSWORD && PGDATABASE) {
//     return `postgresql://${PGUSER}:${PGPASSWORD}@${PGHOST}:${PGPORT}/${PGDATABASE}?sslmode=require`;
//   }

//   throw new Error(
//     "DATABASE_URL must be set. Did you forget to provision a database?",
//   );
// }
const dbUrl =
  "postgresql://neondb_owner:npg_pUtP9gOaQ3To@ep-spring-frost-a8qg8ddh-pooler.eastus2.azure.neon.tech/neondb?sslmode=require&channel_binding=require";
export const pool = new Pool({ connectionString: dbUrl });
export const db = drizzle({ client: pool, schema });

export async function initDatabase() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS blocked_slots (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        vendor_id VARCHAR NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
        date TEXT NOT NULL,
        time TEXT NOT NULL,
        reason TEXT,
        is_recurring BOOLEAN NOT NULL DEFAULT FALSE,
        recurring_day INTEGER,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);
    console.log("Database initialized - blocked_slots table ready");
  } catch (error) {
    console.error("Error initializing database:", error);
  }
}
