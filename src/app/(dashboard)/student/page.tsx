import Announcements from "@/components/Announcements";
import BigCalendarContainer from "@/components/BigCalendarContainer";
import EventCalendar from "@/components/EventCalendar";
import { requireRouteAccess } from "@/lib/auth/require-route-access";
import { auth } from "@clerk/nextjs/server";

const StudentPage = async () => {
  await requireRouteAccess("/student(.*)");

  const { userId } = await auth();
  if (!userId) throw new Error("User not authenticated");

  return (
    <div className="p-4 flex gap-4 flex-col xl:flex-row">
      {/* LEFT */}
      <div className="w-full xl:w-2/3">
        <div className="h-full bg-white p-4 rounded-md">
          <h1 className="text-xl font-semibold">Jadwal kelas 4A</h1>

          <BigCalendarContainer type="classId" id={Number(userId)} />
        </div>
      </div>

      {/* RIGHT */}
      <div className="w-full xl:w-1/3 flex flex-col gap-8">
        <EventCalendar />
        <Announcements />
      </div>
    </div>
  );
};

export default StudentPage;
