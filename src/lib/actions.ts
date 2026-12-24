"use server";

import { auth, clerkClient } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { createHash } from "node:crypto";
import prisma from "./prisma";
import type {
  ClassSchema,
  ExamSchema,
  StudentSchema,
  SubjectSchema,
  TeacherSchema,
} from "./formValidationSchemas";
import {
  classSchema,
  examSchema,
  studentSchema,
  subjectSchema,
  teacherSchema,
} from "./formValidationSchemas";

/**
 * ============================================================================
 * SERVER ACTIONS CRUD — PRISMA KLASIK (PRISMA v6) & CLERK
 * ============================================================================
 * Seluruh fungsi di file ini dijalankan di sisi server untuk menangani operasi
 * Tambah (Create), Ubah (Update), dan Hapus (Delete) dengan aman.
 * ============================================================================
 */

export type CurrentState = {
  success: boolean;
  error: boolean;
  message?: string;
};

/** Upload profil ditangani di server agar API secret Cloudinary tidak pernah ke browser. */
export const uploadProfileImage = async (file: File): Promise<string> => {
  const access = await requireRole(["admin"]);
  if (!access.ok) throw new Error(access.state.message);

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("Konfigurasi Cloudinary belum lengkap di file .env.");
  }
  if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) {
    throw new Error("Pilih file gambar berukuran maksimal 5 MB.");
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const folder = "school-management/profiles";
  const signature = createHash("sha1")
    .update(`folder=${folder}&timestamp=${timestamp}${apiSecret}`)
    .digest("hex");
  const payload = new FormData();
  payload.set("file", file);
  payload.set("api_key", apiKey);
  payload.set("timestamp", String(timestamp));
  payload.set("folder", folder);
  payload.set("signature", signature);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    { method: "POST", body: payload },
  );
  const result = (await response.json()) as {
    secure_url?: string;
    error?: { message?: string };
  };
  if (!response.ok || !result.secure_url) {
    console.error("Cloudinary profile upload failed:", result.error?.message);
    throw new Error("Foto profil gagal diunggah. Silakan coba lagi.");
  }
  return result.secure_url;
};

type ActionAuthResult =
  | { ok: true; userId: string; role: string }
  | { ok: false; state: CurrentState };

// ============================================================================
// HELPER OTORISASI & PENANGANAN ERROR
// ============================================================================

const requireRole = async (
  allowedRoles: readonly string[],
): Promise<ActionAuthResult> => {
  const { isAuthenticated, userId, sessionClaims } = await auth();
  const role = sessionClaims?.metadata?.role;

  if (!isAuthenticated || !userId || !role || !allowedRoles.includes(role)) {
    return {
      ok: false,
      state: {
        success: false,
        error: true,
        message: "Anda tidak memiliki izin untuk melakukan tindakan ini.",
      },
    };
  }

  return { ok: true, userId, role };
};

const invalidInputState = (message: string): CurrentState => ({
  success: false,
  error: true,
  message,
});

const getPrismaErrorCode = (error: unknown): string | undefined => {
  if (!error || typeof error !== "object") return undefined;
  const code = (error as { code?: unknown }).code;
  return typeof code === "string" ? code : undefined;
};

/** P2002 = Pelanggaran nilai unik (@unique) di Prisma */
const isUniqueConstraintError = (error: unknown): boolean =>
  getPrismaErrorCode(error) === "P2002";

/** P2003 = Pelanggaran relasi kunci asing (foreign key) di Prisma */
const isForeignKeyError = (error: unknown): boolean =>
  getPrismaErrorCode(error) === "P2003";

/** P2025 = Data target update/delete tidak ditemukan di Prisma */
const isRecordNotFoundError = (error: unknown): boolean =>
  getPrismaErrorCode(error) === "P2025";

const isClerkNotFoundError = (error: unknown): boolean => {
  if (!error || typeof error !== "object") return false;
  return (error as { status?: unknown }).status === 404;
};

