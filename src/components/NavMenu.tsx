"use client";

import type { UserRole } from "@/lib/route-access";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

const menuItems = [
  {
    title: "MENU",
    items: [
      {
        icon: "/home.png",
        label: "Home",
        href: "/",
        visible: ["admin", "teacher", "student", "parent"],
      },
      {
        icon: "/teacher.png",
        label: "Teachers",
        href: "/list/teachers",
        visible: ["admin", "teacher"],
      },
      {
        icon: "/student.png",
        label: "Students",
        href: "/list/students",
        visible: ["admin", "teacher"],
      },
      {
        icon: "/parent.png",
        label: "Parents",
        href: "/list/parents",
        visible: ["admin", "teacher"],
      },
      {
        icon: "/subject.png",
        label: "Subjects",
        href: "/list/subjects",
        visible: ["admin"],
      },
      {
        icon: "/class.png",
        label: "Classes",
        href: "/list/classes",
        visible: ["admin", "teacher"],
      },
      {
        icon: "/lesson.png",
        label: "Lessons",
        href: "/list/lessons",
        visible: ["admin", "teacher"],
      },
      {
        icon: "/exam.png",
        label: "Exams",
        href: "/list/exams",
        visible: ["admin", "teacher", "student", "parent"],
      },
      {
        icon: "/assignment.png",
        label: "Assignments",
        href: "/list/assignments",
        visible: ["admin", "teacher", "student", "parent"],
      },
      {
        icon: "/result.png",
        label: "Results",
        href: "/list/results",
        visible: ["admin", "teacher", "student", "parent"],
      },
      {
        icon: "/attendance.png",
        label: "Attendance",
        href: "/list/attendance",
        visible: ["admin", "teacher", "student", "parent"],
      },
      {
        icon: "/calendar.png",
        label: "Events",
        href: "/list/events",
        visible: ["admin", "teacher", "student", "parent"],
      },
      {
        icon: "/message.png",
        label: "Messages",
        href: "/list/messages",
        visible: ["admin", "teacher", "student", "parent"],
      },
      {
        icon: "/announcement.png",
        label: "Announcements",
        href: "/list/announcements",
        visible: ["admin", "teacher", "student", "parent"],
      },
    ],
  },
  {
    title: "OTHER",
    items: [
      {
        icon: "/profile.png",
        label: "Profile",
        href: "/profile",
        visible: ["admin", "teacher", "student", "parent"],
      },
      {
        icon: "/setting.png",
        label: "Settings",
        href: "/settings",
        visible: ["admin", "teacher", "student", "parent"],
      },
      {
        icon: "/logout.png",
        label: "Logout",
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
                    alt="icon-navbar"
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
