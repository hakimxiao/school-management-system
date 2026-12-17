import React from "react";
import type { FieldError, UseFormRegister } from "react-hook-form";
import {
  fieldErrorClass,
  fieldInputClass,
  fieldLabelClass,
} from "./forms/form-utils";

type InputFieldProps = {
  label: string;
  type?: string;
  register: UseFormRegister<any>;
  name: string;
  defaultValue?: string | number;
  error?: FieldError;
  helperText?: string;
  className?: string;
  inputProps?: React.InputHTMLAttributes<HTMLInputElement>;
};

const InputField = ({
  label,
  type = "text",
  register,
  name,
  defaultValue,
  error,
  helperText,
  className = "w-full",
  inputProps,
}: InputFieldProps) => {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label className={fieldLabelClass}>{label}</label>
      <input
        type={type}
        defaultValue={defaultValue}
        {...register(name)}
        className={fieldInputClass}
        {...inputProps}
      />
      {helperText && !error?.message && (
        <p className="text-[11px] text-gray-400">{helperText}</p>
      )}
      {error?.message && (
        <p className={fieldErrorClass}>{error?.message}</p>
      )}
    </div>
  );
};

export default InputField;
