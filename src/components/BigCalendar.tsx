"use client";

import { Calendar, momentLocalizer, Views, View } from "react-big-calendar";

import moment from "moment";

import "moment/locale/id";

import { calendarEvents } from "@/lib/data";

import { useState } from "react";

import "react-big-calendar/lib/css/react-big-calendar.css";
import { type CalendarEvent } from "@/lib/utils";

moment.locale("id");

const localizer = momentLocalizer(moment);

type BigCalendarProps = {
  data: CalendarEvent[];
};

const messages = {
  allDay: "Sepanjang hari",
  previous: "Sebelumnya",
  next: "Berikutnya",
  today: "Hari ini",
  month: "Bulan",
  week: "Minggu",
  work_week: "Hari kerja",
  day: "Harian",
  agenda: "Agenda",
  date: "Tanggal",
  time: "Waktu",
  event: "Jadwal",
  noEventsInRange: "Tidak ada kegiatan pada rentang waktu ini.",
  showMore: (total: number) => `+ ${total} jadwal lainnya`,
};

const formats = {
  dateFormat: "DD",
  dayFormat: "ddd DD/MM",
  weekdayFormat: "dddd",
  monthHeaderFormat: "MMMM YYYY",
  dayHeaderFormat: "dddd, DD MMMM YYYY",

  dayRangeHeaderFormat: ({ start, end }: { start: Date; end: Date }) =>
    `${moment(start).format("DD MMMM YYYY")} - ${moment(end).format("DD MMMM YYYY")}`,

  timeGutterFormat: "HH.mm",

  eventTimeRangeFormat: ({ start, end }: { start: Date; end: Date }) =>
    `${moment(start).format("HH.mm")} - ${moment(end).format("HH.mm")}`,
};

const BigCalendar = ({ data }: BigCalendarProps) => {
  const [view, setView] = useState<View>(Views.WORK_WEEK);

  return (
    <div>
      <Calendar
        localizer={localizer}
        events={data}
        messages={messages}
        formats={formats}
        startAccessor="start"
        endAccessor="end"
        views={[Views.WORK_WEEK, Views.DAY]}
        view={view}
        onView={setView}
        culture="id"
        style={{ height: 650 }}
        min={new Date(1970, 0, 1, 7, 0, 0)}
        max={new Date(1970, 0, 1, 17, 0, 0)}
      />
    </div>
  );
};

export default BigCalendar;
