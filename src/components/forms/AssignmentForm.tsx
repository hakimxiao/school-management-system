"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import SubjectIcon from "@/components/SubjectIcon";
import { useEffect, type Dispatch, type SetStateAction } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import InputField from "../InputField";
import {
  ErrorText,
  fieldLabelClass,
  fieldSelectClass,
  formatDateTimeLocalInput,
  FormFooter,
  FormHeader,
  FormSection,
  SelectChevron,
} from "./form-utils";

type AssignmentFormData = {
  id?: number;
  title?: string;
  startDate?: Date | string;
  dueDate?: Date | string;
  lessonId?: number;
  lesson?: {
    id?: number;
    name?: string;
    subject?: { name: string };
    class?: { name: string };
  } | null;
};

const schema = z
  .object({
    title: z.string().trim().min(1, { message: "Judul tugas wajib diisi." }),
    lessonId: z
      .string()
      .trim()
      .refine(
        (value) => Number.isInteger(Number(value)) && Number(value) > 0,
        {
          message: "ID jadwal pelajaran harus berupa angka positif.",
        },
      ),
    startDate: z
      .string()
      .trim()
      .min(1, { message: "Waktu mulai wajib diisi." }),
    dueDate: z
      .string()
      .trim()
      .min(1, { message: "Batas pengumpulan wajib diisi." }),
  })
  .refine((values) => values.dueDate >= values.startDate, {
    message: "Batas pengumpulan tidak boleh lebih awal dari waktu mulai.",
    path: ["dueDate"],
  });

type Inputs = z.infer<typeof schema>;

type AssignmentRelatedData = {
  lessons?: Array<{
    id: number;
    name: string;
    subject: { name: string };
    class: { name: string };
  }>;
};

const getDefaultValues = (data?: AssignmentFormData): Inputs => ({
  title: data?.title ?? "",
  lessonId: data?.lessonId !== undefined ? String(data.lessonId) : "",
  startDate: formatDateTimeLocalInput(data?.startDate),
  dueDate: formatDateTimeLocalInput(data?.dueDate),
});

const AssignmentForm = ({
  type,
  data,
  setOpen,
  relatedData,
}: {
  type: "create" | "update";
  data?: AssignmentFormData;
  setOpen?: Dispatch<SetStateAction<boolean>>;
  relatedData?: AssignmentRelatedData;
}) => {
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<Inputs>({
    resolver: zodResolver(schema),
    defaultValues: getDefaultValues(data),
  });

  useEffect(() => {
    reset(getDefaultValues(data));
  }, [data, type, reset]);

  const lessonSummary = data?.lesson
    ? [data.lesson.subject?.name, data.lesson.class?.name]
        .filter(Boolean)
        .join(" - ") || data.lesson.name
    : undefined;
  const lessons = relatedData?.lessons ?? [];
  const selectedLessonId = useWatch({ control, name: "lessonId" });
  const selectedLesson = lessons.find(
    (lesson) => String(lesson.id) === selectedLessonId,
  );

  const onSubmit = handleSubmit((formValues) => {
    console.log({
      type,
      id: data?.id,
      title: formValues.title,
      lessonId: Number(formValues.lessonId),
      startDate: new Date(formValues.startDate),
      dueDate: new Date(formValues.dueDate),
    });
  });

  return (
    <form className="flex flex-col gap-5" onSubmit={onSubmit}>
      <FormHeader
        type={type}
        title={type === "create" ? "Buat Tugas Baru" : "Perbarui Data Tugas"}
        subtitle="Atur penugasan siswa beserta tenggat waktu pengumpulan tugas."
      />

      <FormSection
        title="Informasi Tugas"
        description="Masukkan judul tugas dan hubungkan dengan jadwal pelajaran."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <InputField
            label="Judul tugas"
            name="title"
            register={register}
            error={errors.title}
            inputProps={{ placeholder: "Contoh: Tugas Matematika - Latihan 1" }}
          />
          <div className="flex flex-col gap-1.5">
            <label htmlFor="assignment-lesson" className={fieldLabelClass}>
              Jadwal pelajaran
            </label>
            <div className="flex items-center gap-2">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 ring-1 ring-indigo-200/70">
                <SubjectIcon name={selectedLesson?.subject.name ?? data?.lesson?.subject?.name} size={32} />
              </span>
              <div className="relative min-w-0 flex-1">
                <select
                  id="assignment-lesson"
                  className={fieldSelectClass}
                  aria-invalid={Boolean(errors.lessonId?.message) || undefined}
                  {...register("lessonId")}
                >
                  <option value="" disabled>Pilih jadwal pelajaran</option>
                  {lessons.map((lesson) => (
                    <option key={lesson.id} value={lesson.id}>
                      {lesson.subject.name} · {lesson.name} · {lesson.class.name}
                    </option>
                  ))}
                </select>
                <SelectChevron />
              </div>
            </div>
            <ErrorText message={errors.lessonId?.message} />
            {lessonSummary && !errors.lessonId && (
              <p className="text-[11px] leading-relaxed text-slate-400">Saat ini: {lessonSummary}</p>
            )}
          </div>
        </div>
      </FormSection>

      <FormSection
        title="Rentang Pengerjaan"
        description="Tentukan kapan tugas dibuka dan batas akhir pengumpulan."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <InputField
            label="Tanggal & waktu mulai"
            name="startDate"
            type="datetime-local"
            register={register}
            error={errors.startDate}
          />
          <InputField
            label="Batas pengumpulan"
            name="dueDate"
            type="datetime-local"
            register={register}
            error={errors.dueDate}
          />
        </div>
      </FormSection>

      <FormFooter
        type={type}
        onCancel={setOpen ? () => setOpen(false) : undefined}
        createLabel="Tambah Tugas"
        updateLabel="Simpan Perubahan"
      />
    </form>
  );
};

export default AssignmentForm;
