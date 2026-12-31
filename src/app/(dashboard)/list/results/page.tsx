import { ListPageHeader } from "@/components/ListPageHeader";
import SubjectIcon from "@/components/SubjectIcon";
import Pagination from "@/components/Pagination";
import Table from "@/components/Table";
import { getPageNumber, ITEM_PER_PAGE } from "@/lib/settings";
import prisma from "@/lib/prisma";
import type { Prisma } from "@prisma/client";
import { requireRouteAccess } from "@/lib/auth/require-route-access";

const COLUMNS = [
  {
    header: "Judul",
    accessor: "title",
  },
  {
    header: "Siswa",
    accessor: "student",
  },
  {
    header: "Nilai",
    accessor: "score",
    className: "hidden md:table-cell",
  },
  {
    header: "Guru",
    accessor: "teacher",
    className: "hidden md:table-cell",
  },
  {
    header: "Kelas",
    accessor: "class",
    className: "hidden md:table-cell",
  },
  {
    header: "Tanggal",
    accessor: "date",
    className: "hidden md:table-cell",
  },
];

type ResultListItem = Prisma.ResultGetPayload<{ include: { student: true; exam: { include: { lesson: { include: { class: true; teacher: true; subject: true } } } }; assignment: { include: { lesson: { include: { class: true; teacher: true; subject: true } } } } } }>;

const renderRow = (item: ResultListItem) => {
  const assessment = item.exam ?? item.assignment;
  const isExam = Boolean(item.exam);
  const lesson = assessment?.lesson;
  const teacher = lesson?.teacher;
  const assessmentDate = item.exam?.startTime ?? item.assignment?.startDate;

  const scoreBadgeClass =
    item.score >= 80
      ? "bg-emerald-50 text-emerald-700 ring-emerald-200/70"
      : item.score >= 65
        ? "bg-sky-50 text-sky-700 ring-sky-200/70"
        : "bg-rose-50 text-rose-700 ring-rose-200/70";

  return (
    <tr
      key={item.id}
      className="group transition-colors duration-150 hover:bg-indigo-50/40"
    >
      <td className="px-4 py-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-slate-900">
            {assessment?.title ?? "—"}
          </span>
          {lesson?.subject && (
            <span className="inline-flex items-center gap-1 text-xs text-slate-500">
              <SubjectIcon name={lesson.subject.name} size={20} />
              {lesson.subject.name}
            </span>
          )}
          {assessment && (
            <span
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ${
                isExam
                  ? "bg-indigo-50 text-indigo-700 ring-indigo-200/60"
                  : "bg-amber-50 text-amber-700 ring-amber-200/60"
              }`}
            >
              {isExam ? "Ujian" : "Tugas"}
            </span>
          )}
        </div>
      </td>
      <td className="px-4 py-3.5 font-medium text-slate-800">
        {item.student.name} {item.student.surname}
      </td>
      <td className="hidden px-4 py-3.5 md:table-cell">
        <span
          className={`inline-flex min-w-11 items-center justify-center rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 ${scoreBadgeClass}`}
        >
          {item.score}
        </span>
      </td>
      <td className="hidden px-4 py-3.5 text-sm text-slate-600 md:table-cell">
        {teacher ? `${teacher.name} ${teacher.surname}` : "—"}
      </td>
      <td className="hidden px-4 py-3.5 md:table-cell">
        {lesson?.class.name ? (
          <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
            Kelas {lesson.class.name}
          </span>
        ) : (
          "—"
        )}
      </td>
      <td className="hidden whitespace-nowrap px-4 py-3.5 text-xs text-slate-600 md:table-cell">
        {assessmentDate
          ? new Intl.DateTimeFormat("id-ID", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            }).format(assessmentDate)
          : "—"}
      </td>
    </tr>
  );
};

const ResultsListPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | undefined }>;
}) => {
  const { role, userId: currentUserId } =
    await requireRouteAccess("/list/results");
  const { page, ...queryParams } = await searchParams;
  const currentPage = getPageNumber(page);

  let studentId: string | undefined;
  let search: string | undefined;

  for (const [key, value] of Object.entries(queryParams)) {
    if (value === undefined || value === "") continue;

    switch (key) {
      case "studentId":
        studentId = value.trim() || undefined;
        break;
      case "search":
        search = value.trim() || undefined;
        break;
      default:
        break;
    }
  }

  // Susun filter dari parameter URL (search, classId, dll.)
  const filters: Prisma.ResultWhereInput[] = [];

  if (studentId !== undefined) {
    filters.push({ studentId });
  }
  if (search !== undefined) {
    const like = { contains: search, mode: "insensitive" as const };
    filters.push({
      OR: [
        { exam: { title: like } },
        { assignment: { title: like } },
        { student: { OR: [{ name: like }, { surname: like }] } },
      ],
    });
  }

  if (role === "teacher") {
    filters.push({
      OR: [
        { exam: { lesson: { teacherId: currentUserId! } } },
        { assignment: { lesson: { teacherId: currentUserId! } } },
      ],
    });
  } else if (role === "student") {
    filters.push({ studentId: currentUserId! });
  } else if (role === "parent") {
    filters.push({ student: { parentId: currentUserId! } });
  }

  const where: Prisma.ResultWhereInput = filters.length > 0 ? { AND: filters } : {};

  const [data, count] = await prisma.$transaction([
    prisma.result.findMany({
      where,
      include: {
        student: true,
        exam: { include: { lesson: { include: { class: true, teacher: true, subject: true } } } },
        assignment: {
          include: { lesson: { include: { class: true, teacher: true, subject: true } } },
        },
      },
      orderBy: { id: "asc" },
      take: ITEM_PER_PAGE,
      skip: ITEM_PER_PAGE * (currentPage - 1),
    }),
    prisma.result.count({ where }),
  ]);

  return (
    <div className="m-4 mt-2 flex-1 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:m-6 sm:mt-4 sm:p-6">
      <ListPageHeader
        title="Rekapitulasi Nilai"
        subtitle="Hasil penilaian ujian dan tugas akademik peserta didik"
        count={count}
        countLabel="nilai"
      />

      <Table columns={COLUMNS} renderRow={renderRow} data={data} />
      <Pagination page={currentPage} count={count} />
    </div>
  );
};

export default ResultsListPage;
