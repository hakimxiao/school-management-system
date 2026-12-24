"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { createStudent, updateStudent, uploadProfileImage } from "@/lib/actions";
import {
  studentSchema,
  type StudentSchema,
} from "@/lib/formValidationSchemas";
import { useRouter } from "next/navigation";
import {
  startTransition,
  useActionState,
  useEffect,
  useId,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import { useForm } from "react-hook-form";
import InputField from "../InputField";
import {
  AvatarUploadField,
  bloodTypeOptions,
  ErrorText,
  fieldLabelClass,
  fieldSelectClass,
  FormErrorBanner,
  FormFooter,
  FormHeader,
  FormSection,
  notifyToast,
  SelectChevron,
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
  const bloodTypeSelectId = useId();
  const sexSelectId = useId();
  const gradeSelectId = useId();
  const classSelectId = useId();

  const [img, setImg] = useState<string | undefined>(data?.img ?? undefined);
  const [imageFile, setImageFile] = useState<File>();

  const defaultBirthday = data?.birthday
    ? new Date(data.birthday).toISOString().split("T")[0]
    : undefined;

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<StudentSchema>({
    resolver: zodResolver(studentSchema),
    defaultValues: {
      ...(data?.id ? { id: data.id } : {}),
      username: data?.username ?? "",
      email: data?.email ?? "",
      password: "",
      name: data?.name ?? "",
      surname: data?.surname ?? "",
      phone: data?.phone ?? "",
      address: data?.address ?? "",
      bloodType: data?.bloodType ?? "",
      ...(defaultBirthday ? { birthday: new Date(defaultBirthday) } : {}),
      sex: data?.sex ?? "MALE",
      parentId: data?.parentId ?? "",
      ...(data?.gradeId !== undefined ? { gradeId: Number(data.gradeId) } : {}),
      ...(data?.classId !== undefined ? { classId: Number(data.classId) } : {}),
    },
  });

  const [state, formAction, isPending] = useActionState(
    type === "create" ? createStudent : updateStudent,
    {
      success: false,
      error: false,
    },
  );

  const onSubmit = handleSubmit(async (formData) => {
    if (type === "create" && (!formData.password || formData.password.trim().length < 8)) {
      setError("password", {
        type: "manual",
        message: "Kata sandi wajib diisi minimal 8 karakter!",
      });
      return;
    }

    try {
      const imageUrl = imageFile ? await uploadProfileImage(imageFile) : img;
      if (imageFile) {
        setImg(imageUrl);
        setImageFile(undefined);
      }
      startTransition(() => formAction({ ...formData, img: imageUrl }));
    } catch (error) {
      notifyToast("error", "Foto gagal diunggah", error instanceof Error ? error.message : "Silakan coba lagi.");
    }
  });

  const router = useRouter();

  useEffect(() => {
    if (state.success) {
      notifyToast(
        "success",
        type === "create" ? "Siswa ditambahkan" : "Data siswa diperbarui",
        type === "create"
          ? "Akun siswa dan data akademik telah berhasil disimpan."
          : "Perubahan data siswa telah berhasil disimpan.",
      );
      setOpen?.(false);
      router.refresh();
    } else if (state.error) {
      notifyToast(
        "error",
        type === "create" ? "Gagal menambah siswa" : "Gagal memperbarui siswa",
        state.message ?? "Silakan periksa kembali data yang dimasukkan.",
      );
    }
  }, [state, router, setOpen, type]);

  const { grades = [], classes = [] } = relatedData ?? {};

  return (
    <form className="flex flex-col gap-5" onSubmit={onSubmit}>
      <FormHeader
        type={type}
        title={type === "create" ? "Tambah Siswa Baru" : "Perbarui Data Siswa"}
        subtitle="Lengkapi akun siswa, biodata pribadi, serta penempatan kelas dan wali murid."
      />

      {state.error && (
        <FormErrorBanner
          message={
            state.message ?? "Terjadi kendala saat menyimpan data siswa."
          }
        />
      )}

      <FormSection
        title="Kredensial Akun Siswa"
        description="Akun ini dipakai siswa untuk mengakses jadwal, tugas, dan nilai."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <InputField
            label="Nama pengguna"
            name="username"
            defaultValue={data?.username}
            register={register}
            error={errors?.username}
            helperText="3–20 karakter (huruf, angka, - atau _)."
            inputProps={{
              placeholder: "Contoh: siswa_01",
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
            defaultValue={data?.email ?? ""}
            register={register}
            error={errors?.email}
            helperText="Jika diisi, bisa dipakai masuk & terima kode verifikasi."
            inputProps={{
              placeholder: "siswa@sekolah.sch.id",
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
            defaultValue={data?.password}
            register={register}
            error={errors?.password}
            helperText={
              type === "create"
                ? "Wajib min. 8 karakter, hindari kata sandi umum."
                : "Kosongkan jika tidak ingin mengubah kata sandi."
            }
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
        title="Biodata & Kontak Siswa"
        description="Identitas utama peserta didik untuk keperluan buku induk sekolah."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <InputField
            label="Nama depan"
            name="name"
            defaultValue={data?.name}
            register={register}
            error={errors.name}
            inputProps={{ placeholder: "Contoh: Aulia" }}
          />
          <InputField
            label="Nama belakang"
            name="surname"
            defaultValue={data?.surname}
            register={register}
            error={errors.surname}
            inputProps={{ placeholder: "Contoh: Safitri" }}
          />
          <InputField
            label="Nomor telepon (opsional)"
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
            label="Tanggal lahir"
            name="birthday"
            type="date"
            defaultValue={defaultBirthday}
            register={register}
            error={errors.birthday}
          />

          <div className="flex flex-col gap-1.5 w-full">
            <label htmlFor={bloodTypeSelectId} className={fieldLabelClass}>
              Golongan darah
            </label>
            <div className="relative">
              <select
                id={bloodTypeSelectId}
                aria-invalid={Boolean(errors.bloodType?.message) || undefined}
                className={fieldSelectClass}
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
              <SelectChevron />
            </div>
            <ErrorText message={errors.bloodType?.message?.toString()} />
          </div>

          <div className="flex flex-col gap-1.5 w-full">
            <label htmlFor={sexSelectId} className={fieldLabelClass}>
              Jenis kelamin
            </label>
            <div className="relative">
              <select
                id={sexSelectId}
                aria-invalid={Boolean(errors.sex?.message) || undefined}
                className={fieldSelectClass}
                {...register("sex")}
                defaultValue={data?.sex ?? "MALE"}
              >
                <option value="MALE">Laki-laki</option>
                <option value="FEMALE">Perempuan</option>
              </select>
              <SelectChevron />
            </div>
            <ErrorText message={errors.sex?.message?.toString()} />
          </div>

          <AvatarUploadField
            currentImg={data?.img}
            onFileChange={(file) => {
              setImageFile(file);
              if (!file) setImg(data?.img ?? undefined);
            }}
          />

          <InputField
            label="Alamat tempat tinggal"
            name="address"
            defaultValue={data?.address ?? ""}
            register={register}
            error={errors.address}
            className="sm:col-span-2 lg:col-span-3"
            inputProps={{
              placeholder: "Nama jalan, kecamatan, kota/kabupaten",
              autoComplete: "street-address",
            }}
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
        </div>
      </FormSection>

      <FormSection
        title="Akademik & Orang Tua / Wali"
        description="Hubungkan siswa dengan ID wali murid serta kelas yang masih memiliki kuota."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <InputField
            label="ID Orang Tua / Wali"
            name="parentId"
            defaultValue={data?.parentId}
            register={register}
            error={errors.parentId}
            inputProps={{ placeholder: "Contoh: parentId1" }}
          />

          <div className="flex flex-col gap-1.5 w-full">
            <label htmlFor={gradeSelectId} className={fieldLabelClass}>
              Tingkat kelas
            </label>
            <div className="relative">
              <select
                id={gradeSelectId}
                aria-invalid={Boolean(errors.gradeId?.message) || undefined}
                className={fieldSelectClass}
                {...register("gradeId")}
                defaultValue={data?.gradeId ?? ""}
              >
                <option value="" disabled>
                  Pilih tingkat
                </option>
                {grades.map((grade: { id: number; level: number }) => (
                  <option value={grade.id} key={grade.id}>
                    Tingkat {grade.level}
                  </option>
                ))}
              </select>
              <SelectChevron />
            </div>
            <ErrorText message={errors.gradeId?.message?.toString()} />
          </div>

          <div className="flex flex-col gap-1.5 w-full">
            <label htmlFor={classSelectId} className={fieldLabelClass}>
              Rombongan kelas
            </label>
            <div className="relative">
              <select
                id={classSelectId}
                aria-invalid={Boolean(errors.classId?.message) || undefined}
                className={fieldSelectClass}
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
                      {classItem.name} ({classItem._count.students}/
                      {classItem.capacity} siswa)
                    </option>
                  ),
                )}
              </select>
              <SelectChevron />
            </div>
            <ErrorText message={errors.classId?.message?.toString()} />
          </div>
        </div>
      </FormSection>

      <FormFooter
        type={type}
        isPending={isPending}
        onCancel={setOpen ? () => setOpen(false) : undefined}
        createLabel="Tambah Siswa"
        updateLabel="Simpan Perubahan"
      />
    </form>
  );
};

export default StudentForm;
