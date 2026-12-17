"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import InputField from "../InputField";
import { formatDateTimeLocalInput, submitButtonClass } from "./form-utils";
import { TextareaField } from "./SelectAndTextareaFields";

type EventFormData = {
  id?: number;
  title?: string;
  description?: string;
  startTime?: Date | string;
  endTime?: Date | string;
  classId?: number | null;
  class?: { id: number; name: string } | null;
};

const schema = z
  .object({
    title: z.string().trim().min(1, { message: "Judul agenda wajib diisi." }),
    description: z
      .string()
      .trim()
      .min(1, { message: "Deskripsi agenda wajib diisi." }),
    startTime: z
      .string()
      .trim()
      .min(1, { message: "Waktu mulai wajib diisi." }),
    endTime: z
      .string()
      .trim()
      .min(1, { message: "Waktu selesai wajib diisi." }),
    classId: z
      .string()
      .trim()
      .refine(
        (value) =>
          value === "" || (Number.isInteger(Number(value)) && Number(value) > 0),
        { message: "ID kelas harus berupa angka positif." },
      ),
  })
  .refine((values) => values.endTime > values.startTime, {
    message: "Waktu selesai harus setelah waktu mulai.",
    path: ["endTime"],
  });

type Inputs = z.infer<typeof schema>;

const getDefaultValues = (data?: EventFormData): Inputs => ({
  title: data?.title ?? "",
  description: data?.description ?? "",
  startTime: formatDateTimeLocalInput(data?.startTime),
  endTime: formatDateTimeLocalInput(data?.endTime),
  classId:
    data?.classId !== undefined && data.classId !== null
      ? String(data.classId)
      : "",
});

const EventForm = ({
  type,
  data,
}: {
  type: "create" | "update";
  data?: EventFormData;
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

  const onSubmit = handleSubmit((formValues) => {
    console.log({
      type,
      id: data?.id,
      title: formValues.title,
      description: formValues.description,
      startTime: new Date(formValues.startTime),
      endTime: new Date(formValues.endTime),
      classId: formValues.classId ? Number(formValues.classId) : null,
    });
  });

  return (
    <form className="flex flex-col gap-6" onSubmit={onSubmit}>
      <h1 className="pr-8 text-xl font-semibold">
        {type === "create" ? "Tambah agenda" : "Ubah data agenda"}
      </h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <InputField
          label="Judul agenda"
          name="title"
          register={register}
          error={errors.title}
          inputProps={{ placeholder: "Contoh: Pekan Literasi Sekolah" }}
        />
        <InputField
          label="ID Kelas (opsional)"
          name="classId"
          type="number"
          register={register}
          error={errors.classId}
          helperText={
            data?.class?.name
              ? `Kelas saat ini: ${data.class.name}. Kosongkan untuk semua kelas.`
              : "Kosongkan jika agenda berlaku untuk semua kelas."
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
        <TextareaField
          label="Deskripsi agenda"
          name="description"
          register={register}
          error={errors.description}
          rows={3}
          placeholder="Tuliskan rincian kegiatan agenda..."
          className="sm:col-span-2"
        />
      </div>

      <button type="submit" className={submitButtonClass}>
        {type === "create" ? "Tambah" : "Simpan perubahan"}
      </button>
    </form>
  );
};

export default EventForm;
