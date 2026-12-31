import FormModal from "@/components/FormModal";
import { ListPageHeader } from "@/components/ListPageHeader";
import Pagination from "@/components/Pagination";
import Table from "@/components/Table";
import prisma from "@/lib/prisma";
import type { Prisma } from "@prisma/client";
import { getPageNumber, ITEM_PER_PAGE } from "@/lib/settings";
import { requireRouteAccess } from "@/lib/auth/require-route-access";
import type { UserRole } from "@/lib/route-access";
import { getProfileAvatarFallback } from "@/lib/profile-avatar";
import Image from "next/image";

type ParentListItem = Prisma.ParentGetPayload<{ include: { students: true } }>;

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

const renderRow = (item: ParentListItem, role: UserRole) => {
  return (
    <tr
      key={item.id}
      className="group transition-colors duration-150 hover:bg-indigo-50/40"
    >
      <td className="px-4 py-3.5">
        <div className="flex items-center gap-3.5">
          <Image
            src={getProfileAvatarFallback("parent")}
            alt={`Avatar ${item.name} ${item.surname}`}
            width={40}
            height={40}
            className="size-10 shrink-0 rounded-xl object-cover ring-2 ring-amber-100"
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
        {item.students.length > 0 ? (
          <div className="flex flex-wrap gap-1">
            {item.students.map((student) => (
              <span
                key={student.id}
                className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200/60"
              >
                {student.name} {student.surname}
              </span>
            ))}
          </div>
        ) : (
          <span className="text-xs text-slate-400">Belum terhubung</span>
        )}
      </td>
      <td className="hidden whitespace-nowrap px-4 py-3.5 text-xs text-slate-600 md:table-cell">
        {item.phone || "—"}
      </td>
      <td className="hidden max-w-[220px] truncate px-4 py-3.5 text-xs text-slate-600 lg:table-cell">
        {item.address || "—"}
      </td>
      {role === "admin" && (
        <td className="px-4 py-3.5">
          <div className="flex items-center gap-2">
            <FormModal table="parent" type="update" data={item} />
            <FormModal table="parent" type="delete" id={item.id} />
          </div>
        </td>
      )}
    </tr>
  );
};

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

  // Susun filter dari parameter URL (search, classId, dll.)
  const filters: Prisma.ParentWhereInput[] = [];

  if (search !== undefined) {
    const like = { contains: search, mode: "insensitive" as const };
    filters.push({ OR: [{ name: like }, { surname: like }, { email: like }] });
  }

  const where: Prisma.ParentWhereInput = filters.length > 0 ? { AND: filters } : {};

  const [data, count] = await prisma.$transaction([
    prisma.parent.findMany({
      where,
      include: { students: true },
      orderBy: { id: "asc" },
      take: ITEM_PER_PAGE,
      skip: ITEM_PER_PAGE * (p - 1),
    }),
    prisma.parent.count({ where }),
  ]);

  return (
    <div className="m-4 mt-2 flex-1 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:m-6 sm:mt-4 sm:p-6">
      <ListPageHeader
        title="Direktori Orang Tua"
        subtitle="Daftar wali murid terdaftar beserta keterkaitan data peserta didik"
        count={count}
        countLabel="wali"
        createAction={
          role === "admin" ? (
            <FormModal table="parent" type="create" />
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

export default ParentsListPage;
