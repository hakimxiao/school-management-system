"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { createExam, updateExam } from "@/lib/actions";
import SubjectIcon from "@/components/SubjectIcon";
import { examSchema, type ExamSchema } from "@/lib/formValidationSchemas";
import { useRouter } from "next/navigation";
import {
  startTransition,
  useActionState,
  useEffect,
  type Dispatch,
  type SetStateAction,
} from "react";
import { useForm, useWatch } from "react-hook-form";
import { SearchableSelectField } from "./SelectAndTextareaFields";
import InputField from "../InputField";
import {
  formatDateTimeLocalInput,
  FormErrorBanner,
  FormFooter,
  FormHeader,
  FormSection,
  notifyToast,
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
  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = useForm<ExamSchema>({
    resolver: zodResolver(examSchema),
  });

  const [state, formAction, isPending] = useActionState(
    type === "create" ? createExam : updateExam,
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
        type === "create" ? "Ujian dijadwalkan" : "Ujian diperbarui",
        type === "create"
          ? "Jadwal ujian baru telah berhasil disimpan."
          : "Perubahan jadwal ujian telah berhasil disimpan.",
      );
      setOpen?.(false);
      router.refresh();
    } else if (state.error) {
      notifyToast(
        "error",
        type === "create" ? "Gagal menambah ujian" : "Gagal memperbarui ujian",
        state.message ?? "Silakan periksa kembali data yang dimasukkan.",
      );
    }
  }, [state, router, setOpen, type]);

  const { lessons = [] } = relatedData ?? {};
  const selectedLessonId = useWatch({ control, name: "lessonId" });
  const selectedLesson = lessons.find(
    (lesson: { id: number }) => lesson.id === Number(selectedLessonId),
  );

  return (
    <form className="flex flex-col gap-5" onSubmit={onSubmit}>
      <FormHeader
        type={type}
        title={type === "create" ? "Jadwalkan Ujian Baru" : "Perbarui Data Ujian"}
        subtitle="Atur judul evaluasi, mata pelajaran terkait, serta jadwal mulai dan berakhirnya ujian."
      />

      {state.error && (
        <FormErrorBanner
          message={state.message ?? "Terjadi kendala saat menyimpan ujian."}
        />
      )}

      <FormSection
        title="Detail Evaluasi"
        description="Pilih jadwal pelajaran yang diujikan beserta nama ujiannya."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <InputField
            label="Judul ujian"
            name="title"
            defaultValue={data?.title}
            register={register}
            error={errors?.title}
            inputProps={{ placeholder: "Contoh: Penilaian Tengah Semester" }}
          />

          <div className="flex items-end gap-2">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 ring-1 ring-indigo-200/70">
                <SubjectIcon name={selectedLesson?.subject?.name} size={32} />
              </span>
            <SearchableSelectField
              label="Jadwal pelajaran"
              value={selectedLessonId ? String(selectedLessonId) : ""}
              placeholder="Pilih jadwal pelajaran"
              searchPlaceholder="Cari mapel, jadwal, atau kelas..."
              options={lessons.map((lesson: {
                id: number;
                name: string;
                subject: { name: string };
                class: { name: string };
              }) => ({
                value: String(lesson.id),
                label: `${lesson.subject.name} · ${lesson.name}`,
                description: `Kelas ${lesson.class.name}`,
              }))}
              onChange={(value) => setValue("lessonId", Number(value), {
                shouldDirty: true,
                shouldTouch: true,
                shouldValidate: true,
              })}
              error={errors.lessonId?.message}
              className="min-w-0 flex-1"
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
        </div>
      </FormSection>

      <FormSection
        title="Waktu Pelaksanaan"
        description="Tentukan tanggal beserta jam mulai dan jam selesai ujian."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
        </div>
      </FormSection>

      <FormFooter
        type={type}
        isPending={isPending}
        onCancel={setOpen ? () => setOpen(false) : undefined}
        createLabel="Tambah Ujian"
        updateLabel="Simpan Perubahan"
      />
    </form>
  );
};

export default ExamForm;
