import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "@shared/schema";

const { Pool } = pg;

const dbUrl = "postgresql://neondb_owner:npg_pUtP9gOaQ3To@ep-spring-frost-a8qg8ddh-pooler.eastus2.azure.neon.tech/neondb?sslmode=require&channel_binding=require";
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
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'vendors' AND column_name = 'latitude') THEN
          ALTER TABLE vendors ADD COLUMN latitude TEXT;
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'vendors' AND column_name = 'longitude') THEN
          ALTER TABLE vendors ADD COLUMN longitude TEXT;
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'vendors' AND column_name = 'owner_name') THEN
          ALTER TABLE vendors ADD COLUMN owner_name TEXT;
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'vendors' AND column_name = 'owner_mobile') THEN
          ALTER TABLE vendors ADD COLUMN owner_mobile TEXT;
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'vendors' AND column_name = 'mobile_verified') THEN
          ALTER TABLE vendors ADD COLUMN mobile_verified BOOLEAN NOT NULL DEFAULT FALSE;
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'vendors' AND column_name = 'gstin') THEN
          ALTER TABLE vendors ADD COLUMN gstin TEXT;
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'vendors' AND column_name = 'area') THEN
          ALTER TABLE vendors ADD COLUMN area TEXT;
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'vendors' AND column_name = 'pincode') THEN
          ALTER TABLE vendors ADD COLUMN pincode TEXT;
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'vendors' AND column_name = 'photos') THEN
          ALTER TABLE vendors ADD COLUMN photos TEXT[];
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'vendors' AND column_name = 'license') THEN
          ALTER TABLE vendors ADD COLUMN license TEXT;
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'vendors' AND column_name = 'weekly_off') THEN
          ALTER TABLE vendors ADD COLUMN weekly_off TEXT;
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'vendors' AND column_name = 'offers_home_service') THEN
          ALTER TABLE vendors ADD COLUMN offers_home_service BOOLEAN NOT NULL DEFAULT FALSE;
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'vendors' AND column_name = 'home_service_charge') THEN
          ALTER TABLE vendors ADD COLUMN home_service_charge INTEGER;
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'vendors' AND column_name = 'home_service_radius') THEN
          ALTER TABLE vendors ADD COLUMN home_service_radius INTEGER;
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'vendors' AND column_name = 'upi_id') THEN
          ALTER TABLE vendors ADD COLUMN upi_id TEXT;
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'vendors' AND column_name = 'bank_account') THEN
          ALTER TABLE vendors ADD COLUMN bank_account TEXT;
        END IF;
      END $$;
    `);
    console.log("Database schema updated - new columns added");
  } catch (error) {
    console.error("Error initializing database:", error);
  }
}
