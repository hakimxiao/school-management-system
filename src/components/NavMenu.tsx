"use client";

import type { UserRole } from "@/lib/route-access";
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

const NavMenu = ({ role }: { role: UserRole }) => {
  const pathname = usePathname();

  return (
    <div className={`${role === "admin" ? "mt-1" : "mt-4"} text-sm`}>
      {menuItems.map((i) => (
        <div key={i.title} className="flex flex-col gap-2">
          <span
            className={`hidden lg:block text-gray-400 font-light ${role === "admin" ? "my-1.5" : "my-4"}`}
          >
            {i.title}
          </span>
          {i.items.map((item) => {
            if (item.visible.includes(role)) {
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
                  className={`flex items-center justify-center gap-4 rounded-md md:px-2 lg:justify-start ${role === "admin" ? "py-[3px]" : "py-2"} ${isActive ? "bg-sky-100 font-semibold text-sky-800 ring-1 ring-sky-200" : "text-gray-500 hover:bg-lamaSkyLight"}`}
                >
                  <Image
                    src={item.icon}
                    alt="Ikon menu"
                    width={20}
                    height={20}
                  />
                  <span className="hidden lg:block">{item.label}</span>
                </Link>
              );
            }
          })}
        </div>
      ))}
    </div>
  );
};

export default NavMenu;
