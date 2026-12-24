"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useId, type Dispatch, type SetStateAction } from "react";
import { useForm } from "react-hook-form";
import {
  subjectSchema,
  type SubjectSchema,
} from "@/lib/formValidationSchemas";
import InputField from "../InputField";
import {
  fieldErrorClass,
  fieldInputClass,
  fieldLabelClass,
  submitButtonClass,
} from "./form-utils";

const SubjectForm = ({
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
  const teachersSelectId = useId();
  const teachersErrorId = `${teachersSelectId}-error`;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SubjectSchema>({
    resolver: zodResolver(subjectSchema),
  });

  // Catatan React 19 untuk saat menyambungkan src/lib/actions.ts:
  // const [state, formAction] = useActionState(
  //   type === "create" ? createSubject : updateSubject,
  //   { success: false, error: false },
  // );

  const onSubmit = handleSubmit((formData) => {
    console.log(formData);
    // startTransition(() => formAction(formData));
    void setOpen;
  });

  const { teachers = [] } = relatedData ?? {};

  const defaultTeachers: string[] =
    data?.teachers
      ?.map((item: any) =>
        typeof item === "string"
          ? item
          : (item?.teacherId ?? item?.teacher?.id ?? item?.id ?? ""),
      )
      .filter(Boolean) ?? [];

  return (
    <form className="flex flex-col gap-6" onSubmit={onSubmit}>
      <h1 className="pr-8 text-xl font-semibold">
        {type === "create"
          ? "Tambah mata pelajaran baru"
          : "Ubah data mata pelajaran"}
      </h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <InputField
          label="Nama mata pelajaran"
          name="name"
          defaultValue={data?.name}
          register={register}
          error={errors?.name}
          inputProps={{ placeholder: "Contoh: Matematika" }}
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
          <label htmlFor={teachersSelectId} className={fieldLabelClass}>
            Guru pengampu
          </label>
          <select
            id={teachersSelectId}
            multiple
            aria-invalid={Boolean(errors.teachers?.message) || undefined}
            aria-describedby={
              errors.teachers?.message ? teachersErrorId : undefined
            }
            className={fieldInputClass}
            {...register("teachers")}
            defaultValue={defaultTeachers}
          >
            {teachers.map(
              (teacher: { id: string; name: string; surname: string }) => (
                <option value={teacher.id} key={teacher.id}>
                  {teacher.name + " " + teacher.surname}
                </option>
              ),
            )}
          </select>
          {errors.teachers?.message && (
            <p id={teachersErrorId} className={fieldErrorClass}>
              {errors.teachers.message.toString()}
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

export default SubjectForm;
