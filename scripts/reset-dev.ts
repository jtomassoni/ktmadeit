import { config } from "dotenv";
config({ path: ".env.local" });
import postgres from "postgres";

async function reset() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Refusing to reset production");
  }
  const sql = postgres(process.env.DATABASE_URL!);
  await sql`DROP SCHEMA public CASCADE`;
  await sql`CREATE SCHEMA public`;
  await sql.end();
  console.log("Local database cleared. Run pnpm db:push && pnpm db:seed");
}

reset().catch((error) => {
  console.error(error);
  process.exit(1);
});
