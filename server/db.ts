import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "@shared/schema";

const { Pool } = pg;

function getDatabaseUrl(): string {
  console.log("Checking for DATABASE_URL:", process.env.DATABASE_URL ? "found" : "not found");
  console.log("Checking for PGHOST:", process.env.PGHOST ? "found" : "not found");
  
//   if (process.env.DATABASE_URL) {
//     return process.env.DATABASE_URL;
//   }

//   const { PGHOST, PGPORT, PGUSER, PGPASSWORD, PGDATABASE } = process.env;
//   if (PGHOST && PGPORT && PGUSER && PGPASSWORD && PGDATABASE) {
//     return `postgresql://${PGUSER}:${PGPASSWORD}@${PGHOST}:${PGPORT}/${PGDATABASE}?sslmode=require`;
//   }

//   console.error("Available env vars:", Object.keys(process.env).filter(k => k.includes("PG") || k.includes("DATABASE")).join(", "));
//   throw new Error(
//     "DATABASE_URL must be set. Did you forget to provision a database? Check the Secrets tab in Replit."
//   );
// }
const dburl="postgresql://neondb_owner:npg_pUtP9gOaQ3To@ep-spring-frost-a8qg8ddh-pooler.eastus2.azure.neon.tech/neondb?sslmode=require&channel_binding=require"
const dbUrl = dburl();
export const pool = new Pool({ connectionString: dbUrl });
export const db = drizzle(pool, { schema });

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
    
    await pool.query(`
      DO $$ 
      BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'service_type') THEN
          CREATE TYPE service_type AS ENUM ('home', 'instore', 'both');
        END IF;
        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'service_location') THEN
          CREATE TYPE service_location AS ENUM ('home', 'instore');
        END IF;
      END $$;
    `);
    
    await pool.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'vendors' AND column_name = 'opening_hour') THEN
          ALTER TABLE vendors ADD COLUMN opening_hour TEXT NOT NULL DEFAULT '08:00';
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'vendors' AND column_name = 'closing_hour') THEN
          ALTER TABLE vendors ADD COLUMN closing_hour TEXT NOT NULL DEFAULT '23:00';
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'services' AND column_name = 'service_type') THEN
          ALTER TABLE services ADD COLUMN service_type service_type NOT NULL DEFAULT 'instore';
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'bookings' AND column_name = 'service_location') THEN
          ALTER TABLE bookings ADD COLUMN service_location service_location NOT NULL DEFAULT 'instore';
        END IF;
      END $$;
    `);
    console.log("Database schema updated - new columns added");
  } catch (error) {
    console.error("Error initializing database:", error);
  }
}
