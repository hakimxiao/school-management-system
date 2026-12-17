"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import InputField from "../InputField";
import { formatDateInput, submitButtonClass } from "./form-utils";
import { TextareaField } from "./SelectAndTextareaFields";

type AnnouncementFormData = {
  id?: number;
  title?: string;
  description?: string;
  date?: Date | string;
  classId?: number | null;
  class?: { id: number; name: string } | null;
};

const schema = z.object({
  title: z
    .string()
    .trim()
    .min(1, { message: "Judul pengumuman wajib diisi." }),
  description: z
    .string()
    .trim()
    .min(1, { message: "Isi pengumuman wajib diisi." }),
  date: z
    .string()
    .trim()
    .min(1, { message: "Tanggal pengumuman wajib diisi." }),
  classId: z
    .string()
    .trim()
    .refine(
      (value) =>
        value === "" || (Number.isInteger(Number(value)) && Number(value) > 0),
      { message: "ID kelas harus berupa angka positif." },
    ),
});

type Inputs = z.infer<typeof schema>;

const getDefaultValues = (data?: AnnouncementFormData): Inputs => ({
  title: data?.title ?? "",
  description: data?.description ?? "",
  date: formatDateInput(data?.date),
  classId:
    data?.classId !== undefined && data.classId !== null
      ? String(data.classId)
      : "",
});

const AnnouncementForm = ({
  type,
  data,
}: {
  type: "create" | "update";
  data?: AnnouncementFormData;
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
      date: new Date(formValues.date),
      classId: formValues.classId ? Number(formValues.classId) : null,
    });
  });

  return (
    <form className="flex flex-col gap-6" onSubmit={onSubmit}>
      <h1 className="pr-8 text-xl font-semibold">
        {type === "create" ? "Tambah pengumuman" : "Ubah data pengumuman"}
      </h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <InputField
          label="Judul pengumuman"
          name="title"
          register={register}
          error={errors.title}
          className="sm:col-span-2"
          inputProps={{ placeholder: "Contoh: Informasi Jadwal Penilaian Harian" }}
        />
        <InputField
          label="Tanggal pengumuman"
          name="date"
          type="date"
          register={register}
          error={errors.date}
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
              : "Kosongkan jika pengumuman berlaku untuk semua kelas."
          }
          inputProps={{ min: 1, placeholder: "Contoh: 1" }}
        />
        <TextareaField
          label="Isi pengumuman"
          name="description"
          register={register}
          error={errors.description}
          rows={4}
          placeholder="Tuliskan isi pengumuman..."
          className="sm:col-span-2"
        />
      </div>

      <button type="submit" className={submitButtonClass}>
        {type === "create" ? "Tambah" : "Simpan perubahan"}
      </button>
    </form>
  );
};

export default AnnouncementForm;
