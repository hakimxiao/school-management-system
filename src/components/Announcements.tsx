import { auth } from "@clerk/nextjs/server";
import { db } from "../../prisma/db";
import { all, or } from "@prisma/orm-postgres/orm-client";

type Role = "admin" | "teacher" | "student" | "parent";

const isRole = (value: unknown): value is Role =>
  value === "admin" ||
  value === "teacher" ||
  value === "student" ||
  value === "parent";

const Announcements = async () => {
  const { userId, sessionClaims } = await auth();

  const role = (sessionClaims?.metadata as { role?: string })?.role;

  if (!userId) throw new Error("User not authenticated");
  if (!isRole(role)) throw new Error("Invalid user role");

  const data = await db.orm.public.Announcement.where((a) => {
    const roleConditions = {
      admin: () => all(),

      teacher: () =>
        a.class.some((c) => c.lessons.some((l) => l.teacherId.eq(userId))),

      student: () =>
        a.class.some((c) => c.students.some((s) => s.id.eq(userId))),

      parent: () =>
        a.class.some((c) => c.students.some((s) => s.parentId.eq(userId))),
    };

    return or(a.classId.isNull(), roleConditions[role]());
  })
    .orderBy((a) => a.date.desc())
    .limit(3)
    .all();

  return (
    <div className="bg-white p-4 rounded-md">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Pengumuman</h1>
        <span className="text-xs text-gray-400">Lihat semua</span>
      </div>

      <div className="flex flex-col gap-4 mt-4">
        {data[0] && (
          <div className="bg-lamaSkyLight rounded-md p-4">
            <div className="flex items-center justify-between">
              <h2 className="font-medium">{data[0].title}</h2>
              <span className="text-xs text-gray-400 bg-white rounded-md px-1 py-1">
                {new Intl.DateTimeFormat("id-ID").format(data[0].date)}
              </span>
            </div>
            <p className="text-sm text-gray-400 mt-1">{data[0].description}</p>
          </div>
        )}

        {data[1] && (
          <div className="bg-lamaPurpleLight rounded-md p-4">
            <div className="flex items-center justify-between">
              <h2 className="font-medium">{data[1].title}</h2>
              <span className="text-xs text-gray-400 bg-white rounded-md px-1 py-1">
                {new Intl.DateTimeFormat("id-ID").format(data[1].date)}
              </span>
            </div>
            <p className="text-sm text-gray-400 mt-1">{data[1].description}</p>
          </div>
        )}

        {data[2] && (
          <div className="bg-lamaYellowLight rounded-md p-4">
            <div className="flex items-center justify-between">
              <h2 className="font-medium">{data[2].title}</h2>
              <span className="text-xs text-gray-400 bg-white rounded-md px-1 py-1">
                {new Intl.DateTimeFormat("id-ID").format(data[2].date)}
              </span>
            </div>
            <p className="text-sm text-gray-400 mt-1">{data[2].description}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Announcements;
