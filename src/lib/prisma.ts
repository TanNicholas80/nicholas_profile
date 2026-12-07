import "server-only";
import dns from "node:dns";
import { PrismaClient } from "@prisma/client";

// Prefer IPv4 on networks with NAT64/broken IPv6 (prevents 5-10s stalls on Supabase & Google Fonts)
dns.setDefaultResultOrder("ipv4first");

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
