"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import { useEffect, useId, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import InputField from "../InputField";
import {
  bloodTypeOptions,
  FormFieldWrapper,
  gradeOptions,
  submitButtonClass,
} from "./form-utils";
import { SelectField } from "./SelectAndTextareaFields";

type StudentFormData = {
  id?: string;
  username?: string;
  email?: string | null;
  name?: string;
  surname?: string;
  phone?: string | null;
  address?: string | null;
  bloodType?: string;
  sex?: "MALE" | "FEMALE";
  img?: string | null;
  parentId?: string;
  gradeId?: number;
  grade?: { id: number; level: number };
  classId?: number;
  class?: { id: number; name: string };
};

const createSchema = (isCreate: boolean) =>
  z.object({
    username: z
      .string()
      .trim()
      .min(3, { message: "Nama pengguna minimal 3 karakter." })
      .max(20, { message: "Nama pengguna maksimal 20 karakter." }),
    email: z
      .string()
      .trim()
      .refine(
        (value) => value === "" || z.string().email().safeParse(value).success,
        { message: "Format email tidak valid." },
      ),
    password: z
      .string()
      .refine((value) => (isCreate ? value.length >= 8 : value === "" || value.length >= 8), {
        message: "Kata sandi minimal 8 karakter.",
      }),
    name: z.string().trim().min(1, { message: "Nama depan wajib diisi." }),
    surname: z
      .string()
      .trim()
      .min(1, { message: "Nama belakang wajib diisi." }),
    phone: z.string().trim(),
    address: z.string().trim(),
    bloodType: z
      .string()
      .trim()
      .min(1, { message: "Golongan darah wajib dipilih." }),
    sex: z.enum(["MALE", "FEMALE"], {
      message: "Jenis kelamin wajib dipilih.",
    }),
    parentId: z
      .string()
      .trim()
      .min(1, { message: "ID orang tua/wali wajib diisi." }),
    gradeId: z
      .string()
      .trim()
      .min(1, { message: "Tingkat kelas wajib dipilih." }),
    classId: z
      .string()
      .trim()
      .refine((value) => Number.isInteger(Number(value)) && Number(value) > 0, {
        message: "ID kelas harus berupa angka positif.",
      }),
    img: z.any().optional(),
  });

type Inputs = z.infer<ReturnType<typeof createSchema>>;

const getDefaultValues = (data?: StudentFormData): Inputs => ({
  username: data?.username ?? "",
  email: data?.email ?? "",
  password: "",
  name: data?.name ?? "",
  surname: data?.surname ?? "",
  phone: data?.phone ?? "",
  address: data?.address ?? "",
  bloodType: data?.bloodType ?? "A+",
  sex: data?.sex === "FEMALE" ? "FEMALE" : "MALE",
  parentId: data?.parentId ?? "",
  gradeId: data?.gradeId ? String(data.gradeId) : "1",
  classId: data?.classId ? String(data.classId) : "",
  img: undefined,
});

const StudentForm = ({
  type,
  data,
}: {
  type: "create" | "update";
  data?: StudentFormData;
}) => {
  const fileInputId = useId();
  const [selectedFileName, setSelectedFileName] = useState<string | undefined>();
  const schema = useMemo(() => createSchema(type === "create"), [type]);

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

  const onSubmit = handleSubmit((formValues) => {
    console.log({
      type,
      id: data?.id,
      ...formValues,
      gradeId: Number(formValues.gradeId),
      classId: Number(formValues.classId),
    });
  });

  return (
    <form className="flex flex-col gap-6" onSubmit={onSubmit}>
      <h1 className="pr-8 text-xl font-semibold">
        {type === "create" ? "Tambah siswa" : "Ubah data siswa"}
      </h1>

      <div className="flex flex-col gap-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
          Informasi akun
        </span>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <InputField
            label="Nama pengguna"
            name="username"
            register={register}
            error={errors.username}
            inputProps={{ placeholder: "Contoh: siswa1" }}
          />
          <InputField
            label="Email (opsional)"
            name="email"
            type="email"
            register={register}
            error={errors.email}
            inputProps={{ placeholder: "siswa@sekolah.sch.id" }}
          />
          <InputField
            label={
              type === "create" ? "Kata sandi" : "Kata sandi baru (opsional)"
            }
            name="password"
            type="password"
            register={register}
            error={errors.password}
            inputProps={{
              placeholder:
                type === "create"
                  ? "Minimal 8 karakter"
                  : "Kosongkan jika tidak diubah",
            }}
          />
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
          Informasi pribadi
        </span>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <InputField
            label="Nama depan"
            name="name"
            register={register}
            error={errors.name}
          />
          <InputField
            label="Nama belakang"
            name="surname"
            register={register}
            error={errors.surname}
          />
          <InputField
            label="Nomor telepon (opsional)"
            name="phone"
            register={register}
            error={errors.phone}
            inputProps={{ placeholder: "0812-xxxx-xxxx" }}
          />
          <InputField
            label="Alamat (opsional)"
            name="address"
            register={register}
            error={errors.address}
            className="sm:col-span-2"
          />
          <SelectField
            label="Golongan darah"
            name="bloodType"
            register={register}
            error={errors.bloodType}
            options={bloodTypeOptions.map((item) => ({
              value: item,
              label: item,
            }))}
          />
          <SelectField
            label="Jenis kelamin"
            name="sex"
            register={register}
            error={errors.sex}
            options={[
              { value: "MALE", label: "Laki-laki" },
              { value: "FEMALE", label: "Perempuan" },
            ]}
          />
          <FormFieldWrapper
            label="Foto profil (opsional)"
            helperText={
              selectedFileName
                ? `Dipilih: ${selectedFileName}`
                : data?.img
                  ? "Foto saat ini tersimpan. Unggah file baru untuk mengganti."
                  : "Format JPG/PNG"
            }
          >
            <label
              htmlFor={fileInputId}
              className="flex cursor-pointer items-center gap-2 rounded-md p-2 text-xs text-gray-600 ring-[1.5px] ring-gray-300 hover:bg-slate-50"
            >
              <Image
                src="/upload.png"
                alt="Unggah foto"
                width={20}
                height={20}
              />
              <span className="truncate">
                {selectedFileName ?? "Pilih file foto"}
              </span>
            </label>
            <input
              type="file"
              accept="image/*"
              {...register("img", {
                onChange: (event) => {
                  const file = (event.target as HTMLInputElement).files?.[0];
                  setSelectedFileName(file?.name);
                },
              })}
              className="hidden"
              id={fileInputId}
            />
          </FormFieldWrapper>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
          Akademik & orang tua
        </span>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <InputField
            label="ID Orang Tua / Wali"
            name="parentId"
            register={register}
            error={errors.parentId}
            inputProps={{ placeholder: "Contoh: parentId1" }}
          />
          <SelectField
            label="Tingkat kelas"
            name="gradeId"
            register={register}
            error={errors.gradeId}
            options={gradeOptions.map((level) => ({
              value: String(level),
              label: `Tingkat ${level}`,
            }))}
          />
          <InputField
            label="ID Kelas"
            name="classId"
            type="number"
            register={register}
            error={errors.classId}
            helperText={
              data?.class?.name ? `Kelas saat ini: ${data.class.name}` : undefined
            }
            inputProps={{ min: 1, placeholder: "Contoh: 1" }}
          />
        </div>
      </div>

      <button type="submit" className={submitButtonClass}>
        {type === "create" ? "Tambah" : "Simpan perubahan"}
      </button>
    </form>
  );
};

export default StudentForm;
