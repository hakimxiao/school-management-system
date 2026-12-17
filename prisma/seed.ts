import "dotenv/config";
import postgres from "@prisma/orm-postgres/runtime";
import { contractFromJson } from "@prisma/orm-postgres/static";
import type { Contract } from "./contract.d";
import contractJson from "./contract.json" with { type: "json" };

const contract = contractFromJson<Contract>(contractJson);
const db = postgres({ contract, url: process.env["DATABASE_URL"] });

// ENUM DAY
const days = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"] as const;

// SUBJECT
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

// TEACHER DATA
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

// PARENT DATA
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

// STUDENT DATA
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

// ALAMAT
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

// GOLONGAN DARAH
const bloodTypes = ["A+", "A-", "B+", "B-", "AB+", "O+", "O-"] as const;

// EVENT DATA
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

// ANNOUNCEMENT DATA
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

// HELPER TANGGAL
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

async function main() {
  await db.execute(
    db.raw
      .sql`TRUNCATE TABLE "Result", "Attendance", "Exam", "Assignment", "Lesson", "Event", "Announcement", "TeacherSubject", "Student", "Parent", "Class", "Teacher", "Subject", "Grade", "Admin" RESTART IDENTITY CASCADE`
      .affectedCount()
      .build(),
  );

  // ADMIN
  await db.orm.public.Admin.create({
    id: "admin1",
    username: "admin1",
  });

  await db.orm.public.Admin.create({
    id: "admin2",
    username: "admin2",
  });

  // GRADE
  for (let i = 1; i <= 6; i++) {
    await db.orm.public.Grade.create({
      level: i,
    });
  }

  // SUBJECT
  for (const name of subjects) {
    await db.orm.public.Subject.create({
      name,
    });
  }

  // TEACHER
  for (let i = 1; i <= 15; i++) {
    const teacher = teacherData[i - 1]!;

    await db.orm.public.Teacher.create({
      id: `teacher${i}`,
      username: `guru${i}`,
      name: teacher.name,
      surname: teacher.surname,
      email: `guru${i}@example.com`,
      phone: `0812-0001-${String(i).padStart(4, "0")}`,
      address: addresses[(i - 1) % addresses.length]!,
      bloodType: bloodTypes[(i - 1) % bloodTypes.length]!,
      sex: i % 2 === 0 ? "MALE" : "FEMALE",
    });

    // RELASI TEACHER - SUBJECT
    await db.orm.public.TeacherSubject.create({
      teacherId: `teacher${i}`,
      subjectId: (i % 10) + 1,
    });
  }

  // TEACHER CLERK UNTUK PENGUJIAN
  const clerkTeacherId = "user_3NYhdIlpqYAKpvyLHwaHOCmnDTr";

  await db.orm.public.Teacher.create({
    id: clerkTeacherId,
    username: "guru_clerk",
    name: "Budi",
    surname: "Pratama",
    email: "guru.clerk@example.com",
    phone: "0812-0001-9999",
    address: addresses[0]!,
    bloodType: "O+",
    sex: "MALE",
  });

  await db.orm.public.TeacherSubject.create({
    teacherId: clerkTeacherId,
    subjectId: 1,
  });

  await db.orm.public.TeacherSubject.create({
    teacherId: clerkTeacherId,
    subjectId: 2,
  });

  // CLASS
  // supervisorId wajib diisi sesuai kontrak Prisma.
  for (let i = 1; i <= 6; i++) {
    await db.orm.public.Class.create({
      name: `${i}A`,
      gradeId: i,
      capacity: Math.floor(Math.random() * (20 - 15 + 1)) + 15,
      supervisorId: `teacher${i}`,
    });
  }

  // LESSON
  for (let i = 1; i <= 30; i++) {
    const slot = lessonTimeSlots[(i - 1) % lessonTimeSlots.length]!;
    const startTime = createDateWithOffset(0, slot.startHour, slot.startMinute);
    const endTime = createDateWithOffset(0, slot.endHour, slot.endMinute);

    const day = days[(i - 1) % days.length]!;
    const subjectId = (i % 10) + 1;
    const classId = (i % 6) + 1;

    await db.orm.public.Lesson.create({
      name: `${subjects[subjectId - 1]} - Kelas ${classId}A`,
      day,
      startTime,
      endTime,
      subjectId,
      classId,
      teacherId: i <= 6 ? clerkTeacherId : `teacher${(i % 15) + 1}`,
    });
  }

  // PARENT
  for (let i = 1; i <= 25; i++) {
    const parent = parentData[i - 1]!;

    await db.orm.public.Parent.create({
      id: `parentId${i}`,
      username: `wali${i}`,
      name: parent.name,
      surname: parent.surname,
      email: `wali${i}@example.com`,
      phone: `0812-0002-${String(i).padStart(4, "0")}`,
      address: addresses[(i - 1) % addresses.length]!,
    });
  }

  // STUDENT
  for (let i = 1; i <= 50; i++) {
    const student = studentData[i - 1]!;

    await db.orm.public.Student.create({
      id: `student${i}`,
      username: `siswa${i}`,
      name: student.name,
      surname: student.surname,
      email: `siswa${i}@example.com`,
      phone: `0812-0003-${String(i).padStart(4, "0")}`,
      address: addresses[(i - 1) % addresses.length]!,
      bloodType: bloodTypes[(i - 1) % bloodTypes.length]!,
      sex: i % 2 === 0 ? "MALE" : "FEMALE",
      parentId: `parentId${Math.ceil(i / 2) % 25 || 25}`,
      gradeId: (i % 6) + 1,
      classId: (i % 6) + 1,
    });
  }

  // EXAM (rentang hingga ~4 minggu ke depan)
  for (let i = 1; i <= 10; i++) {
    const dayOffset = (i - 1) * 3;
    const startTime = createDateWithOffset(dayOffset, 8 + (i % 2) * 2, 0);
    const endTime = createDateWithOffset(dayOffset, 9 + (i % 2) * 2, 30);

    const lessonId = (i % 30) + 1;
    const subjectId = (lessonId % 10) + 1;

    await db.orm.public.Exam.create({
      title: `Penilaian Harian ${subjects[subjectId - 1]}`,
      startTime,
      endTime,
      lessonId,
    });
  }

  // ASSIGNMENT (rentang hingga >4 minggu ke depan)
  for (let i = 1; i <= 10; i++) {
    const startDate = createDateWithOffset((i - 1) * 2, 8, 0);
    const dueDate = createDateWithOffset((i - 1) * 3 + 3, 15, 0);

    const lessonId = (i % 30) + 1;
    const subjectId = (lessonId % 10) + 1;

    await db.orm.public.Assignment.create({
      title: `Tugas ${subjects[subjectId - 1]} - Latihan ${i}`,
      startDate,
      dueDate,
      lessonId,
    });
  }

  // RESULT
  const scores = [88, 92, 79, 85, 90, 87, 94, 81, 89, 76];

  for (let i = 1; i <= 10; i++) {
    await db.orm.public.Result.create({
      score: scores[i - 1]!,
      studentId: `student${i}`,
      ...(i <= 5 ? { examId: i } : { assignmentId: i - 5 }),
    });
  }

  // ATTENDANCE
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

    await db.orm.public.Attendance.create({
      date: attendanceDate,
      present: attendanceStatuses[i - 1]!,
      studentId: `student${i}`,
      lessonId: (i % 30) + 1,
    });
  }

  // EVENT (hari ini + 3 minggu ke depan)
  const eventDayOffsets = [0, 0, 7, 14, 21];

  for (let i = 1; i <= 5; i++) {
    const event = eventData[i - 1]!;
    const dayOffset = eventDayOffsets[i - 1]!;
    const startHour = i === 2 ? 13 : 8;

    const startTime = createDateWithOffset(dayOffset, startHour, 0);
    const endTime = createDateWithOffset(dayOffset, startHour + 2, 0);

    await db.orm.public.Event.create({
      title: event.title,
      description: event.description,
      startTime,
      endTime,
      classId: (i % 5) + 1,
    });
  }

  // ANNOUNCEMENT (hari ini + ~3 minggu ke depan)
  for (let i = 1; i <= 5; i++) {
    const announcement = announcementData[i - 1]!;

    await db.orm.public.Announcement.create({
      title: announcement.title,
      description: announcement.description,
      date: createDateWithOffset((i - 1) * 5, 9, 0),
      classId: (i % 5) + 1,
    });
  }

  console.log("Seeding berhasil diselesaikan.");
}

main()
  .catch((error: unknown) => {
    console.error("Seeding gagal:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.close();
  });
