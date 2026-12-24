import { Day, PrismaClient, UserSex } from "@prisma/client";

const prisma = new PrismaClient();

// ============================================================================
// DATA CONTOH (SEED) — WIDYALOKA SCHOOL MANAGEMENT
// ============================================================================

const days: Day[] = [
  Day.MONDAY,
  Day.TUESDAY,
  Day.WEDNESDAY,
  Day.THURSDAY,
  Day.FRIDAY,
];

const subjects = [
  "Matematika",
  "Ilmu Pengetahuan Alam",
  "Bahasa Inggris",
  "Sejarah",
  "Geografi",
  "Fisika",
  "Kimia",
  "Biologi",
  "Informatika",
  "Seni Budaya",
] as const;

const teacherData = [
  { name: "Siti", surname: "Rahmawati" },
  { name: "Ahmad", surname: "Fauzan" },
  { name: "Dewi", surname: "Lestari" },
  { name: "Budi", surname: "Santoso" },
  { name: "Nur", surname: "Aisyah" },
  { name: "Rudi", surname: "Hartono" },
  { name: "Fitri", surname: "Handayani" },
  { name: "Dedi", surname: "Kurniawan" },
  { name: "Rina", surname: "Marlina" },
  { name: "Agus", surname: "Setiawan" },
  { name: "Yuliana", surname: "Putri" },
  { name: "Hendra", surname: "Saputra" },
  { name: "Sri", surname: "Wahyuni" },
  { name: "Fajar", surname: "Pratama" },
  { name: "Nita", surname: "Puspitasari" },
];

const parentData = [
  { name: "Nurhayati", surname: "Sari" },
  { name: "Mulyadi", surname: "Santoso" },
  { name: "Rina", surname: "Marlina" },
  { name: "Hendra", surname: "Wijaya" },
  { name: "Sri", surname: "Wahyuni" },
  { name: "Eko", surname: "Prasetyo" },
  { name: "Yuni", surname: "Astuti" },
  { name: "Dedi", surname: "Kurniawan" },
  { name: "Fitri", surname: "Handayani" },
  { name: "Agus", surname: "Setiawan" },
  { name: "Ratna", surname: "Puspita" },
  { name: "Bambang", surname: "Saputra" },
  { name: "Lilis", surname: "Suryani" },
  { name: "Irwan", surname: "Firmansyah" },
  { name: "Nurlaila", surname: "Hidayat" },
  { name: "Taufik", surname: "Ramadhan" },
  { name: "Desi", surname: "Anggraini" },
  { name: "Ridwan", surname: "Hakim" },
  { name: "Wulan", surname: "Permata" },
  { name: "Joko", surname: "Susanto" },
  { name: "Melati", surname: "Putri" },
  { name: "Arman", surname: "Maulana" },
  { name: "Siti", surname: "Aisyah" },
  { name: "Rudi", surname: "Hartono" },
  { name: "Yuliana", surname: "Lestari" },
];

