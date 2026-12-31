"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, type Dispatch, type SetStateAction } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import InputField from "../InputField";
import {
  formatDateInput,
  FormFooter,
  FormHeader,
  FormSection,
} from "./form-utils";
import { SearchableSelectField, TextareaField } from "./SelectAndTextareaFields";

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
  relatedData,
}: {
  type: "create" | "update";
  data?: AnnouncementFormData;
  setOpen?: Dispatch<SetStateAction<boolean>>;
  relatedData?: { classes?: Array<{ id: number; name: string }> };
}) => {
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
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
  const classes = relatedData?.classes ?? [];
  const classId = useWatch({ control, name: "classId" });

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
        description="Pilih kelas tertentu atau biarkan berlaku untuk seluruh kelas."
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
          <SearchableSelectField
            label="Kelas tujuan (opsional)"
            value={classId}
            placeholder="Semua kelas"
            searchPlaceholder="Cari kelas..."
            emptyLabel="Semua kelas"
            options={classes.map((classItem) => ({
              value: String(classItem.id),
              label: classItem.name,
            }))}
            onChange={(value) => setValue("classId", value, {
              shouldDirty: true,
              shouldTouch: true,
              shouldValidate: true,
            })}
            helperText={data?.class?.name ? `Saat ini: ${data.class.name}` : undefined}
            error={errors.classId?.message}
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
