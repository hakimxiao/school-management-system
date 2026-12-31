"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { createStudent, updateStudent } from "@/lib/actions";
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
import { useForm, useWatch } from "react-hook-form";
import InputField from "../InputField";
import { SearchableSelectField } from "./SelectAndTextareaFields";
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

  const [img, setImg] = useState<string | undefined>(
    getCustomProfileImage(data?.img),
  );
  const [imageUploading, setImageUploading] = useState(false);
  const [isRelationSearchOpen, setIsRelationSearchOpen] = useState(false);

  const defaultBirthday = data?.birthday
    ? new Date(data.birthday).toISOString().split("T")[0]
    : undefined;

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    control,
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
  const selectedSex = useWatch({ control, name: "sex" });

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

    if (imageUploading) return;
    startTransition(() => formAction({ ...formData, img }));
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

  const { grades = [], classes = [], parents = [] } = relatedData ?? {};
  const parentId = useWatch({ control, name: "parentId" });
  const gradeId = useWatch({ control, name: "gradeId" });
  const classId = useWatch({ control, name: "classId" });

  useEffect(() => {
    if (!isRelationSearchOpen) return;

    const frame = window.requestAnimationFrame(() => {
      const panel = document.querySelector<HTMLElement>(".modal-panel-animate");
      const openInput = panel?.querySelector<HTMLInputElement>(
        'input[role="combobox"][aria-expanded="true"]',
      );
      if (!panel || !openInput) return;

      const panelBounds = panel.getBoundingClientRect();
      const inputBounds = openInput.getBoundingClientRect();
      const availableBelow = panelBounds.bottom - inputBounds.bottom;
      const neededSpace = 184 - availableBelow;
      if (neededSpace > 0) {
        panel.scrollBy({ top: neededSpace + 12, behavior: "smooth" });
      }
    });

    return () => window.cancelAnimationFrame(frame);
  }, [isRelationSearchOpen]);

  return (
    <form className="flex flex-col gap-5 pb-6" onSubmit={onSubmit}>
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
            currentImg={img}
            fallbackImg={getProfileAvatarFallback("student", selectedSex)}
            onImageChange={setImg}
            onUploadingChange={setImageUploading}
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
        description="Pilih wali dari daftar dan hubungkan siswa dengan kelas yang masih memiliki kuota."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <SearchableSelectField
            label="Orang tua / wali"
            value={parentId ?? ""}
            placeholder="Pilih orang tua / wali"
            searchPlaceholder="Cari nama, ID, username, email, telepon..."
            options={parents.map((parent: {
              id: string;
              name: string;
              surname: string;
              username: string;
              email?: string | null;
              phone?: string | null;
            }) => ({
              value: parent.id,
              label: `${parent.name} ${parent.surname}`,
              description: [
                `ID: ${parent.id}`,
                `@${parent.username}`,
                parent.email,
                parent.phone,
              ].filter(Boolean).join(" · "),
            }))}
            onChange={(value) =>
              setValue("parentId", value, {
                shouldDirty: true,
                shouldTouch: true,
                shouldValidate: true,
              })
            }
            onOpenChange={setIsRelationSearchOpen}
            error={errors.parentId?.message}
          />

          <SearchableSelectField
            label="Tingkat kelas"
            value={gradeId === undefined ? "" : String(gradeId)}
            placeholder="Pilih tingkat"
            options={grades.map((grade: { id: number; level: number }) => ({
              value: String(grade.id),
              label: `Tingkat ${grade.level}`,
            }))}
            onChange={(value) => setValue("gradeId", Number(value), {
              shouldDirty: true,
              shouldTouch: true,
              shouldValidate: true,
            })}
            onOpenChange={setIsRelationSearchOpen}
            error={errors.gradeId?.message?.toString()}
          />

          <SearchableSelectField
            label="Rombongan kelas"
            value={classId === undefined ? "" : String(classId)}
            placeholder="Pilih kelas"
            searchPlaceholder="Cari nama kelas..."
            options={classes.map((classItem: {
              id: number;
              name: string;
              capacity: number;
              _count: { students: number };
            }) => ({
              value: String(classItem.id),
              label: classItem.name,
              description: `${classItem._count.students}/${classItem.capacity} siswa`,
            }))}
            onChange={(value) => setValue("classId", Number(value), {
              shouldDirty: true,
              shouldTouch: true,
              shouldValidate: true,
            })}
            onOpenChange={setIsRelationSearchOpen}
            error={errors.classId?.message?.toString()}
          />
        </div>
      </FormSection>

      {isRelationSearchOpen && <div aria-hidden="true" className="h-44 shrink-0" />}

      <FormFooter
        type={type}
        isPending={isPending || imageUploading}
        onCancel={setOpen ? () => setOpen(false) : undefined}
        createLabel="Tambah Siswa"
        updateLabel="Simpan Perubahan"
      />
    </form>
  );
};

export default StudentForm;
