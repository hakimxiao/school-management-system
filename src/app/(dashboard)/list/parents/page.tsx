import FormModal from "@/components/FormModal";
import Pagination from "@/components/Pagination";
import Table from "@/components/Table";
import TableSearch from "@/components/TableSearch";
import Image from "next/image";
import { db } from "../../../../../prisma/db";
import type { ResultType } from "@prisma/orm-postgres/components/runtime";
import { getPageNumber, ITEM_PER_PAGE } from "@/lib/settings";
import { or } from "@prisma/orm-postgres/orm-client";
import { requireRouteAccess } from "@/lib/auth/require-route-access";
import type { UserRole } from "@/lib/route-access";

const getParentQuery = () => db.orm.public.Parent.include("students");

type ParentListItem = ResultType<ReturnType<typeof getParentQuery>>;

const getColumns = (role: UserRole) => [
  {
    header: "Informasi",
    accessor: "info",
  },
  {
    header: "Nama Anak",
    accessor: "students",
    className: "hidden md:table-cell",
  },
  {
    header: "Nomor telepon",
    accessor: "phone",
    className: "hidden md:table-cell",
  },

  {
    header: "Alamat",
    accessor: "address",
    className: "hidden lg:table-cell",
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

const renderRow = (item: ParentListItem, role: UserRole) => (
  <tr
    key={item.id}
    className="border-b border-gray-200 even:bg-slate-50 text-sm hover:bg-lamaPurpleLight"
  >
    <td className="flex items-center gap-4 p-4">
      <div className="flex flex-col">
        <h3 className="font-semibold">{item.name}</h3>
        <p className="text-sm text-gray-500">{item?.email}</p>
      </div>
    </td>
    <td className="hidden md:table-cell">
      {item.students
        .map((student) => `${student.name} ${student.surname}`)
        .join(", ")}
    </td>
    <td className="hidden md:table-cell">{item?.phone}</td>
    <td className="hidden md:table-cell">{item.address}</td>
    <td>
      <div className="flex items-center gap-2">
        {role === "admin" && (
          <>
            <FormModal table="parent" type="update" data={item} />

            <FormModal table="parent" type="delete" id={item.id} />
          </>
        )}
      </div>
    </td>
  </tr>
);

const ParentsListPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | undefined }>;
}) => {
  const { role } = await requireRouteAccess("/list/parents");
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

  const [data, count] = await db.transaction(async (tx) => {
    const parents = tx.orm.public.Parent;
    const hasFilter = search !== undefined;

    const parentsQuery = hasFilter
      ? parents.where((parent) =>
          or(
            parent.name.ilike(`%${search}%`),
            parent.surname.ilike(`%${search}%`),
            parent.email.ilike(`%${search}%`),
          ),
        )
      : parents;

    const data = await parentsQuery
      .include("students")
      .orderBy((parent) => parent.id.asc())
      .limit(ITEM_PER_PAGE)
      .offset(ITEM_PER_PAGE * (p - 1))
      .all();

    const countResult = await parentsQuery.aggregate((aggregate) => ({
      totalParents: aggregate.count(),
    }));

    return [data, countResult.totalParents] as const;
  });

  return (
    <div className="bg-white p-4 rounded-md flex-1 m-4 mt-0">
      {/* TOP */}
      <div className="flex items-center justify-between">
        <h1 className="hidden md:block text-lg font-semibold">Daftar orang tua</h1>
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
            {role === "admin" && <FormModal table="parent" type="create" />}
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

export default ParentsListPage;
