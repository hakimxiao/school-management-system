import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { cache } from "react";
import FormModal from "./FormModal";

export type FormContainerProps = {
  table:
    | "teacher"
    | "student"
    | "parent"
    | "subject"
    | "class"
    | "lesson"
    | "exam"
    | "assignment"
    | "result"
    | "attendance"
    | "event"
    | "announcement";
  type: "create" | "update" | "delete";
  data?: any;
  id?: number | string;
};

/**
 * Helper ter-cache per request untuk mencegah query berulang ketika satu halaman
 * merender banyak tombol "Ubah" di setiap baris tabel.
 */
const getTeachersOptions = cache(async () =>
  prisma.teacher.findMany({
    select: { id: true, name: true, surname: true },
    orderBy: { name: "asc" },
  }),
);

const getParentsOptions = cache(async () =>
  prisma.parent.findMany({
    select: {
      id: true,
      name: true,
      surname: true,
      username: true,
      email: true,
      phone: true,
    },
    orderBy: [{ name: "asc" }, { surname: "asc" }],
  }),
);

const getStudentsOptions = cache(async () =>
  prisma.student.findMany({
    select: { id: true, name: true, surname: true, username: true },
    orderBy: [{ name: "asc" }, { surname: "asc" }],
  }),
);

const getGradesOptions = cache(async () =>
  prisma.grade.findMany({
    select: { id: true, level: true },
    orderBy: { level: "asc" },
  }),
);

const getClassesOptions = cache(async () =>
  prisma.class.findMany({
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  }),
);

const getSubjectsOptions = cache(async () =>
  prisma.subject.findMany({
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  }),
);

const getClassesWithStudentCount = cache(async () =>
  prisma.class.findMany({
    include: { _count: { select: { students: true } } },
    orderBy: { name: "asc" },
  }),
);

const getLessonsOptions = cache(async (teacherId?: string) =>
  prisma.lesson.findMany({
    where: teacherId ? { teacherId } : undefined,
    include: { subject: true, class: true },
    orderBy: { name: "asc" },
  }),
);

const getExamsOptions = cache(async (teacherId?: string) =>
  prisma.exam.findMany({
    where: teacherId ? { lesson: { teacherId } } : undefined,
    include: { lesson: { include: { subject: true, class: true } } },
    orderBy: { title: "asc" },
  }),
);

const getAssignmentsOptions = cache(async (teacherId?: string) =>
  prisma.assignment.findMany({
    where: teacherId ? { lesson: { teacherId } } : undefined,
    include: { lesson: { include: { subject: true, class: true } } },
    orderBy: { title: "asc" },
  }),
);

/**
 * Server Component pembungkus `FormModal` untuk memuat data relasi dropdown
 * (seperti daftar guru, tingkat kelas, mata pelajaran, atau jadwal) dari Prisma.
 */
const FormContainer = async ({ table, type, data, id }: FormContainerProps) => {
  let relatedData = {};

  const { userId, sessionClaims } = await auth();
  const role = sessionClaims?.metadata?.role;

  if (type !== "delete") {
    switch (table) {
      case "subject": {
        const subjectTeachers = await getTeachersOptions();
        relatedData = { teachers: subjectTeachers };
        break;
      }
      case "class": {
        const [classGrades, classTeachers] = await Promise.all([
          getGradesOptions(),
          getTeachersOptions(),
        ]);
        relatedData = { teachers: classTeachers, grades: classGrades };
        break;
      }
      case "teacher": {
        const teacherSubjects = await getSubjectsOptions();
        relatedData = { subjects: teacherSubjects };
        break;
      }
      case "student": {
        const [studentGrades, studentClasses, studentParents] = await Promise.all([
          getGradesOptions(),
          getClassesWithStudentCount(),
          getParentsOptions(),
        ]);
        relatedData = {
          classes: studentClasses,
          grades: studentGrades,
          parents: studentParents,
        };
        break;
      }
      case "lesson": {
        const [lessonSubjects, lessonClasses, lessonTeachers] = await Promise.all([
          getSubjectsOptions(),
          getClassesOptions(),
          getTeachersOptions(),
        ]);
        relatedData = {
          subjects: lessonSubjects,
          classes: lessonClasses,
          teachers: lessonTeachers,
        };
        break;
      }
      case "exam":
      case "assignment": {
        const examLessons = await getLessonsOptions(
          role === "teacher" && userId ? userId : undefined,
        );
        relatedData = { lessons: examLessons };
        break;
      }
      case "attendance": {
        const [students, lessons] = await Promise.all([
          getStudentsOptions(),
          getLessonsOptions(role === "teacher" && userId ? userId : undefined),
        ]);
        relatedData = { students, lessons };
        break;
      }
      case "result": {
        const teacherId = role === "teacher" && userId ? userId : undefined;
        const [students, exams, assignments] = await Promise.all([
          getStudentsOptions(),
          getExamsOptions(teacherId),
          getAssignmentsOptions(teacherId),
        ]);
        relatedData = { students, exams, assignments };
        break;
      }
      case "event":
      case "announcement": {
        relatedData = { classes: await getClassesOptions() };
        break;
      }
      default:
        break;
    }
  }

  return (
    <div>
      <FormModal
        table={table}
        type={type}
        data={data}
        id={id}
        relatedData={relatedData}
      />
    </div>
  );
};

export default FormContainer;
