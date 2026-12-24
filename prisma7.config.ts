import "dotenv/config";
import { defineConfig, env } from "prisma/config";

const databaseUrl = new URL(env("DATABASE_URL"));
databaseUrl.protocol = "mysql:";
if (process.env.DATABASE_USER) databaseUrl.username = process.env.DATABASE_USER;
if (process.env.DATABASE_PASSWORD) databaseUrl.password = process.env.DATABASE_PASSWORD;

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: databaseUrl.toString() },
});
