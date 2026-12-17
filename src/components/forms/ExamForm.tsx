"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import InputField from "../InputField";
import { formatDateTimeLocalInput, submitButtonClass } from "./form-utils";

type ExamFormData = {
  id?: number;
  title?: string;
  startTime?: Date | string;
  endTime?: Date | string;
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
    title: z.string().trim().min(1, { message: "Judul ujian wajib diisi." }),
    lessonId: z
      .string()
      .trim()
      .refine((value) => Number.isInteger(Number(value)) && Number(value) > 0, {
        message: "ID jadwal pelajaran harus berupa angka positif.",
      }),
    startTime: z
      .string()
      .trim()
      .min(1, { message: "Waktu mulai wajib diisi." }),
    endTime: z
      .string()
      .trim()
      .min(1, { message: "Waktu selesai wajib diisi." }),
  })
  .refine((values) => values.endTime > values.startTime, {
    message: "Waktu selesai harus setelah waktu mulai.",
    path: ["endTime"],
  });

type Inputs = z.infer<typeof schema>;

const getDefaultValues = (data?: ExamFormData): Inputs => ({
  title: data?.title ?? "",
  lessonId: data?.lessonId !== undefined ? String(data.lessonId) : "",
  startTime: formatDateTimeLocalInput(data?.startTime),
  endTime: formatDateTimeLocalInput(data?.endTime),
});

const ExamForm = ({
  type,
  data,
}: {
  type: "create" | "update";
  data?: ExamFormData;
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
      startTime: new Date(formValues.startTime),
      endTime: new Date(formValues.endTime),
    });
  });

  return (
    <form className="flex flex-col gap-6" onSubmit={onSubmit}>
      <h1 className="pr-8 text-xl font-semibold">
        {type === "create" ? "Tambah ujian" : "Ubah data ujian"}
      </h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <InputField
          label="Judul ujian"
          name="title"
          register={register}
          error={errors.title}
          inputProps={{ placeholder: "Contoh: Penilaian Harian Matematika" }}
        />
        <InputField
          label="ID Jadwal Pelajaran"
          name="lessonId"
          type="number"
          register={register}
          error={errors.lessonId}
          helperText={
            lessonSummary ? `Saat ini: ${lessonSummary}` : undefined
          }
          inputProps={{ min: 1, placeholder: "Contoh: 1" }}
        />
        <InputField
          label="Waktu mulai"
          name="startTime"
          type="datetime-local"
          register={register}
          error={errors.startTime}
        />
        <InputField
          label="Waktu selesai"
          name="endTime"
          type="datetime-local"
          register={register}
          error={errors.endTime}
        />
      </div>

      <button type="submit" className={submitButtonClass}>
        {type === "create" ? "Tambah" : "Simpan perubahan"}
      </button>
    </form>
  );
};

export default ExamForm;
