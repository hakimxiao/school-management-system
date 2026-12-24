"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, type Dispatch, type SetStateAction } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import InputField from "../InputField";
import {
  formatDateTimeLocalInput,
  FormFooter,
  FormHeader,
  FormSection,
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
}: {
  type: "create" | "update";
  data?: AssignmentFormData;
  setOpen?: Dispatch<SetStateAction<boolean>>;
}) => {
  const {
    register,
    handleSubmit,
    reset,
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
          <InputField
            label="ID Jadwal Pelajaran"
            name="lessonId"
            type="number"
            register={register}
            error={errors.lessonId}
            helperText={lessonSummary ? `Saat ini: ${lessonSummary}` : undefined}
            inputProps={{ min: 1, placeholder: "Contoh: 1" }}
          />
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
