"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import InputField from "../InputField";
import { gradeOptions, submitButtonClass } from "./form-utils";
import { SelectField } from "./SelectAndTextareaFields";

type ClassFormData = {
  id?: number;
  name?: string;
  capacity?: number;
  gradeId?: number;
  grade?: { id: number; level: number };
  supervisorId?: string;
  supervisor?: { id: string; name: string; surname: string };
};

const schema = z.object({
  name: z.string().trim().min(1, { message: "Nama kelas wajib diisi." }),
  capacity: z
    .string()
    .trim()
    .refine((value) => Number.isInteger(Number(value)) && Number(value) > 0, {
      message: "Kapasitas kelas harus berupa angka lebih dari 0.",
    }),
  gradeId: z
    .string()
    .trim()
    .min(1, { message: "Tingkat kelas wajib dipilih." }),
  supervisorId: z
    .string()
    .trim()
    .min(1, { message: "ID wali kelas wajib diisi." }),
});

type Inputs = z.infer<typeof schema>;

const getDefaultValues = (data?: ClassFormData): Inputs => ({
  name: data?.name ?? "",
  capacity: data?.capacity !== undefined ? String(data.capacity) : "",
  gradeId: data?.gradeId ? String(data.gradeId) : "1",
  supervisorId: data?.supervisorId ?? "",
});

const ClassForm = ({
  type,
  data,
}: {
  type: "create" | "update";
  data?: ClassFormData;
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

  const supervisorName = data?.supervisor
    ? `${data.supervisor.name} ${data.supervisor.surname}`
    : undefined;

  const onSubmit = handleSubmit((formValues) => {
    console.log({
      type,
      id: data?.id,
      name: formValues.name,
      capacity: Number(formValues.capacity),
      gradeId: Number(formValues.gradeId),
      supervisorId: formValues.supervisorId,
    });
  });

  return (
    <form className="flex flex-col gap-6" onSubmit={onSubmit}>
      <h1 className="pr-8 text-xl font-semibold">
        {type === "create" ? "Tambah kelas" : "Ubah data kelas"}
      </h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <InputField
          label="Nama kelas"
          name="name"
          register={register}
          error={errors.name}
          inputProps={{ placeholder: "Contoh: 4A" }}
        />
        <InputField
          label="Kapasitas kelas"
          name="capacity"
          type="number"
          register={register}
          error={errors.capacity}
          inputProps={{ min: 1, placeholder: "Contoh: 20" }}
        />
        <SelectField
          label="Tingkat kelas"
          name="gradeId"
          register={register}
          error={errors.gradeId}
          options={gradeOptions.map((level) => ({
            value: String(level),
            label: `Tingkat ${level}`,
          }))}
        />
        <InputField
          label="ID Wali Kelas"
          name="supervisorId"
          register={register}
          error={errors.supervisorId}
          helperText={
            supervisorName
              ? `Wali kelas saat ini: ${supervisorName}`
              : undefined
          }
          inputProps={{ placeholder: "Contoh: teacher1" }}
        />
      </div>

      <button type="submit" className={submitButtonClass}>
        {type === "create" ? "Tambah" : "Simpan perubahan"}
      </button>
    </form>
  );
};

export default ClassForm;
