import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "./schema";

declare global {
  var __db: ReturnType<typeof drizzle<typeof schema>> | undefined;
  var __dbClient: ReturnType<typeof postgres> | undefined;
}

function createDb() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set");
  }

  const client = globalThis.__dbClient ?? postgres(connectionString, { prepare: false });
  const instance = drizzle(client, { schema });

  if (process.env.NODE_ENV !== "production") {
    globalThis.__dbClient = client;
    globalThis.__db = instance;
  }

  return instance;
}

export const db =
  globalThis.__db ??
  new Proxy({} as ReturnType<typeof drizzle<typeof schema>>, {
    get(_target, prop, receiver) {
      const instance = globalThis.__db ?? createDb();
      if (process.env.NODE_ENV !== "production") globalThis.__db = instance;
      const value = Reflect.get(instance as object, prop, receiver);
      return typeof value === "function" ? value.bind(instance) : value;
    },
  });
