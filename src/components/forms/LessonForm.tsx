"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import InputField from "../InputField";
import {
  dayOptions,
  formatDateTimeLocalInput,
  submitButtonClass,
} from "./form-utils";
import { SelectField } from "./SelectAndTextareaFields";

type LessonDay = "MONDAY" | "TUESDAY" | "WEDNESDAY" | "THURSDAY" | "FRIDAY";

type LessonFormData = {
  id?: number;
  name?: string;
  day?: LessonDay;
  startTime?: Date | string;
  endTime?: Date | string;
  subjectId?: number;
  subject?: { id: number; name: string };
  classId?: number;
  class?: { id: number; name: string };
  teacherId?: string;
  teacher?: { id: string; name: string; surname: string };
};

const schema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, { message: "Nama jadwal pelajaran wajib diisi." }),
    day: z.enum(["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"], {
      message: "Hari wajib dipilih.",
    }),
    startTime: z
      .string()
      .trim()
      .min(1, { message: "Waktu mulai wajib diisi." }),
    endTime: z
      .string()
      .trim()
      .min(1, { message: "Waktu selesai wajib diisi." }),
    subjectId: z
      .string()
      .trim()
      .refine((value) => Number.isInteger(Number(value)) && Number(value) > 0, {
        message: "ID mata pelajaran harus berupa angka positif.",
      }),
    classId: z
      .string()
      .trim()
      .refine((value) => Number.isInteger(Number(value)) && Number(value) > 0, {
        message: "ID kelas harus berupa angka positif.",
      }),
    teacherId: z
      .string()
      .trim()
      .min(1, { message: "ID guru pengajar wajib diisi." }),
  })
  .refine((values) => values.endTime > values.startTime, {
    message: "Waktu selesai harus setelah waktu mulai.",
    path: ["endTime"],
  });

type Inputs = z.infer<typeof schema>;

const getDefaultValues = (data?: LessonFormData): Inputs => ({
  name: data?.name ?? "",
  day: data?.day ?? "MONDAY",
  startTime: formatDateTimeLocalInput(data?.startTime),
  endTime: formatDateTimeLocalInput(data?.endTime),
  subjectId: data?.subjectId !== undefined ? String(data.subjectId) : "",
  classId: data?.classId !== undefined ? String(data.classId) : "",
  teacherId: data?.teacherId ?? "",
});

const LessonForm = ({
  type,
  data,
}: {
  type: "create" | "update";
  data?: LessonFormData;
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

  const teacherName = data?.teacher
    ? `${data.teacher.name} ${data.teacher.surname}`
    : undefined;

  const onSubmit = handleSubmit((formValues) => {
    console.log({
      type,
      id: data?.id,
      name: formValues.name,
      day: formValues.day,
      startTime: new Date(formValues.startTime),
      endTime: new Date(formValues.endTime),
      subjectId: Number(formValues.subjectId),
      classId: Number(formValues.classId),
      teacherId: formValues.teacherId,
    });
  });

  return (
    <form className="flex flex-col gap-6" onSubmit={onSubmit}>
      <h1 className="pr-8 text-xl font-semibold">
        {type === "create"
          ? "Tambah jadwal pelajaran"
          : "Ubah data jadwal pelajaran"}
      </h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <InputField
          label="Nama jadwal pelajaran"
          name="name"
          register={register}
          error={errors.name}
          inputProps={{ placeholder: "Contoh: Matematika - Kelas 1A" }}
        />
        <SelectField
          label="Hari"
          name="day"
          register={register}
          error={errors.day}
          options={dayOptions}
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

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <InputField
          label="ID Mata Pelajaran"
          name="subjectId"
          type="number"
          register={register}
          error={errors.subjectId}
          helperText={
            data?.subject?.name ? `Saat ini: ${data.subject.name}` : undefined
          }
          inputProps={{ min: 1, placeholder: "Contoh: 1" }}
        />
        <InputField
          label="ID Kelas"
          name="classId"
          type="number"
          register={register}
          error={errors.classId}
          helperText={
            data?.class?.name ? `Saat ini: ${data.class.name}` : undefined
          }
          inputProps={{ min: 1, placeholder: "Contoh: 1" }}
        />
        <InputField
          label="ID Guru"
          name="teacherId"
          register={register}
          error={errors.teacherId}
          helperText={teacherName ? `Saat ini: ${teacherName}` : undefined}
          inputProps={{ placeholder: "Contoh: teacher1" }}
        />
      </div>

      <button type="submit" className={submitButtonClass}>
        {type === "create" ? "Tambah" : "Simpan perubahan"}
      </button>
    </form>
  );
};

export default LessonForm;
