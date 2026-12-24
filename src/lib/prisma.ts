import { PrismaClient } from "@prisma/client";

/**
 * Inisialisasi PrismaClient dengan pola Singleton.
 *
 * Mengapa diperlukan di Next.js?
 * Saat mode pengembangan (`next dev`), Hot Module Replacement (HMR) akan memuat ulang
 * modul berkali-kali. Menyimpan instance Prisma di `globalThis` mencegah pembuatan
 * koneksi database baru secara berulang hingga batas koneksi PostgreSQL habis.
 */
const prismaClientSingleton = () => {
  return new PrismaClient();
};

declare const globalThis: {
  prismaGlobal: ReturnType<typeof prismaClientSingleton>;
} & typeof global;

const prisma = globalThis.prismaGlobal ?? prismaClientSingleton();

export default prisma;

if (process.env.NODE_ENV !== "production") {
  globalThis.prismaGlobal = prisma;
}
