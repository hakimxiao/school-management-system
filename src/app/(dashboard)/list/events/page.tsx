import FormModal from "@/components/FormModal";
import Pagination from "@/components/Pagination";
import Table from "@/components/Table";
import TableSearch from "@/components/TableSearch";
import Image from "next/image";
import type { ResultType } from "@prisma/orm-postgres/components/runtime";
import { db } from "../../../../../prisma/db";
import { getPageNumber, ITEM_PER_PAGE } from "@/lib/settings";
import { and, or } from "@prisma/orm-postgres/orm-client";
import { requireRouteAccess } from "@/lib/auth/require-route-access";
import type { UserRole } from "@/lib/route-access";

const getColumns = (role: UserRole) => [
  {
    header: "Judul",
    accessor: "title",
  },
  {
    header: "Kelas",
    accessor: "class",
  },
  {
    header: "Tanggal",
    accessor: "date",
    className: "hidden md:table-cell",
  },
  {
    header: "Waktu mulai",
    accessor: "startTime",
    className: "hidden md:table-cell",
  },
  {
    header: "Waktu selesai",
    accessor: "endTime",
    className: "hidden md:table-cell",
  },
  ...(role === "admin"
    ? [
        {
          header: "Aksi",
          accessor: "actions",
        },
      ]
    : []),
];

const getEventsQuery = () => db.orm.public.Event.include("class");

type LisetEventsItem = ResultType<ReturnType<typeof getEventsQuery>>;

const renderRow = (item: LisetEventsItem, role: UserRole) => (
  <tr
    key={item.id}
    className="border-b border-gray-200 even:bg-slate-50 text-sm hover:bg-lamaPurpleLight"
  >
    <td className="flex items-center gap-4 p-4">{item.title}</td>
    <td>{item.class?.name || "-"}</td>
    <td className="hidden md:table-cell">
      {new Intl.DateTimeFormat("id-ID").format(item.startTime)}
    </td>
    <td className="hidden md:table-cell">
      {item.startTime.toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
      })}
    </td>
    <td className="hidden md:table-cell">
      {item.endTime.toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
      })}
    </td>
    <td>
      <div className="flex items-center gap-2">
        {role === "admin" && (
          <>
            <FormModal table="event" type="update" data={item} />
            <FormModal table="event" type="delete" id={item.id} />
          </>
        )}
      </div>
    </td>
  </tr>
);

const EventsListPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | undefined }>;
}) => {
  const { role, userId: currentUserId } =
    await requireRouteAccess("/list/events");
  const columns = getColumns(role);
  const { page, ...queryParams } = await searchParams;
  const currentPage = getPageNumber(page);

  let search: string | undefined;

  for (const [key, value] of Object.entries(queryParams)) {
    if (value === undefined || value === "") continue;

    switch (key) {
      case "search": {
        search = value.trim() || undefined;
      }
    }
  }

  const [data, count] = await db.transaction(async (tx) => {
    const events = tx.orm.public.Event;
    const hasRoleFilter = role !== "admin";
    const hasFilters = search !== undefined || hasRoleFilter;

    const eventsQuery = hasFilters
      ? events.where((event) => {
          const filters = [];

          if (search !== undefined) {
            filters.push(event.title.like(`%${search}%`));
          }

          if (role !== "admin") {
            const roleCondition =
              role === "teacher"
                ? event.class.some((classRow) =>
                    classRow.lessons.some((lesson) =>
                      lesson.teacherId.eq(currentUserId!),
                    ),
                  )
                : role === "student"
                  ? event.class.some((classRow) =>
                      classRow.students.some((student) =>
                        student.id.eq(currentUserId!),
                      ),
                    )
                  : event.class.some((classRow) =>
                      classRow.students.some((student) =>
                        student.parentId.eq(currentUserId!),
                      ),
                    );

            filters.push(or(event.classId.eq(null), roleCondition));
          }

          if (filters.length === 1) {
            return filters[0];
          }

          return and(...filters);
        })
      : events;

    const data = await eventsQuery
      .include("class")
      .orderBy((event) => event.id.asc())
      .limit(ITEM_PER_PAGE)
      .offset(ITEM_PER_PAGE * (currentPage - 1))
      .all();

    const countEvents = await eventsQuery.aggregate((agregate) => ({
      countEvents: agregate.count(),
    }));

    return [data, countEvents.countEvents] as const;
  });

  return (
    <div className="bg-white p-4 rounded-md flex-1 m-4 mt-0">
      {/* TOP */}
      <div className="flex items-center justify-between">
        <h1 className="hidden md:block text-lg font-semibold">Daftar agenda</h1>
        <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
          <TableSearch />
          <div className="flex items-center gap-4 self-end">
            <button className="w-8 h-8 flex items-center justify-center rounded-full bg-lamaYellow">
              <Image
                src="/filter.png"
                alt="Saring data"
                width={14}
                height={14}
              />
            </button>
            <button className="w-8 h-8 flex items-center justify-center rounded-full bg-lamaYellow">
              <Image src="/sort.png" alt="Urutkan data" width={14} height={14} />
            </button>
            {role === "admin" && <FormModal table="event" type="create" />}
          </div>
        </div>
      </div>

      {/* LIST */}
      <Table
        columns={columns}
        renderRow={(item) => renderRow(item, role)}
        data={data}
      />

      {/* PAGINATION*/}
      <Pagination page={currentPage} count={count} />
    </div>
  );
};

export default EventsListPage;
