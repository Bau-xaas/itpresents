import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

declare global {
  var __dbClient: ReturnType<typeof postgres> | undefined;
}

export function dbVorhanden(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

// Ohne DATABASE_URL (lokal, Build) wird ein Platzhalter verwendet; Abfragen
// schlagen dann erst beim Aufruf fehl, nicht schon beim Import.
const client =
  global.__dbClient ??
  postgres(process.env.DATABASE_URL || "postgres://ohne-db@localhost:1/ohne", {
    prepare: false,
    max: Number(process.env.DB_POOL_MAX) || 5,
    connect_timeout: 10,
    idle_timeout: 20,
    max_lifetime: 60 * 30,
  });
if (process.env.NODE_ENV !== "production") global.__dbClient = client;

export const db = drizzle(client, { schema });
