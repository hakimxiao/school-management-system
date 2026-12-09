"use client";

import { useRouter } from "next/navigation";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";

type ValuePiece = Date | null;
type Value = ValuePiece | [ValuePiece, ValuePiece];

const parseLocalDate = (dateString?: string): Date => {
  if (!dateString) return new Date();

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateString);

  if (!match) return new Date();

  const [, year, month, day] = match;

  const parsedDate = new Date(Number(year), Number(month) - 1, Number(day));

  if (
    parsedDate.getFullYear() !== Number(year) ||
    parsedDate.getMonth() !== Number(month) - 1 ||
    parsedDate.getDate() !== Number(day)
  ) {
    return new Date();
  }

  return parsedDate;
};

const formatLocalDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const EventCalendar = ({ selectedDate }: { selectedDate?: string }) => {
  const router = useRouter();

  const calendarValue = parseLocalDate(selectedDate);

  const handleChange = (newValue: Value) => {
    if (newValue instanceof Date) {
      const formattedDate = formatLocalDate(newValue);

      router.push(`?date=${formattedDate}`, {
        scroll: false,
      });
    }
  };

  return (
    <Calendar locale="id-ID" onChange={handleChange} value={calendarValue} />
  );
};

export default EventCalendar;
