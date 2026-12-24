import Link from "next/link";
import EventList from "./EventList";
import EventCalendar from "./EventCalendar";

const EventCalendarContainer = ({
  selectedDate,
}: {
  selectedDate?: string;
}) => {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <EventCalendar selectedDate={selectedDate} />

      <div className="mb-3.5 mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
        <div>
          <h2 className="text-base font-bold tracking-tight text-slate-900">
            Agenda Sekolah
          </h2>
          <p className="text-xs text-slate-500">Kegiatan pada tanggal terpilih</p>
        </div>
        <Link
          href="/list/events"
          prefetch={false}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-indigo-600 transition-colors hover:bg-indigo-50 hover:text-indigo-700"
        >
          Lihat semua
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            className="size-3.5"
          >
            <path
              d="M6 4L10 8L6 12"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </Link>
      </div>

      <div className="flex flex-col gap-3">
        <EventList dateParams={selectedDate} />
      </div>
    </div>
  );
};

export default EventCalendarContainer;
