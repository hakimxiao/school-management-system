"use client";

import {
  deleteClass,
  deleteExam,
  deleteStudent,
  deleteSubject,
  deleteTeacher,
  type CurrentState,
} from "@/lib/actions";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  useActionState,
  useEffect,
  useState,
  type Dispatch,
  type JSX,
  type SetStateAction,
} from "react";
import { createPortal } from "react-dom";
import type { FormContainerProps } from "./FormContainer";
import { notifyToast } from "./forms/form-utils";

const FormLoadingSkeleton = () => (
  <div className="flex animate-pulse flex-col gap-5 py-2">
    <div className="flex items-center gap-3.5 border-b border-slate-100 pb-4">
      <div className="size-11 rounded-2xl bg-slate-200/80" />
      <div className="flex flex-1 flex-col gap-2">
        <div className="h-5 w-48 rounded-md bg-slate-200/90" />
        <div className="h-3.5 w-64 rounded-md bg-slate-100" />
      </div>
    </div>
    <div className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-100 bg-slate-50/60 p-5 sm:grid-cols-2">
      <div className="h-16 rounded-xl bg-slate-200/70" />
      <div className="h-16 rounded-xl bg-slate-200/70" />
      <div className="h-16 rounded-xl bg-slate-200/70 sm:col-span-2" />
    </div>
    <div className="flex justify-end gap-2.5 pt-2">
      <div className="h-10 w-24 rounded-xl bg-slate-100" />
      <div className="h-10 w-36 rounded-xl bg-slate-200/80" />
    </div>
  </div>
);

// LAZY LOADING : BERGUNA JIKA MENGGUNAKAN HOOKS USE CLIENT YANG BANYAK UNTUK PERFORMANCE RENDER
const TeacherForm = dynamic(() => import("./forms/TeacherForm"), {
  loading: () => <FormLoadingSkeleton />,
});
const StudentForm = dynamic(() => import("./forms/StudentForm"), {
  loading: () => <FormLoadingSkeleton />,
});
const ParentForm = dynamic(() => import("./forms/ParentForm"), {
  loading: () => <FormLoadingSkeleton />,
});
const SubjectForm = dynamic(() => import("./forms/SubjectForm"), {
  loading: () => <FormLoadingSkeleton />,
});
const ClassForm = dynamic(() => import("./forms/ClassForm"), {
  loading: () => <FormLoadingSkeleton />,
});
const LessonForm = dynamic(() => import("./forms/LessonForm"), {
  loading: () => <FormLoadingSkeleton />,
});
const ExamForm = dynamic(() => import("./forms/ExamForm"), {
  loading: () => <FormLoadingSkeleton />,
});
const AssignmentForm = dynamic(() => import("./forms/AssignmentForm"), {
  loading: () => <FormLoadingSkeleton />,
});
const ResultForm = dynamic(() => import("./forms/ResultForm"), {
  loading: () => <FormLoadingSkeleton />,
});
const AttendanceForm = dynamic(() => import("./forms/AttendanceForm"), {
  loading: () => <FormLoadingSkeleton />,
});
const EventForm = dynamic(() => import("./forms/EventForm"), {
  loading: () => <FormLoadingSkeleton />,
});
const AnnouncementForm = dynamic(() => import("./forms/AnnouncementForm"), {
  loading: () => <FormLoadingSkeleton />,
});

const unimplementedDeleteAction = async (
  _currentState: CurrentState,
  _formData: FormData,
): Promise<CurrentState> => ({
  success: false,
  error: true,
  message:
    "Server action hapus untuk tabel ini belum ditambahkan di src/lib/actions.ts.",
});

const deleteActionMap: Record<
  FormContainerProps["table"],
  (currentState: CurrentState, data: FormData) => Promise<CurrentState>
