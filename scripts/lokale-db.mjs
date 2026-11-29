// Lokale Postgres-Datenbank für die Entwicklung (PGlite), ohne Docker.
// Speichert dauerhaft in .lokal-db/ und legt beim ersten Start die
// CRM-Tabellen aus db/001-crm.sql an. Start: npm run db
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import fs from "node:fs";
import path from "node:path";

const ordner = path.resolve(".lokal-db");
const neu = !fs.existsSync(ordner);
const db = await PGlite.create(ordner);
if (neu) {
  await db.exec(fs.readFileSync(path.resolve("db/001-crm.sql"), "utf8"));
  console.log("Tabellen angelegt (db/001-crm.sql).");
}
const port = Number(process.env.LOKAL_DB_PORT ?? 5544);
const server = new PGLiteSocketServer({ db, port, host: "127.0.0.1", maxConnections: 10 });
await server.start();
console.log(`Lokale DB bereit: postgres://postgres@127.0.0.1:${port}/postgres  (Daten in .lokal-db/)`);

for (const sig of ["SIGINT", "SIGTERM"]) {
  process.on(sig, async () => {
    await server.stop();
    await db.close();
    process.exit(0);
  });
}
