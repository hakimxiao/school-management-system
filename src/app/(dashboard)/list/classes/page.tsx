import FormContainer from "@/components/FormContainer";
import { ListPageHeader } from "@/components/ListPageHeader";
import Pagination from "@/components/Pagination";
import Table from "@/components/Table";
import prisma from "@/lib/prisma";
import type { Prisma } from "@prisma/client";
import { getPageNumber, ITEM_PER_PAGE } from "@/lib/settings";
import { UserRole } from "@/lib/route-access";
import { requireRouteAccess } from "@/lib/auth/require-route-access";

const getColumns = (role: UserRole) => [
  {
    header: "Nama Kelas",
    accessor: "name",
  },
  {
    header: "Kapasitas",
    accessor: "capacity",
    className: "hidden md:table-cell",
  },
  {
    header: "Tingkat kelas",
    accessor: "grade",
    className: "hidden md:table-cell",
  },
  {
    header: "Wali Kelas",
    accessor: "supervisor",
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

type ClassListItems = Prisma.ClassGetPayload<{ include: { grade: true; supervisor: true } }>;

const renderRow = (item: ClassListItems, role: UserRole) => (
  <tr
    key={item.id}
    className="group transition-colors duration-150 hover:bg-indigo-50/40"
  >
    <td className="px-4 py-3.5">
      <div className="flex items-center gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-xs font-bold text-sky-700 ring-1 ring-sky-200/70">
          {item.name}
        </span>
        <span className="font-semibold text-slate-900">Kelas {item.name}</span>
      </div>
    </td>
    <td className="hidden px-4 py-3.5 md:table-cell">
      <span className="inline-flex items-center rounded-lg bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
        {item.capacity} siswa
      </span>
    </td>
    <td className="hidden px-4 py-3.5 md:table-cell">
      <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-200/60">
        Tingkat {item.grade.level}
      </span>
    </td>
    <td className="hidden px-4 py-3.5 text-sm font-medium text-slate-700 md:table-cell">
      {item.supervisor
        ? `${item.supervisor.name} ${item.supervisor.surname}`
        : "—"}
    </td>
    {role === "admin" && (
      <td className="px-4 py-3.5">
        <div className="flex items-center gap-2">
          <FormContainer table="class" type="update" data={item} />
          <FormContainer table="class" type="delete" id={item.id} />
        </div>
      </td>
    )}
  </tr>
);

const ClassesListPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | undefined }>;
}) => {
  const { role } = await requireRouteAccess("/list/classes");
  const columns = getColumns(role);
  const { page, ...queryParams } = await searchParams;
  const p = getPageNumber(page);

  let supervisorId: string | undefined;
  let search: string | undefined;

  for (const [key, value] of Object.entries(queryParams)) {
    if (value === undefined || value === "") continue;

    switch (key) {
      case "supervisorId": {
        supervisorId = value.trim() || undefined;
        break;
      }

      case "search":
        search = value.trim() || undefined;
        break;

      default:
        break;
    }
  }

  // Susun filter dari parameter URL (search, classId, dll.)
  const filters: Prisma.ClassWhereInput[] = [];

  if (supervisorId !== undefined) {
    filters.push({ supervisorId });
  }
  if (search !== undefined) {
    filters.push({ name: { contains: search, mode: "insensitive" } });
  }

  const where: Prisma.ClassWhereInput = filters.length > 0 ? { AND: filters } : {};

  const [data, count] = await prisma.$transaction([
    prisma.class.findMany({
      where,
      include: { grade: true, supervisor: true },
      orderBy: { id: "asc" },
      take: ITEM_PER_PAGE,
      skip: ITEM_PER_PAGE * (p - 1),
    }),
    prisma.class.count({ where }),
  ]);

  return (
    <div className="m-4 mt-2 flex-1 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:m-6 sm:mt-4 sm:p-6">
      <ListPageHeader
        title="Rombongan Kelas"
        subtitle="Pengaturan ruang kelas, kapasitas kursi, tingkat kelas, dan wali kelas"
        count={count}
        countLabel="kelas"
        createAction={
          role === "admin" ? (
            <FormContainer table="class" type="create" />
          ) : undefined
        }
      />

      <Table
        columns={columns}
        renderRow={(item) => renderRow(item, role)}
        data={data}
      />

      <Pagination page={p} count={count} />
    </div>
  );
};

export default ClassesListPage;
