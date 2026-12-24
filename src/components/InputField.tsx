import React, { useId } from "react";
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
  hidden?: boolean;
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
  hidden,
  className = "w-full",
  inputProps,
}: InputFieldProps) => {
  const generatedId = useId();
  const inputId = inputProps?.id ?? generatedId;
  const descriptionId = `${inputId}-desc`;
  const errorMessage = error?.message?.toString();
  const hasDescription = Boolean(errorMessage || helperText);

  if (hidden) {
    return (
      <div className="hidden">
        <input
          type={type}
          defaultValue={defaultValue}
          {...register(name)}
          {...inputProps}
        />
      </div>
    );
  }

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={inputId} className={fieldLabelClass}>
        {label}
      </label>
      <input
        type={type}
        defaultValue={defaultValue}
        aria-invalid={Boolean(errorMessage) || undefined}
        aria-describedby={hasDescription ? descriptionId : undefined}
        {...register(name)}
        className={fieldInputClass}
        {...inputProps}
        id={inputId}
      />
      {helperText && !errorMessage && (
        <p id={descriptionId} className="text-[11px] text-gray-400">
          {helperText}
        </p>
      )}
      {errorMessage && (
        <p id={descriptionId} className={fieldErrorClass}>
          {errorMessage}
        </p>
      )}
    </div>
  );
};

export default InputField;
