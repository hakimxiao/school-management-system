"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useId, type Dispatch, type SetStateAction } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import InputField from "../InputField";
import SubjectIcon from "@/components/SubjectIcon";
import {
  dayOptions,
  ErrorText,
  fieldLabelClass,
  fieldSelectClass,
  formatDateTimeLocalInput,
  FormFooter,
  FormHeader,
  FormSection,
  SelectChevron,
} from "./form-utils";
import { SelectField } from "./SelectAndTextareaFields";

type LessonDay = "MONDAY" | "TUESDAY" | "WEDNESDAY" | "THURSDAY" | "FRIDAY";

type LessonFormData = {
  id?: number;
  name?: string;
  day?: LessonDay;
  startTime?: Date | string;
  endTime?: Date | string;
  subjectId?: number;
  subject?: { id: number; name: string };
  classId?: number;
  class?: { id: number; name: string };
  teacherId?: string;
  teacher?: { id: string; name: string; surname: string };
};

type LessonRelatedData = {
  subjects?: Array<{ id: number; name: string }>;
  classes?: Array<{ id: number; name: string }>;
  teachers?: Array<{ id: string; name: string; surname: string }>;
};

const schema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, { message: "Nama jadwal pelajaran wajib diisi." }),
    day: z.enum(["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"], {
      message: "Hari wajib dipilih.",
    }),
    startTime: z
      .string()
      .trim()
      .min(1, { message: "Waktu mulai wajib diisi." }),
    endTime: z
      .string()
      .trim()
      .min(1, { message: "Waktu selesai wajib diisi." }),
    subjectId: z
      .string()
      .trim()
      .refine(
        (value) => Number.isInteger(Number(value)) && Number(value) > 0,
        {
          message: "ID mata pelajaran harus berupa angka positif.",
        },
      ),
    classId: z
      .string()
      .trim()
      .refine(
        (value) => Number.isInteger(Number(value)) && Number(value) > 0,
        {
          message: "ID kelas harus berupa angka positif.",
        },
      ),
    teacherId: z
      .string()
      .trim()
      .min(1, { message: "ID guru pengajar wajib diisi." }),
  })
  .refine((values) => values.endTime > values.startTime, {
    message: "Waktu selesai harus setelah waktu mulai.",
    path: ["endTime"],
  });

type Inputs = z.infer<typeof schema>;

const getDefaultValues = (data?: LessonFormData): Inputs => ({
  name: data?.name ?? "",
  day: data?.day ?? "MONDAY",
  startTime: formatDateTimeLocalInput(data?.startTime),
  endTime: formatDateTimeLocalInput(data?.endTime),
  subjectId: data?.subjectId !== undefined ? String(data.subjectId) : "",
  classId: data?.classId !== undefined ? String(data.classId) : "",
  teacherId: data?.teacherId ?? "",
});

