"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { createTeacher, updateTeacher } from "@/lib/actions";
import {
  teacherSchema,
  type TeacherSchema,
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
import { useForm, useWatch } from "react-hook-form";
import InputField from "../InputField";
import { getSubjectIconSrc } from "@/components/SubjectIcon";
import {
  getCustomProfileImage,
  getProfileAvatarFallback,
} from "@/lib/profile-avatar";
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
  MultiSelectChips,
  notifyToast,
  SelectChevron,
} from "./form-utils";

const TeacherForm = ({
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

  const [img, setImg] = useState<string | undefined>(
    getCustomProfileImage(data?.img),
  );
  const [imageUploading, setImageUploading] = useState(false);

  const defaultSubjects: string[] =
    data?.subjects
      ?.map((item: any) =>
        typeof item === "string" || typeof item === "number"
          ? String(item)
          : String(item?.subjectId ?? item?.subject?.id ?? item?.id ?? ""),
      )
      .filter(Boolean) ?? [];

  const defaultBirthday = data?.birthday
    ? new Date(data.birthday).toISOString().split("T")[0]
    : undefined;

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    control,
    formState: { errors },
  } = useForm<TeacherSchema>({
    resolver: zodResolver(teacherSchema),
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
      subjects: defaultSubjects,
    },
  });
  const selectedSex = useWatch({ control, name: "sex" });

  const [state, formAction, isPending] = useActionState(
    type === "create" ? createTeacher : updateTeacher,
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

    if (imageUploading) return;
    startTransition(() => formAction({ ...formData, img }));
  });

  const router = useRouter();

  useEffect(() => {
    if (state.success) {
      notifyToast(
        "success",
        type === "create" ? "Guru ditambahkan" : "Data guru diperbarui",
        type === "create"
          ? "Akun guru dan data profil telah berhasil disimpan."
          : "Perubahan data guru dan mata pelajaran telah disimpan.",
      );
      setOpen?.(false);
      router.refresh();
    } else if (state.error) {
      notifyToast(
        "error",
        type === "create" ? "Gagal menambah guru" : "Gagal memperbarui guru",
        state.message ?? "Silakan periksa kembali data yang dimasukkan.",
      );
    }
  }, [state, router, setOpen, type]);

  const { subjects = [] } = relatedData ?? {};

  const subjectOptions = subjects.map(
    (subject: { id: number; name: string }) => ({
      value: String(subject.id),
      label: subject.name,
      iconSrc: getSubjectIconSrc(subject.name),
    }),
  );

  return (
    <form className="flex flex-col gap-5" onSubmit={onSubmit}>
      <FormHeader
        type={type}
        title={type === "create" ? "Tambah Data Guru" : "Perbarui Data Guru"}
        subtitle="Kelola akun akses guru, profil pribadi, dan penugasan mata pelajaran."
      />

      {state.error && (
        <FormErrorBanner
          message={
            state.message ?? "Terjadi kendala saat menyimpan data guru."
          }
        />
      )}

      <FormSection
        title="Kredensial Akun"
        description="Digunakan guru untuk masuk ke portal Widyaloka."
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
              placeholder: "Contoh: guru_matematika",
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
              placeholder: "guru@sekolah.sch.id",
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
        title="Profil & Kontak Pribadi"
        description="Data identitas lengkap guru beserta informasi kontak aktif."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <InputField
            label="Nama depan"
            name="name"
            defaultValue={data?.name}
            register={register}
            error={errors.name}
            inputProps={{ placeholder: "Contoh: Budi" }}
          />
          <InputField
            label="Nama belakang"
            name="surname"
            defaultValue={data?.surname}
            register={register}
            error={errors.surname}
            inputProps={{ placeholder: "Contoh: Santoso" }}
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
            currentImg={img}
            fallbackImg={getProfileAvatarFallback("teacher", selectedSex)}
            onImageChange={setImg}
            onUploadingChange={setImageUploading}
          />

          <InputField
            label="Alamat lengkap"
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
        title="Penugasan Akademik"
        description="Pilih satu atau beberapa mata pelajaran yang diampu oleh guru ini."
      >
        <MultiSelectChips
          label="Mata pelajaran diampu"
          options={subjectOptions}
          defaultSelected={defaultSubjects}
          onChange={(values) =>
            setValue("subjects", values, {
              shouldDirty: true,
              shouldValidate: true,
            })
          }
          error={errors.subjects}
          searchPlaceholder="Cari mata pelajaran..."
          emptyText="Belum ada data mata pelajaran."
        />
      </FormSection>

      <FormFooter
        type={type}
        isPending={isPending || imageUploading}
        onCancel={setOpen ? () => setOpen(false) : undefined}
        createLabel="Tambah Guru"
        updateLabel="Simpan Perubahan"
      />
    </form>
  );
};

export default TeacherForm;
