"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, type Dispatch, type SetStateAction } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import InputField from "../InputField";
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
}: {
  type: "create" | "update";
  data?: ResultFormData;
  setOpen?: Dispatch<SetStateAction<boolean>>;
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

  const studentName = data?.student
    ? `${data.student.name} ${data.student.surname}`
    : undefined;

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
          <InputField
            label="ID Siswa"
            name="studentId"
            register={register}
            error={errors.studentId}
            helperText={
              studentName ? `Siswa saat ini: ${studentName}` : undefined
            }
            inputProps={{ placeholder: "Contoh: student1" }}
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
          <InputField
            label="ID Ujian (opsional)"
            name="examId"
            type="number"
            register={register}
            error={errors.examId}
            helperText={
              data?.exam?.title
                ? `Ujian: ${data.exam.title}`
                : "Isi bila merupakan nilai ujian"
            }
            inputProps={{ min: 1, placeholder: "Contoh: 1" }}
          />
          <InputField
            label="ID Tugas (opsional)"
            name="assignmentId"
            type="number"
            register={register}
            error={errors.assignmentId}
            helperText={
              data?.assignment?.title
                ? `Tugas: ${data.assignment.title}`
                : "Isi bila merupakan nilai tugas"
            }
            inputProps={{ min: 1, placeholder: "Contoh: 1" }}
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
