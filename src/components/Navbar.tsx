import type { UserRole } from "@/lib/route-access";
import { UserButton } from "@clerk/nextjs";
import { currentUser } from "@clerk/nextjs/server";
import Image from "next/image";
import Link from "next/link";
import React from "react";

const roleLabels: Record<UserRole, string> = {
  admin: "Administrator",
  teacher: "Guru",
  student: "Siswa",
  parent: "Orang Tua",
};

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
    <div className="flex items-center justify-between gap-4 p-4">
      <Link
        href={`/${role}`}
        prefetch={false}
        className="flex shrink-0 items-center rounded-lg bg-white px-2 py-1 shadow-sm ring-1 ring-slate-100 lg:hidden"
      >
        <Image
          src="/widyaloka-logo-horizontal.png"
          alt="Logo Widyaloka"
          width={2812}
          height={800}
          className="h-7 w-auto object-contain"
          priority
        />
      </Link>

      {/* SEARCH BAR */}
      <div className="hidden md:flex items-center gap-2 text-xs rounded-full ring-[1.5px] ring-gray-300 px-2">
        <Image src="/search.png" alt="Pencarian" width={14} height={14} />
        <input
          type="text"
          placeholder="Cari..."
          className="w-[200px] p-2 bg-transparent outline-none"
        />
      </div>

      {/* ICONS AND USER */}
      <div className="flex min-w-0 flex-1 items-center justify-end gap-4 sm:gap-6">
        <div className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white">
          <Image src="/message.png" alt="Pesan" width={20} height={20} />
        </div>
        <div className="relative flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white">
          <Image
            src="/announcement.png"
            alt="Pengumuman"
            width={20}
            height={20}
          />
          <div className="absolute -top-3 -right-3 size-5 flex items-center justify-center bg-purple-500 text-white rounded-full text-xs">
            1
          </div>
        </div>
        <div className="flex min-w-0 flex-col">
          <span className="max-w-[140px] truncate text-xs leading-3 font-medium sm:max-w-[200px]">
            {displayName}
          </span>
          <span className="text-[10px] text-gray-500 text-right">
            {roleLabels[role]}
          </span>
        </div>
        {/* <Image
          src="/avatar.png"
          alt="Foto profil"
          width={36}
          height={36}
          className="rounded-full"
        /> */}
        <div className="flex size-9 shrink-0 items-center justify-center">
          <UserButton
            appearance={{
              elements: {
                avatarBox: "size-9",
              },
            }}
            fallback={
              <Image
                src="/avatar.png"
                alt="Foto profil"
                width={36}
                height={36}
                className="size-9 rounded-full object-cover"
              />
            }
          />
        </div>
      </div>
    </div>
  );
};

export default Navbar;
