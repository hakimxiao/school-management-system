import Image from "next/image";
import EventList from "./EventList";
import EventCalendar from "./EventCalendar";

const EventCalendarContainer = ({
  selectedDate,
}: {
  selectedDate?: string;
}) => {
  return (
    <div className="bg-white p-4 rounded-lg">
      <EventCalendar />

      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold my-4">Agenda</h1>
        <Image src="/moreDark.png" alt="Opsi lainnya" width={20} height={20} />
      </div>

      <div className="flex flex-col gap-4">
        <EventList dateParams={selectedDate} />
      </div>
    </div>
  );
};

export default EventCalendarContainer;