/** Menerjemahkan kode error Clerk ke pesan Bahasa Indonesia yang ramah pengguna */
const getClerkErrorMessage = (error: unknown): string | undefined => {
  if (!error || typeof error !== "object") return undefined;
  const maybeClerkError = error as {
    clerkError?: boolean;
    errors?: Array<{
      code?: string;
      longMessage?: string;
      message?: string;
      meta?: { paramName?: string };
    }>;
    status?: number;
  };
  if (!maybeClerkError.clerkError) return undefined;

  if (maybeClerkError.status === 404) {
    return "Akun pengguna tidak ditemukan di Clerk.";
  }

  const first = maybeClerkError.errors?.[0];
  if (!first) return undefined;

  const param = first.meta?.paramName ?? "";
  switch (first.code) {
    case "form_identifier_exists":
      return param.includes("email")
        ? "Email ini sudah digunakan oleh akun lain."
        : "Nama pengguna ini sudah digunakan oleh akun lain.";
    case "form_password_pwned":
      return "Kata sandi terlalu umum dan pernah bocor di internet. Gunakan kombinasi kata sandi lain yang lebih unik.";
    case "form_password_length_too_short":
      return "Kata sandi minimal 8 karakter.";
    case "form_username_invalid_character":
      return "Nama pengguna hanya boleh berisi huruf, angka, tanda hubung (-), atau garis bawah (_).";
    case "form_username_needs_non_number_char":
      return "Nama pengguna tidak boleh hanya berisi angka.";
    case "form_param_format_invalid":
      return param.includes("email")
        ? "Format email tidak valid."
        : "Format data akun tidak valid. Periksa kembali input Anda.";
    default:
      return first.longMessage || first.message;
  }
};

type ClerkClientInstance = Awaited<ReturnType<typeof clerkClient>>;

/** Menyinkronkan perubahan email utama ke akun Clerk pengguna (jika akun ada di Clerk) */
const syncClerkPrimaryEmail = async (
  client: ClerkClientInstance,
  userId: string,
  nextEmail: string,
): Promise<void> => {
  if (!nextEmail) return;

  const currentUser = await client.users.getUser(userId);
  const normalizedNext = nextEmail.toLowerCase();
  const currentPrimary = currentUser.emailAddresses.find(
    (entry) => entry.id === currentUser.primaryEmailAddressId,
  );

  if (currentPrimary?.emailAddress.toLowerCase() === normalizedNext) {
    return;
  }

  const existingMatch = currentUser.emailAddresses.find(
    (entry) => entry.emailAddress.toLowerCase() === normalizedNext,
  );

  if (existingMatch) {
    await client.emailAddresses.updateEmailAddress(existingMatch.id, {
      verified: true,
      primary: true,
    });
  } else {
    await client.emailAddresses.createEmailAddress({
      userId,
      emailAddress: nextEmail,
      verified: true,
      primary: true,
    });
  }

  if (
    currentPrimary &&
    currentPrimary.emailAddress.toLowerCase() !== normalizedNext
  ) {
    await client.emailAddresses.deleteEmailAddress(currentPrimary.id);
  }
};

const parsePositiveIntId = (rawId: FormDataEntryValue | null): number | null => {
  const id = Number(rawId);
  if (!rawId || !Number.isInteger(id) || id <= 0) return null;
  return id;
};

const parseUniqueStrings = (values?: string[]): string[] =>
  Array.from(new Set((values ?? []).map((item) => item.trim()).filter(Boolean)));

const parseUniquePositiveInts = (values?: string[]): number[] =>
  Array.from(
    new Set(
      (values ?? [])
        .map((item) => Number(item))
        .filter((num) => Number.isInteger(num) && num > 0),
    ),
  );

// ============================================================================
// 1. MATA PELAJARAN (SUBJECT)
// ============================================================================

export const createSubject = async (
  _currentState: CurrentState,
  data: SubjectSchema,
): Promise<CurrentState> => {
  const access = await requireRole(["admin"]);
  if (!access.ok) return access.state;
  const parsed = subjectSchema.safeParse(data);
  if (!parsed.success) return invalidInputState(parsed.error.issues[0]?.message ?? "Data mata pelajaran tidak valid.");
  data = parsed.data;

  try {
    const teacherIds = parseUniqueStrings(data.teachers);

    await prisma.subject.create({
      data: {
        name: data.name.trim(),
        teachers: {
          connect: teacherIds.map((teacherId) => ({ id: teacherId })),
        },
      },
    });

    revalidatePath("/list/subjects");
    return { success: true, error: false };
  } catch (error) {
    console.error(error);
    return {
      success: false,
      error: true,
      message: isUniqueConstraintError(error)
        ? "Nama mata pelajaran sudah terdaftar. Gunakan nama lain."
        : "Gagal menyimpan mata pelajaran. Silakan coba lagi.",
    };
  }
};

