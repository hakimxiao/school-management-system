import { z } from "zod";

export const subjectSchema = z.object({
  id: z.coerce.number<number>().optional(),
  name: z
    .string()
    .trim()
    .min(1, { message: "Nama mata pelajaran wajib diisi!" }),
  teachers: z.array(z.string()), // teacher ids
});

export type SubjectSchema = z.infer<typeof subjectSchema>;

export const classSchema = z.object({
  id: z.coerce.number<number>().optional(),
  name: z.string().trim().min(1, { message: "Nama kelas wajib diisi!" }),
  capacity: z.coerce
    .number<number>({ message: "Kapasitas kelas wajib diisi!" })
    .min(1, { message: "Kapasitas kelas minimal 1!" }),
  gradeId: z.coerce
    .number<number>({ message: "Tingkat kelas wajib dipilih!" })
    .min(1, { message: "Tingkat kelas wajib dipilih!" }),
  supervisorId: z.string().min(1, { message: "Wali kelas wajib dipilih!" }),
});

export type ClassSchema = z.infer<typeof classSchema>;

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
  address: z.string(),
  img: z.string().optional(),
  bloodType: z.string().min(1, { message: "Golongan darah wajib dipilih!" }),
  sex: z.enum(["MALE", "FEMALE"], {
    message: "Jenis kelamin wajib dipilih!",
  }),
  subjects: z.array(z.string()).optional(), // subject ids
});

export type TeacherSchema = z.infer<typeof teacherSchema>;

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
  address: z.string(),
  img: z.string().optional(),
  bloodType: z.string().min(1, { message: "Golongan darah wajib dipilih!" }),
  sex: z.enum(["MALE", "FEMALE"], {
    message: "Jenis kelamin wajib dipilih!",
  }),
  gradeId: z.coerce
    .number<number>({ message: "Tingkat kelas wajib dipilih!" })
    .min(1, { message: "Tingkat kelas wajib dipilih!" }),
  classId: z.coerce
    .number<number>({ message: "Kelas wajib dipilih!" })
    .min(1, { message: "Kelas wajib dipilih!" }),
  parentId: z
    .string()
    .trim()
    .min(1, { message: "ID orang tua/wali wajib diisi!" }),
});

export type StudentSchema = z.infer<typeof studentSchema>;

export const examSchema = z.object({
  id: z.coerce.number<number>().optional(),
  title: z.string().trim().min(1, { message: "Judul ujian wajib diisi!" }),
  startTime: z.coerce.date<Date>({ message: "Waktu mulai wajib diisi!" }),
  endTime: z.coerce.date<Date>({ message: "Waktu selesai wajib diisi!" }),
  lessonId: z.coerce
    .number<number>({ message: "Jadwal pelajaran wajib dipilih!" })
    .min(1, { message: "Jadwal pelajaran wajib dipilih!" }),
});

export type ExamSchema = z.infer<typeof examSchema>;
