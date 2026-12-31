import Announcements from "@/components/Announcements";
import BigCalendarContainer from "@/components/BigCalendarContainer";
import FormContainer from "@/components/FormContainer";
import Performance from "@/components/Performance";
import { requireRouteAccess } from "@/lib/auth/require-route-access";
import { getProfileImageSource } from "@/lib/profile-avatar";
import prisma from "@/lib/prisma";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

const SingleStudentPage = async ({
  params,
}: {
  params: Promise<{ id: string }>;
}) => {
  const { role } = await requireRouteAccess("/list/students");
  const { id } = await params;

  const currentYearStart = new Date(new Date().getFullYear(), 0, 1);

  const student = await prisma.student.findUnique({
    where: { id },
    include: {
      class: {
        include: {
          _count: { select: { lessons: true } },
        },
      },
      grade: true,
      attendances: {
        where: {
          date: { gte: currentYearStart },
        },
        select: { present: true },
      },
    },
  });

  if (!student) {
    notFound();
  }

  const totalAttendance = student.attendances.length;
  const presentCount = student.attendances.filter((record) => record.present).length;
  const attendanceValue =
    totalAttendance > 0
      ? `${Math.round((presentCount / totalAttendance) * 100)}%`
      : "—";

  const birthdayLabel = new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(student.birthday);

  const className = student.class.name;
  const lessonCount = student.class._count.lessons;

  const statCards = [
    {
      label: "Kehadiran",
      value: attendanceValue,
      icon: "/singleAttendance.png",
      tone: "bg-emerald-50 ring-emerald-100",
    },
    {
      label: "Tingkat Kelas",
      value: `Kelas ${student.grade.level}`,
      icon: "/singleBranch.png",
      tone: "bg-indigo-50 ring-indigo-100",
    },
    {
      label: "Sesi Pelajaran",
      value: String(lessonCount),
      icon: "/singleLesson.png",
      tone: "bg-sky-50 ring-sky-100",
    },
    {
      label: "Rombel",
      value: className,
      icon: "/singleClass.png",
      tone: "bg-amber-50 ring-amber-100",
    },
  ];

  const shortcuts = [
    {
      label: "Jadwal Pelajaran",
      href: `/list/lessons?classId=${student.classId}`,
      style:
        "border-sky-200/80 bg-sky-50/70 text-sky-800 hover:bg-sky-100/80",
    },
    {
      label: "Guru Pengajar",
      href: `/list/teachers?classId=${student.classId}`,
      style:
        "border-indigo-200/80 bg-indigo-50/70 text-indigo-800 hover:bg-indigo-100/80",
    },
    {
      label: "Daftar Ujian",
      href: `/list/exams?classId=${student.classId}`,
      style:
        "border-rose-200/80 bg-rose-50/70 text-rose-800 hover:bg-rose-100/80",
    },
    {
      label: "Daftar Tugas",
      href: `/list/assignments?classId=${student.classId}`,
      style:
        "border-emerald-200/80 bg-emerald-50/70 text-emerald-800 hover:bg-emerald-100/80",
    },
    {
      label: "Hasil Nilai",
      href: `/list/results?studentId=${encodeURIComponent(student.id)}`,
      style:
        "border-amber-200/80 bg-amber-50/70 text-amber-800 hover:bg-amber-100/80",
    },
  ];

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6">
      {/* BREADCRUMB */}
      <div className="flex items-center gap-2 text-xs text-slate-500">
        <Link
          href="/list/students"
          prefetch={false}
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 font-semibold text-slate-600 transition-colors hover:bg-white hover:text-indigo-600"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            className="size-3.5"
          >
            <path
              d="M10 12L6 8L10 4"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Daftar Siswa
        </Link>
        <span aria-hidden="true">/</span>
        <span className="truncate font-medium text-slate-800">
          {student.name} {student.surname}
        </span>
      </div>

      <div className="flex flex-col gap-6 xl:flex-row">
        {/* LEFT */}
        <div className="flex w-full flex-col gap-6 xl:w-2/3">
          {/* TOP PROFILE & STATS */}
          <div className="flex flex-col gap-5 lg:flex-row">
            {/* PROFILE HERO CARD */}
            <div className="relative flex flex-1 flex-col gap-5 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:flex-row">
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-emerald-500 via-sky-500 to-indigo-500"
              />

              <div className="flex shrink-0 flex-col items-center sm:items-start">
                <Image
                  src={getProfileImageSource(student.img, "student", student.sex)}
                  alt={`Foto ${student.name} ${student.surname}`}
                  width={144}
                  height={144}
                  className="size-28 rounded-2xl object-cover shadow-sm ring-4 ring-slate-100 sm:size-32"
                />
              </div>

              <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h1 className="text-xl font-bold tracking-tight text-slate-900">
                          {student.name} {student.surname}
                        </h1>
                        <span className="rounded-lg bg-slate-100 px-2 py-0.5 font-mono text-xs font-medium text-slate-600">
                          @{student.username}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-500">
                        Peserta didik Kelas {className} (Tingkat{" "}
                        {student.grade.level})
                        {student.address ? ` • ${student.address}` : ""}
                      </p>
                    </div>

                    {role === "admin" && (
                      <FormContainer
                        table="student"
                        type="update"
                        data={student}
                      />
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5 border-t border-slate-100 pt-3.5 text-xs font-medium text-slate-600 sm:grid-cols-2">
                  <div className="flex items-center gap-2">
                    <Image
                      src="/blood.png"
                      alt=""
                      aria-hidden="true"
                      width={14}
                      height={14}
                      className="shrink-0 opacity-75"
                    />
                    <span>Gol. Darah: {student.bloodType}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Image
                      src="/date.png"
                      alt=""
                      aria-hidden="true"
                      width={14}
                      height={14}
                      className="shrink-0 opacity-75"
                    />
                    <span>{birthdayLabel}</span>
                  </div>
                  <div className="flex items-center gap-2 truncate">
                    <Image
                      src="/mail.png"
                      alt=""
                      aria-hidden="true"
                      width={14}
                      height={14}
                      className="shrink-0 opacity-75"
                    />
                    <span className="truncate">{student.email || "—"}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Image
                      src="/phone.png"
                      alt=""
                      aria-hidden="true"
                      width={14}
                      height={14}
                      className="shrink-0 opacity-75"
                    />
                    <span>{student.phone || "—"}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* KPI STAT CARDS */}
            <div className="grid flex-1 grid-cols-2 gap-4">
              {statCards.map((card) => (
                <div
                  key={card.label}
                  className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm"
                >
                  <div
                    className={`flex size-10 shrink-0 items-center justify-center rounded-xl ring-1 ${card.tone}`}
                  >
                    <Image
                      src={card.icon}
                      alt=""
                      aria-hidden="true"
                      width={22}
                      height={22}
                      className="size-5 object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xl font-bold tracking-tight text-slate-900">
                      {card.value}
                    </p>
                    <p className="truncate text-xs font-medium text-slate-500">
                      {card.label}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* SCHEDULE */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                  Jadwal Pelajaran Siswa (Kelas {className})
                </h2>
                <p className="text-xs text-slate-500">
                  Agenda belajar mingguan rombel Kelas {className}
                </p>
              </div>
            </div>
            <BigCalendarContainer type="classId" id={student.classId} />
          </div>
        </div>

        {/* RIGHT */}
        <div className="flex w-full flex-col gap-6 xl:w-1/3">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <h2 className="text-base font-bold tracking-tight text-slate-900">
              Tautan Cepat
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Telusuri data akademik terkait siswa ini
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5 text-xs font-semibold">
              {shortcuts.map((shortcut) => (
                <Link
                  key={shortcut.label}
                  href={shortcut.href}
                  prefetch={false}
                  className={`inline-flex items-center rounded-xl border px-3.5 py-2 transition-colors ${shortcut.style}`}
                >
                  {shortcut.label}
                </Link>
              ))}
            </div>
          </div>
          <Performance />
          <Announcements />
        </div>
      </div>
    </div>
  );
};

export default SingleStudentPage;
