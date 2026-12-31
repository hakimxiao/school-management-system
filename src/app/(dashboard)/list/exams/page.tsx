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

const getColumns = (role: UserRole) => [
  {
    header: "Ujian",
    accessor: "exam",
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
  {
    header: "Tanggal",
    accessor: "date",
    className: "hidden md:table-cell",
  },
  ...(role === "admin" || role === "teacher"
    ? [
        {
          header: "Aksi",
          accessor: "actions",
        },
      ]
    : []),
];

type ExamListItem = Prisma.ExamGetPayload<{ include: { lesson: { include: { teacher: true; subject: true; class: true } } } }>;

const renderRow = (item: ExamListItem, role: UserRole) => (
  <tr
    key={item.id}
    className="group transition-colors duration-150 hover:bg-indigo-50/40"
  >
    <td className="px-4 py-3.5">
      <div className="flex flex-col gap-0.5">
        <span className="font-semibold text-slate-900">{item.title}</span>
        {item.lesson?.subject.name && (
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
            <SubjectIcon name={item.lesson.subject.name} size={20} />
            {item.lesson.subject.name}
          </span>
        )}
      </div>
    </td>
    <td className="px-4 py-3.5">
      {item.lesson?.class.name ? (
        <span className="inline-flex items-center rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-700 ring-1 ring-sky-200/60">
          Kelas {item.lesson.class.name}
        </span>
      ) : (
        <span className="text-xs text-slate-400">—</span>
      )}
    </td>
    <td className="hidden px-4 py-3.5 text-sm font-medium text-slate-700 md:table-cell">
      {item.lesson
        ? `${item.lesson.teacher.name} ${item.lesson.teacher.surname}`
        : "—"}
    </td>
    <td className="hidden whitespace-nowrap px-4 py-3.5 md:table-cell">
      <span className="inline-flex items-center rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
        {new Intl.DateTimeFormat("id-ID", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }).format(item.startTime)}
      </span>
    </td>
    {(role === "admin" || role === "teacher") && (
      <td className="px-4 py-3.5">
        <div className="flex items-center gap-2">
          <FormContainer table="exam" type="update" data={item} />
          <FormContainer table="exam" type="delete" id={item.id} />
        </div>
      </td>
    )}
  </tr>
);

const ExamsListPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | undefined }>;
}) => {
  const { role, userId: currentUserId } =
    await requireRouteAccess("/list/exams");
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
  const filters: Prisma.ExamWhereInput[] = [];

  if (classId !== undefined) {
    filters.push({ lesson: { classId } });
  }
  if (teacherId !== undefined) {
    filters.push({ lesson: { teacherId } });
  }
  if (search !== undefined) {
    const like = { contains: search, mode: "insensitive" as const };
    filters.push({ OR: [{ title: like }, { lesson: { subject: { name: like } } }] });
  }

  if (role === "teacher") {
    filters.push({ lesson: { teacherId: currentUserId! } });
  } else if (role === "student") {
    filters.push({
      lesson: { class: { students: { some: { id: currentUserId! } } } },
    });
  } else if (role === "parent") {
    filters.push({
      lesson: { class: { students: { some: { parentId: currentUserId! } } } },
    });
  }

  const where: Prisma.ExamWhereInput = filters.length > 0 ? { AND: filters } : {};

  const [data, count] = await prisma.$transaction([
    prisma.exam.findMany({
      where,
      include: { lesson: { include: { teacher: true, subject: true, class: true } } },
      orderBy: { id: "asc" },
      take: ITEM_PER_PAGE,
      skip: ITEM_PER_PAGE * (p - 1),
    }),
    prisma.exam.count({ where }),
  ]);

  return (
    <div className="m-4 mt-2 flex-1 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:m-6 sm:mt-4 sm:p-6">
      <ListPageHeader
        title="Jadwal Ujian"
        subtitle="Daftar pelaksanaan evaluasi dan ujian akademik beserta jadwal tanggalnya"
        count={count}
        countLabel="ujian"
        createAction={
          role === "admin" || role === "teacher" ? (
            <FormContainer table="exam" type="create" />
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

export default ExamsListPage;
