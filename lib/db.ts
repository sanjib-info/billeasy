import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "@/generated/prisma/client";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("DATABASE_URL is not set");
const parsedUrl = new URL(databaseUrl);
const databaseCa = process.env.DATABASE_SSL_CA?.replace(/\\n/g, "\n");

function createPrismaClient() {
  const adapter = new PrismaMariaDb({
    host: parsedUrl.hostname,
    port: Number(parsedUrl.port || "3306"),
    user: process.env.DATABASE_USER || decodeURIComponent(parsedUrl.username),
    password: process.env.DATABASE_PASSWORD || decodeURIComponent(parsedUrl.password),
    database: parsedUrl.pathname.replace(/^\//, ""),
    connectionLimit: 5,
    ssl: process.env.DATABASE_SSL === "true"
      ? { rejectUnauthorized: true, ...(databaseCa ? { ca: databaseCa } : {}) }
      : undefined,
  });
  return new PrismaClient({ adapter });
}

const globalForPrisma = globalThis as typeof globalThis & {
  billEasyPrisma?: PrismaClient;
  billEasyPrismaClass?: typeof PrismaClient;
};

// Keep one pool during development, but replace it when Prisma regenerates its client.
const existingClient = globalForPrisma.billEasyPrisma;
const canReuseClient = globalForPrisma.billEasyPrismaClass === PrismaClient;
if (existingClient && !canReuseClient) void existingClient.$disconnect();
export const db = existingClient && canReuseClient ? existingClient : createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.billEasyPrisma = db;
  globalForPrisma.billEasyPrismaClass = PrismaClient;
}