export const updateSubject = async (
  _currentState: CurrentState,
  data: SubjectSchema,
): Promise<CurrentState> => {
  const access = await requireRole(["admin"]);
  if (!access.ok) return access.state;
  const parsed = subjectSchema.safeParse(data);
  if (!parsed.success) return invalidInputState(parsed.error.issues[0]?.message ?? "Data mata pelajaran tidak valid.");
  data = parsed.data;

  if (!data.id) {
    return {
      success: false,
      error: true,
      message: "ID mata pelajaran tidak ditemukan.",
    };
  }

  try {
    const teacherIds = parseUniqueStrings(data.teachers);

    await prisma.subject.update({
      where: { id: data.id },
      data: {
        name: data.name.trim(),
        teachers: {
          set: teacherIds.map((teacherId) => ({ id: teacherId })),
        },
      },
    });

    revalidatePath("/list/subjects");
    return { success: true, error: false };
  } catch (error) {
    console.error(error);
    return {
      success: false,
      error: true,
      message: isRecordNotFoundError(error)
        ? "Data mata pelajaran tidak ditemukan."
        : isUniqueConstraintError(error)
          ? "Nama mata pelajaran sudah digunakan oleh data lain."
          : "Gagal memperbarui mata pelajaran. Silakan coba lagi.",
    };
  }
};

export const deleteSubject = async (
  _currentState: CurrentState,
  data: FormData,
): Promise<CurrentState> => {
  const access = await requireRole(["admin"]);
  if (!access.ok) return access.state;

  const subjectId = parsePositiveIntId(data.get("id"));
  if (!subjectId) {
    return {
      success: false,
      error: true,
      message: "ID mata pelajaran tidak valid.",
    };
  }

  try {
    await prisma.subject.delete({
      where: { id: subjectId },
    });

    revalidatePath("/list/subjects");
    return { success: true, error: false };
  } catch (error) {
    console.error(error);
    return {
      success: false,
      error: true,
      message: isRecordNotFoundError(error)
        ? "Data mata pelajaran tidak ditemukan."
        : isForeignKeyError(error)
          ? "Gagal menghapus mata pelajaran karena masih digunakan pada jadwal pelajaran."
          : "Gagal menghapus mata pelajaran. Silakan coba lagi.",
    };
  }
};

// ============================================================================
// 2. KELAS (CLASS)
// ============================================================================

export const createClass = async (
  _currentState: CurrentState,
  data: ClassSchema,
): Promise<CurrentState> => {
  const access = await requireRole(["admin"]);
  if (!access.ok) return access.state;
  const parsed = classSchema.safeParse(data);
  if (!parsed.success) return invalidInputState(parsed.error.issues[0]?.message ?? "Data kelas tidak valid.");
  data = parsed.data;

  try {
    await prisma.class.create({
      data: {
        name: data.name.trim(),
        capacity: data.capacity,
        gradeId: data.gradeId,
        supervisorId: data.supervisorId?.trim() || null,
      },
    });

    revalidatePath("/list/classes");
    return { success: true, error: false };
  } catch (error) {
    console.error(error);
    return {
      success: false,
      error: true,
      message: isUniqueConstraintError(error)
        ? "Nama kelas sudah terdaftar. Gunakan nama kelas lain."
        : isForeignKeyError(error)
          ? "Tingkat kelas atau wali kelas yang dipilih tidak ditemukan."
          : "Gagal menambahkan kelas. Silakan coba lagi.",
    };
  }
};

export const updateClass = async (
  _currentState: CurrentState,
  data: ClassSchema,
): Promise<CurrentState> => {
  const access = await requireRole(["admin"]);
  if (!access.ok) return access.state;
  const parsed = classSchema.safeParse(data);
  if (!parsed.success) return invalidInputState(parsed.error.issues[0]?.message ?? "Data kelas tidak valid.");
  data = parsed.data;

  if (!data.id) {
    return {
      success: false,
      error: true,
      message: "ID kelas tidak ditemukan.",
    };
  }

  try {
    await prisma.class.update({
      where: { id: data.id },
      data: {
        name: data.name.trim(),
        capacity: data.capacity,
        gradeId: data.gradeId,
        supervisorId: data.supervisorId?.trim() || null,
      },
    });

    revalidatePath("/list/classes");
    return { success: true, error: false };
  } catch (error) {
    console.error(error);
    return {
      success: false,
      error: true,
      message: isRecordNotFoundError(error)
        ? "Data kelas tidak ditemukan."
        : isUniqueConstraintError(error)
          ? "Nama kelas sudah digunakan oleh kelas lain."
          : isForeignKeyError(error)
            ? "Tingkat kelas atau wali kelas yang dipilih tidak ditemukan."
            : "Gagal memperbarui kelas. Silakan coba lagi.",
    };
  }
};

