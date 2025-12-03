import { Pool, neonConfig } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import ws from "ws";
import * as schema from "@shared/schema";

neonConfig.webSocketConstructor = ws;

// if (!process.env.DATABASE_URL) {
//   throw new Error(
//     "DATABASE_URL must be set. Did you forget to provision a database?",
//   );
// }

//export const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db1 =
  "postgresql://neondb_owner:npg_pUtP9gOaQ3To@ep-spring-frost-a8qg8ddh-pooler.eastus2.azure.neon.tech/neondb?sslmode=require&channel_binding=require";
export const pool = new Pool({ connectionString: db1 });
export const db = drizzle({ client: pool, schema });
