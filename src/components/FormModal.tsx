"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import {
  useEffect,
  useState,
  type Dispatch,
  type JSX,
  type SetStateAction,
} from "react";
import { createPortal } from "react-dom";
import type { FormContainerProps } from "./FormContainer";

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
  [key: string]: (
    setOpen: Dispatch<SetStateAction<boolean>>,
    type: "create" | "update",
    data?: any,
    relatedData?: any,
  ) => JSX.Element;
} = {
  subject: (setOpen, type, data, relatedData) => (
    <SubjectForm
      type={type}
      data={data}
      setOpen={setOpen}
      relatedData={relatedData}
    />
  ),
  class: (setOpen, type, data, relatedData) => (
    <ClassForm
      type={type}
      data={data}
      setOpen={setOpen}
      relatedData={relatedData}
    />
  ),
  teacher: (setOpen, type, data, relatedData) => (
    <TeacherForm
      type={type}
      data={data}
      setOpen={setOpen}
      relatedData={relatedData}
    />
  ),
  student: (setOpen, type, data, relatedData) => (
    <StudentForm
      type={type}
      data={data}
      setOpen={setOpen}
      relatedData={relatedData}
    />
  ),
  exam: (setOpen, type, data, relatedData) => (
    <ExamForm
      type={type}
      data={data}
      setOpen={setOpen}
      relatedData={relatedData}
    />
  ),
  parent: (_setOpen, type, data) => <ParentForm type={type} data={data} />,
  lesson: (_setOpen, type, data) => <LessonForm type={type} data={data} />,
  assignment: (_setOpen, type, data) => (
    <AssignmentForm type={type} data={data} />
  ),
  result: (_setOpen, type, data) => <ResultForm type={type} data={data} />,
  attendance: (_setOpen, type, data) => (
    <AttendanceForm type={type} data={data} />
  ),
  event: (_setOpen, type, data) => <EventForm type={type} data={data} />,
  announcement: (_setOpen, type, data) => (
    <AnnouncementForm type={type} data={data} />
  ),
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

const FormContent = ({
  table,
  type,
  data,
  id,
  relatedData,
  setOpen,
}: FormContainerProps & {
  relatedData?: any;
  setOpen: Dispatch<SetStateAction<boolean>>;
}) => {
  // TODO: Sambungkan deleteActionMap[table] dari "@/lib/actions" menggunakan useActionState (React 19)
  if (type === "delete" && id !== undefined) {
    return (
      <form action="" className="p-4 flex flex-col gap-4">
        <input type="hidden" name="id" defaultValue={id} />
        <span className="text-center font-medium">
          Data {tableLabels[table]} akan dihapus secara permanen. Apakah Anda
          yakin?
        </span>

        <button
          type="submit"
          className="bg-red-700 text-white py-2 px-4 rounded-md border-none w-max self-center hover:bg-red-800"
        >
          Hapus
        </button>
      </form>
    );
  }

  if (type === "create" || type === "update") {
    return forms[table](setOpen, type, data, relatedData);
  }

  return <>Formulir tidak ditemukan</>;
};

const FormModal = ({
  table,
  type,
  data,
  id,
  relatedData,
}: FormContainerProps & { relatedData?: any }) => {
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

  return (
    <>
      <button
        type="button"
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
              <FormContent
                table={table}
                type={type}
                data={data}
                id={id}
                relatedData={relatedData}
                setOpen={setOpen}
              />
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