export const deleteClass = async (
  _currentState: CurrentState,
  data: FormData,
): Promise<CurrentState> => {
  const access = await requireRole(["admin"]);
  if (!access.ok) return access.state;

  const classId = parsePositiveIntId(data.get("id"));
  if (!classId) {
    return {
      success: false,
      error: true,
      message: "ID kelas tidak valid.",
    };
  }

  try {
    await prisma.class.delete({
      where: { id: classId },
    });

    revalidatePath("/list/classes");
    return { success: true, error: false };
  } catch (error) {
    console.error(error);
    return {
      success: false,
      error: true,
      message: isRecordNotFoundError(error)
        ? "Data kelas tidak ditemukan."
        : isForeignKeyError(error)
          ? "Gagal menghapus kelas karena masih memiliki siswa, jadwal pelajaran, agenda, atau pengumuman terkait."
          : "Gagal menghapus kelas. Silakan coba lagi.",
    };
  }
};

// ============================================================================
// 3. GURU (TEACHER)
// ============================================================================

export const createTeacher = async (
  _currentState: CurrentState,
  data: TeacherSchema,
): Promise<CurrentState> => {
  const access = await requireRole(["admin"]);
  if (!access.ok) return access.state;
  const parsed = teacherSchema.safeParse(data);
  if (!parsed.success) return invalidInputState(parsed.error.issues[0]?.message ?? "Data guru tidak valid.");
  data = parsed.data;

  const password = data.password?.trim() ?? "";
  if (password.length < 8) {
    return {
      success: false,
      error: true,
      message:
        "Kata sandi wajib diisi minimal 8 karakter untuk akun guru baru.",
    };
  }

  let createdClerkUserId: string | null = null;

  try {
    const email = data.email?.trim() || "";
    const client = await clerkClient();
    const user = await client.users.createUser({
      username: data.username.trim(),
      password,
      ...(email ? { emailAddress: [email] } : {}),
      firstName: data.name.trim(),
      lastName: data.surname.trim(),
      publicMetadata: { role: "teacher" },
    });
    createdClerkUserId = user.id;

    const subjectIds = parseUniquePositiveInts(data.subjects);

    await prisma.teacher.create({
      data: {
        id: user.id,
        username: data.username.trim(),
        name: data.name.trim(),
        surname: data.surname.trim(),
        email: email || null,
        phone: data.phone?.trim() || null,
        address: data.address.trim(),
        img: data.img || null,
        bloodType: data.bloodType,
        sex: data.sex,
        birthday: data.birthday,
        subjects: {
          connect: subjectIds.map((subjectId) => ({ id: subjectId })),
        },
      },
    });

    revalidatePath("/list/teachers");
    return { success: true, error: false };
  } catch (error) {
    console.error(error);

    // Rollback akun Clerk jika penyimpanan ke PostgreSQL gagal
    if (createdClerkUserId) {
      try {
        const client = await clerkClient();
        await client.users.deleteUser(createdClerkUserId);
      } catch (rollbackError) {
        console.error("Gagal rollback akun Clerk guru:", rollbackError);
      }
    }

    return {
      success: false,
      error: true,
      message:
        getClerkErrorMessage(error) ??
        (isUniqueConstraintError(error)
          ? "Username, email, atau nomor telepon guru sudah terdaftar."
          : "Gagal menambahkan guru. Silakan coba lagi."),
    };
  }
};