const LessonForm = ({
  type,
  data,
  setOpen,
  relatedData,
}: {
  type: "create" | "update";
  data?: LessonFormData;
  setOpen?: Dispatch<SetStateAction<boolean>>;
  relatedData?: LessonRelatedData;
}) => {
  const subjectSelectId = useId();
  const classSelectId = useId();
  const teacherSelectId = useId();
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<Inputs>({
    resolver: zodResolver(schema),
    defaultValues: getDefaultValues(data),
  });

  useEffect(() => {
    reset(getDefaultValues(data));
  }, [data, type, reset]);

  const teacherName = data?.teacher
    ? `${data.teacher.name} ${data.teacher.surname}`
    : undefined;
  const subjects = relatedData?.subjects ?? [];
  const classes = relatedData?.classes ?? [];
  const teachers = relatedData?.teachers ?? [];
  const selectedSubjectId = useWatch({ control, name: "subjectId" });
  const selectedSubject = subjects.find(
    (subject) => String(subject.id) === selectedSubjectId,
  );

  const onSubmit = handleSubmit((formValues) => {
    console.log({
      type,
      id: data?.id,
      name: formValues.name,
      day: formValues.day,
      startTime: new Date(formValues.startTime),
      endTime: new Date(formValues.endTime),
      subjectId: Number(formValues.subjectId),
      classId: Number(formValues.classId),
      teacherId: formValues.teacherId,
    });
  });

  return (
    <form className="flex flex-col gap-5" onSubmit={onSubmit}>
      <FormHeader
        type={type}
        title={
          type === "create"
            ? "Tambah Jadwal Pelajaran"
            : "Perbarui Jadwal Pelajaran"
        }
        subtitle="Susun sesi tatap muka mingguan beserta alokasi mata pelajaran, kelas, dan guru."
      />

      <FormSection
        title="Sesi & Waktu Tatap Muka"
        description="Tentukan nama sesi, hari pelaksanaan, serta jam mulai dan berakhir."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <InputField
            label="Nama jadwal pelajaran"
            name="name"
            register={register}
            error={errors.name}
            inputProps={{ placeholder: "Contoh: Matematika - Kelas 1A" }}
          />
          <SelectField
            label="Hari pelaksanaan"
            name="day"
            register={register}
            error={errors.day}
            options={dayOptions}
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
        </div>
      </FormSection>

      <FormSection
        title="Relasi Pengajaran"
        description="Hubungkan jadwal ini dengan ID mata pelajaran, kelas, dan guru pengajar."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor={subjectSelectId} className={fieldLabelClass}>
              Mata pelajaran
            </label>
            <div className="flex items-center gap-2">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 ring-1 ring-indigo-200/70">
                <SubjectIcon name={selectedSubject?.name ?? data?.subject?.name} size={32} />
              </span>
              <div className="relative min-w-0 flex-1">
                <select
                  id={subjectSelectId}
                  className={fieldSelectClass}
                  aria-invalid={Boolean(errors.subjectId?.message) || undefined}
                  {...register("subjectId")}
                >
                  <option value="" disabled>Pilih mata pelajaran</option>
                  {subjects.map((subject) => (
                    <option key={subject.id} value={subject.id}>{subject.name}</option>
                  ))}
                </select>
                <SelectChevron />
              </div>
            </div>
            <ErrorText message={errors.subjectId?.message} />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor={classSelectId} className={fieldLabelClass}>Kelas</label>
            <div className="relative">
              <select
                id={classSelectId}
                className={fieldSelectClass}
                aria-invalid={Boolean(errors.classId?.message) || undefined}
                {...register("classId")}
              >
                <option value="" disabled>Pilih kelas</option>
                {classes.map((classItem) => (
                  <option key={classItem.id} value={classItem.id}>{classItem.name}</option>
                ))}
              </select>
              <SelectChevron />
            </div>
            <ErrorText message={errors.classId?.message} />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor={teacherSelectId} className={fieldLabelClass}>Guru pengajar</label>
            <div className="relative">
              <select
                id={teacherSelectId}
                className={fieldSelectClass}
                aria-invalid={Boolean(errors.teacherId?.message) || undefined}
                {...register("teacherId")}
              >
                <option value="" disabled>Pilih guru pengajar</option>
                {teachers.map((teacher) => (
                  <option key={teacher.id} value={teacher.id}>
                    {teacher.name} {teacher.surname}
                  </option>
                ))}
              </select>
              <SelectChevron />
            </div>
            <ErrorText message={errors.teacherId?.message} />
            {teacherName && !errors.teacherId && (
              <p className="text-[11px] leading-relaxed text-slate-400">Saat ini: {teacherName}</p>
            )}
          </div>
        </div>
      </FormSection>

      <FormFooter
        type={type}
        onCancel={setOpen ? () => setOpen(false) : undefined}
        createLabel="Tambah Jadwal"
        updateLabel="Simpan Perubahan"
      />
    </form>
  );
};

export default LessonForm;
