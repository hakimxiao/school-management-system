"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import InputField from "../InputField";
import { formatDateInput, submitButtonClass } from "./form-utils";
import { SelectField } from "./SelectAndTextareaFields";

type AttendanceFormData = {
  id?: number;
  date?: Date | string;
  present?: boolean;
  studentId?: string;
  lessonId?: number;
};

const schema = z.object({
  date: z.string().trim().min(1, { message: "Tanggal kehadiran wajib diisi." }),
  present: z.enum(["true", "false"], {
    message: "Status kehadiran wajib dipilih.",
  }),
  studentId: z.string().trim().min(1, { message: "ID siswa wajib diisi." }),
  lessonId: z
    .string()
    .trim()
    .refine((value) => Number.isInteger(Number(value)) && Number(value) > 0, {
      message: "ID jadwal pelajaran harus berupa angka positif.",
    }),
});

type Inputs = z.infer<typeof schema>;

const getDefaultValues = (data?: AttendanceFormData): Inputs => ({
  date: formatDateInput(data?.date),
  present: data?.present === false ? "false" : "true",
  studentId: data?.studentId ?? "",
  lessonId: data?.lessonId !== undefined ? String(data.lessonId) : "",
});

const AttendanceForm = ({
  type,
  data,
}: {
  type: "create" | "update";
  data?: AttendanceFormData;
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
      date: new Date(formValues.date),
      present: formValues.present === "true",
      studentId: formValues.studentId,
      lessonId: Number(formValues.lessonId),
    });
  });

  return (
    <form className="flex flex-col gap-6" onSubmit={onSubmit}>
      <h1 className="pr-8 text-xl font-semibold">
        {type === "create" ? "Tambah kehadiran" : "Ubah data kehadiran"}
      </h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <InputField
          label="Tanggal kehadiran"
          name="date"
          type="date"
          register={register}
          error={errors.date}
        />
        <SelectField
          label="Status kehadiran"
          name="present"
          register={register}
          error={errors.present}
          options={[
            { value: "true", label: "Hadir" },
            { value: "false", label: "Tidak hadir" },
          ]}
        />
        <InputField
          label="ID Siswa"
          name="studentId"
          register={register}
          error={errors.studentId}
          inputProps={{ placeholder: "Contoh: student1" }}
        />
        <InputField
          label="ID Jadwal Pelajaran"
          name="lessonId"
          type="number"
          register={register}
          error={errors.lessonId}
          inputProps={{ min: 1, placeholder: "Contoh: 1" }}
        />
      </div>

      <button type="submit" className={submitButtonClass}>
        {type === "create" ? "Tambah" : "Simpan perubahan"}
      </button>
    </form>
  );
};

export default AttendanceForm;
