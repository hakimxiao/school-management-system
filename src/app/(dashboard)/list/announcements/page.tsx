import FormModal from "@/components/FormModal";
import { ListPageHeader } from "@/components/ListPageHeader";
import Pagination from "@/components/Pagination";
import Table from "@/components/Table";
import prisma from "@/lib/prisma";
import type { Prisma } from "@prisma/client";
import { getPageNumber, ITEM_PER_PAGE } from "@/lib/settings";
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
  ...(role === "admin"
    ? [
        {
          header: "Aksi",
          accessor: "actions",
        },
      ]
    : []),
];

type AnnouncementsListItem = Prisma.AnnouncementGetPayload<{ include: { class: true } }>;

const renderRow = (item: AnnouncementsListItem, role: UserRole) => (
  <tr
    key={item.id}
    className="group transition-colors duration-150 hover:bg-indigo-50/40"
  >
    <td className="max-w-[320px] px-4 py-3.5">
      <div className="flex flex-col gap-0.5">
        <span className="font-semibold text-slate-900">{item.title}</span>
        {item.description && (
          <span className="truncate text-xs text-slate-500">
            {item.description}
          </span>
        )}
      </div>
    </td>
    <td className="px-4 py-3.5">
      {item.class?.name ? (
        <span className="inline-flex items-center rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-700 ring-1 ring-sky-200/60">
          Kelas {item.class.name}
        </span>
      ) : (
        <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
          Semua Kelas
        </span>
      )}
    </td>
    <td className="hidden whitespace-nowrap px-4 py-3.5 md:table-cell">
      <span className="inline-flex items-center rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
        {new Intl.DateTimeFormat("id-ID", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }).format(item.date)}
      </span>
    </td>
    {role === "admin" && (
      <td className="px-4 py-3.5">
        <div className="flex items-center gap-2">
          <FormModal table="announcement" type="update" data={item} />
          <FormModal table="announcement" type="delete" id={item.id} />
        </div>
      </td>
    )}
  </tr>
);

const AnnouncementsListPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | undefined }>;
}) => {
  const { role } = await requireRouteAccess("/list/announcements");
  const columns = getColumns(role);
  const { page, ...queryParams } = await searchParams;
  const currentPage = getPageNumber(page);

  let search: string | undefined;

  for (const [key, value] of Object.entries(queryParams)) {
    if (value === undefined || value === "") continue;

    switch (key) {
      case "search": {
        search = value.trim() || undefined;

        break;
      }

      default:
        break;
    }
  }

  // Susun filter dari parameter URL (search, classId, dll.)
  const filters: Prisma.AnnouncementWhereInput[] = [];

  if (search !== undefined) {
    filters.push({ title: { contains: search, mode: "insensitive" } });
  }

  const where: Prisma.AnnouncementWhereInput = filters.length > 0 ? { AND: filters } : {};

  const [data, count] = await prisma.$transaction([
    prisma.announcement.findMany({
      where,
      include: { class: true },
      orderBy: { id: "asc" },
      take: ITEM_PER_PAGE,
      skip: ITEM_PER_PAGE * (currentPage - 1),
    }),
    prisma.announcement.count({ where }),
  ]);

  return (
    <div className="m-4 mt-2 flex-1 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:m-6 sm:mt-4 sm:p-6">
      <ListPageHeader
        title="Papan Pengumuman"
        subtitle="Informasi resmi sekolah, edaran akademik, dan pemberitahuan kelas"
        count={count}
        countLabel="pengumuman"
        createAction={
          role === "admin" ? (
            <FormModal table="announcement" type="create" />
          ) : undefined
        }
      />

      <Table
        columns={columns}
        renderRow={(item) => renderRow(item, role)}
        data={data}
      />

      <Pagination page={currentPage} count={count} />
    </div>
  );
};

export default AnnouncementsListPage;
