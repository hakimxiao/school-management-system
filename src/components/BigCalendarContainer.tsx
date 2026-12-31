import prisma from "@/lib/prisma";
import { adjustScheduleToCurrentWeek } from "@/lib/utils";
import BigCalendar from "./BigCalendar";

type BigCalendarProps =
  | {
      type: "teacherId";
      id: string;
    }
  | {
      type: "classId";
      id: number;
    };

const BigCalendarContainer = async (props: BigCalendarProps) => {
  const dataRes = await prisma.lesson.findMany({
    where: {
      ...(props.type === "teacherId"
        ? { teacherId: props.id }
        : { classId: props.id }),
    },
    include: { subject: true },
  });

  const data = dataRes.map((lesson) => ({
    title: lesson.name,
    subjectName: lesson.subject.name,
    day: lesson.day,
    start: lesson.startTime,
    end: lesson.endTime,
  }));

  const schedule = adjustScheduleToCurrentWeek(data);

  return <BigCalendar data={schedule} />;
};

export default BigCalendarContainer;
