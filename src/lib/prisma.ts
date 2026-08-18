import { PrismaClient } from "@prisma/client";

// Padrão singleton recomendado pela Prisma para Next.js — evita esgotar o
// pool de conexões durante hot reload em desenvolvimento.
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
