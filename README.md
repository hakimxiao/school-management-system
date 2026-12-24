# Widyaloka — Sistem Manajemen Sekolah

Widyaloka adalah aplikasi web manajemen sekolah berbahasa Indonesia yang membantu pengelolaan data siswa, guru, orang tua, kelas, mata pelajaran, jadwal pelajaran, ujian, tugas, nilai, kehadiran, agenda, dan pengumuman dalam satu platform terintegrasi berbasis peran (`admin`, `teacher`, `student`, dan `parent`).

## Teknologi Utama

- **Framework:** Next.js (App Router), React, TypeScript
- **Styling:** Tailwind CSS
- **Autentikasi:** Clerk (`@clerk/nextjs`)
- **Database & ORM:** PostgreSQL dengan Prisma ORM 6 (`@prisma/client`, skema di `prisma/schema.prisma`)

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

4. Isi data contoh database (opsional, hanya untuk database pengembangan):

   ```bash
   npm run db:seed
   ```

   **Perhatian:** perintah ini mengosongkan seluruh tabel aplikasi sebelum membuat ulang data contoh. Jangan jalankan terhadap database yang berisi data yang ingin dipertahankan.

5. Jalankan server pengembangan:

   ```bash
   npm run dev
   ```

## Perintah yang Tersedia

- `npm run dev` — Menjalankan server pengembangan Next.js
- `npm run build` — Membangun aplikasi untuk produksi
- `npm run start` — Menjalankan hasil build produksi
- `npm run lint` — Menjalankan pemeriksaan ESLint
- `npm run db:push` — Menerapkan perubahan `schema.prisma` ke database
- `npm run db:studio` — Membuka Prisma Studio
- `npm run db:seed` — Menghapus seluruh data aplikasi lalu membuat ulang data contoh; gunakan hanya pada database pengembangan
