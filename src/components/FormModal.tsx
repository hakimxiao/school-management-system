"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useState, type JSX } from "react";
import { createPortal } from "react-dom";

// import ParentForm from "./forms/ParentForm";
// import SubjectForm from "./forms/SubjectForm";
// import ClassForm from "./forms/ClassForm";
// import LessonForm from "./forms/LessonForm";
// import ExamForm from "./forms/ExamForm";
// import AssignmentForm from "./forms/AssignmentForm";
// import ResultForm from "./forms/ResultForm";
// import AttendanceForm from "./forms/AttendanceForm";
// import EventForm from "./forms/EventForm";
// import AnnouncementForm from "./forms/AnnouncementForm";
// import TeacherForm from "./forms/TeacherForm";
// import StudentForm from "./forms/StudentForm";

// LAZY LOADING : BERGUNA JIKA MENGGUNAKAN HOOKS USE CLIENT YANG BANYAK UNTUK PERFORMANCE RENDER
const TeacherForm = dynamic(() => import("./forms/TeacherForm"), {
  loading: () => <h1>Memuat...</h1>,
});
const StudentForm = dynamic(() => import("./forms/StudentForm"), {
  loading: () => <h1>Memuat...</h1>,
});
const ParentForm = dynamic(() => import("./forms/ParentForm"), {
  loading: () => <h1>Memuat...</h1>,
});
const SubjectForm = dynamic(() => import("./forms/SubjectForm"), {
  loading: () => <h1>Memuat...</h1>,
});
const ClassForm = dynamic(() => import("./forms/ClassForm"), {
  loading: () => <h1>Memuat...</h1>,
});
const LessonForm = dynamic(() => import("./forms/LessonForm"), {
  loading: () => <h1>Memuat...</h1>,
});
const ExamForm = dynamic(() => import("./forms/ExamForm"), {
  loading: () => <h1>Memuat...</h1>,
});
const AssignmentForm = dynamic(() => import("./forms/AssignmentForm"), {
  loading: () => <h1>Memuat...</h1>,
});
const ResultForm = dynamic(() => import("./forms/ResultForm"), {
  loading: () => <h1>Memuat...</h1>,
});
const AttendanceForm = dynamic(() => import("./forms/AttendanceForm"), {
  loading: () => <h1>Memuat...</h1>,
});
const EventForm = dynamic(() => import("./forms/EventForm"), {
  loading: () => <h1>Memuat...</h1>,
});
const AnnouncementForm = dynamic(() => import("./forms/AnnouncementForm"), {
  loading: () => <h1>Memuat...</h1>,
});

const forms: {
  [key: string]: (type: "create" | "update", data?: any) => JSX.Element;
} = {
  teacher: (type, data) => <TeacherForm type={type} data={data} />,
  student: (type, data) => <StudentForm type={type} data={data} />,
  parent: (type, data) => <ParentForm type={type} data={data} />,
  subject: (type, data) => <SubjectForm type={type} data={data} />,
  class: (type, data) => <ClassForm type={type} data={data} />,
  lesson: (type, data) => <LessonForm type={type} data={data} />,
  exam: (type, data) => <ExamForm type={type} data={data} />,
  assignment: (type, data) => <AssignmentForm type={type} data={data} />,
  result: (type, data) => <ResultForm type={type} data={data} />,
  attendance: (type, data) => <AttendanceForm type={type} data={data} />,
  event: (type, data) => <EventForm type={type} data={data} />,
  announcement: (type, data) => <AnnouncementForm type={type} data={data} />,
};

const tableLabels = {
  teacher: "guru",
  student: "siswa",
  parent: "orang tua",
  subject: "mata pelajaran",
  class: "kelas",
  lesson: "jadwal pelajaran",
  exam: "ujian",
  assignment: "tugas",
  result: "nilai",
  attendance: "kehadiran",
  event: "agenda",
  announcement: "pengumuman",
} as const;

const FormModal = ({
  table,
  type,
  data,
  id,
}: {
  table:
    | "teacher"
    | "student"
    | "parent"
    | "subject"
    | "class"
    | "lesson"
    | "exam"
    | "assignment"
    | "result"
    | "attendance"
    | "event"
    | "announcement";
  type: "create" | "update" | "delete";
  data?: any;
  id?: string | number;
}) => {
  const size = type === "create" ? "w-8 h-8" : "w-7 h-7";
  const bgColor =
    type === "create"
      ? "bg-lamaYellow"
      : type === "update"
        ? "bg-lamaSky"
        : "bg-lamaPurple";

  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  const renderForm = () => {
    return type === "delete" && id ? (
      <form action="" className="p-4 flex flex-col gap-4">
        <span className="text-center font-medium ">
          Data {tableLabels[table]} akan dihapus secara permanen. Apakah Anda yakin?
        </span>

        <button className="bg-red-400 text-white py-2 px-4 rounded-md border-none w-max self-center hover:bg-red-700">
          Hapus
        </button>
      </form>
    ) : type === "create" || type === "update" ? (
      forms[table](type, data)
    ) : (
      "Formulir tidak ditemukan"
    );
  };

  return (
    <>
      <button
        className={`${size} flex items-center justify-center rounded-full ${bgColor}`}
        onClick={() => setOpen(true)}
      >
        <Image
          src={`/${type}.png`}
          alt={
            type === "create"
              ? "Tambah data"
              : type === "update"
                ? "Ubah data"
                : "Hapus data"
          }
          width={16}
          height={16}
        />
      </button>
      {open &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            onClick={(event) => {
              if (event.target === event.currentTarget) {
                setOpen(false);
              }
            }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          >
            <div className="relative max-h-[90vh] w-full overflow-y-auto rounded-lg bg-white p-6 shadow-2xl sm:w-[90%] md:w-[70%] lg:w-[60%] xl:w-[50%] 2xl:w-[40%]">
              {renderForm()}
              <button
                type="button"
                aria-label="Tutup modal"
                className="absolute top-4 right-4 rounded-md p-1 transition-colors hover:bg-slate-100"
                onClick={() => setOpen(false)}
              >
                <Image src="/close.png" alt="Tutup" width={14} height={14} />
              </button>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
};

export default FormModal;
