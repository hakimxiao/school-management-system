"use client";

import { NAVIGATION_GROUPS } from "@/lib/app-config";
import type { UserRole } from "@/lib/route-access";
import { useClerk } from "@clerk/nextjs";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

const baseItemClass =
  "group relative flex items-center justify-center gap-3 rounded-xl px-2 py-2 text-[13px] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 lg:justify-start lg:px-2.5";

/**
 * Menu navigasi sidebar utama.
 * Daftar menu dan visibilitas per role diatur secara terpusat di `src/lib/app-config.ts`.
 */
const NavMenu = ({ role }: { role: UserRole }) => {
  const pathname = usePathname();
  const { signOut } = useClerk();

  return (
    <nav
      aria-label="Navigasi dashboard"
      className="custom-scrollbar mt-3.5 flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto pb-3 pr-0.5 text-sm"
    >
      {NAVIGATION_GROUPS.map((group, groupIndex) => (
        <div
          key={group.title}
          className={`flex flex-col gap-1 ${groupIndex > 0 ? "border-t border-slate-100 pt-3.5" : ""}`}
        >
          <span className="mb-1 hidden px-2.5 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400 lg:block">
            {group.title}
          </span>

          {group.items.map((item) => {
            if (!item.visible.includes(role)) {
              return null;
            }

            if (item.href === "/logout") {
              return (
                <button
                  key={item.label}
                  type="button"
                  aria-label={item.label}
                  title={item.label}
                  onClick={() => signOut({ redirectUrl: "/" })}
                  className={`${baseItemClass} w-full text-left font-medium text-slate-600 hover:bg-rose-50/90 hover:text-rose-700 focus-visible:ring-rose-500/40`}
                >
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-slate-50/80 transition-colors group-hover:bg-rose-100/80">
                    <Image
                      src={item.icon}
                      alt=""
                      aria-hidden="true"
                      width={18}
                      height={18}
                      className="shrink-0 opacity-75 transition-opacity group-hover:opacity-100"
                    />
                  </span>
                  <span className="hidden truncate lg:block">{item.label}</span>
                </button>
              );
            }

            const href = item.href === "/" ? `/${role}` : item.href;
            const isActive =
              pathname === href ||
              (href !== `/${role}` && pathname.startsWith(`${href}/`));

            return (
              <Link
                key={item.label}
                href={href}
                prefetch={false}
                aria-label={item.label}
                title={item.label}
                aria-current={isActive ? "page" : undefined}
                className={`${baseItemClass} ${
                  isActive
                    ? "bg-gradient-to-r from-indigo-50/95 via-indigo-50/75 to-sky-50/85 font-semibold text-indigo-700 shadow-[0_1px_2px_rgba(79,70,229,0.06)] ring-1 ring-indigo-200/75"
                    : "font-medium text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-gradient-to-b from-indigo-600 to-sky-500"
                  />
                )}
                <span
                  className={`flex size-8 shrink-0 items-center justify-center rounded-lg transition-all ${
                    isActive
                      ? "bg-white shadow-sm ring-1 ring-indigo-100"
                      : "bg-slate-50/70 group-hover:bg-white group-hover:shadow-sm group-hover:ring-1 group-hover:ring-slate-200/70"
                  }`}
                >
                  <Image
                    src={item.icon}
                    alt=""
                    aria-hidden="true"
                    width={18}
                    height={18}
                    className={`shrink-0 transition-opacity ${
                      isActive
                        ? "opacity-100"
                        : "opacity-75 group-hover:opacity-100"
                    }`}
                  />
                </span>
                <span className="hidden truncate lg:block">{item.label}</span>
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
};

export default NavMenu;
