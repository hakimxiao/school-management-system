import { APP_CONFIG, ROLE_CONFIG } from "@/lib/app-config";
import type { UserRole } from "@/lib/route-access";
import { getRoleAvatarFallback } from "@/lib/profile-avatar";
import { UserButton } from "@clerk/nextjs";
import PortalGuideButton from "@/components/PortalGuideButton";
import { currentUser } from "@clerk/nextjs/server";
import Image from "next/image";
import Link from "next/link";
import React from "react";

const Navbar = async ({ role }: { role: UserRole }) => {
  let user = null;
  try {
    user = await currentUser();
  } catch {
    user = null;
  }

  const displayName =
    [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
    user?.username ||
    "Pengguna";

  return (
    <header className="sticky top-0 z-30 flex shrink-0 items-center justify-between gap-3 border-b border-slate-200/75 bg-white/85 px-4 py-3 backdrop-blur-md sm:px-6">
      {/* MOBILE/TABLET BRAND */}
      <Link
        href={`/${role}`}
        prefetch={false}
        className="flex shrink-0 items-center rounded-xl border border-slate-200/80 bg-white px-2.5 py-1.5 shadow-sm transition-colors hover:bg-slate-50 lg:hidden"
      >
        <Image
          src="/widyaloka-logo-horizontal.png"
          alt={`Logo ${APP_CONFIG.name}`}
          width={2812}
          height={800}
          className="h-6 w-auto object-contain sm:h-7"
          priority
        />
      </Link>

      {/* QUICK SEARCH */}
      <search aria-label="Pencarian cepat portal" className="hidden md:block">
        <form
          action={role === "admin" || role === "teacher" ? "/list/students" : "/list/announcements"}
          method="get"
          className="group flex items-center gap-2.5 rounded-xl border border-slate-200/90 bg-slate-50/85 px-3.5 py-2 text-xs text-slate-700 transition-all duration-150 focus-within:border-indigo-400 focus-within:bg-white focus-within:shadow-sm focus-within:ring-4 focus-within:ring-indigo-500/10"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            className="size-4 shrink-0 text-slate-400 transition-colors group-focus-within:text-indigo-500"
          >
            <path
              d="M17.5 17.5L13.875 13.875M15.8333 9.16667C15.8333 12.8486 12.8486 15.8333 9.16667 15.8333C5.48477 15.8333 2.5 12.8486 2.5 9.16667C2.5 5.48477 5.48477 2.5 9.16667 2.5C12.8486 2.5 15.8333 5.48477 15.8333 9.16667Z"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <input
            type="search"
            name="search"
            placeholder={
              role === "admin" || role === "teacher"
                ? "Cari data siswa..."
                : "Cari pengumuman sekolah..."
            }
            className="w-[200px] bg-transparent text-xs font-medium text-slate-700 placeholder:font-normal placeholder:text-slate-400 outline-none lg:w-[250px]"
          />
          <kbd className="hidden rounded-md border border-slate-200/90 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-400 shadow-2xs xl:inline-block">
            Enter
          </kbd>
        </form>
      </search>

      {/* ACTIONS & USER PROFILE */}
      <div className="flex min-w-0 flex-1 items-center justify-end gap-2.5 sm:gap-3.5">
        <Link
          href="/list/events"
          prefetch={false}
          aria-label="Agenda sekolah"
          title="Agenda Sekolah"
          className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-600 shadow-2xs transition-all hover:border-indigo-200 hover:bg-indigo-50/60 hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40"
        >
          <Image
            src="/calendar.png"
            alt=""
            aria-hidden="true"
            width={18}
            height={18}
            className="opacity-80"
          />
        </Link>

        <PortalGuideButton />

        <Link
          href="/list/announcements"
          prefetch={false}
          aria-label="Lihat pengumuman"
          title="Pengumuman Sekolah"
          className="relative flex size-9 shrink-0 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-600 shadow-2xs transition-all hover:border-indigo-200 hover:bg-indigo-50/60 hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40"
        >
          <Image
            src="/announcement.png"
            alt=""
            aria-hidden="true"
            width={18}
            height={18}
            className="opacity-80"
          />
          <span
            aria-hidden="true"
            className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-gradient-to-r from-indigo-600 to-sky-500 text-[10px] font-bold text-white shadow-xs ring-2 ring-white"
          >
            !
          </span>
        </Link>

        <div
          aria-hidden="true"
          className="hidden h-7 w-px bg-slate-200/80 sm:block"
        />

        <div className="flex items-center gap-3 rounded-2xl border border-slate-200/75 bg-white/90 py-1 pl-3 pr-1.5 shadow-2xs">
          <div className="hidden min-w-0 flex-col items-end sm:flex">
            <span className="max-w-[140px] truncate text-xs font-semibold leading-tight text-slate-800 md:max-w-[180px]">
              {displayName}
            </span>
            <span
              className={`mt-0.5 inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold leading-none ring-1 ${ROLE_CONFIG[role].badgeClass}`}
            >
              {ROLE_CONFIG[role].label}
            </span>
          </div>
          <div className="flex size-9 shrink-0 items-center justify-center">
            <UserButton
              appearance={{
                elements: {
                  avatarBox:
                    "size-8.5 rounded-xl ring-2 ring-indigo-100 transition-all hover:ring-indigo-300",
                },
              }}
              fallback={
                <Image
                  src={getRoleAvatarFallback(role)}
                  alt="Foto profil"
                  width={36}
                  height={36}
                  className="size-8.5 rounded-xl object-cover ring-2 ring-slate-100"
                />
              }
            />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
