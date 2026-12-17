import React from "react";
import type { FieldError, UseFormRegister } from "react-hook-form";
import {
  fieldInputClass,
  FormFieldWrapper,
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
  placeholder,
  error,
  helperText,
  className = "w-full",
}: {
  label: string;
  name: string;
  register: UseFormRegister<any>;
  options: readonly SelectOption[];
  placeholder?: string;
  error?: FieldError;
  helperText?: string;
  className?: string;
}) {
  return (
    <FormFieldWrapper
      label={label}
      error={error}
      helperText={helperText}
      className={className}
    >
      <select {...register(name)} className={fieldInputClass}>
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FormFieldWrapper>
  );
}

export function TextareaField({
  label,
  name,
  register,
  rows = 3,
  placeholder,
  error,
  helperText,
  className = "w-full",
}: {
  label: string;
  name: string;
  register: UseFormRegister<any>;
  rows?: number;
  placeholder?: string;
  error?: FieldError;
  helperText?: string;
  className?: string;
}) {
  return (
    <FormFieldWrapper
      label={label}
      error={error}
      helperText={helperText}
      className={className}
    >
      <textarea
        rows={rows}
        placeholder={placeholder}
        {...register(name)}
        className={fieldInputClass}
      />
    </FormFieldWrapper>
  );
}
