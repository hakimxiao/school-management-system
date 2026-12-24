# Panduan Proyek Widyaloka

## Perintah penting
| Perintah | Fungsi |
|---|---|
| `npm run dev` | Jalankan aplikasi |
| `npm run db:push` | Terapkan perubahan `prisma/schema.prisma` ke database |
| `npm run db:seed` | Isi ulang data contoh (menghapus data lama) |
| `npm run db:studio` | Lihat isi database |
| `npx prisma generate` | Buat ulang Prisma Client setelah schema berubah |

## Peta folder
- `prisma/schema.prisma` – model database (Prisma 6 klasik). Ada tabel padanan istilah sekolah → kerja di bagian atas file.
- `prisma/seed.ts` – data contoh.
- `src/lib/prisma.ts` – koneksi database (import: `import prisma from "@/lib/prisma"`).
- `src/lib/app-config.ts` – **pusat label**: nama aplikasi, nama peran, menu sidebar, nama hari.
- `src/lib/actions.ts` – Server Actions tambah/ubah/hapus.
- `src/lib/formValidationSchemas.ts` – validasi form (Zod).
- `src/components/forms/` – form modal; `src/app/(dashboard)/list/*` – halaman daftar.

## Mengubah konteks (mis. sekolah → media kerja)
1. Ubah istilah di `src/lib/app-config.ts` (peran, menu, judul).
2. Ubah nama model/field di `schema.prisma`, lalu `npm run db:push` dan `npx prisma generate`.
3. Sesuaikan `seed.ts`, lalu `npm run db:seed`.
4. Cari teks lama dengan pencarian proyek (mis. "Siswa", "Kelas") pada `src/app` dan `src/components`.
