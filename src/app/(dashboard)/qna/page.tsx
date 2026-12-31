import Link from "next/link";
import { requireRouteAccess } from "@/lib/auth/require-route-access";

const guideSections = [
  {
    title: "Urutan menyiapkan data",
    items: [
      {
        question: "Apa yang perlu dibuat sebelum menambah siswa?",
        answer:
          "Pastikan data orang tua/wali, tingkat kelas, dan rombongan kelas sudah tersedia. Di form siswa, wali bisa dicari dengan nama, ID, username, email, atau nomor telepon.",
      },
      {
        question: "Bagaimana urutan menyiapkan jadwal pelajaran?",
        answer:
          "Siapkan mata pelajaran, kelas, dan akun guru lebih dahulu. Lalu pilih ketiganya saat membuat jadwal pelajaran.",
      },
      {
        question: "Apa yang dibutuhkan untuk ujian, tugas, dan kehadiran?",
        answer:
          "Siapkan data siswa dan jadwal pelajaran lebih dahulu. Ujian, tugas, dan pencatatan kehadiran mengacu pada jadwal tersebut.",
      },
    ],
  },
  {
    title: "Tips pengisian form",
    items: [
      {
        question: "Bagaimana cara mencari pilihan di form?",
        answer:
          "Klik kolom pilihan lalu ketik beberapa huruf. Hasil yang cocok akan muncul. Pilih hasil dengan klik, atau tekan Enter untuk memilih hasil pertama.",
      },
      {
        question: "Foto profil wajib diunggah?",
        answer:
          "Tidak. Jika belum mengunggah foto, portal memakai avatar bawaan sesuai kategori profil dan jenis kelamin yang tersedia.",
      },
      {
        question: "Apa yang perlu diperhatikan saat membuat akun?",
        answer:
          "Gunakan username yang unik. Kata sandi akun baru minimal 8 karakter. Saat mengubah akun, kosongkan kolom kata sandi jika tidak ingin menggantinya.",
      },
      {
        question: "Kapan agenda atau pengumuman ditujukan ke semua kelas?",
        answer:
          "Biarkan pilihan kelas kosong. Pilih kelas tertentu jika informasinya hanya untuk satu kelas.",
      },
    ],
  },
];

export default async function QnaPage() {
  const { role } = await requireRouteAccess("/qna");

  return (
    <main className="mx-auto w-full max-w-5xl p-4 sm:p-6 lg:p-8">
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <header className="border-b border-slate-100 bg-gradient-to-br from-indigo-50/90 via-white to-sky-50/70 px-5 py-5 sm:px-7 sm:py-6">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-indigo-500">
            Bantuan portal
          </p>
          <div className="mt-1 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                Tanya jawab &amp; panduan
              </h1>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-500">
                Urutan kerja dan hal penting untuk membantu pengisian data portal sekolah.
              </p>
            </div>
            <Link
              href={`/${role}`}
              className="inline-flex h-9 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 shadow-2xs transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40"
            >
              <span aria-hidden="true">←</span>
              Kembali ke dashboard
            </Link>
          </div>
        </header>

        <div className="space-y-7 p-5 sm:p-7">
          {guideSections.map((section, sectionIndex) => (
            <section key={section.title} aria-labelledby={`qna-section-${sectionIndex}`}>
              <h2
                id={`qna-section-${sectionIndex}`}
                className="mb-3 text-sm font-bold text-slate-800"
              >
                {section.title}
              </h2>
              <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                {section.items.map((item, index) => (
                  <article
                    key={item.question}
                    className="flex gap-3 rounded-xl border border-slate-200/80 bg-white p-4 transition-colors hover:border-indigo-200 hover:bg-indigo-50/20"
                  >
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-[11px] font-bold text-indigo-600 ring-1 ring-indigo-100">
                      {index + 1}
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-slate-800">
                        {item.question}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                        {item.answer}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      </section>
    </main>
  );
}
