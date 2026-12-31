import FormContainer from "@/components/FormContainer";
import { ListPageHeader, ViewDetailLink } from "@/components/ListPageHeader";
import SubjectIcon from "@/components/SubjectIcon";
import Pagination from "@/components/Pagination";
import Table from "@/components/Table";
import Image from "next/image";
import { requireRouteAccess } from "@/lib/auth/require-route-access";
import type { UserRole } from "@/lib/route-access";
import prisma from "@/lib/prisma";
import type { Prisma } from "@prisma/client";
import { getPageNumber, ITEM_PER_PAGE } from "@/lib/settings";
import { getProfileImageSource } from "@/lib/profile-avatar";

const getColumns = () => [
  {
    header: "Informasi Guru",
    accessor: "info",
  },
  {
    header: "ID Guru",
    accessor: "teacherId",
    className: "hidden md:table-cell",
  },
  {
    header: "Mata Pelajaran",
    accessor: "subjects",
    className: "hidden md:table-cell",
  },
  {
    header: "Kelas",
    accessor: "classes",
    className: "hidden md:table-cell",
  },
  {
    header: "Nomor Telepon",
    accessor: "phone",
    className: "hidden lg:table-cell",
  },
  {
    header: "Alamat",
    accessor: "address",
    className: "hidden lg:table-cell",
  },
  { header: "Aksi", accessor: "actions" },
];

type TeacherListItem = Prisma.TeacherGetPayload<{ include: { subjects: true; classes: true; lessons: { include: { class: true } } } }>;

const renderRow = (item: TeacherListItem, role: UserRole) => {
  const uniqueClasses = Array.from(
    new Set(item.lessons.map((lesson) => lesson.class.name)),
  );

  return (
    <tr
      key={item.id}
      className="group transition-colors duration-150 hover:bg-indigo-50/40"
    >
      <td className="px-4 py-3.5">
        <div className="flex items-center gap-3.5">
          <Image
            src={getProfileImageSource(item.img, "teacher", item.sex)}
            alt={`Foto ${item.name}`}
            width={40}
            height={40}
            className="size-10 shrink-0 rounded-xl object-cover ring-2 ring-slate-100 md:hidden xl:block"
          />
          <div className="flex min-w-0 flex-col">
            <h3 className="truncate font-semibold text-slate-900">
              {item.name} {item.surname}
            </h3>
            <p className="truncate text-xs text-slate-500">
              {item.email || "Email belum diatur"}
            </p>
          </div>
        </div>
      </td>
      <td className="hidden px-4 py-3.5 md:table-cell">
        <span className="inline-flex items-center rounded-lg bg-slate-100 px-2 py-0.5 font-mono text-xs font-medium text-slate-700">
          @{item.username}
        </span>
      </td>
      <td className="hidden px-4 py-3.5 md:table-cell">
        {item.subjects.length > 0 ? (
          <div className="flex flex-wrap gap-1">
            {item.subjects.map((s) => (
              <span
                key={s.id}
                className="inline-flex items-center gap-1 rounded-full bg-indigo-50/85 py-0.5 pl-1 pr-2.5 text-xs font-medium text-indigo-700 ring-1 ring-indigo-200/60"
              >
                <SubjectIcon name={s.name} size={20} />
                {s.name}
              </span>
            ))}
          </div>
        ) : (
          <span className="text-xs text-slate-400">—</span>
        )}
      </td>
      <td className="hidden px-4 py-3.5 md:table-cell">
        {uniqueClasses.length > 0 ? (
          <div className="flex flex-wrap gap-1">
            {uniqueClasses.map((className) => (
              <span
                key={className}
                className="inline-flex items-center rounded-full bg-sky-50/85 px-2.5 py-0.5 text-xs font-medium text-sky-700 ring-1 ring-sky-200/60"
              >
                {className}
              </span>
            ))}
          </div>
        ) : (
          <span className="text-xs text-slate-400">—</span>
        )}
      </td>
      <td className="hidden whitespace-nowrap px-4 py-3.5 text-xs text-slate-600 lg:table-cell">
        {item.phone || "—"}
      </td>
      <td className="hidden max-w-[200px] truncate px-4 py-3.5 text-xs text-slate-600 lg:table-cell">
        {item.address || "—"}
      </td>
      <td className="px-4 py-3.5">
        <div className="flex items-center gap-2">
          <ViewDetailLink
            href={`/list/teachers/${item.id}`}
            label={`Lihat profil ${item.name} ${item.surname}`}
          />
          {role === "admin" && (
            <>
              <FormContainer table="teacher" type="update" data={item} />
              <FormContainer table="teacher" type="delete" id={item.id} />
            </>
          )}
        </div>
      </td>
    </tr>
  );
};

const TeachersListPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | undefined }>;
}) => {
  const { role } = await requireRouteAccess("/list/teachers");
  const columns = getColumns();
  const { page, ...queryParams } = await searchParams;
  const p = getPageNumber(page);

  // Read and validate filters from the URL.
  let classId: number | undefined;
  let search: string | undefined;

  for (const [key, value] of Object.entries(queryParams)) {
    if (value === undefined || value === "") continue;

    switch (key) {
      case "classId": {
        const parsed = Number(value);

        if (Number.isInteger(parsed)) classId = parsed;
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
  const filters: Prisma.TeacherWhereInput[] = [];

  if (classId !== undefined) {
    filters.push({ lessons: { some: { classId } } });
  }
  if (search !== undefined) {
    const like = { contains: search, mode: "insensitive" as const };
    filters.push({
      OR: [{ name: like }, { surname: like }, { username: like }, { email: like }],
    });
  }

  const where: Prisma.TeacherWhereInput = filters.length > 0 ? { AND: filters } : {};

  const [data, count] = await prisma.$transaction([
    prisma.teacher.findMany({
      where,
      include: { subjects: true, classes: true, lessons: { include: { class: true } } },
      orderBy: { id: "asc" },
      take: ITEM_PER_PAGE,
      skip: ITEM_PER_PAGE * (p - 1),
    }),
    prisma.teacher.count({ where }),
  ]);

  return (
    <div className="m-4 mt-2 flex-1 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:m-6 sm:mt-4 sm:p-6">
      <ListPageHeader
        title="Direktori Guru"
        subtitle="Kelola profil tenaga pendidik, mata pelajaran ampu, dan penugasan kelas"
        count={count}
        countLabel="guru"
        createAction={
          role === "admin" ? (
            <FormContainer table="teacher" type="create" />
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

export default TeachersListPage;
