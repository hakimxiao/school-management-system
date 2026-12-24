"use server";

import { auth, clerkClient } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { db } from "../../prisma/db";
import type {
  ClassSchema,
  ExamSchema,
  StudentSchema,
  SubjectSchema,
  TeacherSchema,
} from "./formValidationSchemas";

export type CurrentState = {
  success: boolean;
  error: boolean;
  message?: string;
};

type ActionAuthResult =
  | { ok: true; userId: string; role: string }
  | { ok: false; state: CurrentState };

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

const getPgErrorCode = (error: unknown): string | undefined => {
  if (!error || typeof error !== "object") return undefined;
  const err = error as {
    code?: unknown;
    sqlState?: unknown;
    cause?: { code?: unknown; sqlState?: unknown };
  };
  const candidate =
    err.sqlState ?? err.code ?? err.cause?.sqlState ?? err.cause?.code;
  return typeof candidate === "string" ? candidate : undefined;
};

const isUniqueConstraintError = (error: unknown): boolean => {
  if (!error || typeof error !== "object") return false;
  const code = getPgErrorCode(error);
  const message = String((error as { message?: unknown }).message ?? "");
  return (
    code === "23505" ||
    message.includes("23505") ||
    message.toLowerCase().includes("unique constraint") ||
    message.toLowerCase().includes("duplicate key")
  );
};

const isForeignKeyError = (error: unknown): boolean => {
  if (!error || typeof error !== "object") return false;
  const code = getPgErrorCode(error);
  const message = String((error as { message?: unknown }).message ?? "");
  return (
    code === "23503" ||
    message.includes("23503") ||
    message.toLowerCase().includes("foreign key constraint") ||
    message.toLowerCase().includes("violates foreign key")
  );
};

const isClerkNotFoundError = (error: unknown): boolean => {
  if (!error || typeof error !== "object") return false;
  return (error as { status?: unknown }).status === 404;
};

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

const parseTeacherIds = (ids?: string[]): string[] =>
  Array.from(new Set((ids ?? []).map((id) => id.trim()).filter(Boolean)));

const parseSubjectIds = (ids?: string[]): number[] =>
  Array.from(
    new Set(
      (ids ?? [])
        .map((id) => Number(id))
        .filter((id) => Number.isInteger(id) && id > 0),
    ),
  );

// ==================== SUBJECT ====================

