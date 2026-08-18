// hot-reloading (HMR) re-executes files on every save. Re-instantiating new PrismaClient() repeatedly can exhaust database connection pools.
// To solve this, src/db.ts sets up a global singleton:

import { PrismaClient } from "@prisma/client";

//👉 Do not requrire adapter for connectind to mongo Db => we are using prisma6 bec prisma7 have not give options to use mongoDb db till yet
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export default prisma;