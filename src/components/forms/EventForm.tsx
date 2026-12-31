"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, type Dispatch, type SetStateAction } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import InputField from "../InputField";
import {
  formatDateTimeLocalInput,
  FormFooter,
  FormHeader,
  FormSection,
} from "./form-utils";
import { SearchableSelectField, TextareaField } from "./SelectAndTextareaFields";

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
          value === "" ||
          (Number.isInteger(Number(value)) && Number(value) > 0),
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
  setOpen,
  relatedData,
}: {
  type: "create" | "update";
  data?: EventFormData;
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
      startTime: new Date(formValues.startTime),
      endTime: new Date(formValues.endTime),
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
          type === "create" ? "Tambah Agenda Sekolah" : "Perbarui Data Agenda"
        }
        subtitle="Publikasikan jadwal kegiatan sekolah secara umum atau khusus untuk kelas tertentu."
      />

      <FormSection
        title="Informasi Kegiatan"
        description="Pilih kelas tertentu atau biarkan agenda ditujukan bagi seluruh warga sekolah."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <InputField
            label="Judul agenda"
            name="title"
            register={register}
            error={errors.title}
            inputProps={{ placeholder: "Contoh: Pekan Literasi Sekolah" }}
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
            placeholder="Tuliskan rincian kegiatan, lokasi, atau perlengkapan yang diperlukan..."
            className="sm:col-span-2"
          />
        </div>
      </FormSection>

      <FormFooter
        type={type}
        onCancel={setOpen ? () => setOpen(false) : undefined}
        createLabel="Tambah Agenda"
        updateLabel="Simpan Perubahan"
      />
    </form>
  );
};

export default EventForm;
