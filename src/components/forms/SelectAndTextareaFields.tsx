import React, { useId } from "react";
import type { FieldError, UseFormRegister } from "react-hook-form";
import {
  fieldInputClass,
  fieldSelectClass,
  FormFieldWrapper,
  SelectChevron,
} from "./form-utils";

type SelectOption = {
  value: string | number;
  label: string;
};

export function SelectField({
  label,
  name,
  register,
  options,
  defaultValue,
  placeholder,
  error,
  helperText,
  className = "w-full",
}: {
  label: string;
  name: string;
  register: UseFormRegister<any>;
  options: readonly SelectOption[];
  defaultValue?: string | number;
  placeholder?: string;
  error?: FieldError;
  helperText?: string;
  className?: string;
}) {
  const selectId = useId();

  return (
    <FormFieldWrapper
      label={label}
      htmlFor={selectId}
      error={error}
      helperText={helperText}
      className={className}
    >
      <div className="relative">
        <select
          id={selectId}
          defaultValue={defaultValue}
          aria-invalid={Boolean(error?.message) || undefined}
          {...register(name)}
          className={fieldSelectClass}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <SelectChevron />
      </div>
    </FormFieldWrapper>
  );
}

export function TextareaField({
  label,
  name,
  register,
  rows = 3,
  defaultValue,
  placeholder,
  error,
  helperText,
  className = "w-full",
}: {
  label: string;
  name: string;
  register: UseFormRegister<any>;
  rows?: number;
  defaultValue?: string;
  placeholder?: string;
  error?: FieldError;
  helperText?: string;
  className?: string;
}) {
  const textareaId = useId();

  return (
    <FormFieldWrapper
      label={label}
      htmlFor={textareaId}
      error={error}
      helperText={helperText}
      className={className}
    >
      <textarea
        id={textareaId}
        rows={rows}
        defaultValue={defaultValue}
        placeholder={placeholder}
        aria-invalid={Boolean(error?.message) || undefined}
        {...register(name)}
        className={`${fieldInputClass} min-h-[92px] resize-y`}
      />
    </FormFieldWrapper>
  );
}
