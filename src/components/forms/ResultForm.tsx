"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, type Dispatch, type SetStateAction } from "react";
import { useForm } from "react-hook-form";
import { useWatch } from "react-hook-form";
import { z } from "zod";
import InputField from "../InputField";
import {
  SearchableSelectField,
} from "./SelectAndTextareaFields";
import { FormFooter, FormHeader, FormSection } from "./form-utils";

type ResultFormData = {
  id?: number;
  score?: number;
  studentId?: string;
  student?: { name: string; surname: string };
  examId?: number | null;
  exam?: { title: string } | null;
  assignmentId?: number | null;
  assignment?: { title: string } | null;
};

const optionalPositiveInt = z
  .string()
  .trim()
  .refine(
    (value) =>
      value === "" || (Number.isInteger(Number(value)) && Number(value) > 0),
    { message: "ID harus berupa angka positif." },
  );

const schema = z
  .object({
    score: z
      .string()
      .trim()
      .refine(
        (value) =>
          value !== "" &&
          Number.isInteger(Number(value)) &&
          Number(value) >= 0 &&
          Number(value) <= 100,
        { message: "Nilai harus berupa angka bulat 0 sampai 100." },
      ),
    studentId: z
      .string()
      .trim()
      .min(1, { message: "ID siswa wajib diisi." }),
    examId: optionalPositiveInt,
    assignmentId: optionalPositiveInt,
  })
  .refine((values) => values.examId !== "" || values.assignmentId !== "", {
    message: "Isi salah satu antara ID ujian atau ID tugas.",
    path: ["examId"],
  });

type Inputs = z.infer<typeof schema>;

const getDefaultValues = (data?: ResultFormData): Inputs => ({
  score: data?.score !== undefined ? String(data.score) : "",
  studentId: data?.studentId ?? "",
  examId:
    data?.examId !== undefined && data.examId !== null
      ? String(data.examId)
      : "",
  assignmentId:
    data?.assignmentId !== undefined && data.assignmentId !== null
      ? String(data.assignmentId)
      : "",
});

const ResultForm = ({
  type,
  data,
  setOpen,
  relatedData,
}: {
  type: "create" | "update";
  data?: ResultFormData;
  setOpen?: Dispatch<SetStateAction<boolean>>;
  relatedData?: any;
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

  const studentName = data?.student
    ? `${data.student.name} ${data.student.surname}`
    : undefined;
  const { students = [], exams = [], assignments = [] } = relatedData ?? {};
  const studentId = useWatch({ control, name: "studentId" });
  const examId = useWatch({ control, name: "examId" });
  const assignmentId = useWatch({ control, name: "assignmentId" });

  const onSubmit = handleSubmit((formValues) => {
    console.log({
      type,
      id: data?.id,
      score: Number(formValues.score),
      studentId: formValues.studentId,
      examId: formValues.examId ? Number(formValues.examId) : null,
      assignmentId: formValues.assignmentId
        ? Number(formValues.assignmentId)
        : null,
    });
  });

  return (
    <form className="flex flex-col gap-5" onSubmit={onSubmit}>
      <FormHeader
        type={type}
        title={
          type === "create" ? "Input Nilai Siswa" : "Perbarui Nilai Siswa"
        }
        subtitle="Catat hasil capaian evaluasi siswa untuk ujian ataupun penugasan."
      />

      <FormSection
        title="Capaian Siswa"
        description="Masukkan ID siswa beserta perolehan skor dalam skala 0 hingga 100."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <SearchableSelectField
            label="Siswa"
            value={studentId}
            placeholder="Pilih siswa"
            searchPlaceholder="Cari nama atau username siswa..."
            options={students.map((student: {
              id: string;
              name: string;
              surname: string;
              username: string;
            }) => ({
              value: student.id,
              label: `${student.name} ${student.surname}`,
              description: `@${student.username}`,
            }))}
            onChange={(value) => setValue("studentId", value, {
              shouldDirty: true,
              shouldTouch: true,
              shouldValidate: true,
            })}
            helperText={studentName ? `Siswa saat ini: ${studentName}` : undefined}
            error={errors.studentId?.message}
          />
          <InputField
            label="Skor nilai (0 - 100)"
            name="score"
            type="number"
            register={register}
            error={errors.score}
            inputProps={{ min: 0, max: 100, placeholder: "Contoh: 88" }}
          />
        </div>
      </FormSection>

      <FormSection
        title="Sumber Penilaian"
        description="Isi salah satu antara ID ujian atau ID tugas yang dinilai."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <SearchableSelectField
            label="Ujian (opsional)"
            value={examId}
            placeholder="Pilih ujian"
            searchPlaceholder="Cari judul, mapel, atau kelas..."
            emptyLabel="Bukan nilai ujian"
            options={exams.map((exam: {
              id: number;
              title: string;
              lesson: { subject: { name: string }; class: { name: string } };
            }) => ({
              value: String(exam.id),
              label: exam.title,
              description: `${exam.lesson.subject.name} · Kelas ${exam.lesson.class.name}`,
            }))}
            onChange={(value) => {
              setValue("examId", value, { shouldDirty: true, shouldTouch: true, shouldValidate: true });
              if (value) setValue("assignmentId", "", { shouldDirty: true, shouldValidate: true });
            }}
            helperText={data?.exam?.title ? `Ujian saat ini: ${data.exam.title}` : undefined}
            error={errors.examId?.message}
          />
          <SearchableSelectField
            label="Tugas (opsional)"
            value={assignmentId}
            placeholder="Pilih tugas"
            searchPlaceholder="Cari judul, mapel, atau kelas..."
            emptyLabel="Bukan nilai tugas"
            options={assignments.map((assignment: {
              id: number;
              title: string;
              lesson: { subject: { name: string }; class: { name: string } };
            }) => ({
              value: String(assignment.id),
              label: assignment.title,
              description: `${assignment.lesson.subject.name} · Kelas ${assignment.lesson.class.name}`,
            }))}
            onChange={(value) => {
              setValue("assignmentId", value, { shouldDirty: true, shouldTouch: true, shouldValidate: true });
              if (value) setValue("examId", "", { shouldDirty: true, shouldValidate: true });
            }}
            helperText={data?.assignment?.title ? `Tugas saat ini: ${data.assignment.title}` : undefined}
            error={errors.assignmentId?.message}
          />
        </div>
      </FormSection>

      <FormFooter
        type={type}
        onCancel={setOpen ? () => setOpen(false) : undefined}
        createLabel="Simpan Nilai"
        updateLabel="Simpan Perubahan"
      />
    </form>
  );
};

export default ResultForm;
