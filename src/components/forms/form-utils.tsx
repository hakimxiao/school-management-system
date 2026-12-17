import type { ReactNode } from "react";
import type { FieldError } from "react-hook-form";

export const fieldInputClass =
  "w-full rounded-md p-2 text-sm ring-[1.5px] ring-gray-300 focus:outline-none focus:ring-sky-400";

export const fieldLabelClass = "text-xs font-medium text-gray-600";

export const fieldErrorClass = "text-xs text-red-500";

export const submitButtonClass =
  "mt-2 rounded-md bg-blue-500 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-600";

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

export function FormFieldWrapper({
  label,
  error,
  helperText,
  className = "",
  children,
}: {
  label: string;
  error?: FieldError;
  helperText?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label className={fieldLabelClass}>{label}</label>
      {children}
      {helperText && !error?.message && (
        <p className="text-[11px] text-gray-400">{helperText}</p>
      )}
      {error?.message && <p className={fieldErrorClass}>{error.message}</p>}
    </div>
  );
}
