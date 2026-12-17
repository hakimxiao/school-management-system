"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import InputField from "../InputField";
import { submitButtonClass } from "./form-utils";

type SubjectTeacherItem = {
  teacherId?: string;
  teacher?: { id?: string; name: string; surname: string };
};

type SubjectFormData = {
  id?: number;
  name?: string;
  teachers?: SubjectTeacherItem[];
};

const schema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { message: "Nama mata pelajaran wajib diisi." }),
  teacherIds: z.string().trim(),
});

type Inputs = z.infer<typeof schema>;

const getDefaultValues = (data?: SubjectFormData): Inputs => ({
  name: data?.name ?? "",
  teacherIds:
    data?.teachers
      ?.map((item) => item.teacherId ?? item.teacher?.id ?? "")
      .filter(Boolean)
      .join(", ") ?? "",
});

const SubjectForm = ({
  type,
  data,
}: {
  type: "create" | "update";
  data?: SubjectFormData;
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

  const currentTeachers = data?.teachers
    ?.map((item) =>
      item.teacher ? `${item.teacher.name} ${item.teacher.surname}` : null,
    )
    .filter(Boolean)
    .join(", ");

  const onSubmit = handleSubmit((formValues) => {
    console.log({
      type,
      id: data?.id,
      name: formValues.name,
      teacherIds: formValues.teacherIds
        .split(",")
        .map((id) => id.trim())
        .filter(Boolean),
    });
  });

  return (
    <form className="flex flex-col gap-6" onSubmit={onSubmit}>
      <h1 className="pr-8 text-xl font-semibold">
        {type === "create"
          ? "Tambah mata pelajaran"
          : "Ubah data mata pelajaran"}
      </h1>

      <div className="grid grid-cols-1 gap-4">
        <InputField
          label="Nama mata pelajaran"
          name="name"
          register={register}
          error={errors.name}
          inputProps={{ placeholder: "Contoh: Matematika" }}
        />
        <InputField
          label="ID Guru pengampu (opsional)"
          name="teacherIds"
          register={register}
          error={errors.teacherIds}
          helperText={
            currentTeachers
              ? `Pengampu saat ini: ${currentTeachers}. Pisahkan beberapa ID dengan koma.`
              : "Pisahkan beberapa ID guru dengan koma (contoh: teacher1, teacher2)."
          }
          inputProps={{ placeholder: "Contoh: teacher1, teacher2" }}
        />
      </div>

      <button type="submit" className={submitButtonClass}>
        {type === "create" ? "Tambah" : "Simpan perubahan"}
      </button>
    </form>
  );
};

export default SubjectForm;
