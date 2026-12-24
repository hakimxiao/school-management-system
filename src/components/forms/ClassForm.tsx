"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useId, type Dispatch, type SetStateAction } from "react";
import { useForm } from "react-hook-form";
import { classSchema, type ClassSchema } from "@/lib/formValidationSchemas";
import InputField from "../InputField";
import {
  fieldErrorClass,
  fieldInputClass,
  fieldLabelClass,
  submitButtonClass,
} from "./form-utils";

const ClassForm = ({
  type,
  data,
  setOpen,
  relatedData,
}: {
  type: "create" | "update";
  data?: any;
  setOpen?: Dispatch<SetStateAction<boolean>>;
  relatedData?: any;
}) => {
  const supervisorSelectId = useId();
  const gradeSelectId = useId();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ClassSchema>({
    resolver: zodResolver(classSchema),
  });

  // Catatan React 19 untuk saat menyambungkan src/lib/actions.ts:
  // const [state, formAction] = useActionState(
  //   type === "create" ? createClass : updateClass,
  //   { success: false, error: false },
  // );

  const onSubmit = handleSubmit((formData) => {
    console.log(formData);
    // startTransition(() => formAction(formData));
    void setOpen;
  });

  const { teachers = [], grades = [] } = relatedData ?? {};

  return (
    <form className="flex flex-col gap-6" onSubmit={onSubmit}>
      <h1 className="pr-8 text-xl font-semibold">
        {type === "create" ? "Tambah kelas baru" : "Ubah data kelas"}
      </h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <InputField
          label="Nama kelas"
          name="name"
          defaultValue={data?.name}
          register={register}
          error={errors?.name}
          inputProps={{ placeholder: "Contoh: 4A" }}
        />
        <InputField
          label="Kapasitas"
          name="capacity"
          type="number"
          defaultValue={data?.capacity}
          register={register}
          error={errors?.capacity}
          inputProps={{ min: 1, placeholder: "Contoh: 20" }}
        />

        {data?.id !== undefined && (
          <InputField
            label="Id"
            name="id"
            defaultValue={data.id}
            register={register}
            error={errors?.id}
            hidden
          />
        )}

        <div className="flex flex-col gap-1.5 w-full">
          <label htmlFor={supervisorSelectId} className={fieldLabelClass}>
            Wali kelas
          </label>
          <select
            id={supervisorSelectId}
            aria-invalid={Boolean(errors.supervisorId?.message) || undefined}
            className={fieldInputClass}
            {...register("supervisorId")}
            defaultValue={data?.supervisorId ?? ""}
          >
            <option value="" disabled>
              Pilih wali kelas
            </option>
            {teachers.map(
              (teacher: { id: string; name: string; surname: string }) => (
                <option value={teacher.id} key={teacher.id}>
                  {teacher.name + " " + teacher.surname}
                </option>
              ),
            )}
          </select>
          {errors.supervisorId?.message && (
            <p className={fieldErrorClass}>
              {errors.supervisorId.message.toString()}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5 w-full">
          <label htmlFor={gradeSelectId} className={fieldLabelClass}>
            Tingkat kelas
          </label>
          <select
            id={gradeSelectId}
            aria-invalid={Boolean(errors.gradeId?.message) || undefined}
            className={fieldInputClass}
            {...register("gradeId")}
            defaultValue={data?.gradeId ?? ""}
          >
            <option value="" disabled>
              Pilih tingkat kelas
            </option>
            {grades.map((grade: { id: number; level: number }) => (
              <option value={grade.id} key={grade.id}>
                Tingkat {grade.level}
              </option>
            ))}
          </select>
          {errors.gradeId?.message && (
            <p className={fieldErrorClass}>
              {errors.gradeId.message.toString()}
            </p>
          )}
        </div>
      </div>

      <button type="submit" className={submitButtonClass}>
        {type === "create" ? "Tambah" : "Simpan perubahan"}
      </button>
    </form>
  );
};

export default ClassForm;
