import FormModal from "@/components/FormModal";
import { ListPageHeader } from "@/components/ListPageHeader";
import SubjectIcon from "@/components/SubjectIcon";
import Pagination from "@/components/Pagination";
import Table from "@/components/Table";
import prisma from "@/lib/prisma";
import type { Prisma } from "@prisma/client";
import { getPageNumber, ITEM_PER_PAGE } from "@/lib/settings";
import { requireRouteAccess } from "@/lib/auth/require-route-access";
import type { UserRole } from "@/lib/route-access";

const getColumns = (role: UserRole) => [
  {
    header: "Nama mata pelajaran",
    accessor: "subject",
  },
  {
    header: "Kelas",
    accessor: "class",
  },
  {
    header: "Guru",
    accessor: "teacher",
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

type LessonListItem = Prisma.LessonGetPayload<{ include: { subject: true; class: true; teacher: true } }>;

const dayLabels: Record<string, string> = {
  MONDAY: "Senin",
  TUESDAY: "Selasa",
  WEDNESDAY: "Rabu",
  THURSDAY: "Kamis",
  FRIDAY: "Jumat",
};

const renderRow = (item: LessonListItem, role: UserRole) => (
  <tr
    key={item.id}
    className="group transition-colors duration-150 hover:bg-indigo-50/40"
  >
    <td className="px-4 py-3.5">
      <div className="flex items-center gap-2.5">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 ring-1 ring-indigo-100">
          <SubjectIcon name={item.subject.name} size={28} />
        </span>
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate font-semibold text-slate-900">
            {item.subject.name}
          </span>
          <span className="truncate text-xs text-slate-500">
            {item.name} • {dayLabels[item.day] ?? item.day}
          </span>
        </div>
      </div>
    </td>
    <td className="px-4 py-3.5">
      <span className="inline-flex items-center rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-700 ring-1 ring-sky-200/60">
        Kelas {item.class.name}
      </span>
    </td>
    <td className="hidden px-4 py-3.5 text-sm font-medium text-slate-700 md:table-cell">
      {item.teacher.name} {item.teacher.surname}
    </td>
    {role === "admin" && (
      <td className="px-4 py-3.5">
        <div className="flex items-center gap-2">
          <FormModal table="lesson" type="update" data={item} />
          <FormModal table="lesson" type="delete" id={item.id} />
        </div>
      </td>
    )}
  </tr>
);

const LessonsListPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | undefined }>;
}) => {
  const { role } = await requireRouteAccess("/list/lessons");
  const columns = getColumns(role);
  const { page, ...queryParams } = await searchParams;
  const p = getPageNumber(page);

  let classId: number | undefined;
  let teacherId: string | undefined;
  let search: string | undefined;

  for (const [key, value] of Object.entries(queryParams)) {
    if (value === undefined || value === "") continue;

    switch (key) {
      case "classId": {
        const parsed = Number(value);

        if (Number.isInteger(parsed)) classId = parsed;
        break;
      }

      case "teacherId": {
        teacherId = value.trim() || undefined;
        break;
      }

      case "search": {
        search = value.trim() || undefined;
        break;
      }

      default:
        break;
    }
  }

  // Susun filter dari parameter URL (search, classId, dll.)
  const filters: Prisma.LessonWhereInput[] = [];

  if (classId !== undefined) {
    filters.push({ classId });
  }
  if (teacherId !== undefined) {
    filters.push({ teacherId });
  }
  if (search !== undefined) {
    const like = { contains: search, mode: "insensitive" as const };
    filters.push({
      OR: [
        { name: like },
        { subject: { name: like } },
        { teacher: { OR: [{ name: like }, { surname: like }] } },
      ],
    });
  }

  const where: Prisma.LessonWhereInput = filters.length > 0 ? { AND: filters } : {};

  const [data, count] = await prisma.$transaction([
    prisma.lesson.findMany({
      where,
      include: { subject: true, class: true, teacher: true },
      orderBy: { id: "asc" },
      take: ITEM_PER_PAGE,
      skip: ITEM_PER_PAGE * (p - 1),
    }),
    prisma.lesson.count({ where }),
  ]);

  return (
    <div className="m-4 mt-2 flex-1 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:m-6 sm:mt-4 sm:p-6">
      <ListPageHeader
        title="Jadwal Pelajaran"
        subtitle="Daftar sesi pembelajaran mingguan berdasarkan mata pelajaran, kelas, dan pengajar"
        count={count}
        countLabel="sesi"
        createAction={
          role === "admin" ? (
            <FormModal table="lesson" type="create" />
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

export default LessonsListPage;
