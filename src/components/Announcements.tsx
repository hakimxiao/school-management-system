import prisma from "@/lib/prisma";
import { isUserRole } from "@/lib/route-access";
import { auth } from "@clerk/nextjs/server";
import Link from "next/link";

const Announcements = async () => {
  const { userId, sessionClaims } = await auth();
  const role = sessionClaims?.metadata?.role;

  if (!userId) throw new Error("User not authenticated");
  if (!isUserRole(role)) throw new Error("Invalid user role");

  // Filter pengumuman sesuai peran pengguna (admin melihat semua; role lain melihat pengumuman umum + kelas terkait)
  const roleConditions = {
    teacher: { lessons: { some: { teacherId: userId } } },
    student: { students: { some: { id: userId } } },
    parent: { students: { some: { parentId: userId } } },
  };

  const data = await prisma.announcement.findMany({
    take: 3,
    orderBy: { date: "desc" },
    where: {
      ...(role !== "admin" && {
        OR: [{ classId: null }, { class: roleConditions[role] }],
      }),
    },
  });

  const cardThemes = [
    "border-sky-200/70 bg-sky-50/55",
    "border-indigo-200/70 bg-indigo-50/50",
    "border-amber-200/70 bg-amber-50/55",
  ];

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold tracking-tight text-slate-900">
            Pengumuman
          </h2>
          <p className="text-xs text-slate-500">Informasi terbaru sekolah</p>
        </div>
        <Link
          href="/list/announcements"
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

      <div className="mt-4 flex flex-col gap-3">
        {data.length > 0 ? (
          data.map((item, index) => (
            <div
              key={item.id}
              className={`rounded-xl border p-4 transition-shadow hover:shadow-2xs ${cardThemes[index % cardThemes.length]}`}
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-800">
                  {item.title}
                </h3>
                <span className="shrink-0 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 shadow-2xs ring-1 ring-slate-200/70">
                  {new Intl.DateTimeFormat("id-ID", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  }).format(item.date)}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                {item.description}
              </p>
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-7 text-center">
            <p className="text-xs font-medium text-slate-500">
              Belum ada pengumuman terbaru saat ini.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Announcements;
