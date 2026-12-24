import { APP_CONFIG, ROLE_CONFIG } from "@/lib/app-config";
import prisma from "@/lib/prisma";
import type { UserRole } from "@/lib/route-access";
import Link from "next/link";
import type { JSX } from "react";

const cardVisuals: Record<
  UserRole,
  {
    accentBar: string;
    iconBg: string;
    icon: JSX.Element;
  }
> = {
  admin: {
    accentBar: "from-indigo-600 to-violet-500",
    iconBg: "bg-indigo-50 text-indigo-600 ring-indigo-100",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        className="size-5"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z"
        />
      </svg>
    ),
  },
  teacher: {
    accentBar: "from-sky-500 to-indigo-500",
    iconBg: "bg-sky-50 text-sky-600 ring-sky-100",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        className="size-5"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M4.26 10.147a60.438 60.438 0 0 0-.491 6.347A48.62 48.62 0 0 1 12 20.904a48.62 48.62 0 0 1 8.232-4.41 60.46 60.46 0 0 0-.491-6.347m-15.482 0a50.636 50.636 0 0 0-2.658-.813A59.906 59.906 0 0 1 12 3.493a59.903 59.903 0 0 1 10.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0 1 12 13.489a50.702 50.702 0 0 1 7.74-3.342M6.75 15a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm0 0v-3.675A55.378 55.378 0 0 1 12 8.443m-7.007 11.55A5.981 5.981 0 0 0 6.75 15.75v-1.5"
        />
      </svg>
    ),
  },
  student: {
    accentBar: "from-emerald-500 to-teal-500",
    iconBg: "bg-emerald-50 text-emerald-600 ring-emerald-100",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        className="size-5"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z"
        />
      </svg>
    ),
  },
  parent: {
    accentBar: "from-amber-500 to-orange-400",
    iconBg: "bg-amber-50 text-amber-600 ring-amber-100",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        className="size-5"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M18 18.72a9.094 9.094 0 0 0 3.741-.479 3 3 0 0 0-4.682-2.72m.94 3.198.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0 1 12 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 0 1 6 18.719m12 0a5.971 5.971 0 0 0-.941-3.197m0 0A5.995 5.995 0 0 0 12 12.75a5.995 5.995 0 0 0-5.058 2.772m0 0a3 3 0 0 0-4.681 2.72 8.986 8.986 0 0 0 3.74.477m.94-3.197a5.971 5.971 0 0 0-.94 3.197M15 6.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm6 3a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Zm-13.5 0a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Z"
        />
      </svg>
    ),
  },
};

/**
 * Kartu statistik jumlah pengguna berdasarkan role.
 * Menggunakan pemetaan `modelMap` Prisma klasik yang ringkas dan mudah diperluas.
 */
const UserCard = async ({ type }: { type: UserRole }) => {
  const modelMap: Record<UserRole, { count: () => Promise<number> }> = {
    admin: prisma.admin,
    teacher: prisma.teacher,
    student: prisma.student,
    parent: prisma.parent,
  };

  const totalCount = await modelMap[type].count();
  const roleInfo = ROLE_CONFIG[type];
  const visual = cardVisuals[type];
  const formattedTotal = new Intl.NumberFormat("id-ID").format(totalCount);

  return (
    <div className="group relative min-w-[140px] flex-1 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${visual.accentBar}`}
      />

      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-slate-600">
          {APP_CONFIG.periodLabel}
        </span>
        <span
          className={`flex size-9 shrink-0 items-center justify-center rounded-xl ring-1 ${visual.iconBg}`}
        >
          {visual.icon}
        </span>
      </div>

      <div className="mt-4">
        <p className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          {formattedTotal}
        </p>
        <div className="mt-1 flex items-center justify-between gap-1">
          <div>
            <h2 className="text-xs font-semibold text-slate-700">
              {roleInfo.cardTitle}
            </h2>
            <p className="text-[11px] text-slate-400">{roleInfo.subtitle}</p>
          </div>
          {roleInfo.directoryHref && (
            <Link
              href={roleInfo.directoryHref}
              prefetch={false}
              aria-label={`Lihat daftar ${roleInfo.cardTitle}`}
              title={`Lihat daftar ${roleInfo.cardTitle}`}
              className="flex size-7 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-indigo-600"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                fill="none"
                className="size-3.5"
              >
                <path
                  d="M6 3.5L10.5 8L6 12.5"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserCard;
