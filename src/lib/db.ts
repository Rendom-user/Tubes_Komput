import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalDatabase = globalThis as unknown as { tapinPrisma?: PrismaClient };
function makeClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL belum dikonfigurasi.");
  return new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
}
export const db = globalDatabase.tapinPrisma ?? makeClient();
if (process.env.NODE_ENV !== "production") globalDatabase.tapinPrisma = db;