const studentData = [
  { name: "Aulia", surname: "Safitri" },
  { name: "Rizky", surname: "Ramadhan" },
  { name: "Nabila", surname: "Putri" },
  { name: "Muhammad", surname: "Arkan" },
  { name: "Zahra", surname: "Azzahra" },
  { name: "Farhan", surname: "Akbar" },
  { name: "Salsabila", surname: "Nanda" },
  { name: "Aditya", surname: "Pratama" },
  { name: "Kayla", surname: "Maharani" },
  { name: "Fikri", surname: "Hidayat" },
  { name: "Anindya", surname: "Permata" },
  { name: "Dimas", surname: "Saputra" },
  { name: "Raisa", surname: "Amelia" },
  { name: "Ilham", surname: "Maulana" },
  { name: "Citra", surname: "Lestari" },
  { name: "Bagas", surname: "Firmansyah" },
  { name: "Syifa", surname: "Nurhaliza" },
  { name: "Alif", surname: "Rahman" },
  { name: "Tiara", surname: "Anjani" },
  { name: "Rafi", surname: "Kurniawan" },
  { name: "Hana", surname: "Aprilia" },
  { name: "Galih", surname: "Prakoso" },
  { name: "Amira", surname: "Khairunnisa" },
  { name: "Reza", surname: "Pahlevi" },
  { name: "Putri", surname: "Wulandari" },
  { name: "Yoga", surname: "Pratama" },
  { name: "Najwa", surname: "Aulia" },
  { name: "Kevin", surname: "Setiawan" },
  { name: "Intan", surname: "Puspita" },
  { name: "Zidan", surname: "Alfarizi" },
  { name: "Laila", surname: "Fitria" },
  { name: "Arya", surname: "Nugraha" },
  { name: "Dinda", surname: "Oktaviani" },
  { name: "Rendra", surname: "Saputra" },
  { name: "Vania", surname: "Oktavia" },
  { name: "Hafiz", surname: "Firmansyah" },
  { name: "Salma", surname: "Nurfadila" },
  { name: "Bima", surname: "Aditya" },
  { name: "Rania", surname: "Safira" },
  { name: "Aldi", surname: "Pratama" },
  { name: "Mutiara", surname: "Salsabila" },
  { name: "Naufal", surname: "Hakim" },
  { name: "Yasmin", surname: "Zahra" },
  { name: "Ardiansyah", surname: "Putra" },
  { name: "Fathia", surname: "Rahma" },
  { name: "Gilang", surname: "Ramadhan" },
  { name: "Nadia", surname: "Kurniasih" },
  { name: "Rangga", surname: "Wijaya" },
  { name: "Nadira", surname: "Putri" },
  { name: "Daffa", surname: "Alamsyah" },
];

const addresses = [
  "Kecamatan Ilir Timur I, Kota Palembang, Sumatera Selatan",
  "Kecamatan Ilir Timur II, Kota Palembang, Sumatera Selatan",
  "Kecamatan Ilir Timur III, Kota Palembang, Sumatera Selatan",
  "Kecamatan Ilir Barat I, Kota Palembang, Sumatera Selatan",
  "Kecamatan Ilir Barat II, Kota Palembang, Sumatera Selatan",
  "Kecamatan Seberang Ulu I, Kota Palembang, Sumatera Selatan",
  "Kecamatan Seberang Ulu II, Kota Palembang, Sumatera Selatan",
  "Kecamatan Sukarami, Kota Palembang, Sumatera Selatan",
  "Kecamatan Sako, Kota Palembang, Sumatera Selatan",
  "Kecamatan Kalidoni, Kota Palembang, Sumatera Selatan",
  "Kecamatan Kemuning, Kota Palembang, Sumatera Selatan",
  "Kecamatan Bukit Kecil, Kota Palembang, Sumatera Selatan",
  "Kecamatan Gandus, Kota Palembang, Sumatera Selatan",
  "Kecamatan Kertapati, Kota Palembang, Sumatera Selatan",
  "Kecamatan Plaju, Kota Palembang, Sumatera Selatan",
  "Kecamatan Alang-Alang Lebar, Kota Palembang, Sumatera Selatan",
  "Kecamatan Sematang Borang, Kota Palembang, Sumatera Selatan",
  "Kecamatan Jakabaring, Kota Palembang, Sumatera Selatan",
];

const bloodTypes = ["A+", "A-", "B+", "B-", "AB+", "O+", "O-"] as const;