export const updateTeacher = async (
  _currentState: CurrentState,
  data: TeacherSchema,
): Promise<CurrentState> => {
  const access = await requireRole(["admin"]);
  if (!access.ok) return access.state;
  const parsed = teacherSchema.safeParse(data);
  if (!parsed.success) return invalidInputState(parsed.error.issues[0]?.message ?? "Data guru tidak valid.");
  data = parsed.data;

  if (!data.id) {
    return {
      success: false,
      error: true,
      message: "ID guru tidak ditemukan.",
    };
  }

  const teacherId = data.id;
  const password = data.password?.trim() ?? "";

  try {
    const email = data.email?.trim() || "";
    const client = await clerkClient();

    try {
      await client.users.updateUser(teacherId, {
        username: data.username.trim(),
        ...(password !== "" ? { password } : {}),
        firstName: data.name.trim(),
        lastName: data.surname.trim(),
      });
      await syncClerkPrimaryEmail(client, teacherId, email);
    } catch (clerkError) {
      // Abaikan 404 khusus untuk data contoh (seed) yang tidak terdaftar di Clerk
      if (!isClerkNotFoundError(clerkError)) {
        throw clerkError;
      }
    }

    const subjectIds = parseUniquePositiveInts(data.subjects);

    await prisma.teacher.update({
      where: { id: teacherId },
      data: {
        username: data.username.trim(),
        name: data.name.trim(),
        surname: data.surname.trim(),
        email: email || null,
        phone: data.phone?.trim() || null,
        address: data.address.trim(),
        img: data.img || null,
        bloodType: data.bloodType,
        sex: data.sex,
        birthday: data.birthday,
        subjects: {
          set: subjectIds.map((subjectId) => ({ id: subjectId })),
        },
      },
    });

    revalidatePath("/list/teachers");
    revalidatePath(`/list/teachers/${teacherId}`);
    return { success: true, error: false };
  } catch (error) {
    console.error(error);
    return {
      success: false,
      error: true,
      message:
        getClerkErrorMessage(error) ??
        (isRecordNotFoundError(error)
          ? "Data guru tidak ditemukan."
          : isUniqueConstraintError(error)
            ? "Username, email, atau nomor telepon sudah digunakan oleh guru lain."
            : "Gagal memperbarui data guru. Silakan coba lagi."),
    };
  }
};

export const deleteTeacher = async (
  _currentState: CurrentState,
  data: FormData,
): Promise<CurrentState> => {
  const access = await requireRole(["admin"]);
  if (!access.ok) return access.state;

  const id = String(data.get("id") ?? "").trim();
  if (!id) {
    return {
      success: false,
      error: true,
      message: "ID guru tidak valid.",
    };
  }

  try {
    await prisma.teacher.delete({
      where: { id },
    });

    try {
      const client = await clerkClient();
      await client.users.deleteUser(id);
    } catch (clerkError) {
      if (!isClerkNotFoundError(clerkError)) {
        console.error("Gagal menghapus akun Clerk guru:", clerkError);
      }
    }

    revalidatePath("/list/teachers");
    return { success: true, error: false };
  } catch (error) {
    console.error(error);
    return {
      success: false,
      error: true,
      message: isRecordNotFoundError(error)
        ? "Data guru tidak ditemukan."
        : isForeignKeyError(error)
          ? "Gagal menghapus guru karena masih memiliki jadwal pelajaran aktif."
          : "Gagal menghapus data guru. Silakan coba lagi.",
    };
  }
};

// ============================================================================
// 4. SISWA (STUDENT)
// ============================================================================

