import FormContainer from "@/components/FormContainer";
import { ListPageHeader } from "@/components/ListPageHeader";
import SubjectIcon from "@/components/SubjectIcon";
import Pagination from "@/components/Pagination";
import Table from "@/components/Table";
import prisma from "@/lib/prisma";
import type { Prisma } from "@prisma/client";
import { getPageNumber, ITEM_PER_PAGE } from "@/lib/settings";
import { requireRouteAccess } from "@/lib/auth/require-route-access";
import type { UserRole } from "@/lib/route-access";

type SubjectListItem = Prisma.SubjectGetPayload<{ include: { teachers: true } }>;

const getColumns = (role: UserRole) => [
  {
    header: "Nama mata pelajaran",
    accessor: "name",
  },
  {
    header: "Guru",
    accessor: "teachers",
    className: "hidden md:table-cell",
  },
  ...(role === "admin" ? [{ header: "Aksi", accessor: "actions" }] : []),
];

const renderRow = (item: SubjectListItem, role: UserRole) => (
  <tr
    key={item.id}
    className="group transition-colors duration-150 hover:bg-indigo-50/40"
  >
    <td className="px-4 py-3.5">
      <div className="flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 ring-1 ring-indigo-200/70">
          <SubjectIcon name={item.name} size={32} />
        </span>
        <span className="font-semibold text-slate-900">{item.name}</span>
      </div>
    </td>
    <td className="hidden px-4 py-3.5 md:table-cell">
      {item.teachers.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {item.teachers.map((teacher) => (
            <span
              key={teacher.id}
              className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 ring-1 ring-slate-200/80"
            >
              {teacher.name} {teacher.surname}
            </span>
          ))}
        </div>
      ) : (
        <span className="text-xs text-slate-400">Belum ada guru pengampu</span>
      )}
    </td>
    {role === "admin" && (
      <td className="px-4 py-3.5">
        <div className="flex items-center gap-2">
          <FormContainer table="subject" type="update" data={item} />
          <FormContainer table="subject" type="delete" id={item.id} />
        </div>
      </td>
    )}
  </tr>
);

const SubjectsListPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | undefined }>;
}) => {
  const { role } = await requireRouteAccess("/list/subjects");
  const columns = getColumns(role);
  const { page, ...queryParams } = await searchParams;
  const p = getPageNumber(page);

  let search: string | undefined;

  for (const [key, value] of Object.entries(queryParams)) {
    if (value === undefined || value === "") continue;

    switch (key) {
      case "search":
        search = value.trim() || undefined;
        break;

      default:
        break;
    }
  }

  // Susun filter dari parameter URL (search, classId, dll.)
  const filters: Prisma.SubjectWhereInput[] = [];

  if (search !== undefined) {
    filters.push({ name: { contains: search, mode: "insensitive" } });
  }

  const where: Prisma.SubjectWhereInput = filters.length > 0 ? { AND: filters } : {};

  const [data, count] = await prisma.$transaction([
    prisma.subject.findMany({
      where,
      include: { teachers: true },
      orderBy: { id: "asc" },
      take: ITEM_PER_PAGE,
      skip: ITEM_PER_PAGE * (p - 1),
    }),
    prisma.subject.count({ where }),
  ]);

  return (
    <div className="m-4 mt-2 flex-1 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:m-6 sm:mt-4 sm:p-6">
      <ListPageHeader
        title="Mata Pelajaran"
        subtitle="Daftar kurikulum mata pelajaran beserta guru pengampu yang ditugaskan"
        count={count}
        countLabel="mapel"
        createAction={
          role === "admin" ? (
            <FormContainer table="subject" type="create" />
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

export default SubjectsListPage;