const eventData = [
  {
    title: "Upacara Peringatan Hari Pendidikan Nasional",
    description:
      "Pelaksanaan upacara bersama untuk memperingati Hari Pendidikan Nasional dan meningkatkan semangat belajar peserta didik.",
  },
  {
    title: "Pekan Literasi Sekolah",
    description:
      "Kegiatan membaca buku, bercerita, dan presentasi untuk meningkatkan kemampuan literasi siswa.",
  },
  {
    title: "Kegiatan Kebersihan Lingkungan Sekolah",
    description:
      "Kegiatan membersihkan ruang kelas dan lingkungan sekolah untuk membentuk kebiasaan hidup bersih dan sehat.",
  },
  {
    title: "Pemeriksaan Kesehatan Siswa",
    description:
      "Pemeriksaan kesehatan dasar peserta didik melalui kegiatan sekolah bersama petugas kesehatan.",
  },
  {
    title: "Pentas Seni dan Kreativitas Siswa",
    description:
      "Kegiatan menampilkan karya seni, kreativitas, dan bakat peserta didik di lingkungan sekolah.",
  },
];

const announcementData = [
  {
    title: "Informasi Jadwal Penilaian Harian",
    description:
      "Peserta didik diharapkan mempersiapkan diri untuk mengikuti penilaian harian sesuai jadwal mata pelajaran masing-masing.",
  },
  {
    title: "Pengumpulan Tugas Pembelajaran",
    description:
      "Seluruh tugas pembelajaran dikumpulkan sesuai batas waktu yang telah ditentukan oleh guru mata pelajaran.",
  },
  {
    title: "Pengingat Perlengkapan Belajar",
    description:
      "Siswa diminta membawa buku pelajaran dan perlengkapan belajar sesuai jadwal kegiatan pembelajaran.",
  },
  {
    title: "Informasi Kegiatan Literasi",
    description:
      "Siswa diminta membawa bahan bacaan untuk mendukung kegiatan literasi sekolah.",
  },
  {
    title: "Pemberitahuan Kegiatan Kebersihan",
    description:
      "Seluruh siswa diharapkan mengikuti kegiatan kebersihan kelas sesuai pembagian tugas masing-masing.",
  },
];

// ============================================================================
// HELPER TANGGAL & WAKTU
// ============================================================================

const createDateWithOffset = (
  dayOffset: number,
  hours: number,
  minutes = 0,
): Date => {
  const date = new Date();
  date.setDate(date.getDate() + dayOffset);
  date.setHours(hours, minutes, 0, 0);
  return date;
};

const getCurrentWeekMonday = (): Date => {
  const today = new Date();
  const daysSinceMonday = (today.getDay() + 6) % 7;
  const monday = new Date(today);
  monday.setDate(today.getDate() - daysSinceMonday);
  monday.setHours(8, 0, 0, 0);
  return monday;
};

const lessonTimeSlots = [
  { startHour: 7, startMinute: 30, endHour: 9, endMinute: 0 },
  { startHour: 9, startMinute: 15, endHour: 10, endMinute: 45 },
  { startHour: 11, startMinute: 0, endHour: 12, endMinute: 30 },
  { startHour: 13, startMinute: 30, endHour: 15, endMinute: 0 },
] as const;

// ============================================================================
// PROSES SEEDING UTAMA
// ============================================================================

