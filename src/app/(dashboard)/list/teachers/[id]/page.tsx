import Announcements from "@/components/Announcements";
import BigCalendarContainer from "@/components/BigCalendarContainer";
import FormContainer from "@/components/FormContainer";
import SubjectIcon from "@/components/SubjectIcon";
import { getProfileImageSource } from "@/lib/profile-avatar";
import Performance from "@/components/Performance";
import { requireRouteAccess } from "@/lib/auth/require-route-access";
import prisma from "@/lib/prisma";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

const SingleTeacherPage = async ({
  params,
}: {
  params: Promise<{ id: string }>;
}) => {
  const { role } = await requireRouteAccess("/list/teachers");
  const { id } = await params;

  const teacher = await prisma.teacher.findUnique({
    where: { id },
    include: {
      subjects: true,
      _count: {
        select: {
          subjects: true,
          lessons: true,
          classes: true,
        },
      },
    },
  });

  if (!teacher) {
    notFound();
  }

  const birthdayLabel = new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(teacher.birthday);

  const statCards = [
    {
      label: "Kehadiran",
      value: "90%",
      icon: "/singleAttendance.png",
      tone: "bg-emerald-50 ring-emerald-100",
    },
    {
      label: "Mata Pelajaran",
      value: String(teacher._count.subjects),
      icon: "/singleBranch.png",
      tone: "bg-indigo-50 ring-indigo-100",
    },
    {
      label: "Sesi Pelajaran",
      value: String(teacher._count.lessons),
      icon: "/singleLesson.png",
      tone: "bg-sky-50 ring-sky-100",
    },
    {
      label: "Wali Kelas",
      value: String(teacher._count.classes),
      icon: "/singleClass.png",
      tone: "bg-amber-50 ring-amber-100",
    },
  ];

  const shortcuts = [
    {
      label: "Kelas Binaan",
      href: `/list/classes?supervisorId=${encodeURIComponent(teacher.id)}`,
      style:
        "border-sky-200/80 bg-sky-50/70 text-sky-800 hover:bg-sky-100/80",
    },
    {
      label: "Siswa yang Diajar",
      href: `/list/students?teacherId=${encodeURIComponent(teacher.id)}`,
      style:
        "border-indigo-200/80 bg-indigo-50/70 text-indigo-800 hover:bg-indigo-100/80",
    },
    {
      label: "Jadwal Mengajar",
      href: `/list/lessons?teacherId=${encodeURIComponent(teacher.id)}`,
      style:
        "border-amber-200/80 bg-amber-50/70 text-amber-800 hover:bg-amber-100/80",
    },
    {
      label: "Daftar Ujian",
      href: `/list/exams?teacherId=${encodeURIComponent(teacher.id)}`,
      style:
        "border-rose-200/80 bg-rose-50/70 text-rose-800 hover:bg-rose-100/80",
    },
    {
      label: "Daftar Tugas",
      href: `/list/assignments?teacherId=${encodeURIComponent(teacher.id)}`,
      style:
        "border-emerald-200/80 bg-emerald-50/70 text-emerald-800 hover:bg-emerald-100/80",
    },
  ];

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6">
      {/* BREADCRUMB */}
      <div className="flex items-center gap-2 text-xs text-slate-500">
        <Link
          href="/list/teachers"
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
          Daftar Guru
        </Link>
        <span aria-hidden="true">/</span>
        <span className="truncate font-medium text-slate-800">
          {teacher.name} {teacher.surname}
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
                className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-indigo-600 via-sky-500 to-cyan-400"
              />

              <div className="flex shrink-0 flex-col items-center sm:items-start">
                <Image
                  src={getProfileImageSource(teacher.img, "teacher", teacher.sex)}
                  alt={`Foto ${teacher.name} ${teacher.surname}`}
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
                          {teacher.name} {teacher.surname}
                        </h1>
                        <span className="rounded-lg bg-slate-100 px-2 py-0.5 font-mono text-xs font-medium text-slate-600">
                          @{teacher.username}
                        </span>
                      </div>
                      {teacher.subjects.length > 0 ? (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {teacher.subjects.map((subject) => (
                            <span
                              key={subject.id}
                              className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-1 text-[11px] font-medium text-indigo-700 ring-1 ring-indigo-200/70"
                            >
                              <SubjectIcon name={subject.name} size={20} />
                              {subject.name}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="mt-1 text-xs leading-relaxed text-slate-500">
                          Tenaga pendidik aktif di lingkungan akademik Widyaloka.
                        </p>
                      )}
                    </div>

                    {role === "admin" && (
                      <FormContainer
                        table="teacher"
                        type="update"
                        data={teacher}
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
                    <span>Gol. Darah: {teacher.bloodType}</span>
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
                    <span className="truncate">{teacher.email || "—"}</span>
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
                    <span>{teacher.phone || "—"}</span>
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
                  Jadwal Mengajar Guru
                </h2>
                <p className="text-xs text-slate-500">
                  Agenda sesi tatap muka mingguan {teacher.name}{" "}
                  {teacher.surname}
                </p>
              </div>
            </div>
            <BigCalendarContainer type="teacherId" id={teacher.id} />
          </div>
        </div>

        {/* RIGHT */}
        <div className="flex w-full flex-col gap-6 xl:w-1/3">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <h2 className="text-base font-bold tracking-tight text-slate-900">
              Tautan Cepat
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Telusuri data akademik terkait guru ini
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

export default SingleTeacherPage;
