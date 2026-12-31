"use client";

import Image from "next/image";
import { CldImage } from "next-cloudinary";
import { useId, useMemo, useState, type ReactNode } from "react";
import type { FieldError } from "react-hook-form";
import { toast } from "react-toastify";
import { uploadProfileImageToCloudinary } from "@/lib/cloudinary-upload";

export const fieldInputClass =
  "w-full rounded-xl border border-slate-200/90 bg-white px-3.5 py-2.5 text-sm text-slate-800 shadow-sm shadow-slate-900/[0.02] transition-all duration-150 placeholder:text-slate-400 hover:border-slate-300 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/12 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 aria-[invalid=true]:border-rose-400 aria-[invalid=true]:bg-rose-50/30 aria-[invalid=true]:focus:border-rose-500 aria-[invalid=true]:focus:ring-rose-500/15";

export const fieldSelectClass = `${fieldInputClass} appearance-none pr-10 cursor-pointer`;

export const fieldLabelClass =
  "text-xs font-semibold tracking-tight text-slate-700";

export const fieldErrorClass =
  "flex items-center gap-1.5 text-xs font-medium text-rose-600";

export const submitButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-600/20 transition-all duration-150 hover:from-indigo-700 hover:to-sky-700 hover:shadow-lg hover:shadow-indigo-600/25 focus:outline-none focus:ring-4 focus:ring-indigo-500/25 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-60";

const toValidDate = (value?: Date | string | null): Date | null => {
  if (!value) return null;
  const parsed = value instanceof Date ? value : new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

export const formatDateInput = (value?: Date | string | null): string => {
  const date = toValidDate(value);
  if (!date) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

export const formatDateTimeLocalInput = (
  value?: Date | string | null,
): string => {
  const date = toValidDate(value);
  if (!date) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");

  return `${year}-${month}-${day}T${hours}:${minutes}`;
};

export const bloodTypeOptions = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
] as const;

export const dayOptions = [
  { value: "MONDAY", label: "Senin" },
  { value: "TUESDAY", label: "Selasa" },
  { value: "WEDNESDAY", label: "Rabu" },
  { value: "THURSDAY", label: "Kamis" },
  { value: "FRIDAY", label: "Jumat" },
] as const;

export const gradeOptions = [1, 2, 3, 4, 5, 6] as const;

export function ErrorText({ id, message }: { id?: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className={fieldErrorClass}>
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        fill="currentColor"
        className="size-3.5 shrink-0 text-rose-500"
      >
        <path
          fillRule="evenodd"
          d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-8-5a.75.75 0 0 1 .75.75v4.5a.75.75 0 0 1-1.5 0v-4.5A.75.75 0 0 1 10 5Zm0 10a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z"
          clipRule="evenodd"
        />
      </svg>
      <span>{message}</span>
    </p>
  );
}

export function SelectChevron() {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400"
    >
      <svg viewBox="0 0 20 20" fill="currentColor" className="size-4">
        <path
          fillRule="evenodd"
          d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z"
          clipRule="evenodd"
        />
      </svg>
    </span>
  );
}

export function FormFieldWrapper({
  label,
  htmlFor,
  error,
  helperText,
  className = "",
  children,
}: {
  label: string;
  htmlFor?: string;
  error?: FieldError;
  helperText?: string;
  className?: string;
  children: ReactNode;
}) {
  const errorMessage = error?.message?.toString();

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={htmlFor} className={fieldLabelClass}>
        {label}
      </label>
      {children}
      {helperText && !errorMessage && (
        <p className="text-[11px] leading-relaxed text-slate-400">
          {helperText}
        </p>
      )}
      <ErrorText message={errorMessage} />
    </div>
  );
}

