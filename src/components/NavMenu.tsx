"use client";

import type { UserRole } from "@/lib/route-access";
import { useClerk } from "@clerk/nextjs";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

const menuItems = [
  {
    title: "MENU UTAMA",
    items: [
      {
        icon: "/home.png",
        label: "Beranda",
        href: "/",
        visible: ["admin", "teacher", "student", "parent"],
      },
      {
        icon: "/teacher.png",
        label: "Guru",
        href: "/list/teachers",
        visible: ["admin", "teacher"],
      },
      {
        icon: "/student.png",
        label: "Siswa",
        href: "/list/students",
        visible: ["admin", "teacher"],
      },
      {
        icon: "/parent.png",
        label: "Orang Tua",
        href: "/list/parents",
        visible: ["admin", "teacher"],
      },
      {
        icon: "/subject.png",
        label: "Mata Pelajaran",
        href: "/list/subjects",
        visible: ["admin"],
      },
      {
        icon: "/class.png",
        label: "Kelas",
        href: "/list/classes",
        visible: ["admin", "teacher"],
      },
      {
        icon: "/lesson.png",
        label: "Jadwal Pelajaran",
        href: "/list/lessons",
        visible: ["admin", "teacher"],
      },
      {
        icon: "/exam.png",
        label: "Ujian",
        href: "/list/exams",
        visible: ["admin", "teacher", "student", "parent"],
      },
      {
        icon: "/assignment.png",
        label: "Tugas",
        href: "/list/assignments",
        visible: ["admin", "teacher", "student", "parent"],
      },
      {
        icon: "/result.png",
        label: "Nilai",
        href: "/list/results",
        visible: ["admin", "teacher", "student", "parent"],
      },
      {
        icon: "/attendance.png",
        label: "Kehadiran",
        href: "/list/attendance",
        visible: ["admin", "teacher", "student", "parent"],
      },
      {
        icon: "/calendar.png",
        label: "Agenda",
        href: "/list/events",
        visible: ["admin", "teacher", "student", "parent"],
      },
      {
        icon: "/message.png",
        label: "Pesan",
        href: "/list/messages",
        visible: ["admin", "teacher", "student", "parent"],
      },
      {
        icon: "/announcement.png",
        label: "Pengumuman",
        href: "/list/announcements",
        visible: ["admin", "teacher", "student", "parent"],
      },
    ],
  },
  {
    title: "LAINNYA",
    items: [
      {
        icon: "/profile.png",
        label: "Profil",
        href: "/profile",
        visible: ["admin", "teacher", "student", "parent"],
      },
      {
        icon: "/setting.png",
        label: "Pengaturan",
        href: "/settings",
        visible: ["admin", "teacher", "student", "parent"],
      },
      {
        icon: "/logout.png",
        label: "Keluar",
        href: "/logout",
        visible: ["admin", "teacher", "student", "parent"],
      },
    ],
  },
];

const baseItemClass =
  "flex items-center justify-center gap-3.5 rounded-lg px-2.5 py-2 transition-colors lg:justify-start";

const NavMenu = ({ role }: { role: UserRole }) => {
  const pathname = usePathname();
  const { signOut } = useClerk();

  return (
    <nav
      aria-label="Navigasi dashboard"
      className="no-scrollbar mt-4 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto pb-2 text-sm"
    >
      {menuItems.map((i) => (
        <div key={i.title} className="flex flex-col gap-1">
          <span className="mb-1 hidden px-2.5 text-[11px] font-semibold tracking-wider text-gray-400 lg:block">
            {i.title}
          </span>
          {i.items.map((item) => {
            if (item.visible.includes(role)) {
              if (item.href === "/logout") {
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => signOut({ redirectUrl: "/" })}
                    className={`${baseItemClass} w-full text-left text-gray-600 hover:bg-lamaSkyLight hover:text-gray-900`}
                  >
                    <Image
                      src={item.icon}
                      alt="Ikon menu"
                      width={20}
                      height={20}
                      className="shrink-0"
                    />
                    <span className="hidden truncate lg:block">
                      {item.label}
                    </span>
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
                  aria-current={isActive ? "page" : undefined}
                  className={`${baseItemClass} ${isActive ? "bg-sky-100 font-semibold text-sky-800 ring-1 ring-sky-200" : "text-gray-600 hover:bg-lamaSkyLight hover:text-gray-900"}`}
                >
                  <Image
                    src={item.icon}
                    alt="Ikon menu"
                    width={20}
                    height={20}
                    className="shrink-0"
                  />
                  <span className="hidden truncate lg:block">{item.label}</span>
                </Link>
              );
            }
          })}
        </div>
      ))}
    </nav>
  );
};

export default NavMenu;
