"use client";

import { Calendar, momentLocalizer, Views, View } from "react-big-calendar";
import moment from "moment";
import "moment/locale/id";
import { calendarEvents } from "@/lib/data";
import { useState } from "react";

import "react-big-calendar/lib/css/react-big-calendar.css";

moment.locale("id");
const localizer = momentLocalizer(moment);
const messages = {
  allDay: "Sepanjang hari",
  previous: "Sebelumnya",
  next: "Berikutnya",
  today: "Hari ini",
  month: "Bulan",
  week: "Minggu",
  work_week: "Hari kerja",
  day: "Hari",
  agenda: "Agenda",
  date: "Tanggal",
  time: "Waktu",
  event: "Kegiatan",
  noEventsInRange: "Tidak ada kegiatan pada rentang waktu ini.",
  showMore: (total: number) => `+ ${total} kegiatan lainnya`,
};

const BigCalendar = () => {
  const [view, setView] = useState<View>(Views.WORK_WEEK);

  const handleOnChangeView = (selectedView: View) => {
    setView(selectedView);
  };

  return (
    <Calendar
      localizer={localizer}
      events={calendarEvents}
      messages={messages}
      startAccessor="start"
      endAccessor="end"
      views={["work_week", "day"]}
      view={view}
      style={{ height: "98%" }}
      onView={handleOnChangeView}
      min={new Date(2025, 1, 0, 8, 0, 0)}
      max={new Date(2025, 1, 0, 17, 0, 0)}
      culture="id"
    />
  );
};

export default BigCalendar;
