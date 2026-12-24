import type { UserRole } from "./route-access";

/**
 * ============================================================================
 * PUSAT KONFIGURASI IDENTITAS & DOMAIN APLIKASI
 * ============================================================================
 * File ini menyatukan label identitas, nama peran (role), daftar menu navigasi,
 * serta kamus istilah agar Anda sangat mudah memodifikasi aplikasi di masa depan.
 *
 * Contoh: Jika ingin mengubah sistem Sekolah menjadi Portal Kerja / HR:
 * - Ubah `APP_CONFIG.name` & `periodLabel` (misal: "Kuartal Q1 2026")
 * - Ubah `ROLE_CONFIG` (misal: teacher -> "Manajer", student -> "Karyawan")
 * - Sesuaikan label pada `NAVIGATION_GROUPS` di bawah ini.
 * ============================================================================
 */

export const APP_CONFIG = {
  name: "Widyaloka",
  periodLabel: "TA 2026/2027",
  fiscalYearLabel: "Tahun Anggaran 2026",
  dashboardTitle: "Ringkasan Akademik Widyaloka",
  dashboardSubtitle:
    "Pantau statistik warga sekolah, kehadiran mingguan, arus keuangan, dan agenda kegiatan terkini.",
} as const;

export const ROLE_CONFIG: Record<
  UserRole,
  {
    label: string;
    cardTitle: string;
    subtitle: string;
    portalLabel: string;
    badgeClass: string;
    directoryHref?: string;
  }
> = {
  admin: {
    label: "Administrator",
    cardTitle: "Administrator",
    subtitle: "Pengelola sistem",
    portalLabel: "Portal Admin",
    badgeClass: "bg-indigo-50 text-indigo-700 ring-indigo-200/80",
  },
  teacher: {
    label: "Guru",
    cardTitle: "Tenaga Pendidik",
    subtitle: "Guru aktif",
    portalLabel: "Portal Guru",
    badgeClass: "bg-sky-50 text-sky-700 ring-sky-200/80",
    directoryHref: "/list/teachers",
  },
  student: {
    label: "Siswa",
    cardTitle: "Peserta Didik",
    subtitle: "Siswa terdaftar",
    portalLabel: "Portal Siswa",
    badgeClass: "bg-emerald-50 text-emerald-700 ring-emerald-200/80",
    directoryHref: "/list/students",
  },
  parent: {
    label: "Orang Tua",
    cardTitle: "Orang Tua / Wali",
    subtitle: "Wali murid aktif",
    portalLabel: "Portal Orang Tua",
    badgeClass: "bg-amber-50 text-amber-700 ring-amber-200/80",
    directoryHref: "/list/parents",
  },
};

export type NavigationItem = {
  icon: string;
  label: string;
  href: string;
  visible: readonly UserRole[];
};

export type NavigationGroup = {
  title: string;
  items: readonly NavigationItem[];
};

export const NAVIGATION_GROUPS: readonly NavigationGroup[] = [
  {
    title: "MENU UTAMA",
    items: [
      {
        icon: "/home.png",
        label: "Beranda",
        href: "/",
        visible: ["admin", "teacher", "student", "parent"],
      },
      {
        icon: "/teacher.png",
        label: "Guru",
        href: "/list/teachers",
        visible: ["admin", "teacher"],
      },
      {
        icon: "/student.png",
        label: "Siswa",
        href: "/list/students",
        visible: ["admin", "teacher"],
      },
      {
        icon: "/parent.png",
        label: "Orang Tua",
        href: "/list/parents",
        visible: ["admin", "teacher"],
      },
      {
        icon: "/subject.png",
        label: "Mata Pelajaran",
        href: "/list/subjects",
        visible: ["admin"],
      },
      {
        icon: "/class.png",
        label: "Kelas",
        href: "/list/classes",
        visible: ["admin", "teacher"],
      },
      {
        icon: "/lesson.png",
        label: "Jadwal Pelajaran",
        href: "/list/lessons",
        visible: ["admin", "teacher"],
      },
      {
        icon: "/exam.png",
        label: "Ujian",
        href: "/list/exams",
        visible: ["admin", "teacher", "student", "parent"],
      },
      {
        icon: "/assignment.png",
        label: "Tugas",
        href: "/list/assignments",
        visible: ["admin", "teacher", "student", "parent"],
      },
      {
        icon: "/result.png",
        label: "Nilai",
        href: "/list/results",
        visible: ["admin", "teacher", "student", "parent"],
      },
      {
        icon: "/attendance.png",
        label: "Kehadiran",
        href: "/list/attendance",
        visible: ["admin", "teacher", "student", "parent"],
      },
      {
        icon: "/calendar.png",
        label: "Agenda",
        href: "/list/events",
        visible: ["admin", "teacher", "student", "parent"],
      },
      {
        icon: "/message.png",
        label: "Pesan",
        href: "/list/messages",
        visible: ["admin", "teacher", "student", "parent"],
      },
      {
        icon: "/announcement.png",
        label: "Pengumuman",
        href: "/list/announcements",
        visible: ["admin", "teacher", "student", "parent"],
      },
    ],
  },
  {
    title: "LAINNYA",
    items: [
      {
        icon: "/profile.png",
        label: "Profil",
        href: "/profile",
        visible: ["admin", "teacher", "student", "parent"],
      },
      {
        icon: "/setting.png",
        label: "Pengaturan",
        href: "/settings",
        visible: ["admin", "teacher", "student", "parent"],
      },
      {
        icon: "/logout.png",
        label: "Keluar",
        href: "/logout",
        visible: ["admin", "teacher", "student", "parent"],
      },
    ],
  },
];

export const DAY_LABELS: Record<string, string> = {
  MONDAY: "Senin",
  TUESDAY: "Selasa",
  WEDNESDAY: "Rabu",
  THURSDAY: "Kamis",
  FRIDAY: "Jumat",
  Mon: "Senin",
  Tue: "Selasa",
  Wed: "Rabu",
  Thu: "Kamis",
  Fri: "Jumat",
  Sat: "Sabtu",
  Sun: "Minggu",
};