export const createStudent = async (
  _currentState: CurrentState,
  data: StudentSchema,
): Promise<CurrentState> => {
  const access = await requireRole(["admin"]);
  if (!access.ok) return access.state;
  const parsed = studentSchema.safeParse(data);
  if (!parsed.success) return invalidInputState(parsed.error.issues[0]?.message ?? "Data siswa tidak valid.");
  data = parsed.data;

  const password = data.password?.trim() ?? "";
  if (password.length < 8) {
    return {
      success: false,
      error: true,
      message:
        "Kata sandi wajib diisi minimal 8 karakter untuk akun siswa baru.",
    };
  }

  let createdClerkUserId: string | null = null;

  try {
    const classItem = await prisma.class.findUnique({
      where: { id: data.classId },
      include: { _count: { select: { students: true } } },
    });

    if (!classItem) {
      return {
        success: false,
        error: true,
        message: "Kelas yang dipilih tidak ditemukan.",
      };
    }

    if (classItem._count.students >= classItem.capacity) {
      return {
        success: false,
        error: true,
        message: "Kapasitas kelas sudah penuh.",
      };
    }

    const email = data.email?.trim() || "";
    const client = await clerkClient();
    const user = await client.users.createUser({
      username: data.username.trim(),
      password,
      ...(email ? { emailAddress: [email] } : {}),
      firstName: data.name.trim(),
      lastName: data.surname.trim(),
      publicMetadata: { role: "student" },
    });
    createdClerkUserId = user.id;

    await prisma.student.create({
      data: {
        id: user.id,
        username: data.username.trim(),
        name: data.name.trim(),
        surname: data.surname.trim(),
        email: email || null,
        phone: data.phone?.trim() || null,
        address: data.address.trim(),
        img: data.img || null,
        bloodType: data.bloodType,
        sex: data.sex,
        birthday: data.birthday,
        gradeId: data.gradeId,
        classId: data.classId,
        parentId: data.parentId.trim(),
      },
    });

    revalidatePath("/list/students");
    return { success: true, error: false };
  } catch (error) {
    console.error(error);

    if (createdClerkUserId) {
      try {
        const client = await clerkClient();
        await client.users.deleteUser(createdClerkUserId);
      } catch (rollbackError) {
        console.error("Gagal rollback akun Clerk siswa:", rollbackError);
      }
    }

    return {
      success: false,
      error: true,
      message:
        getClerkErrorMessage(error) ??
        (isUniqueConstraintError(error)
          ? "Username, email, atau nomor telepon siswa sudah terdaftar."
          : isForeignKeyError(error)
            ? "ID orang tua/wali, tingkat kelas, atau kelas tidak ditemukan."
            : "Gagal menambahkan siswa. Silakan coba lagi."),
    };
  }
};

export const updateStudent = async (
  _currentState: CurrentState,
  data: StudentSchema,
): Promise<CurrentState> => {
  const access = await requireRole(["admin"]);
  if (!access.ok) return access.state;
  const parsed = studentSchema.safeParse(data);
  if (!parsed.success) return invalidInputState(parsed.error.issues[0]?.message ?? "Data siswa tidak valid.");
  data = parsed.data;

  if (!data.id) {
    return {
      success: false,
      error: true,
      message: "ID siswa tidak ditemukan.",
    };
  }

  const studentId = data.id;
  const password = data.password?.trim() ?? "";

  try {
    const email = data.email?.trim() || "";
    const client = await clerkClient();

    try {
      await client.users.updateUser(studentId, {
        username: data.username.trim(),
        ...(password !== "" ? { password } : {}),
        firstName: data.name.trim(),
        lastName: data.surname.trim(),
      });
      await syncClerkPrimaryEmail(client, studentId, email);
    } catch (clerkError) {
      if (!isClerkNotFoundError(clerkError)) {
        throw clerkError;
      }
    }

    await prisma.student.update({
      where: { id: studentId },
      data: {
        username: data.username.trim(),
        name: data.name.trim(),
        surname: data.surname.trim(),
        email: email || null,
        phone: data.phone?.trim() || null,
        address: data.address.trim(),
        img: data.img || null,
        bloodType: data.bloodType,
        sex: data.sex,
        birthday: data.birthday,
        gradeId: data.gradeId,
        classId: data.classId,
        parentId: data.parentId.trim(),
      },
    });

    revalidatePath("/list/students");
    revalidatePath(`/list/students/${studentId}`);
    return { success: true, error: false };
  } catch (error) {
    console.error(error);
    return {
      success: false,
      error: true,
      message:
        getClerkErrorMessage(error) ??
        (isRecordNotFoundError(error)
          ? "Data siswa tidak ditemukan."
          : isUniqueConstraintError(error)
            ? "Username, email, atau nomor telepon sudah digunakan oleh siswa lain."
            : isForeignKeyError(error)
              ? "ID orang tua/wali, tingkat kelas, atau kelas tidak ditemukan."
              : "Gagal memperbarui data siswa. Silakan coba lagi."),
    };
  }
};

export const deleteStudent = async (
  _currentState: CurrentState,
  data: FormData,
): Promise<CurrentState> => {
  const access = await requireRole(["admin"]);
  if (!access.ok) return access.state;

  const id = String(data.get("id") ?? "").trim();
  if (!id) {
    return {
      success: false,
      error: true,
      message: "ID siswa tidak valid.",
    };
  }

  try {
    await prisma.student.delete({
      where: { id },
    });

    try {
      const client = await clerkClient();
      await client.users.deleteUser(id);
    } catch (clerkError) {
      if (!isClerkNotFoundError(clerkError)) {
        console.error("Gagal menghapus akun Clerk siswa:", clerkError);
      }
    }

    revalidatePath("/list/students");
    return { success: true, error: false };
  } catch (error) {
    console.error(error);
    return {
      success: false,
      error: true,
      message: isRecordNotFoundError(error)
        ? "Data siswa tidak ditemukan."
        : isForeignKeyError(error)
          ? "Gagal menghapus siswa karena masih memiliki data nilai atau kehadiran terkait."
          : "Gagal menghapus data siswa. Silakan coba lagi.",
    };
  }
};

