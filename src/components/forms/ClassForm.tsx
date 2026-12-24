"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { createClass, updateClass } from "@/lib/actions";
import { classSchema, type ClassSchema } from "@/lib/formValidationSchemas";
import { useRouter } from "next/navigation";
import {
  startTransition,
  useActionState,
  useEffect,
  useId,
  type Dispatch,
  type SetStateAction,
} from "react";
import { useForm } from "react-hook-form";
import InputField from "../InputField";
import {
  ErrorText,
  fieldLabelClass,
  fieldSelectClass,
  FormErrorBanner,
  FormFooter,
  FormHeader,
  FormSection,
  notifyToast,
  SelectChevron,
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
    defaultValues: {
      ...(data?.id !== undefined ? { id: Number(data.id) } : {}),
      name: data?.name ?? "",
      ...(data?.capacity !== undefined
        ? { capacity: Number(data.capacity) }
        : {}),
      ...(data?.gradeId !== undefined ? { gradeId: Number(data.gradeId) } : {}),
      supervisorId: data?.supervisorId ?? "",
    },
  });

  const [state, formAction, isPending] = useActionState(
    type === "create" ? createClass : updateClass,
    {
      success: false,
      error: false,
    },
  );

  const onSubmit = handleSubmit((formData) => {
    startTransition(() => {
      formAction(formData);
    });
  });

  const router = useRouter();

  useEffect(() => {
    if (state.success) {
      notifyToast(
        "success",
        type === "create" ? "Kelas ditambahkan" : "Kelas diperbarui",
        type === "create"
          ? "Data kelas baru telah berhasil disimpan."
          : "Perubahan data kelas telah berhasil disimpan.",
      );
      setOpen?.(false);
      router.refresh();
    } else if (state.error) {
      notifyToast(
        "error",
        type === "create" ? "Gagal menambah kelas" : "Gagal memperbarui kelas",
        state.message ?? "Silakan periksa kembali data yang dimasukkan.",
      );
    }
  }, [state, router, setOpen, type]);

  const { teachers = [], grades = [] } = relatedData ?? {};

  return (
    <form className="flex flex-col gap-5" onSubmit={onSubmit}>
      <FormHeader
        type={type}
        title={type === "create" ? "Tambah Kelas Baru" : "Perbarui Data Kelas"}
        subtitle="Tentukan identitas rombongan belajar, daya tampung siswa, tingkat, dan wali kelas."
      />

      {state.error && (
        <FormErrorBanner
          message={state.message ?? "Terjadi kendala saat menyimpan kelas."}
        />
      )}

      <FormSection
        title="Identitas & Kapasitas"
        description="Pastikan kode nama kelas unik dan kapasitas sesuai daya tampung ruang."
      >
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
            label="Kapasitas siswa"
            name="capacity"
            type="number"
            defaultValue={data?.capacity}
            register={register}
            error={errors?.capacity}
            inputProps={{ min: 1, placeholder: "Contoh: 25" }}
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
        </div>
      </FormSection>

      <FormSection
        title="Tingkat & Wali Kelas"
        description="Pilih tingkat kelas dan guru yang bertugas sebagai pembina/wali kelas."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5 w-full">
            <label htmlFor={gradeSelectId} className={fieldLabelClass}>
              Tingkat kelas
            </label>
            <div className="relative">
              <select
                id={gradeSelectId}
                aria-invalid={Boolean(errors.gradeId?.message) || undefined}
                className={fieldSelectClass}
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
              <SelectChevron />
            </div>
            <ErrorText message={errors.gradeId?.message?.toString()} />
          </div>

          <div className="flex flex-col gap-1.5 w-full">
            <label htmlFor={supervisorSelectId} className={fieldLabelClass}>
              Wali kelas
            </label>
            <div className="relative">
              <select
                id={supervisorSelectId}
                aria-invalid={
                  Boolean(errors.supervisorId?.message) || undefined
                }
                className={fieldSelectClass}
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
              <SelectChevron />
            </div>
            <ErrorText message={errors.supervisorId?.message?.toString()} />
          </div>
        </div>
      </FormSection>

      <FormFooter
        type={type}
        isPending={isPending}
        onCancel={setOpen ? () => setOpen(false) : undefined}
        createLabel="Tambah Kelas"
        updateLabel="Simpan Perubahan"
      />
    </form>
  );
};

export default ClassForm;
