"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, type Dispatch, type SetStateAction } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import InputField from "../InputField";
import {
  formatDateInput,
  FormFooter,
  FormHeader,
  FormSection,
} from "./form-utils";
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
  setOpen,
}: {
  type: "create" | "update";
  data?: AnnouncementFormData;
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
    <form className="flex flex-col gap-5" onSubmit={onSubmit}>
      <FormHeader
        type={type}
        title={
          type === "create"
            ? "Buat Pengumuman Baru"
            : "Perbarui Pengumuman"
        }
        subtitle="Sampaikan informasi resmi sekolah kepada seluruh kelas atau kelas tertentu."
      />

      <FormSection
        title="Rincian Pengumuman"
        description="Kosongkan ID Kelas bila pengumuman berlaku bagi seluruh kelas."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <InputField
            label="Judul pengumuman"
            name="title"
            register={register}
            error={errors.title}
            className="sm:col-span-2"
            inputProps={{
              placeholder: "Contoh: Informasi Jadwal Penilaian Harian",
            }}
          />
          <InputField
            label="Tanggal terbit"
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
                ? `Saat ini: ${data.class.name}. Kosongkan untuk semua kelas.`
                : "Kosongkan untuk semua kelas"
            }
            inputProps={{ min: 1, placeholder: "Semua kelas" }}
          />
          <TextareaField
            label="Isi pengumuman"
            name="description"
            register={register}
            error={errors.description}
            rows={4}
            placeholder="Tuliskan isi pengumuman secara ringkas dan jelas..."
            className="sm:col-span-2"
          />
        </div>
      </FormSection>

      <FormFooter
        type={type}
        onCancel={setOpen ? () => setOpen(false) : undefined}
        createLabel="Terbitkan Pengumuman"
        updateLabel="Simpan Perubahan"
      />
    </form>
  );
};

export default AnnouncementForm;
