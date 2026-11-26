import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not set");
}

declare global {
  var __db: ReturnType<typeof drizzle<typeof schema>> | undefined;
}

const client = postgres(connectionString, { prepare: false });

export const db = globalThis.__db ?? drizzle(client, { schema });

if (process.env.NODE_ENV !== "production") {
  globalThis.__db = db;
}
