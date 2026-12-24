import Announcements from "@/components/Announcements";
import BigCalendar from "@/components/BigCalendar";
import BigCalendarContainer from "@/components/BigCalendarContainer";
import { ROLE_CONFIG } from "@/lib/app-config";
import { requireRouteAccess } from "@/lib/auth/require-route-access";
import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";

const ParentPage = async () => {
  await requireRouteAccess("/parent(.*)");

  const { userId } = await auth();
  if (!userId) throw new Error("User not authenticated");

  const students = await prisma.student.findMany({
    where: { parentId: userId },
    include: { class: true },
  });

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6 xl:flex-row">
      {/* LEFT */}
      <div className="flex w-full flex-col gap-6 xl:w-2/3">
        {students.length > 0 ? (
          students.map((student) => (
            <div
              key={student.id}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6"
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                <div>
                  <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                    Jadwal Anak — {student.name} {student.surname}
                  </h1>
                  <p className="text-xs text-slate-500">
                    Jadwal kegiatan belajar mingguan di sekolah
                  </p>
                </div>
                <span className="inline-flex items-center rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-200/70">
                  Kelas {student.class.name}
                </span>
              </div>

              <BigCalendarContainer type="classId" id={student.classId} />
            </div>
          ))
        ) : (
          <div className="h-full rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div>
                <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                  Jadwal Anak
                </h1>
                <p className="text-xs text-slate-500">
                  Jadwal pelajaran putra/putri Anda di Widyaloka
                </p>
              </div>
              <span className="inline-flex items-center rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-200/70">
                {ROLE_CONFIG.parent.portalLabel}
              </span>
            </div>

            <BigCalendar data={[]} />
          </div>
        )}
      </div>

      {/* RIGHT */}
      <div className="flex w-full flex-col gap-6 xl:w-1/3">
        <Announcements />
      </div>
    </div>
  );
};

export default ParentPage;
