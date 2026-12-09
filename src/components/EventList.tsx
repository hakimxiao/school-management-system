import { db } from "../../prisma/db";

const EventList = async ({
  dateParams,
}: {
  dateParams: string | undefined;
}) => {
  const parseDate = (dateString?: string): Date => {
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

  const selectedDate = parseDate(dateParams);

  const startDate = new Date(
    selectedDate.getFullYear(),
    selectedDate.getMonth(),
    selectedDate.getDate(),
  );

  const nextDate = new Date(
    selectedDate.getFullYear(),
    selectedDate.getMonth(),
    selectedDate.getDate() + 1,
  );

  const data = await db.orm.public.Event.where((e) =>
    e.startTime.gte(startDate),
  )
    .where((e) => e.startTime.lt(nextDate))
    .all();

  if (data.length === 0) {
    return (
      <p className="text-sm text-gray-400 text-center py-6">
        Tidak ada agenda pada tanggal ini.
      </p>
    );
  }

  return data.map((event) => (
    <div
      key={event.id}
      className="p-5 rounded-md border-2 border-x-gray-100 border-t-4 odd:border-t-lamaSky even:border-t-lamaPurple"
    >
      <div className="flex items-center justify-between">
        <h1 className="font-semibold text-gray-600">{event.title}</h1>

        <span className="text-gray-300 text-xs">
          {event.startTime.toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
          })}
        </span>
      </div>

      <p className="mt-2 text-gray-400 text-xs">{event.description}</p>
    </div>
  ));
};

export default EventList;