> = {
  subject: deleteSubject,
  class: deleteClass,
  teacher: deleteTeacher,
  student: deleteStudent,
  exam: deleteExam,
  parent: unimplementedDeleteAction,
  lesson: unimplementedDeleteAction,
  assignment: unimplementedDeleteAction,
  result: unimplementedDeleteAction,
  attendance: unimplementedDeleteAction,
  event: unimplementedDeleteAction,
  announcement: unimplementedDeleteAction,
};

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
  parent: (setOpen, type, data) => (
    <ParentForm type={type} data={data} setOpen={setOpen} />
  ),
  lesson: (setOpen, type, data) => (
    <LessonForm type={type} data={data} setOpen={setOpen} />
  ),
  assignment: (setOpen, type, data) => (
    <AssignmentForm type={type} data={data} setOpen={setOpen} />
  ),
  result: (setOpen, type, data) => (
    <ResultForm type={type} data={data} setOpen={setOpen} />
  ),
  attendance: (setOpen, type, data) => (
    <AttendanceForm type={type} data={data} setOpen={setOpen} />
  ),
  event: (setOpen, type, data) => (
    <EventForm type={type} data={data} setOpen={setOpen} />
  ),
  announcement: (setOpen, type, data) => (
    <AnnouncementForm type={type} data={data} setOpen={setOpen} />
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

const DeleteConfirmationForm = ({
  table,
  id,
  setOpen,
}: {
  table: FormContainerProps["table"];
  id: number | string;
  setOpen: Dispatch<SetStateAction<boolean>>;
}) => {
  const [state, formAction, isPending] = useActionState(
    deleteActionMap[table],
    {
      success: false,
      error: false,
    },
  );
  const router = useRouter();
  const label = tableLabels[table];

  useEffect(() => {
    if (state.success) {
      notifyToast(
        "success",
        `Data ${label} dihapus`,
        `Data ${label} telah berhasil dihapus dari sistem.`,
      );
      setOpen(false);
      router.refresh();
    } else if (state.error) {
      notifyToast(
        "error",
        `Gagal menghapus ${label}`,
        state.message ?? "Terjadi kendala saat menghapus data.",
      );
    }
  }, [state, label, router, setOpen]);

  return (
    <form action={formAction} className="flex flex-col items-center gap-5 pt-2 text-center">
      <input type="hidden" name="id" defaultValue={id} />

      <div className="flex size-14 items-center justify-center rounded-full bg-rose-50 text-rose-600 ring-8 ring-rose-50/60">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.9}
          className="size-7"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0"
          />
        </svg>
      </div>

      <div className="flex max-w-sm flex-col gap-1.5">
        <h2 className="text-lg font-bold tracking-tight text-slate-900">
          Hapus data {label}?
        </h2>
        <p className="text-xs leading-relaxed text-slate-500">
          Tindakan ini bersifat permanen dan data {label} yang dihapus tidak
          dapat dikembalikan lagi.
        </p>
      </div>

      <div className="mt-1 flex w-full flex-col-reverse justify-center gap-2.5 border-t border-slate-100 pt-4 sm:flex-row">
        <button
          type="button"
          onClick={() => setOpen(false)}
          disabled={isPending}
          className="inline-flex flex-1 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:opacity-50"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-rose-600/20 transition-all hover:from-rose-700 hover:to-red-700 disabled:opacity-60"
        >
          {isPending ? "Menghapus..." : "Ya, Hapus Data"}
        </button>
      </div>
    </form>
  );
};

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
  if (type === "delete" && id !== undefined) {
    return <DeleteConfirmationForm table={table} id={id} setOpen={setOpen} />;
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
      ? "bg-lamaYellow hover:brightness-95"
      : type === "update"
        ? "bg-lamaSky hover:brightness-95"
        : "bg-lamaPurple hover:brightness-95";

  const accentBarClass =
    type === "delete"
      ? "from-rose-500 via-red-500 to-orange-400"
      : type === "create"
        ? "from-indigo-600 via-sky-500 to-cyan-400"
        : "from-sky-500 via-indigo-500 to-violet-500";

  const modalWidthClass =
    type === "delete"
      ? "max-w-md"
      : table === "teacher" || table === "student"
        ? "max-w-3xl"
        : "max-w-xl";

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
        title={
          type === "create"
            ? `Tambah ${tableLabels[table]}`
            : type === "update"
              ? `Ubah ${tableLabels[table]}`
              : `Hapus ${tableLabels[table]}`
        }
        className={`${size} flex items-center justify-center rounded-full ${bgColor} shadow-sm transition-all duration-150 hover:scale-105 active:scale-95`}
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
            className="modal-overlay-animate fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-sm"
          >
            <div
              className={`modal-panel-animate custom-scrollbar relative max-h-[90vh] w-full ${modalWidthClass} overflow-y-auto rounded-2xl bg-white shadow-2xl ring-1 ring-slate-900/10`}
            >
              <div
                aria-hidden="true"
                className={`h-1.5 w-full bg-gradient-to-r ${accentBarClass}`}
              />

              <div className="p-6 sm:p-7">
                <FormContent
                  table={table}
                  type={type}
                  data={data}
                  id={id}
                  relatedData={relatedData}
                  setOpen={setOpen}
                />
              </div>

              <button
                type="button"
                aria-label="Tutup modal"
                className="absolute right-4 top-5 flex size-8 items-center justify-center rounded-full bg-slate-100/90 text-slate-500 transition-all hover:bg-slate-200 hover:text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                onClick={() => setOpen(false)}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="size-4"
                >
                  <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
                </svg>
              </button>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
};

export default FormModal;
