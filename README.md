# Widyaloka — Sistem Manajemen Sekolah

Widyaloka adalah aplikasi web manajemen sekolah berbahasa Indonesia yang membantu pengelolaan data siswa, guru, orang tua, kelas, mata pelajaran, jadwal pelajaran, ujian, tugas, nilai, kehadiran, agenda, dan pengumuman dalam satu platform terintegrasi berbasis peran (`admin`, `teacher`, `student`, dan `parent`).

## Teknologi Utama

- **Framework:** Next.js (App Router), React, TypeScript
- **Styling:** Tailwind CSS
- **Autentikasi:** Clerk (`@clerk/nextjs`)
- **Database & ORM:** PostgreSQL dengan Prisma ORM 8 (`@prisma/orm-postgres`)

## Persiapan Awal

1. Salin file contoh environment:

   ```bash
   cp .env.example .env
   ```

2. Isi `DATABASE_URL`, `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, dan `CLERK_SECRET_KEY` pada file `.env`.
3. Pasang dependensi:

   ```bash
   npm install
   ```

4. Isi data awal database (opsional untuk pengembangan):

   ```bash
   npm run db:seed
   ```

5. Jalankan server pengembangan:

   ```bash
   npm run dev
   ```

## Perintah yang Tersedia

- `npm run dev` — Menjalankan server pengembangan Next.js
- `npm run build` — Membangun aplikasi untuk produksi
- `npm run start` — Menjalankan hasil build produksi
- `npm run lint` — Menjalankan pemeriksaan ESLint
- `npm run contract:emit` — Menghasilkan ulang kontrak Prisma (`prisma/contract.json` & `prisma/contract.d.ts`)
- `npm run db:studio` — Membuka Prisma Studio
- `npm run db:seed` — Mengisi ulang data contoh ke database
