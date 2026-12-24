import Announcements from "@/components/Announcements";
import BigCalendar from "@/components/BigCalendar";
import BigCalendarContainer from "@/components/BigCalendarContainer";
import EventCalendarContainer from "@/components/EventCalendarContainer";
import { ROLE_CONFIG } from "@/lib/app-config";
import { requireRouteAccess } from "@/lib/auth/require-route-access";
import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";

const StudentPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) => {
  await requireRouteAccess("/student(.*)");

  const { userId } = await auth();
  if (!userId) throw new Error("User not authenticated");

  const { date } = await searchParams;
  const selectedDate = typeof date === "string" ? date : undefined;

  const studentRecord = await prisma.student.findUnique({
    where: { id: userId },
    include: { class: true },
  });

  return (
    <div className="flex flex-col gap-6 p-4 sm:p-6 xl:flex-row">
      {/* LEFT */}
      <div className="w-full xl:w-2/3">
        <div className="h-full rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                Jadwal Pelajaran{" "}
                {studentRecord?.class?.name
                  ? `Kelas ${studentRecord.class.name}`
                  : "Kelas"}
              </h1>
              <p className="text-xs text-slate-500">
                Daftar mata pelajaran dan jam belajar mingguan kelas Anda
              </p>
            </div>
            <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200/70">
              {studentRecord?.class?.name
                ? `Kelas ${studentRecord.class.name}`
                : ROLE_CONFIG.student.portalLabel}
            </span>
          </div>

          {studentRecord ? (
            <BigCalendarContainer type="classId" id={studentRecord.classId} />
          ) : (
            <BigCalendar data={[]} />
          )}
        </div>
      </div>

      {/* RIGHT */}
      <div className="flex w-full flex-col gap-6 xl:w-1/3">
        <EventCalendarContainer selectedDate={selectedDate} />
        <Announcements />
      </div>
    </div>
  );
};

export default StudentPage;
