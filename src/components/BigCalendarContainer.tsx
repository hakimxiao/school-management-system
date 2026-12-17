import { adjustScheduleToCurrentWeek } from "@/lib/utils";
import { db } from "../../prisma/db";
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
  const dataRes = await db.orm.public.Lesson.where((lesson) => {
    if (props.type === "teacherId") {
      return lesson.teacherId.eq(props.id);
    }

    return lesson.classId.eq(props.id);
  }).all();

  const data = dataRes.map((lesson) => ({
    title: lesson.name,
    day: lesson.day,
    start: lesson.startTime,
    end: lesson.endTime,
  }));

  const schedule = adjustScheduleToCurrentWeek(data);

  return (
    <div className="">
      <BigCalendar data={schedule} />
    </div>
  );
};

export default BigCalendarContainer;
