import { auth } from "@clerk/nextjs/server";
import { cache } from "react";
import { db } from "../../prisma/db";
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

const getTeachersOptions = cache(async () =>
  db.orm.public.Teacher.select("id", "name", "surname")
    .orderBy((teacher) => teacher.name.asc())
    .all(),
);

const getGradesOptions = cache(async () =>
  db.orm.public.Grade.select("id", "level")
    .orderBy((grade) => grade.level.asc())
    .all(),
);

const getSubjectsOptions = cache(async () =>
  db.orm.public.Subject.select("id", "name")
    .orderBy((subject) => subject.name.asc())
    .all(),
);

const getClassesWithStudentCount = cache(async () => {
  const [classes, studentCounts] = await Promise.all([
    db.orm.public.Class.select("id", "name", "capacity")
      .orderBy((classRow) => classRow.name.asc())
      .all(),
    db.orm.public.Student.groupBy("classId").aggregate((aggregate) => ({
      total: aggregate.count(),
    })),
  ]);

  const countByClassId = new Map(
    studentCounts.map((item) => [item.classId, item.total]),
  );

  return classes.map((classRow) => ({
    ...classRow,
    _count: {
      students: countByClassId.get(classRow.id) ?? 0,
    },
  }));
});

const getLessonsOptions = cache(async (teacherId?: string) => {
  const lessonsQuery = teacherId
    ? db.orm.public.Lesson.where((lesson) => lesson.teacherId.eq(teacherId))
    : db.orm.public.Lesson;

  return lessonsQuery
    .select("id", "name")
    .orderBy((lesson) => lesson.name.asc())
    .all();
});

const FormContainer = async ({ table, type, data, id }: FormContainerProps) => {
  let relatedData = {};

  const { userId, sessionClaims } = await auth();
  const role = sessionClaims?.metadata?.role;
  const currentUserId = userId;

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
        const [studentGrades, studentClasses] = await Promise.all([
          getGradesOptions(),
          getClassesWithStudentCount(),
        ]);
        relatedData = { classes: studentClasses, grades: studentGrades };
        break;
      }
      case "exam": {
        const examLessons = await getLessonsOptions(
          role === "teacher" && currentUserId ? currentUserId : undefined,
        );
        relatedData = { lessons: examLessons };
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
