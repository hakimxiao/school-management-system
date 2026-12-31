import FormContainer from "@/components/FormContainer";
import { ListPageHeader, ViewDetailLink } from "@/components/ListPageHeader";
import Pagination from "@/components/Pagination";
import Table from "@/components/Table";
import { getPageNumber, ITEM_PER_PAGE } from "@/lib/settings";
import Image from "next/image";
import prisma from "@/lib/prisma";
import type { Prisma } from "@prisma/client";
import { requireRouteAccess } from "@/lib/auth/require-route-access";
import { getProfileImageSource } from "@/lib/profile-avatar";
import type { UserRole } from "@/lib/route-access";

// Query ini menentukan relasi yang dibutuhkan setiap baris tabel.
type StudentListItem = Prisma.StudentGetPayload<{ include: { class: true; grade: true } }>;

const getColumns = () => [
  { header: "Informasi Siswa", accessor: "info" },
  {
    header: "ID Siswa",
    accessor: "studentId",
    className: "hidden md:table-cell",
  },
  {
    header: "Tingkat Kelas",
    accessor: "grade",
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

const renderRow = (item: StudentListItem, role: UserRole) => (
  <tr
    key={item.id}
    className="group transition-colors duration-150 hover:bg-indigo-50/40"
  >
    <td className="px-4 py-3.5">
      <div className="flex items-center gap-3.5">
        <Image
          src={getProfileImageSource(item.img, "student", item.sex)}
          alt={`Foto ${item.name}`}
          width={40}
          height={40}
          className="size-10 shrink-0 rounded-xl object-cover ring-2 ring-slate-100 md:hidden xl:block"
        />
        <div className="flex min-w-0 flex-col gap-0.5">
          <h3 className="truncate font-semibold text-slate-900">
            {item.name} {item.surname}
          </h3>
          <span className="inline-flex w-fit items-center rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200/60">
            Kelas {item.class.name}
          </span>
        </div>
      </div>
    </td>
    <td className="hidden px-4 py-3.5 md:table-cell">
      <span className="inline-flex items-center rounded-lg bg-slate-100 px-2 py-0.5 font-mono text-xs font-medium text-slate-700">
        @{item.username}
      </span>
    </td>
    <td className="hidden px-4 py-3.5 md:table-cell">
      <span className="inline-flex items-center rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-700 ring-1 ring-sky-200/60">
        Tingkat {item.grade.level}
      </span>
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
          href={`/list/students/${item.id}`}
          label={`Lihat profil ${item.name} ${item.surname}`}
        />
        {role === "admin" && (
          <>
            <FormContainer table="student" type="update" data={item} />
            <FormContainer table="student" type="delete" id={item.id} />
          </>
        )}
      </div>
    </td>
  </tr>
);

const StudentsListPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | undefined }>;
}) => {
  const { role } = await requireRouteAccess("/list/students");
  const columns = getColumns();
  const { page, ...queryParams } = await searchParams;
  const currentPage = getPageNumber(page);

  // Baca dan validasi filter dari URL.
  let teacherId: string | undefined;
  let search: string | undefined;

  for (const [key, value] of Object.entries(queryParams)) {
    if (value === undefined || value === "") continue;

    switch (key) {
      case "teacherId":
        teacherId = value.trim() || undefined;
        break;
      case "search":
        search = value.trim() || undefined;
        break;
      default:
        break;
    }
  }

  // Susun filter dari parameter URL (search, classId, dll.)
  const filters: Prisma.StudentWhereInput[] = [];

  if (teacherId !== undefined) {
    filters.push({ class: { lessons: { some: { teacherId } } } });
  }
  if (search !== undefined) {
    const like = { contains: search, mode: "insensitive" as const };
    filters.push({ OR: [{ name: like }, { surname: like }, { username: like }] });
  }

  const where: Prisma.StudentWhereInput = filters.length > 0 ? { AND: filters } : {};

  const [data, count] = await prisma.$transaction([
    prisma.student.findMany({
      where,
      include: { class: true, grade: true },
      orderBy: { id: "asc" },
      take: ITEM_PER_PAGE,
      skip: ITEM_PER_PAGE * (currentPage - 1),
    }),
    prisma.student.count({ where }),
  ]);

  return (
    <div className="m-4 mt-2 flex-1 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:m-6 sm:mt-4 sm:p-6">
      <ListPageHeader
        title="Direktori Siswa"
        subtitle="Data peserta didik aktif, rombongan belajar, tingkat kelas, dan kontak"
        count={count}
        countLabel="siswa"
        createAction={
          role === "admin" ? (
            <FormContainer table="student" type="create" />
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

export default StudentsListPage;
