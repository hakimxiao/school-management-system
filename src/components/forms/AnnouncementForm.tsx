"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import InputField from "../InputField";
import Image from "next/image";

const schema = z.object({
  username: z
    .string()
    .min(3, { message: "Nama pengguna harus terdiri dari minimal 3 karakter." })
    .max(20, "Nama pengguna tidak boleh lebih dari 20 karakter."),
  email: z.string().email({ message: "Format email tidak valid." }),
  password: z
    .string()
    .min(8, { message: "Kata sandi harus terdiri dari minimal 8 karakter." }),
  firstName: z.string().min(1, { message: "Nama depan wajib diisi." }),
  lastName: z.string().min(1, { message: "Nama belakang wajib diisi." }),
  phone: z.string().min(12, { message: "Format nomor telepon tidak valid." }),
  address: z.string().min(1, { message: "Alamat wajib diisi." }),
  bloodType: z.string().min(1, { message: "Golongan darah wajib diisi." }),
  birthday: z.date({ message: "Tanggal lahir wajib diisi." }),
  sex: z.enum(["male", "female"], { message: "Jenis kelamin wajib dipilih." }),
  img: z.instanceof(File, { message: "Foto wajib diunggah." }),
});

type Inputs = z.infer<typeof schema>;

const AnnouncementForm = ({
  type,
  data,
}: {
  type: "create" | "update";
  data?: any;
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Inputs>({
    resolver: zodResolver(schema),
  });

  const onSubmit = handleSubmit((data) => {
    console.log(data);
  });

  return (
    <form className="flex flex-col gap-8" onSubmit={onSubmit}>
      <h1 className="text-xl font-semibold">{type === "create" ? "Tambah pengumuman" : "Ubah data pengumuman"}</h1>
      <span className="text-xs text-gray-400 font-medium">
        Informasi akun
      </span>
      <div className="flex justify-between flex-wrap gap-4">
        <InputField
          label="Nama pengguna"
          name="username"
          defaultValue={data?.username}
          register={register}
          error={errors.username}
        />
        <InputField
          label="Email"
          name="email"
          defaultValue={data?.email}
          register={register}
          error={errors.email}
        />
        <InputField
          label="Kata sandi"
          name="password"
          type="password"
          defaultValue={data?.password}
          register={register}
          error={errors.password}
        />
      </div>

      <span className="text-xs text-gray-400 font-medium">
        Informasi pribadi
      </span>
      <div className="flex justify-between flex-wrap gap-4">
        <InputField
          label="Nama depan"
          name="firstName"
          defaultValue={data?.firstName}
          register={register}
          error={errors.firstName}
        />
        <InputField
          label="Nama belakang"
          name="lastName"
          defaultValue={data?.lastName}
          register={register}
          error={errors.lastName}
        />
        <InputField
          label="Nomor telepon"
          name="phone"
          defaultValue={data?.phone}
          register={register}
          error={errors.phone}
        />
        <InputField
          label="Alamat"
          name="address"
          defaultValue={data?.address}
          register={register}
          error={errors.address}
        />
        <InputField
          label="Golongan darah"
          name="bloodType"
          defaultValue={data?.bloodType}
          register={register}
          error={errors.bloodType}
        />
        <InputField
          label="Tanggal lahir"
          name="birthday"
          type="date"
          defaultValue={data?.birthDay}
          register={register}
          error={errors.birthday}
        />
        <div className="flex flex-col gap-2 w-full md:w-1/4">
          <label className="text-xs text-gray-500">Jenis kelamin</label>
          <select
            className="ring-[1.5px] ring-gray-300 p-2 rounded-md text-sm w-full"
            {...register("sex")}
            defaultValue={data?.sex}
          >
            <option value="male">Laki-laki</option>
            <option value="female">Perempuan</option>
          </select>
          {errors.sex?.message && (
            <p className="text-xs text-red-400">{errors.sex?.message}</p>
          )}
        </div>
        <div className="flex flex-col gap-2 w-full md:w-1/4 justify-center">
          <label
            className="text-xs text-gray-500 flex items-center gap-2 cursor-pointer"
            htmlFor="img"
          >
            <Image
              src="/upload.png"
              alt="Unggah foto"
              width={28}
              height={28}
            />
            <span>Unggah foto</span>
          </label>
          <input type="file" {...register("img")} className="hidden" id="img" />
          {errors.img?.message && (
            <p className="text-xs text-red-400">{errors.img?.message}</p>
          )}
        </div>
      </div>

      <button className="bg-blue-400 hover:bg-blue-700 text-white p-2 rounded-md">
        {type === "create" ? "Tambah" : "Simpan perubahan"}
      </button>
    </form>
  );
};

export default AnnouncementForm;