async function main() {
  console.log("Memulai proses reset dan pengisian data awal (seeding)...");

  // Bersihkan tabel dan mulai ulang urutan ID serial dari 1
  await prisma.$executeRawUnsafe(
    `TRUNCATE TABLE "Result", "Attendance", "Exam", "Assignment", "Lesson", "Event", "Announcement", "_SubjectToTeacher", "Student", "Parent", "Class", "Teacher", "Subject", "Grade", "Admin" RESTART IDENTITY CASCADE`,
  );

  // 1. ADMIN
  await prisma.admin.createMany({
    data: [
      { id: "admin1", username: "admin1" },
      { id: "admin2", username: "admin2" },
    ],
  });

  // 2. GRADE (Tingkat 1 s/d 6)
  for (let i = 1; i <= 6; i++) {
    await prisma.grade.create({
      data: { level: i },
    });
  }

  // 3. SUBJECT (10 Mata Pelajaran)
  for (const name of subjects) {
    await prisma.subject.create({
      data: { name },
    });
  }

  // 4. TEACHER (15 Guru + 1 Akun Guru Pengujian Clerk)
  for (let i = 1; i <= 15; i++) {
    const teacher = teacherData[i - 1]!;

    await prisma.teacher.create({
      data: {
        id: `teacher${i}`,
        username: `guru${i}`,
        name: teacher.name,
        surname: teacher.surname,
        email: `guru${i}@example.com`,
        phone: `0812-0001-${String(i).padStart(4, "0")}`,
        address: addresses[(i - 1) % addresses.length]!,
        bloodType: bloodTypes[(i - 1) % bloodTypes.length]!,
        sex: i % 2 === 0 ? UserSex.MALE : UserSex.FEMALE,
        birthday: new Date(1984 + (i % 12), (i - 1) % 12, (i % 25) + 1),
        subjects: {
          connect: [{ id: (i % 10) + 1 }],
        },
      },
    });
  }

  const clerkTeacherId = "user_3NYhdIlpqYAKpvyLHwaHOCmnDTr";
  await prisma.teacher.create({
    data: {
      id: clerkTeacherId,
      username: "guru_clerk",
      name: "Budi",
      surname: "Pratama",
      email: "guru.clerk@example.com",
      phone: "0812-0001-9999",
      address: addresses[0]!,
      bloodType: "O+",
      sex: UserSex.MALE,
      birthday: new Date(1990, 4, 15),
      subjects: {
        connect: [{ id: 1 }, { id: 2 }],
      },
    },
  });

  // 5. CLASS (Kelas 1A s/d 6A)
  for (let i = 1; i <= 6; i++) {
    await prisma.class.create({
      data: {
        name: `${i}A`,
        gradeId: i,
        capacity: Math.floor(Math.random() * (20 - 15 + 1)) + 15,
        supervisorId: `teacher${i}`,
      },
    });
  }

  // 6. LESSON (30 Sesi Jadwal Pelajaran)
  for (let i = 1; i <= 30; i++) {
    const slot = lessonTimeSlots[(i - 1) % lessonTimeSlots.length]!;
    const startTime = createDateWithOffset(0, slot.startHour, slot.startMinute);
    const endTime = createDateWithOffset(0, slot.endHour, slot.endMinute);

    const day = days[(i - 1) % days.length]!;
    const subjectId = (i % 10) + 1;
    const classId = (i % 6) + 1;

    await prisma.lesson.create({
      data: {
        name: `${subjects[subjectId - 1]} - Kelas ${classId}A`,
        day,
        startTime,
        endTime,
        subjectId,
        classId,
        teacherId: i <= 6 ? clerkTeacherId : `teacher${(i % 15) + 1}`,
      },
    });
  }

  // 7. PARENT (25 Orang Tua / Wali)
  for (let i = 1; i <= 25; i++) {
    const parent = parentData[i - 1]!;

    await prisma.parent.create({
      data: {
        id: `parentId${i}`,
        username: `wali${i}`,
        name: parent.name,
        surname: parent.surname,
        email: `wali${i}@example.com`,
        phone: `0812-0002-${String(i).padStart(4, "0")}`,
        address: addresses[(i - 1) % addresses.length]!,
      },
    });
  }

  // 8. STUDENT (50 Siswa)
  for (let i = 1; i <= 50; i++) {
    const student = studentData[i - 1]!;

    await prisma.student.create({
      data: {
        id: `student${i}`,
        username: `siswa${i}`,
        name: student.name,
        surname: student.surname,
        email: `siswa${i}@example.com`,
        phone: `0812-0003-${String(i).padStart(4, "0")}`,
        address: addresses[(i - 1) % addresses.length]!,
        bloodType: bloodTypes[(i - 1) % bloodTypes.length]!,
        sex: i % 2 === 0 ? UserSex.MALE : UserSex.FEMALE,
        birthday: new Date(2011 + (i % 4), (i - 1) % 12, (i % 27) + 1),
        parentId: `parentId${Math.ceil(i / 2) % 25 || 25}`,
        gradeId: (i % 6) + 1,
        classId: (i % 6) + 1,
      },
    });
  }

  // 9. EXAM (10 Jadwal Ujian)
  for (let i = 1; i <= 10; i++) {
    const dayOffset = (i - 1) * 3;
    const startTime = createDateWithOffset(dayOffset, 8 + (i % 2) * 2, 0);
    const endTime = createDateWithOffset(dayOffset, 9 + (i % 2) * 2, 30);

    const lessonId = (i % 30) + 1;
    const subjectId = (lessonId % 10) + 1;

    await prisma.exam.create({
      data: {
        title: `Penilaian Harian ${subjects[subjectId - 1]}`,
        startTime,
        endTime,
        lessonId,
      },
    });
  }

  // 10. ASSIGNMENT (10 Tugas Pembelajaran)
  for (let i = 1; i <= 10; i++) {
    const startDate = createDateWithOffset((i - 1) * 2, 8, 0);
    const dueDate = createDateWithOffset((i - 1) * 3 + 3, 15, 0);

    const lessonId = (i % 30) + 1;
    const subjectId = (lessonId % 10) + 1;

    await prisma.assignment.create({
      data: {
        title: `Tugas ${subjects[subjectId - 1]} - Latihan ${i}`,
        startDate,
        dueDate,
        lessonId,
      },
    });
  }

  // 11. RESULT (10 Nilai Siswa)
  const scores = [88, 92, 79, 85, 90, 87, 94, 81, 89, 76];
  for (let i = 1; i <= 10; i++) {
    await prisma.result.create({
      data: {
        score: scores[i - 1]!,
        studentId: `student${i}`,
        ...(i <= 5 ? { examId: i } : { assignmentId: i - 5 }),
      },
    });
  }

  // 12. ATTENDANCE (Presensi Minggu Berjalan Senin–Jumat)
  const attendanceStatuses = [
    true,
    true,
    false,
    true,
    true,
    false,
    true,
    true,
    true,
    false,
  ];
  const weekMonday = getCurrentWeekMonday();

  for (let i = 1; i <= 10; i++) {
    const attendanceDate = new Date(weekMonday);
    attendanceDate.setDate(weekMonday.getDate() + ((i - 1) % 5));

    await prisma.attendance.create({
      data: {
        date: attendanceDate,
        present: attendanceStatuses[i - 1]!,
        studentId: `student${i}`,
        lessonId: (i % 30) + 1,
      },
    });
  }

  // 13. EVENT (Agenda Sekolah Umum & Kelas)
  const eventDayOffsets = [0, 0, 7, 14, 21];
  for (let i = 1; i <= 5; i++) {
    const event = eventData[i - 1]!;
    const dayOffset = eventDayOffsets[i - 1]!;
    const startHour = i === 2 ? 13 : 8;

    await prisma.event.create({
      data: {
        title: event.title,
        description: event.description,
        startTime: createDateWithOffset(dayOffset, startHour, 0),
        endTime: createDateWithOffset(dayOffset, startHour + 2, 0),
        // Agenda pertama bersifat umum (Semua Kelas), sisanya per kelas
        classId: i === 1 ? null : (i % 5) + 1,
      },
    });
  }

  // 14. ANNOUNCEMENT (Pengumuman Umum & Kelas)
  for (let i = 1; i <= 5; i++) {
    const announcement = announcementData[i - 1]!;

    await prisma.announcement.create({
      data: {
        title: announcement.title,
        description: announcement.description,
        date: createDateWithOffset(-((i - 1) * 2), 9, 0),
        // Pengumuman pertama bersifat umum (Semua Kelas), sisanya per kelas
        classId: i === 1 ? null : (i % 5) + 1,
      },
    });
  }

  console.log("Seeding database Prisma 6 berhasil diselesaikan!");
}

main()
  .catch((error: unknown) => {
    console.error("Seeding gagal:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
