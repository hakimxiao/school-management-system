import Announcements from "@/components/Announcements";
import BigCalendarContainer from "@/components/BigCalendarContainer";
import { requireRouteAccess } from "@/lib/auth/require-route-access";
import { auth } from "@clerk/nextjs/server";

const TeacherPage = async () => {
  await requireRouteAccess("/teacher(.*)");

  const { userId } = await auth();
  if (!userId) throw new Error("User not authenticated");

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6 xl:flex-row">
      {/* LEFT */}
      <div className="w-full xl:w-2/3">
        <div className="h-full rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                Jadwal Mengajar
              </h1>
              <p className="text-xs text-slate-500">
                Rencana sesi tatap muka mingguan dan harian Anda
              </p>
            </div>
            <span className="inline-flex items-center rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700 ring-1 ring-sky-200/70">
              Portal Guru
            </span>
          </div>

          <BigCalendarContainer type="teacherId" id={userId} />
        </div>
      </div>

      {/* RIGHT */}
      <div className="flex w-full flex-col gap-6 xl:w-1/3">
        <Announcements />
      </div>
    </div>
  );
};

export default TeacherPage;
