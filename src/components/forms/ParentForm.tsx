"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import InputField from "../InputField";
import { submitButtonClass } from "./form-utils";

type ParentFormData = {
  id?: string;
  username?: string;
  email?: string | null;
  name?: string;
  surname?: string;
  phone?: string;
  address?: string | null;
  students?: Array<{ id: string; name: string; surname: string }>;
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
    phone: z
      .string()
      .trim()
      .min(8, { message: "Nomor telepon wajib diisi (minimal 8 karakter)." }),
    address: z.string().trim(),
  });

type Inputs = z.infer<ReturnType<typeof createSchema>>;

const getDefaultValues = (data?: ParentFormData): Inputs => ({
  username: data?.username ?? "",
  email: data?.email ?? "",
  password: "",
  name: data?.name ?? "",
  surname: data?.surname ?? "",
  phone: data?.phone ?? "",
  address: data?.address ?? "",
});

const ParentForm = ({
  type,
  data,
}: {
  type: "create" | "update";
  data?: ParentFormData;
}) => {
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

  const studentNames = data?.students
    ?.map((student) => `${student.name} ${student.surname}`)
    .join(", ");

  const onSubmit = handleSubmit((formValues) => {
    console.log({ type, id: data?.id, ...formValues });
  });

  return (
    <form className="flex flex-col gap-6" onSubmit={onSubmit}>
      <h1 className="pr-8 text-xl font-semibold">
        {type === "create" ? "Tambah orang tua" : "Ubah data orang tua"}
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
            inputProps={{ placeholder: "Contoh: wali1" }}
          />
          <InputField
            label="Email (opsional)"
            name="email"
            type="email"
            register={register}
            error={errors.email}
            inputProps={{ placeholder: "wali@example.com" }}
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
            label="Nomor telepon"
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
            className="sm:col-span-2 lg:col-span-3"
          />
        </div>
      </div>

      {studentNames && (
        <div className="rounded-md bg-sky-50 px-3 py-2 text-xs text-sky-800">
          Siswa terkait: <span className="font-medium">{studentNames}</span>
        </div>
      )}

      <button type="submit" className={submitButtonClass}>
        {type === "create" ? "Tambah" : "Simpan perubahan"}
      </button>
    </form>
  );
};

export default ParentForm;