export function FormHeader({
  type,
  title,
  subtitle,
}: {
  type: "create" | "update";
  title: string;
  subtitle: string;
}) {
  const isCreate = type === "create";

  return (
    <div className="flex items-start gap-3.5 border-b border-slate-100 pb-4 pr-8">
      <div
        className={`flex size-11 shrink-0 items-center justify-center rounded-2xl shadow-sm ring-1 ${
          isCreate
            ? "bg-gradient-to-br from-indigo-50 to-sky-100/80 text-indigo-600 ring-indigo-200/60"
            : "bg-gradient-to-br from-sky-50 to-amber-50 text-sky-600 ring-sky-200/70"
        }`}
      >
        {isCreate ? (
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            className="size-5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 4.5v15m7.5-7.5h-15"
            />
          </svg>
        ) : (
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.9}
            className="size-5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10"
            />
          </svg>
        )}
      </div>

      <div className="flex flex-col gap-0.5">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
            {title}
          </h1>
          <span
            className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
              isCreate
                ? "bg-indigo-50 text-indigo-600 ring-1 ring-indigo-200/60"
                : "bg-sky-50 text-sky-700 ring-1 ring-sky-200/70"
            }`}
          >
            {isCreate ? "Baru" : "Pembaruan"}
          </span>
        </div>
        <p className="text-xs leading-relaxed text-slate-500">{subtitle}</p>
      </div>
    </div>
  );
}

export function FormSection({
  title,
  description,
  children,
}: {
  title?: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/55 p-4 transition-colors duration-150 focus-within:border-indigo-200/90 focus-within:bg-white sm:p-5">
      {title && (
        <div className="flex flex-col gap-0.5 border-b border-slate-200/60 pb-2.5">
          <div className="flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-indigo-500" />
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              {title}
            </h2>
          </div>
          {description && (
            <p className="pl-3.5 text-[11px] text-slate-400">{description}</p>
          )}
        </div>
      )}
      {children}
    </div>
  );
}

export function FormErrorBanner({ message }: { message?: string }) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50/90 px-4 py-3 text-xs font-medium text-rose-700"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        fill="currentColor"
        className="mt-0.5 size-4 shrink-0 text-rose-500"
      >
        <path
          fillRule="evenodd"
          d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM8.28 7.22a.75.75 0 0 0-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 1 0 1.06 1.06L10 11.06l1.72 1.72a.75.75 0 1 0 1.06-1.06L11.06 10l1.72-1.72a.75.75 0 0 0-1.06-1.06L10 8.94 8.28 7.22Z"
          clipRule="evenodd"
        />
      </svg>
      <span>{message}</span>
    </div>
  );
}

export function FormFooter({
  type,
  isPending = false,
  onCancel,
  createLabel = "Simpan Data",
  updateLabel = "Simpan Perubahan",
}: {
  type: "create" | "update";
  isPending?: boolean;
  onCancel?: () => void;
  createLabel?: string;
  updateLabel?: string;
}) {
  return (
    <div className="mt-1 flex flex-col-reverse items-stretch justify-end gap-2.5 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
      {onCancel && (
        <button
          type="button"
          onClick={onCancel}
          disabled={isPending}
          className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus:ring-4 focus:ring-slate-200/60 disabled:opacity-50"
        >
          Batal
        </button>
      )}

      <button type="submit" disabled={isPending} className={submitButtonClass}>
        {isPending ? (
          <>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              className="size-4 animate-spin text-white"
            >
              <circle
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="3"
                className="opacity-25"
              />
              <path
                fill="currentColor"
                d="M4 12a8 8 0 0 1 8-8V1C5.925 1 1 5.925 1 12h3Z"
                className="opacity-90"
              />
            </svg>
            <span>Menyimpan...</span>
          </>
        ) : (
          <>
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="size-4"
            >
              <path
                fillRule="evenodd"
                d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143Z"
                clipRule="evenodd"
              />
            </svg>
            <span>{type === "create" ? createLabel : updateLabel}</span>
          </>
        )}
      </button>
    </div>
  );
}

export type MultiSelectOption = {
  value: string;
  label: string;
  sublabel?: string;
  iconSrc?: string;
};

export function MultiSelectChips({
  label,
  options,
  defaultSelected = [],
  onChange,
  error,
  helperText,
  searchPlaceholder = "Cari...",
  emptyText = "Belum ada data tersedia.",
}: {
  label: string;
  options: readonly MultiSelectOption[];
  defaultSelected?: string[];
  onChange: (values: string[]) => void;
  error?: { message?: string };
  helperText?: string;
  searchPlaceholder?: string;
  emptyText?: string;
}) {
  const searchId = useId();
  const [selected, setSelected] = useState<string[]>(defaultSelected);
  const [query, setQuery] = useState("");

  const filteredOptions = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return options;
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(trimmed) ||
        opt.sublabel?.toLowerCase().includes(trimmed),
    );
  }, [options, query]);

  const toggleValue = (val: string) => {
    const next = selected.includes(val)
      ? selected.filter((item) => item !== val)
      : [...selected, val];
    setSelected(next);
    onChange(next);
  };

  const clearAll = () => {
    setSelected([]);
    onChange([]);
  };

  const getInitials = (text: string) =>
    text
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("");

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={fieldLabelClass}>{label}</span>
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
              selected.length > 0
                ? "bg-indigo-50 text-indigo-600 ring-1 ring-indigo-200/70"
                : "bg-slate-100 text-slate-500"
            }`}
          >
            {selected.length} dipilih
          </span>
          {selected.length > 0 && (
            <button
              type="button"
              onClick={clearAll}
              className="text-[11px] font-medium text-slate-400 transition-colors hover:text-rose-600"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-sm">
        {options.length > 4 && (
          <div className="relative border-b border-slate-100 bg-slate-50/50 px-3 py-2">
            <label htmlFor={searchId} className="sr-only">
              {searchPlaceholder}
            </label>
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="pointer-events-none absolute left-3.5 top-1/2 size-3.5 -translate-y-1/2 text-slate-400"
            >
              <path
                fillRule="evenodd"
                d="M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM2 9a7 7 0 1 1 12.452 4.391l3.328 3.329a.75.75 0 1 1-1.06 1.06l-3.329-3.328A7 7 0 0 1 2 9Z"
                clipRule="evenodd"
              />
            </svg>
            <input
              id={searchId}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full bg-transparent pl-6 pr-2 text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none"
            />
          </div>
        )}

        {options.length === 0 ? (
          <p className="px-4 py-5 text-center text-xs text-slate-400">
            {emptyText}
          </p>
        ) : filteredOptions.length === 0 ? (
          <p className="px-4 py-5 text-center text-xs text-slate-400">
            Tidak ditemukan hasil untuk &ldquo;{query}&rdquo;.
          </p>
        ) : (
          <div className="custom-scrollbar grid max-h-44 grid-cols-1 gap-1.5 overflow-y-auto p-2.5 sm:grid-cols-2">
            {filteredOptions.map((option) => {
              const isSelected = selected.includes(option.value);
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => toggleValue(option.value)}
                  className={`group flex items-center justify-between gap-2.5 rounded-xl border px-3 py-2 text-left transition-all duration-150 ${
                    isSelected
                      ? "border-indigo-500/80 bg-indigo-50/70 text-indigo-950 shadow-sm ring-1 ring-indigo-500/20"
                      : "border-slate-200/75 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50/80"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    {option.iconSrc ? (
                      <span className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white ring-1 ring-slate-200/80">
                        <Image
                          src={option.iconSrc}
                          alt=""
                          aria-hidden="true"
                          width={28}
                          height={28}
                          className="size-7 object-contain"
                        />
                      </span>
                    ) : (
                      <span
                        className={`flex size-7 shrink-0 items-center justify-center rounded-lg text-[10px] font-bold transition-colors ${
                          isSelected
                            ? "bg-indigo-600 text-white"
                            : "bg-slate-100 text-slate-600 group-hover:bg-slate-200/80"
                        }`}
                      >
                        {getInitials(option.label)}
                      </span>
                    )}
                    <span className="truncate text-xs font-medium">
                      {option.label}
                    </span>
                  </div>

                  <span
                    className={`flex size-4 shrink-0 items-center justify-center rounded-full border transition-all ${
                      isSelected
                        ? "border-indigo-600 bg-indigo-600 text-white"
                        : "border-slate-300 bg-white"
                    }`}
                  >
                    {isSelected && (
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 16 16"
                        fill="currentColor"
                        className="size-3"
                      >
                        <path
                          fillRule="evenodd"
                          d="M12.416 3.376a.75.75 0 0 1 .208 1.04l-5 7.5a.75.75 0 0 1-1.154.114l-3-3a.75.75 0 0 1 1.06-1.06l2.353 2.353 4.493-6.74a.75.75 0 0 1 1.04-.207Z"
                          clipRule="evenodd"
                        />
                      </svg>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {helperText && !error?.message && (
        <p className="text-[11px] text-slate-400">{helperText}</p>
      )}
      <ErrorText message={error?.message?.toString()} />
    </div>
  );
}

export function AvatarUploadField({
  label = "Foto profil (opsional)",
  currentImg,
  fallbackImg,
  onImageChange,
  onUploadingChange,
  className = "",
}: {
  label?: string;
  currentImg?: string | null;
  fallbackImg?: string;
  onImageChange?: (url: string | undefined) => void;
  onUploadingChange?: (isUploading: boolean) => void;
  className?: string;
}) {
  const fileInputId = useId();
  const [selectedFile, setSelectedFile] = useState<{
    name: string;
    previewUrl: string;
  } | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>();
  const [isUploading, setIsUploading] = useState(false);

  const displayImage = previewUrl ?? currentImg ?? fallbackImg ?? null;
  const isCloudinaryImage = displayImage?.includes("res.cloudinary.com/");

  const setUploading = (value: boolean) => {
    setIsUploading(value);
    onUploadingChange?.(value);
  };

  const clearPreview = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(undefined);
    setSelectedFile(null);
  };

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <span className={fieldLabelClass}>{label}</span>
      <div className="flex items-center gap-3.5 rounded-xl border border-dashed border-slate-300 bg-white px-3.5 py-2.5 transition-colors hover:border-indigo-400 hover:bg-indigo-50/25">
        <div className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-100 ring-2 ring-white shadow-sm">
          {displayImage ? (
            isCloudinaryImage ? (
              <CldImage
                src={displayImage}
                alt="Pratinjau foto profil"
                width={44}
                height={44}
                crop="fill"
                gravity="face"
                className="size-full object-cover"
              />
            ) : (
              <Image
                src={displayImage}
                alt="Pratinjau foto profil"
                fill
                unoptimized
                className="object-cover"
              />
            )
          ) : (
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.7}
              className="size-5 text-slate-400"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z"
              />
            </svg>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor={fileInputId}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-600 ring-1 ring-indigo-200/70 transition-colors hover:bg-indigo-100"
            >
              <Image
                src="/upload.png"
                alt=""
                width={14}
                height={14}
                className="opacity-80"
              />
              <span>
                {isUploading
                  ? "Mengunggah..."
                  : displayImage
                    ? "Ganti foto"
                    : "Pilih foto"}
              </span>
            </label>

            {selectedFile && (
              <button
                type="button"
                disabled={isUploading}
                onClick={() => {
                  clearPreview();
                  onImageChange?.(undefined);
                }}
                className="text-[11px] font-medium text-slate-400 hover:text-rose-600"
              >
                Batal
              </button>
            )}
          </div>
          <p className="truncate text-[11px] text-slate-400">
            {isUploading
              ? `Mengunggah ${selectedFile?.name ?? "foto"} ke Cloudinary...`
              : selectedFile
                ? selectedFile.name
                : currentImg
                  ? "Foto tersimpan saat ini"
                  : "Avatar otomatis · JPG, PNG, atau WebP"}
          </p>
        </div>

        <input
          id={fileInputId}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          disabled={isUploading}
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (!file) return;

            if (
              !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
              file.size === 0 ||
              file.size > 5 * 1024 * 1024
            ) {
              toast.error(
                "Pilih foto JPG, PNG, atau WebP berukuran maksimal 5 MB.",
              );
              event.target.value = "";
              return;
            }

            const localPreview = URL.createObjectURL(file);
            clearPreview();
            setPreviewUrl(localPreview);
            setSelectedFile({ name: file.name, previewUrl: localPreview });
            setUploading(true);

            void uploadProfileImageToCloudinary(file)
              .then((url) => {
                URL.revokeObjectURL(localPreview);
                setPreviewUrl(undefined);
                onImageChange?.(url);
                toast.success("Foto berhasil diunggah ke Cloudinary.");
              })
              .catch((error: unknown) => {
                URL.revokeObjectURL(localPreview);
                setPreviewUrl(undefined);
                setSelectedFile(null);
                toast.error(
                  error instanceof Error
                    ? error.message
                    : "Foto gagal diunggah ke Cloudinary.",
                );
              })
              .finally(() => setUploading(false));
          }}
        />
      </div>
    </div>
  );
}

export function notifyToast(
  variant: "success" | "error" | "info",
  title: string,
  description?: string,
) {
  const content = (
    <div className="flex flex-col gap-0.5 pr-1">
      <p className="text-sm font-semibold leading-snug text-slate-900">
        {title}
      </p>
      {description && (
        <p className="text-xs leading-relaxed text-slate-500">{description}</p>
      )}
    </div>
  );

  if (variant === "success") {
    toast.success(content);
  } else if (variant === "error") {
    toast.error(content);
  } else {
    toast.info(content);
  }
}
