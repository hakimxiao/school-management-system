import FormContainer from "@/components/FormContainer";
import Pagination from "@/components/Pagination";
import Table from "@/components/Table";
import TableSearch from "@/components/TableSearch";
import Image from "next/image";
import Link from "next/link";
import { requireRouteAccess } from "@/lib/auth/require-route-access";
import type { UserRole } from "@/lib/route-access";
import { db } from "../../../../../prisma/db";
import type { ResultType } from "@prisma/orm-postgres/components/runtime";
import { getPageNumber, ITEM_PER_PAGE } from "@/lib/settings";
import { and, or } from "@prisma/orm-postgres/orm-client";

const getColumns = (role: UserRole) => [
  {
    header: "Informasi",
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
    header: "Nomor telepon",
    accessor: "phone",
    className: "hidden lg:table-cell",
  },
  {
    header: "Alamat",
    accessor: "address",
    className: "hidden lg:table-cell",
  },
  ...(role === "admin" ? [{ header: "Aksi", accessor: "actions" }] : []),
];

const getTeachersQuery = () =>
  db.orm.public.Teacher.include("subjects", (teacherSubjects) =>
    teacherSubjects.include("subject"),
  )
    .include("classes")
    .include("lessons", (lesson) => lesson.include("class"));

type TeacherListItem = ResultType<ReturnType<typeof getTeachersQuery>>;

const renderRow = (item: TeacherListItem, role: UserRole) => (
  <tr
    key={item.id}
    className="border-b border-gray-200 even:bg-slate-50 text-sm hover:bg-lamaPurpleLight"
  >
    <td className="flex items-center gap-4 p-4">
      <Image
        src={item.img || "/noAvatar.png"}
        alt="Foto guru"
        width={40}
        height={40}
        className="md:hidden xl:block size-10 rounded-full object-cover"
      />
      <div className="flex flex-col">
        <h3 className="font-semibold">
          {item.name} {item.surname}
        </h3>
        <p className="text-sm text-gray-500">{item?.email}</p>
      </div>
    </td>
    <td className="hidden md:table-cell">{item.username}</td>
    <td className="hidden md:table-cell">
      {item.subjects.map((s) => s.subject.name).join(",")}
    </td>
    <td className="hidden md:table-cell">
      {Array.from(
        new Set(item.lessons.map((lesson) => lesson.class.name)),
      ).join(", ")}
    </td>
    <td className="hidden md:table-cell">{item.phone}</td>
    <td className="hidden md:table-cell">{item.address}</td>
    <td>
      <div className="flex items-center gap-2">
        <Link
          href={`/list/teachers/${item.id}`}
          prefetch={false}
          className="flex size-7 items-center justify-center rounded-full bg-lamaSky"
        >
          <Image
            src="/view.png"
            alt="Lihat detail guru"
            width={16}
            height={16}
          />
        </Link>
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

const TeachersListPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | undefined }>;
}) => {
  const { role } = await requireRouteAccess("/list/teachers");
  const columns = getColumns(role);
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

  const [data, count] = await db.transaction(async (tx) => {
    const teachers = tx.orm.public.Teacher;
    const hasFilters = classId !== undefined || search !== undefined;

    const teacherQuery = hasFilters
      ? teachers.where((teacher) => {
          const filters = [];

          if (classId !== undefined) {
            filters.push(
              teacher.lessons.some((lesson) => lesson.classId.eq(classId)),
            );
          }

          if (search !== undefined) {
            filters.push(
              or(
                teacher.name.ilike(`%${search}%`),
                teacher.surname.ilike(`%${search}%`),
                teacher.username.ilike(`%${search}%`),
                teacher.email.ilike(`%${search}%`),
              ),
            );
          }

          if (filters.length === 1) {
            return filters[0];
          }

          return and(...filters);
        })
      : teachers;

    const data = await teacherQuery
      .include("subjects", (teacherSubjects) =>
        teacherSubjects.include("subject"),
      )
      .include("classes")
      .include("lessons", (lesson) => lesson.include("class"))
      .orderBy((teacher) => teacher.id.asc())
      .limit(ITEM_PER_PAGE)
      .offset(ITEM_PER_PAGE * (p - 1))
      .all();

    const countResult = await teacherQuery.aggregate((aggregate) => ({
      totalTeachers: aggregate.count(),
    }));

    return [data, countResult.totalTeachers] as const;
  });

  return (
    <div className="bg-white p-4 rounded-md flex-1 m-4 mt-0">
      {/* TOP */}
      <div className="flex items-center justify-between">
        <h1 className="hidden md:block text-lg font-semibold">Daftar guru</h1>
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
            {role === "admin" && <FormContainer table="teacher" type="create" />}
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
      <Pagination page={p} count={count} />
    </div>
  );
};

export default TeachersListPage;
