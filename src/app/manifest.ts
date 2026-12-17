import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Widyaloka - Sistem Manajemen Sekolah",
    short_name: "Widyaloka",
    description:
      "Widyaloka membantu sekolah mengelola data siswa, guru, orang tua, kelas, jadwal pelajaran, ujian, tugas, nilai, kehadiran, agenda, dan pengumuman dalam satu aplikasi.",
    start_url: "/",
    display: "standalone",
    background_color: "#F7F8FA",
    theme_color: "#18245B",
    lang: "id",
    icons: [
      {
        src: "/widyaloka-icon.png",
        sizes: "1024x1024",
        type: "image/png",
      },
    ],
  };
}
