"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import {
  useId,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import { useForm } from "react-hook-form";
import {
  studentSchema,
  type StudentSchema,
} from "@/lib/formValidationSchemas";
import InputField from "../InputField";
import {
  bloodTypeOptions,
  fieldErrorClass,
  fieldInputClass,
  fieldLabelClass,
  FormFieldWrapper,
  submitButtonClass,
} from "./form-utils";

const StudentForm = ({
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
  const fileInputId = useId();
  const bloodTypeSelectId = useId();
  const sexSelectId = useId();
  const gradeSelectId = useId();
  const classSelectId = useId();

  const [img, setImg] = useState<string | undefined>(data?.img ?? undefined);
  const [selectedFileName, setSelectedFileName] = useState<
    string | undefined
  >();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<StudentSchema>({
    resolver: zodResolver(studentSchema),
  });

  // Catatan React 19 untuk saat menyambungkan src/lib/actions.ts:
  // const [state, formAction] = useActionState(
  //   type === "create" ? createStudent : updateStudent,
  //   { success: false, error: false },
  // );

  const onSubmit = handleSubmit((formData) => {
    console.log({ ...formData, img });
    // startTransition(() => formAction({ ...formData, img }));
    void setOpen;
  });

  const { grades = [], classes = [] } = relatedData ?? {};

  return (
    <form className="flex flex-col gap-6" onSubmit={onSubmit}>
      <h1 className="pr-8 text-xl font-semibold">
        {type === "create" ? "Tambah siswa baru" : "Ubah data siswa"}
      </h1>

      <div className="flex flex-col gap-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
          Informasi akun
        </span>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <InputField
            label="Nama pengguna"
            name="username"
            defaultValue={data?.username}
            register={register}
            error={errors?.username}
            inputProps={{
              placeholder: "Contoh: siswa1",
              autoComplete: "username",
              autoCorrect: "off",
              autoCapitalize: "none",
              spellCheck: false,
            }}
          />
          <InputField
            label="Email"
            name="email"
            type="email"
            defaultValue={data?.email ?? ""}
            register={register}
            error={errors?.email}
            inputProps={{
              placeholder: "siswa@sekolah.sch.id",
              autoComplete: "email",
              autoCorrect: "off",
              autoCapitalize: "none",
              spellCheck: false,
            }}
          />
          <InputField
            label="Kata sandi"
            name="password"
            type="password"
            defaultValue={data?.password}
            register={register}
            error={errors?.password}
            inputProps={{
              autoComplete: "new-password",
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

        <FormFieldWrapper
          label="Foto profil (opsional)"
          helperText={
            selectedFileName
              ? `Dipilih: ${selectedFileName}`
              : img
                ? "Foto saat ini tersimpan."
                : "Format JPG/PNG"
          }
          className="sm:w-1/2 lg:w-1/3"
        >
          <label
            htmlFor={fileInputId}
            className="flex cursor-pointer items-center gap-2 rounded-md p-2 text-xs text-gray-600 ring-[1.5px] ring-gray-300 hover:bg-slate-50"
          >
            <Image
              src="/upload.png"
              alt="Unggah foto"
              width={24}
              height={24}
            />
            <span className="truncate">
              {selectedFileName ?? "Unggah foto"}
            </span>
          </label>
          <input
            type="file"
            accept="image/*"
            id={fileInputId}
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              setSelectedFileName(file?.name);
              if (!file) {
                setImg(data?.img ?? undefined);
              }
            }}
          />
        </FormFieldWrapper>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <InputField
            label="Nama depan"
            name="name"
            defaultValue={data?.name}
            register={register}
            error={errors.name}
          />
          <InputField
            label="Nama belakang"
            name="surname"
            defaultValue={data?.surname}
            register={register}
            error={errors.surname}
          />
          <InputField
            label="Nomor telepon"
            name="phone"
            defaultValue={data?.phone ?? ""}
            register={register}
            error={errors.phone}
            inputProps={{
              placeholder: "0812-xxxx-xxxx",
              autoComplete: "tel",
            }}
          />
          <InputField
            label="Alamat"
            name="address"
            defaultValue={data?.address ?? ""}
            register={register}
            error={errors.address}
            inputProps={{ autoComplete: "street-address" }}
          />

          <div className="flex flex-col gap-1.5 w-full">
            <label htmlFor={bloodTypeSelectId} className={fieldLabelClass}>
              Golongan darah
            </label>
            <select
              id={bloodTypeSelectId}
              aria-invalid={Boolean(errors.bloodType?.message) || undefined}
              className={fieldInputClass}
              {...register("bloodType")}
              defaultValue={data?.bloodType ?? ""}
            >
              <option value="" disabled>
                Pilih golongan darah
              </option>
              {bloodTypeOptions.map((item) => (
                <option value={item} key={item}>
                  {item}
                </option>
              ))}
            </select>
            {errors.bloodType?.message && (
              <p className={fieldErrorClass}>
                {errors.bloodType.message.toString()}
              </p>
            )}
          </div>

          <InputField
            label="ID Orang Tua / Wali"
            name="parentId"
            defaultValue={data?.parentId}
            register={register}
            error={errors.parentId}
            inputProps={{ placeholder: "Contoh: parentId1" }}
          />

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

          <div className="flex flex-col gap-1.5 w-full">
            <label htmlFor={sexSelectId} className={fieldLabelClass}>
              Jenis kelamin
            </label>
            <select
              id={sexSelectId}
              aria-invalid={Boolean(errors.sex?.message) || undefined}
              className={fieldInputClass}
              {...register("sex")}
              defaultValue={data?.sex ?? "MALE"}
            >
              <option value="MALE">Laki-laki</option>
              <option value="FEMALE">Perempuan</option>
            </select>
            {errors.sex?.message && (
              <p className={fieldErrorClass}>
                {errors.sex.message.toString()}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5 w-full">
            <label htmlFor={gradeSelectId} className={fieldLabelClass}>
              Tingkat kelas
            </label>
            <select
              id={gradeSelectId}
              aria-invalid={Boolean(errors.gradeId?.message) || undefined}
              className={fieldInputClass}
              {...register("gradeId")}
              defaultValue={data?.gradeId ?? ""}
            >
              <option value="" disabled>
                Pilih tingkat kelas
              </option>
              {grades.map((grade: { id: number; level: number }) => (
                <option value={grade.id} key={grade.id}>
                  Tingkat {grade.level}
                </option>
              ))}
            </select>
            {errors.gradeId?.message && (
              <p className={fieldErrorClass}>
                {errors.gradeId.message.toString()}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5 w-full">
            <label htmlFor={classSelectId} className={fieldLabelClass}>
              Kelas
            </label>
            <select
              id={classSelectId}
              aria-invalid={Boolean(errors.classId?.message) || undefined}
              className={fieldInputClass}
              {...register("classId")}
              defaultValue={data?.classId ?? ""}
            >
              <option value="" disabled>
                Pilih kelas
              </option>
              {classes.map(
                (classItem: {
                  id: number;
                  name: string;
                  capacity: number;
                  _count: { students: number };
                }) => (
                  <option value={classItem.id} key={classItem.id}>
                    ({classItem.name} -{" "}
                    {classItem._count.students + "/" + classItem.capacity}{" "}
                    kapasitas)
                  </option>
                ),
              )}
            </select>
            {errors.classId?.message && (
              <p className={fieldErrorClass}>
                {errors.classId.message.toString()}
              </p>
            )}
          </div>
        </div>
      </div>

      <button type="submit" className={submitButtonClass}>
        {type === "create" ? "Tambah" : "Simpan perubahan"}
      </button>
    </form>
  );
};

export default StudentForm;
