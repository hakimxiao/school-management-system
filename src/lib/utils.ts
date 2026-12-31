type LessonDay = "MONDAY" | "TUESDAY" | "WEDNESDAY" | "THURSDAY" | "FRIDAY";

type LessonSchedule = {
  title: string;
  subjectName?: string;
  day: LessonDay;
  start: Date;
  end: Date;
};

export type CalendarEvent = {
  title: string;
  subjectName?: string;
  start: Date;
  end: Date;
};

const dayOffsets: Record<LessonDay, number> = {
  MONDAY: 0,
  TUESDAY: 1,
  WEDNESDAY: 2,
  THURSDAY: 3,
  FRIDAY: 4,
};

// Mendapatkan tanggal Senin pada minggu berjalan.
const getLatestMonday = (): Date => {
  const today = new Date();

  const daysSinceMonday = (today.getDay() + 6) % 7;

  const latestMonday = new Date(today);

  latestMonday.setDate(today.getDate() - daysSinceMonday);
  latestMonday.setHours(0, 0, 0, 0);

  return latestMonday;
};

export const adjustScheduleToCurrentWeek = (
  lessons: LessonSchedule[],
): CalendarEvent[] => {
  const latestMonday = getLatestMonday();

  return lessons.map((lesson) => {
    const adjustedStartDate = new Date(latestMonday);

    // Menentukan tanggal berdasarkan hari pelajaran.
    adjustedStartDate.setDate(latestMonday.getDate() + dayOffsets[lesson.day]);

    // Menggunakan jam mulai dari database.
    adjustedStartDate.setHours(
      lesson.start.getHours(),
      lesson.start.getMinutes(),
      lesson.start.getSeconds(),
      lesson.start.getMilliseconds(),
    );

    // Menentukan jam selesai.
    const adjustedEndDate = new Date(adjustedStartDate);

    adjustedEndDate.setHours(
      lesson.end.getHours(),
      lesson.end.getMinutes(),
      lesson.end.getSeconds(),
      lesson.end.getMilliseconds(),
    );

    return {
      title: lesson.title,
      subjectName: lesson.subjectName,
      start: adjustedStartDate,
      end: adjustedEndDate,
    };
  });
};