/** Hapus action untuk entitas akademik yang menggunakan ID numerik. */
const deleteNumericRecord = async (
  data: FormData,
  table: "lesson" | "assignment" | "result" | "attendance" | "event" | "announcement",
  path: string,
): Promise<CurrentState> => {
  const access = await requireRole(["admin"]);
  if (!access.ok) return access.state;
  const id = parsePositiveIntId(data.get("id"));
  if (!id) return { success: false, error: true, message: "ID data tidak valid." };

  try {
    switch (table) {
      case "lesson": await prisma.lesson.delete({ where: { id } }); break;
      case "assignment": await prisma.assignment.delete({ where: { id } }); break;
      case "result": await prisma.result.delete({ where: { id } }); break;
      case "attendance": await prisma.attendance.delete({ where: { id } }); break;
      case "event": await prisma.event.delete({ where: { id } }); break;
      case "announcement": await prisma.announcement.delete({ where: { id } }); break;
    }
    revalidatePath(path);
    return { success: true, error: false };
  } catch (error) {
    console.error(`Gagal menghapus ${table}:`, error);
    return {
      success: false,
      error: true,
      message: isRecordNotFoundError(error)
        ? "Data tidak ditemukan."
        : isForeignKeyError(error)
          ? "Data masih digunakan oleh data lain dan tidak dapat dihapus."
          : "Gagal menghapus data. Silakan coba lagi.",
    };
  }
};

export const deleteLesson = async (_state: CurrentState, data: FormData) =>
  await deleteNumericRecord(data, "lesson", "/list/lessons");
export const deleteAssignment = async (_state: CurrentState, data: FormData) =>
  await deleteNumericRecord(data, "assignment", "/list/assignments");
export const deleteResult = async (_state: CurrentState, data: FormData) =>
  await deleteNumericRecord(data, "result", "/list/results");
export const deleteAttendance = async (_state: CurrentState, data: FormData) =>
  await deleteNumericRecord(data, "attendance", "/list/attendances");
export const deleteEvent = async (_state: CurrentState, data: FormData) =>
  await deleteNumericRecord(data, "event", "/list/events");
export const deleteAnnouncement = async (_state: CurrentState, data: FormData) =>
  await deleteNumericRecord(data, "announcement", "/list/announcements");

export const deleteParent = async (
  _state: CurrentState,
  data: FormData,
): Promise<CurrentState> => {
  const access = await requireRole(["admin"]);
  if (!access.ok) return access.state;
  const id = String(data.get("id") ?? "").trim();
  if (!id) return { success: false, error: true, message: "ID wali tidak valid." };
  try {
    await prisma.parent.delete({ where: { id } });
    revalidatePath("/list/parents");
    return { success: true, error: false };
  } catch (error) {
    console.error("Gagal menghapus wali:", error);
    return {
      success: false,
      error: true,
      message: isRecordNotFoundError(error)
        ? "Data wali tidak ditemukan."
        : isForeignKeyError(error)
          ? "Wali masih terhubung dengan data siswa. Pindahkan siswa terlebih dahulu."
          : "Gagal menghapus data wali. Silakan coba lagi.",
    };
  }
};

// ============================================================================
// 5. UJIAN (EXAM)
// ============================================================================

