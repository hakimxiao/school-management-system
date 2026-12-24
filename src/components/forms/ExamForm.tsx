"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useId, type Dispatch, type SetStateAction } from "react";
import { useForm } from "react-hook-form";
import { examSchema, type ExamSchema } from "@/lib/formValidationSchemas";
import InputField from "../InputField";
import {
  fieldErrorClass,
  fieldInputClass,
  fieldLabelClass,
  formatDateTimeLocalInput,
  submitButtonClass,
} from "./form-utils";

const ExamForm = ({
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
  const lessonSelectId = useId();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ExamSchema>({
    resolver: zodResolver(examSchema),
  });

  // Catatan React 19 untuk saat menyambungkan src/lib/actions.ts:
  // const [state, formAction] = useActionState(
  //   type === "create" ? createExam : updateExam,
  //   { success: false, error: false },
  // );

  const onSubmit = handleSubmit((formData) => {
    console.log(formData);
    // startTransition(() => formAction(formData));
    void setOpen;
  });

  const { lessons = [] } = relatedData ?? {};

  return (
    <form className="flex flex-col gap-6" onSubmit={onSubmit}>
      <h1 className="pr-8 text-xl font-semibold">
        {type === "create" ? "Tambah ujian baru" : "Ubah data ujian"}
      </h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <InputField
          label="Judul ujian"
          name="title"
          defaultValue={data?.title}
          register={register}
          error={errors?.title}
          inputProps={{ placeholder: "Contoh: Penilaian Harian Matematika" }}
        />
        <InputField
          label="Waktu mulai"
          name="startTime"
          type="datetime-local"
          defaultValue={formatDateTimeLocalInput(data?.startTime)}
          register={register}
          error={errors?.startTime}
        />
        <InputField
          label="Waktu selesai"
          name="endTime"
          type="datetime-local"
          defaultValue={formatDateTimeLocalInput(data?.endTime)}
          register={register}
          error={errors?.endTime}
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
          <label htmlFor={lessonSelectId} className={fieldLabelClass}>
            Jadwal pelajaran
          </label>
          <select
            id={lessonSelectId}
            aria-invalid={Boolean(errors.lessonId?.message) || undefined}
            className={fieldInputClass}
            {...register("lessonId")}
            defaultValue={data?.lessonId ?? ""}
          >
            <option value="" disabled>
              Pilih jadwal pelajaran
            </option>
            {lessons.map((lesson: { id: number; name: string }) => (
              <option value={lesson.id} key={lesson.id}>
                {lesson.name}
              </option>
            ))}
          </select>
          {errors.lessonId?.message && (
            <p className={fieldErrorClass}>
              {errors.lessonId.message.toString()}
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

export default ExamForm;
