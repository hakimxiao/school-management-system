"use client";

import { Calendar, momentLocalizer, Views, View } from "react-big-calendar";

import moment from "moment";

import "moment/locale/id";

import { useState } from "react";

import "react-big-calendar/lib/css/react-big-calendar.css";
import { type CalendarEvent } from "@/lib/utils";
import SubjectIcon from "@/components/SubjectIcon";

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
    <div className="flex flex-col gap-3">
      {data.length === 0 && (
        <div className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/80 px-3.5 py-2.5 text-xs text-slate-600">
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            className="size-4 shrink-0 text-indigo-500"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M10 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-5.25h.008v.008H10V6.75Z"
            />
          </svg>
          <span>Belum ada sesi jadwal pelajaran terdaftar untuk minggu ini.</span>
        </div>
      )}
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
        components={{
          event: ({ event }) => (
            <div
              className="flex h-full min-w-0 items-center gap-1 overflow-hidden"
              title={event.subjectName ? `${event.subjectName} · ${event.title}` : event.title}
            >
              {event.subjectName && (
                <SubjectIcon
                  name={event.subjectName}
                  size={20}
                  className="rounded bg-white/90 p-0.5"
                />
              )}
              <span className="truncate">{event.subjectName ?? event.title}</span>
            </div>
          ),
        }}
        style={{ height: 650 }}
        min={new Date(1970, 0, 1, 7, 0, 0)}
        max={new Date(1970, 0, 1, 17, 0, 0)}
      />
    </div>
  );
};

export default BigCalendar;
