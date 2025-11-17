// Menggunakan pola singleton untuk Prisma Client di Next.js (versi TypeScript)
// Ini mencegah pembuatan koneksi baru setiap kali ada hot reload.

import { PrismaClient } from '@prisma/client';

// Tambahkan 'prisma' ke globalThis type
const globalForPrisma = globalThis as typeof globalThis & {
  prisma?: PrismaClient;
};

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: ['query'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export default prisma;