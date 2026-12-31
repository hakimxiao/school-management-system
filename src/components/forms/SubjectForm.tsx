"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { createSubject, updateSubject } from "@/lib/actions";
import {
  subjectSchema,
  type SubjectSchema,
} from "@/lib/formValidationSchemas";
import { useRouter } from "next/navigation";
import SubjectIcon from "@/components/SubjectIcon";
import {
  startTransition,
  useActionState,
  useEffect,
  type Dispatch,
  type SetStateAction,
} from "react";
import { useForm, useWatch } from "react-hook-form";
import InputField from "../InputField";
import {
  FormErrorBanner,
  FormFooter,
  FormHeader,
  FormSection,
  MultiSelectChips,
  notifyToast,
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
  const defaultTeachers: string[] =
    data?.teachers
      ?.map((item: any) =>
        typeof item === "string"
          ? item
          : (item?.teacherId ?? item?.teacher?.id ?? item?.id ?? ""),
      )
      .filter(Boolean) ?? [];

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = useForm<SubjectSchema>({
    resolver: zodResolver(subjectSchema),
    defaultValues: {
      ...(data?.id !== undefined ? { id: Number(data.id) } : {}),
      name: data?.name ?? "",
      teachers: defaultTeachers,
    },
  });

  const [state, formAction, isPending] = useActionState(
    type === "create" ? createSubject : updateSubject,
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
        type === "create"
          ? "Mata pelajaran ditambahkan"
          : "Mata pelajaran diperbarui",
        type === "create"
          ? "Data mata pelajaran baru telah tersimpan di kurikulum."
          : "Perubahan mata pelajaran dan guru pengampu telah disimpan.",
      );
      setOpen?.(false);
      router.refresh();
    } else if (state.error) {
      notifyToast(
        "error",
        type === "create"
          ? "Gagal menambah mata pelajaran"
          : "Gagal memperbarui mata pelajaran",
        state.message ?? "Silakan periksa kembali data yang dimasukkan.",
      );
    }
  }, [state, router, setOpen, type]);

  const { teachers = [] } = relatedData ?? {};

  const teacherOptions = teachers.map(
    (teacher: { id: string; name: string; surname: string }) => ({
      value: teacher.id,
      label: `${teacher.name} ${teacher.surname}`,
    }),
  );
  const subjectName = useWatch({ control, name: "name" });

  return (
    <form className="flex flex-col gap-5" onSubmit={onSubmit}>
      <FormHeader
        type={type}
        title={
          type === "create"
            ? "Tambah Mata Pelajaran"
            : "Perbarui Mata Pelajaran"
        }
        subtitle="Atur nama mata pelajaran beserta daftar guru pengampu yang bertanggung jawab."
      />

      {state.error && (
        <FormErrorBanner
          message={
            state.message ?? "Terjadi kendala saat menyimpan mata pelajaran."
          }
        />
      )}

      <FormSection
        title="Informasi Kurikulum"
        description="Gunakan nama resmi mata pelajaran sesuai struktur kurikulum sekolah."
      >
        <div className="flex items-end gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 ring-1 ring-indigo-200/70">
            <SubjectIcon name={subjectName} size={36} />
          </div>
          <InputField
            label="Nama mata pelajaran"
            name="name"
            defaultValue={data?.name}
            register={register}
            error={errors?.name}
            className="min-w-0 flex-1"
            inputProps={{ placeholder: "Contoh: Matematika Peminatan" }}
          />
        </div>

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

        <MultiSelectChips
          label="Guru pengampu (opsional)"
          options={teacherOptions}
          defaultSelected={defaultTeachers}
          onChange={(values) =>
            setValue("teachers", values, {
              shouldDirty: true,
              shouldValidate: true,
            })
          }
          error={errors.teachers}
          helperText="Klik kartu nama guru untuk memilih atau membatalkan lebih dari satu pengampu."
          searchPlaceholder="Cari nama guru pengampu..."
          emptyText="Belum ada data guru terdaftar."
        />
      </FormSection>

      <FormFooter
        type={type}
        isPending={isPending}
        onCancel={setOpen ? () => setOpen(false) : undefined}
        createLabel="Tambah Mata Pelajaran"
        updateLabel="Simpan Perubahan"
      />
    </form>
  );
};

export default SubjectForm;
