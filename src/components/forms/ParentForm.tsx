"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  useEffect,
  useMemo,
  type Dispatch,
  type SetStateAction,
} from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import Image from "next/image";
import { getProfileAvatarFallback } from "@/lib/profile-avatar";
import InputField from "../InputField";
import { FormFooter, FormHeader, FormSection } from "./form-utils";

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
      .refine((value) => value === "" || z.email().safeParse(value).success, {
        message: "Format email tidak valid.",
      }),
    password: z
      .string()
      .refine(
        (value) =>
          isCreate ? value.length >= 8 : value === "" || value.length >= 8,
        {
          message: "Kata sandi minimal 8 karakter.",
        },
      ),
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
  setOpen,
}: {
  type: "create" | "update";
  data?: ParentFormData;
  setOpen?: Dispatch<SetStateAction<boolean>>;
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
    <form className="flex flex-col gap-5" onSubmit={onSubmit}>
      <FormHeader
        type={type}
        title={
          type === "create" ? "Tambah Orang Tua / Wali" : "Perbarui Data Wali"
        }
        subtitle="Kelola akun akses portal wali murid beserta kontak aktif orang tua siswa."
      />

      <FormSection
        title="Kredensial Akun Wali"
        description="Akun ini dipakai orang tua untuk memantau kehadiran dan nilai anak."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <InputField
            label="Nama pengguna"
            name="username"
            register={register}
            error={errors.username}
            inputProps={{
              placeholder: "Contoh: wali_01",
              autoComplete: "username",
              autoCorrect: "off",
              autoCapitalize: "none",
              spellCheck: false,
            }}
          />
          <InputField
            label="Email (opsional)"
            name="email"
            type="email"
            register={register}
            error={errors.email}
            inputProps={{
              placeholder: "wali@example.com",
              autoComplete: "email",
              autoCorrect: "off",
              autoCapitalize: "none",
              spellCheck: false,
            }}
          />
          <InputField
            label={type === "create" ? "Kata sandi" : "Kata sandi baru"}
            name="password"
            type="password"
            register={register}
            error={errors.password}
            inputProps={{
              autoComplete: "new-password",
              placeholder:
                type === "create"
                  ? "Minimal 8 karakter"
                  : "Kosongkan bila tetap",
            }}
          />
        </div>
      </FormSection>

      <FormSection
        title="Identitas & Kontak Wali"
        description="Pastikan nomor telepon aktif dan mudah dihubungi oleh pihak sekolah."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
            <Image
              src={getProfileAvatarFallback("parent")}
              alt="Avatar default orang tua"
              width={48}
              height={48}
              className="size-12 shrink-0 rounded-xl object-cover ring-2 ring-white shadow-sm"
            />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-700">Avatar akun wali</p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-slate-400">
                Avatar default dipakai untuk profil wali.
              </p>
            </div>
          </div>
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
            inputProps={{
              placeholder: "0812-xxxx-xxxx",
              autoComplete: "tel",
            }}
          />
          <InputField
            label="Alamat lengkap (opsional)"
            name="address"
            register={register}
            error={errors.address}
            className="sm:col-span-2 lg:col-span-3"
            inputProps={{
              placeholder: "Nama jalan, kecamatan, kota/kabupaten",
              autoComplete: "street-address",
            }}
          />
        </div>
      </FormSection>

      {studentNames && (
        <div className="flex items-center gap-2.5 rounded-xl border border-sky-200/80 bg-sky-50/70 px-4 py-3 text-xs text-sky-900">
          <span className="size-2 shrink-0 rounded-full bg-sky-500" />
          <span>
            Siswa terkait: <strong className="font-semibold">{studentNames}</strong>
          </span>
        </div>
      )}

      <FormFooter
        type={type}
        onCancel={setOpen ? () => setOpen(false) : undefined}
        createLabel="Tambah Orang Tua"
        updateLabel="Simpan Perubahan"
      />
    </form>
  );
};

export default ParentForm;
