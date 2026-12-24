import prisma from "@/lib/prisma";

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

const EventList = async ({
  dateParams,
}: {
  dateParams: string | undefined;
}) => {
  const selectedDate = parseLocalDate(dateParams);

  const startOfDay = new Date(
    selectedDate.getFullYear(),
    selectedDate.getMonth(),
    selectedDate.getDate(),
    0,
    0,
    0,
    0,
  );

  const endOfDay = new Date(
    selectedDate.getFullYear(),
    selectedDate.getMonth(),
    selectedDate.getDate(),
    23,
    59,
    59,
    999,
  );

  const data = await prisma.event.findMany({
    where: {
      startTime: {
        gte: startOfDay,
        lte: endOfDay,
      },
    },
    orderBy: { startTime: "asc" },
  });

  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-7 text-center">
        <span className="flex size-9 items-center justify-center rounded-xl bg-white text-slate-400 shadow-2xs ring-1 ring-slate-200/70">
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            className="size-4.5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6.75 3v1.5M13.25 3v1.5M3.5 7.5h13M4.75 4.5h10.5A1.25 1.25 0 0 1 16.5 5.75v9.5a1.25 1.25 0 0 1-1.25 1.25H4.75A1.25 1.25 0 0 1 3.5 15.25v-9.5A1.25 1.25 0 0 1 4.75 4.5Z"
            />
          </svg>
        </span>
        <p className="text-xs font-medium text-slate-500">
          Tidak ada agenda terjadwal pada tanggal ini.
        </p>
      </div>
    );
  }

  return data.map((event) => (
    <div
      key={event.id}
      className="group rounded-xl border border-slate-200/80 border-l-4 bg-slate-50/50 p-4 transition-all odd:border-l-indigo-500 even:border-l-sky-500 hover:bg-white hover:shadow-xs"
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-sm font-semibold text-slate-800">{event.title}</h3>

        <span className="shrink-0 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200/80">
          {event.startTime.toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
          })}
        </span>
      </div>

      <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
        {event.description}
      </p>
    </div>
  ));
};

export default EventList;
