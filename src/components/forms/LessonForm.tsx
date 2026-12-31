"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, type Dispatch, type SetStateAction } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import InputField from "../InputField";
import SubjectIcon from "@/components/SubjectIcon";
import {
  dayOptions,
  formatDateTimeLocalInput,
  FormFooter,
  FormHeader,
  FormSection,
} from "./form-utils";
import { SearchableSelectField, SelectField } from "./SelectAndTextareaFields";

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
  const {
    register,
    handleSubmit,
    reset,
    setValue,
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
  const selectedClassId = useWatch({ control, name: "classId" });
  const selectedTeacherId = useWatch({ control, name: "teacherId" });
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
        description="Hubungkan jadwal ini dengan mata pelajaran, kelas, dan guru pengajar."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex items-end gap-2">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 ring-1 ring-indigo-200/70">
                <SubjectIcon name={selectedSubject?.name ?? data?.subject?.name} size={32} />
              </span>
            <SearchableSelectField
              label="Mata pelajaran"
              value={selectedSubjectId}
              placeholder="Pilih mata pelajaran"
              options={subjects.map((subject) => ({
                value: String(subject.id),
                label: subject.name,
              }))}
              onChange={(value) => setValue("subjectId", value, {
                shouldDirty: true,
                shouldTouch: true,
                shouldValidate: true,
              })}
              error={errors.subjectId?.message}
              className="min-w-0 flex-1"
            />
          </div>

          <SearchableSelectField
            label="Kelas"
            value={selectedClassId}
            placeholder="Pilih kelas"
            options={classes.map((classItem) => ({
              value: String(classItem.id),
              label: classItem.name,
            }))}
            onChange={(value) => setValue("classId", value, {
              shouldDirty: true,
              shouldTouch: true,
              shouldValidate: true,
            })}
            error={errors.classId?.message}
          />

          <SearchableSelectField
            label="Guru pengajar"
            value={selectedTeacherId}
            placeholder="Pilih guru pengajar"
            options={teachers.map((teacher) => ({
              value: teacher.id,
              label: `${teacher.name} ${teacher.surname}`,
            }))}
            onChange={(value) => setValue("teacherId", value, {
              shouldDirty: true,
              shouldTouch: true,
              shouldValidate: true,
            })}
            helperText={teacherName ? `Saat ini: ${teacherName}` : undefined}
            error={errors.teacherId?.message}
          />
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
