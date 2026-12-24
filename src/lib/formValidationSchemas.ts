import { z } from "zod";

/**
 * ============================================================================
 * SKEMA VALIDASI FORMULIR (ZOD)
 * ============================================================================
 * Digunakan bersama oleh:
 * 1. Client Component (React Hook Form via `zodResolver`)
 * 2. Server Actions (`src/lib/actions.ts`) sebagai tipe input tervalidasi.
 * ============================================================================
 */

// 1. Mata Pelajaran (Subject)
export const subjectSchema = z.object({
  id: z.coerce.number<number>().int().positive().optional(),
  name: z
    .string()
    .trim()
    .min(1, { message: "Nama mata pelajaran wajib diisi!" }),
  teachers: z.array(z.string()), // Daftar ID guru pengampu
});

export type SubjectSchema = z.infer<typeof subjectSchema>;

// 2. Kelas (Class)
export const classSchema = z.object({
  id: z.coerce.number<number>().optional(),
  name: z.string().trim().min(1, { message: "Nama kelas wajib diisi!" }),
  capacity: z.coerce
    .number<number>({ message: "Kapasitas kelas wajib diisi!" })
    .int({ message: "Kapasitas kelas harus berupa bilangan bulat!" })
    .min(1, { message: "Kapasitas kelas minimal 1!" }),
  gradeId: z.coerce
    .number<number>({ message: "Tingkat kelas wajib dipilih!" })
    .int({ message: "Tingkat kelas tidak valid!" })
    .min(1, { message: "Tingkat kelas wajib dipilih!" }),
  supervisorId: z.string().optional(),
});

export type ClassSchema = z.infer<typeof classSchema>;

// 3. Guru (Teacher)
export const teacherSchema = z.object({
  id: z.string().optional(),
  username: z
    .string()
    .trim()
    .min(3, { message: "Nama pengguna minimal 3 karakter!" })
    .max(20, { message: "Nama pengguna maksimal 20 karakter!" }),
  password: z
    .string()
    .min(8, { message: "Kata sandi minimal 8 karakter!" })
    .optional()
    .or(z.literal("")),
  name: z.string().trim().min(1, { message: "Nama depan wajib diisi!" }),
  surname: z
    .string()
    .trim()
    .min(1, { message: "Nama belakang wajib diisi!" }),
  email: z
    .email({ message: "Format email tidak valid!" })
    .optional()
    .or(z.literal("")),
  phone: z.string().optional(),
  address: z
    .string()
    .trim()
    .min(1, { message: "Alamat lengkap wajib diisi!" }),
  img: z.string().optional(),
  bloodType: z.string().min(1, { message: "Golongan darah wajib dipilih!" }),
  birthday: z.coerce.date<Date>({ message: "Tanggal lahir wajib diisi!" }),
  sex: z.enum(["MALE", "FEMALE"], {
    message: "Jenis kelamin wajib dipilih!",
  }),
  subjects: z.array(z.string()).optional(), // Daftar ID mata pelajaran
});

export type TeacherSchema = z.infer<typeof teacherSchema>;

// 4. Siswa (Student)
export const studentSchema = z.object({
  id: z.string().optional(),
  username: z
    .string()
    .trim()
    .min(3, { message: "Nama pengguna minimal 3 karakter!" })
    .max(20, { message: "Nama pengguna maksimal 20 karakter!" }),
  password: z
    .string()
    .min(8, { message: "Kata sandi minimal 8 karakter!" })
    .optional()
    .or(z.literal("")),
  name: z.string().trim().min(1, { message: "Nama depan wajib diisi!" }),
  surname: z
    .string()
    .trim()
    .min(1, { message: "Nama belakang wajib diisi!" }),
  email: z
    .email({ message: "Format email tidak valid!" })
    .optional()
    .or(z.literal("")),
  phone: z.string().optional(),
  address: z
    .string()
    .trim()
    .min(1, { message: "Alamat tempat tinggal wajib diisi!" }),
  img: z.string().optional(),
  bloodType: z.string().min(1, { message: "Golongan darah wajib dipilih!" }),
  birthday: z.coerce.date<Date>({ message: "Tanggal lahir wajib diisi!" }),
  sex: z.enum(["MALE", "FEMALE"], {
    message: "Jenis kelamin wajib dipilih!",
  }),
  gradeId: z.coerce
    .number<number>({ message: "Tingkat kelas wajib dipilih!" })
    .int({ message: "Tingkat kelas tidak valid!" })
    .min(1, { message: "Tingkat kelas wajib dipilih!" }),
  classId: z.coerce
    .number<number>({ message: "Kelas wajib dipilih!" })
    .int({ message: "Kelas tidak valid!" })
    .min(1, { message: "Kelas wajib dipilih!" }),
  parentId: z
    .string()
    .trim()
    .min(1, { message: "ID orang tua/wali wajib diisi!" }),
});

export type StudentSchema = z.infer<typeof studentSchema>;

// 5. Ujian (Exam)
export const examSchema = z.object({
  id: z.coerce.number<number>().int().positive().optional(),
  title: z.string().trim().min(1, { message: "Judul ujian wajib diisi!" }),
  startTime: z.coerce.date<Date>({ message: "Waktu mulai wajib diisi!" }),
  endTime: z.coerce.date<Date>({ message: "Waktu selesai wajib diisi!" }),
  lessonId: z.coerce
    .number<number>({ message: "Jadwal pelajaran wajib dipilih!" })
    .int({ message: "Jadwal pelajaran tidak valid!" })
    .min(1, { message: "Jadwal pelajaran wajib dipilih!" }),
});

export type ExamSchema = z.infer<typeof examSchema>;