export const createSubject = async (
  _currentState: CurrentState,
  data: SubjectSchema,
): Promise<CurrentState> => {
  const access = await requireRole(["admin"]);
  if (!access.ok) return access.state;

  try {
    const trimmedName = data.name.trim();
    const teacherIds = parseTeacherIds(data.teachers);

    await db.transaction(async (tx) => {
      const createdSubject = await tx.orm.public.Subject.create({
        name: trimmedName,
      });

      if (teacherIds.length > 0) {
        await tx.orm.public.TeacherSubject.createAndCount(
          teacherIds.map((teacherId) => ({
            teacherId,
            subjectId: createdSubject.id,
          })),
        );
      }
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
        : isForeignKeyError(error)
          ? "Salah satu guru pengampu tidak ditemukan."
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

  if (!data.id) {
    return {
      success: false,
      error: true,
      message: "ID mata pelajaran tidak ditemukan.",
    };
  }

  const subjectId = data.id;

  try {
    const trimmedName = data.name.trim();
    const teacherIds = parseTeacherIds(data.teachers);

    const updated = await db.transaction(async (tx) => {
      const subject = await tx.orm.public.Subject.where((item) =>
        item.id.eq(subjectId),
      ).update({
        name: trimmedName,
      });

      if (!subject) return null;

      await tx.orm.public.TeacherSubject.where((ts) =>
        ts.subjectId.eq(subjectId),
      ).deleteAndCount();

      if (teacherIds.length > 0) {
        await tx.orm.public.TeacherSubject.createAndCount(
          teacherIds.map((teacherId) => ({
            teacherId,
            subjectId,
          })),
        );
      }

      return subject;
    });

    if (!updated) {
      return {
        success: false,
        error: true,
        message: "Data mata pelajaran tidak ditemukan.",
      };
    }

    revalidatePath("/list/subjects");
    return { success: true, error: false };
  } catch (error) {
    console.error(error);
    return {
      success: false,
      error: true,
      message: isUniqueConstraintError(error)
        ? "Nama mata pelajaran sudah digunakan oleh data lain."
        : isForeignKeyError(error)
          ? "Salah satu guru pengampu tidak ditemukan."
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
    const deleted = await db.transaction(async (tx) => {
      await tx.orm.public.TeacherSubject.where((ts) =>
        ts.subjectId.eq(subjectId),
      ).deleteAndCount();

      return tx.orm.public.Subject.where((subject) =>
        subject.id.eq(subjectId),
      ).delete();
    });

    if (!deleted) {
      return {
        success: false,
        error: true,
        message: "Data mata pelajaran tidak ditemukan.",
      };
    }

    revalidatePath("/list/subjects");
    return { success: true, error: false };
  } catch (error) {
    console.error(error);
    return {
      success: false,
      error: true,
      message: isForeignKeyError(error)
        ? "Gagal menghapus mata pelajaran karena masih digunakan pada jadwal pelajaran."
        : "Gagal menghapus mata pelajaran. Silakan coba lagi.",
    };
  }
};

// ==================== CLASS ====================

export const createClass = async (
  _currentState: CurrentState,
  data: ClassSchema,
): Promise<CurrentState> => {
  const access = await requireRole(["admin"]);
  if (!access.ok) return access.state;

  try {
    await db.orm.public.Class.create({
      name: data.name.trim(),
      capacity: data.capacity,
      gradeId: data.gradeId,
      supervisorId: data.supervisorId.trim(),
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

  if (!data.id) {
    return {
      success: false,
      error: true,
      message: "ID kelas tidak ditemukan.",
    };
  }

  const classId = data.id;

  try {
    const updated = await db.orm.public.Class.where((item) =>
      item.id.eq(classId),
    ).update({
      name: data.name.trim(),
      capacity: data.capacity,
      gradeId: data.gradeId,
      supervisorId: data.supervisorId.trim(),
    });

    if (!updated) {
      return {
        success: false,
        error: true,
        message: "Data kelas tidak ditemukan.",
      };
    }

    revalidatePath("/list/classes");
    return { success: true, error: false };
  } catch (error) {
    console.error(error);
    return {
      success: false,
      error: true,
      message: isUniqueConstraintError(error)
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
    const deleted = await db.orm.public.Class.where((item) =>
      item.id.eq(classId),
    ).delete();

    if (!deleted) {
      return {
        success: false,
        error: true,
        message: "Data kelas tidak ditemukan.",
      };
    }

    revalidatePath("/list/classes");
    return { success: true, error: false };
  } catch (error) {
    console.error(error);
    return {
      success: false,
      error: true,
      message: isForeignKeyError(error)
        ? "Gagal menghapus kelas karena masih memiliki siswa, jadwal pelajaran, agenda, atau pengumuman terkait."
        : "Gagal menghapus kelas. Silakan coba lagi.",
    };
  }
};

// ==================== TEACHER ====================

export const createTeacher = async (
  _currentState: CurrentState,
  data: TeacherSchema,
): Promise<CurrentState> => {
  const access = await requireRole(["admin"]);
  if (!access.ok) return access.state;

  const password = data.password?.trim() ?? "";
  if (password.length < 8) {
    return {
      success: false,
      error: true,
      message: "Kata sandi wajib diisi minimal 8 karakter untuk akun guru baru.",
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

    const subjectIds = parseSubjectIds(data.subjects);

    await db.transaction(async (tx) => {
      await tx.orm.public.Teacher.create({
        id: user.id,
        username: data.username.trim(),
        name: data.name.trim(),
        surname: data.surname.trim(),
        email: email || null,
        phone: data.phone?.trim() || null,
        address: data.address.trim() || null,
        img: data.img || null,
        bloodType: data.bloodType,
        sex: data.sex,
      });

      if (subjectIds.length > 0) {
        await tx.orm.public.TeacherSubject.createAndCount(
          subjectIds.map((subjectId) => ({
            teacherId: user.id,
            subjectId,
          })),
        );
      }
    });

    revalidatePath("/list/teachers");
    return { success: true, error: false };
  } catch (error) {
    console.error(error);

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
          : isForeignKeyError(error)
            ? "Salah satu mata pelajaran yang dipilih tidak ditemukan."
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
    await client.users.updateUser(teacherId, {
      username: data.username.trim(),
      ...(password !== "" ? { password } : {}),
      firstName: data.name.trim(),
      lastName: data.surname.trim(),
    });
    await syncClerkPrimaryEmail(client, teacherId, email);

    const subjectIds = parseSubjectIds(data.subjects);

    const updated = await db.transaction(async (tx) => {
      const teacher = await tx.orm.public.Teacher.where((item) =>
        item.id.eq(teacherId),
      ).update({
        username: data.username.trim(),
        name: data.name.trim(),
        surname: data.surname.trim(),
        email: email || null,
        phone: data.phone?.trim() || null,
        address: data.address.trim() || null,
        img: data.img || null,
        bloodType: data.bloodType,
        sex: data.sex,
      });

      if (!teacher) return null;

      await tx.orm.public.TeacherSubject.where((ts) =>
        ts.teacherId.eq(teacherId),
      ).deleteAndCount();

      if (subjectIds.length > 0) {
        await tx.orm.public.TeacherSubject.createAndCount(
          subjectIds.map((subjectId) => ({
            teacherId,
            subjectId,
          })),
        );
      }

      return teacher;
    });

    if (!updated) {
      return {
        success: false,
        error: true,
        message: "Data guru tidak ditemukan.",
      };
    }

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
        (isUniqueConstraintError(error)
          ? "Username, email, atau nomor telepon sudah digunakan oleh guru lain."
          : isForeignKeyError(error)
            ? "Salah satu mata pelajaran yang dipilih tidak ditemukan."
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
    const deleted = await db.transaction(async (tx) => {
      await tx.orm.public.TeacherSubject.where((ts) =>
        ts.teacherId.eq(id),
      ).deleteAndCount();

      return tx.orm.public.Teacher.where((item) => item.id.eq(id)).delete();
    });

    if (!deleted) {
      return {
        success: false,
        error: true,
        message: "Data guru tidak ditemukan.",
      };
    }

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
      message: isForeignKeyError(error)
        ? "Gagal menghapus guru karena masih menjadi wali kelas atau pengajar jadwal pelajaran."
        : "Gagal menghapus data guru. Silakan coba lagi.",
    };
  }
};

// ==================== STUDENT ====================

export const createStudent = async (
  _currentState: CurrentState,
  data: StudentSchema,
): Promise<CurrentState> => {
  const access = await requireRole(["admin"]);
  if (!access.ok) return access.state;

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
    const classItem = await db.orm.public.Class.where((c) =>
      c.id.eq(data.classId),
    )
      .select("id", "capacity")
      .first();

    if (!classItem) {
      return {
        success: false,
        error: true,
        message: "Kelas yang dipilih tidak ditemukan.",
      };
    }

    const studentCount = await db.orm.public.Student.where((s) =>
      s.classId.eq(data.classId),
    ).aggregate((aggregate) => ({
      total: aggregate.count(),
    }));

    if (studentCount.total >= classItem.capacity) {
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

    await db.orm.public.Student.create({
      id: user.id,
      username: data.username.trim(),
      name: data.name.trim(),
      surname: data.surname.trim(),
      email: email || null,
      phone: data.phone?.trim() || null,
      address: data.address.trim() || null,
      img: data.img || null,
      bloodType: data.bloodType,
      sex: data.sex,
      gradeId: data.gradeId,
      classId: data.classId,
      parentId: data.parentId.trim(),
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
    await client.users.updateUser(studentId, {
      username: data.username.trim(),
      ...(password !== "" ? { password } : {}),
      firstName: data.name.trim(),
      lastName: data.surname.trim(),
    });
    await syncClerkPrimaryEmail(client, studentId, email);

    const updated = await db.orm.public.Student.where((item) =>
      item.id.eq(studentId),
    ).update({
      username: data.username.trim(),
      name: data.name.trim(),
      surname: data.surname.trim(),
      email: email || null,
      phone: data.phone?.trim() || null,
      address: data.address.trim() || null,
      img: data.img || null,
      bloodType: data.bloodType,
      sex: data.sex,
      gradeId: data.gradeId,
      classId: data.classId,
      parentId: data.parentId.trim(),
    });

    if (!updated) {
      return {
        success: false,
        error: true,
        message: "Data siswa tidak ditemukan.",
      };
    }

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
        (isUniqueConstraintError(error)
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
    const deleted = await db.orm.public.Student.where((item) =>
      item.id.eq(id),
    ).delete();

    if (!deleted) {
      return {
        success: false,
        error: true,
        message: "Data siswa tidak ditemukan.",
      };
    }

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
      message: isForeignKeyError(error)
        ? "Gagal menghapus siswa karena masih memiliki data nilai atau kehadiran terkait."
        : "Gagal menghapus data siswa. Silakan coba lagi.",
    };
  }
};

// ==================== EXAM ====================

export const createExam = async (
  _currentState: CurrentState,
  data: ExamSchema,
): Promise<CurrentState> => {
  const access = await requireRole(["admin", "teacher"]);
  if (!access.ok) return access.state;

  if (data.endTime <= data.startTime) {
    return {
      success: false,
      error: true,
      message: "Waktu selesai ujian harus setelah waktu mulai.",
    };
  }

  try {
    if (access.role === "teacher") {
      const teacherLesson = await db.orm.public.Lesson.where((lesson) =>
        lesson.id.eq(data.lessonId),
      )
        .select("id", "teacherId")
        .first();

      if (!teacherLesson || teacherLesson.teacherId !== access.userId) {
        return {
          success: false,
          error: true,
          message:
            "Anda hanya dapat menambahkan ujian pada jadwal pelajaran yang Anda ampu.",
        };
      }
    }

    await db.orm.public.Exam.create({
      title: data.title.trim(),
      startTime: data.startTime,
      endTime: data.endTime,
      lessonId: data.lessonId,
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

  const examId = data.id;

  try {
    if (access.role === "teacher") {
      const existingExam = await db.orm.public.Exam.where((exam) =>
        exam.id.eq(examId),
      )
        .include("lesson", (lesson) => lesson.select("id", "teacherId"))
        .first();

      if (!existingExam || existingExam.lesson?.teacherId !== access.userId) {
        return {
          success: false,
          error: true,
          message: "Anda tidak memiliki izin untuk mengubah ujian ini.",
        };
      }

      const teacherLesson = await db.orm.public.Lesson.where((lesson) =>
        lesson.id.eq(data.lessonId),
      )
        .select("id", "teacherId")
        .first();

      if (!teacherLesson || teacherLesson.teacherId !== access.userId) {
        return {
          success: false,
          error: true,
          message:
            "Anda hanya dapat memindahkan ujian ke jadwal pelajaran yang Anda ampu.",
        };
      }
    }

    const updated = await db.orm.public.Exam.where((exam) =>
      exam.id.eq(examId),
    ).update({
      title: data.title.trim(),
      startTime: data.startTime,
      endTime: data.endTime,
      lessonId: data.lessonId,
    });

    if (!updated) {
      return {
        success: false,
        error: true,
        message: "Data ujian tidak ditemukan.",
      };
    }

    revalidatePath("/list/exams");
    return { success: true, error: false };
  } catch (error) {
    console.error(error);
    return {
      success: false,
      error: true,
      message: isForeignKeyError(error)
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
      const existingExam = await db.orm.public.Exam.where((exam) =>
        exam.id.eq(examId),
      )
        .include("lesson", (lesson) => lesson.select("id", "teacherId"))
        .first();

      if (!existingExam || existingExam.lesson?.teacherId !== access.userId) {
        return {
          success: false,
          error: true,
          message: "Anda tidak memiliki izin untuk menghapus ujian ini.",
        };
      }
    }

    const deleted = await db.orm.public.Exam.where((exam) =>
      exam.id.eq(examId),
    ).delete();

    if (!deleted) {
      return {
        success: false,
        error: true,
        message: "Data ujian tidak ditemukan.",
      };
    }

    revalidatePath("/list/exams");
    return { success: true, error: false };
  } catch (error) {
    console.error(error);
    return {
      success: false,
      error: true,
      message: isForeignKeyError(error)
        ? "Gagal menghapus ujian karena masih memiliki data nilai terkait."
        : "Gagal menghapus ujian. Silakan coba lagi.",
    };
  }
};