export const createExam = async (
  _currentState: CurrentState,
  data: ExamSchema,
): Promise<CurrentState> => {
  const access = await requireRole(["admin", "teacher"]);
  if (!access.ok) return access.state;
  const parsed = examSchema.safeParse(data);
  if (!parsed.success) return invalidInputState(parsed.error.issues[0]?.message ?? "Data ujian tidak valid.");
  data = parsed.data;

  if (data.endTime <= data.startTime) {
    return {
      success: false,
      error: true,
      message: "Waktu selesai ujian harus setelah waktu mulai.",
    };
  }

  try {
    if (access.role === "teacher") {
      const isTeacherLesson = await prisma.lesson.findFirst({
        where: {
          id: data.lessonId,
          teacherId: access.userId,
        },
        select: { id: true },
      });

      if (!isTeacherLesson) {
        return {
          success: false,
          error: true,
          message:
            "Anda hanya dapat menambahkan ujian pada jadwal pelajaran yang Anda ampu.",
        };
      }
    }

    await prisma.exam.create({
      data: {
        title: data.title.trim(),
        startTime: data.startTime,
        endTime: data.endTime,
        lessonId: data.lessonId,
      },
    });

    revalidatePath("/list/exams");
    return { success: true, error: false };
  } catch (error) {
    console.error(error);
    return {
      success: false,
      error: true,
      message: isForeignKeyError(error)
        ? "Jadwal pelajaran yang dipilih tidak ditemukan."
        : "Gagal menambahkan ujian. Silakan coba lagi.",
    };
  }
};

export const updateExam = async (
  _currentState: CurrentState,
  data: ExamSchema,
): Promise<CurrentState> => {
  const access = await requireRole(["admin", "teacher"]);
  if (!access.ok) return access.state;
  const parsed = examSchema.safeParse(data);
  if (!parsed.success) return invalidInputState(parsed.error.issues[0]?.message ?? "Data ujian tidak valid.");
  data = parsed.data;

  if (!data.id) {
    return {
      success: false,
      error: true,
      message: "ID ujian tidak ditemukan.",
    };
  }

  if (data.endTime <= data.startTime) {
    return {
      success: false,
      error: true,
      message: "Waktu selesai ujian harus setelah waktu mulai.",
    };
  }

  try {
    if (access.role === "teacher") {
      const [existingExam, targetLesson] = await Promise.all([
        prisma.exam.findFirst({
          where: { id: data.id, lesson: { teacherId: access.userId } },
          select: { id: true },
        }),
        prisma.lesson.findFirst({
          where: { id: data.lessonId, teacherId: access.userId },
          select: { id: true },
        }),
      ]);

      if (!existingExam) {
        return {
          success: false,
          error: true,
          message: "Anda tidak memiliki izin untuk mengubah ujian ini.",
        };
      }

      if (!targetLesson) {
        return {
          success: false,
          error: true,
          message:
            "Anda hanya dapat memindahkan ujian ke jadwal pelajaran yang Anda ampu.",
        };
      }
    }

    await prisma.exam.update({
      where: { id: data.id },
      data: {
        title: data.title.trim(),
        startTime: data.startTime,
        endTime: data.endTime,
        lessonId: data.lessonId,
      },
    });

    revalidatePath("/list/exams");
    return { success: true, error: false };
  } catch (error) {
    console.error(error);
    return {
      success: false,
      error: true,
      message: isRecordNotFoundError(error)
        ? "Data ujian tidak ditemukan."
        : isForeignKeyError(error)
          ? "Jadwal pelajaran yang dipilih tidak ditemukan."
          : "Gagal memperbarui ujian. Silakan coba lagi.",
    };
  }
};

export const deleteExam = async (
  _currentState: CurrentState,
  data: FormData,
): Promise<CurrentState> => {
  const access = await requireRole(["admin", "teacher"]);
  if (!access.ok) return access.state;

  const examId = parsePositiveIntId(data.get("id"));
  if (!examId) {
    return {
      success: false,
      error: true,
      message: "ID ujian tidak valid.",
    };
  }

  try {
    if (access.role === "teacher") {
      const existingExam = await prisma.exam.findFirst({
        where: { id: examId, lesson: { teacherId: access.userId } },
        select: { id: true },
      });

      if (!existingExam) {
        return {
          success: false,
          error: true,
          message: "Anda tidak memiliki izin untuk menghapus ujian ini.",
        };
      }
    }

    await prisma.exam.delete({
      where: { id: examId },
    });

    revalidatePath("/list/exams");
    return { success: true, error: false };
  } catch (error) {
    console.error(error);
    return {
      success: false,
      error: true,
      message: isRecordNotFoundError(error)
        ? "Data ujian tidak ditemukan."
        : isForeignKeyError(error)
          ? "Gagal menghapus ujian karena masih memiliki data nilai terkait."
          : "Gagal menghapus ujian. Silakan coba lagi.",
    };
  }
};
