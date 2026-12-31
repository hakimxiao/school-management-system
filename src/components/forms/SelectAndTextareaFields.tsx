import React, { useId, useMemo, useState } from "react";
import type { FieldError, UseFormRegister } from "react-hook-form";
import {
  fieldInputClass,
  fieldSelectClass,
  FormFieldWrapper,
  SelectChevron,
} from "./form-utils";

export type SearchableSelectOption = {
  value: string;
  label: string;
  description?: string;
};

export function SearchableSelectField({
  label,
  value,
  options,
  onChange,
  onOpenChange,
  placeholder = "Pilih data",
  searchPlaceholder = "Ketik untuk mencari...",
  emptyLabel,
  error,
  helperText,
  className = "w-full",
}: {
  label: string;
  value: string;
  options: readonly SearchableSelectOption[];
  onChange: (value: string) => void;
  onOpenChange?: (isOpen: boolean) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyLabel?: string;
  error?: string;
  helperText?: string;
  className?: string;
}) {
  const selectId = useId();
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const selectedOption = options.find((option) => option.value === value);
  const filteredOptions = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("id-ID");
    if (!normalizedQuery) return options;
    return options.filter((option) =>
      `${option.label} ${option.description ?? ""}`
        .toLocaleLowerCase("id-ID")
        .includes(normalizedQuery),
    );
  }, [options, query]);

  const chooseOption = (optionValue: string) => {
    onChange(optionValue);
    setQuery("");
    setIsOpen(false);
    onOpenChange?.(false);
  };

  const openMenu = () => {
    setIsOpen(true);
    onOpenChange?.(true);
  };

  const closeMenu = () => {
    setIsOpen(false);
    setQuery("");
    onOpenChange?.(false);
  };

  return (
    <FormFieldWrapper
      label={label}
      htmlFor={selectId}
      helperText={helperText}
      className={className}
    >
      <div
        className="relative"
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            closeMenu();
          }
        }}
      >
        <div className="relative">
          <input
            id={selectId}
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={isOpen}
            aria-controls={`${selectId}-options`}
            aria-invalid={Boolean(error) || undefined}
            value={isOpen ? query : selectedOption?.label ?? ""}
            placeholder={selectedOption && !isOpen ? selectedOption.label : placeholder}
            onFocus={() => {
              setQuery("");
              openMenu();
            }}
            onChange={(event) => {
              setQuery(event.target.value);
              openMenu();
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                closeMenu();
              } else if (event.key === "Enter" && isOpen && filteredOptions[0]) {
                event.preventDefault();
                chooseOption(filteredOptions[0].value);
              }
            }}
            className={`${fieldInputClass} pr-10`}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="size-4">
              <path
                fillRule="evenodd"
                d="M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM2 9a7 7 0 1 1 12.452 4.391l3.328 3.329a.75.75 0 1 1-1.06 1.06l-3.329-3.328A7 7 0 0 1 2 9Z"
                clipRule="evenodd"
              />
            </svg>
          </span>
        </div>
        {isOpen && (
          <div
            id={`${selectId}-options`}
            role="listbox"
            className="absolute left-0 top-full z-40 mt-1.5 max-h-44 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-900/10"
          >
            {emptyLabel && (
              <button
                type="button"
                role="option"
                aria-selected={value === ""}
                onClick={() => chooseOption("")}
                className="w-full rounded-lg px-3 py-2 text-left text-xs text-slate-500 transition-colors hover:bg-slate-50"
              >
                {emptyLabel}
              </button>
            )}
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={option.value === value}
                  onClick={() => chooseOption(option.value)}
                  className={`flex w-full flex-col rounded-lg px-3 py-2 text-left transition-colors hover:bg-indigo-50 ${option.value === value ? "bg-indigo-50/70" : ""}`}
                >
                  <span className="text-xs font-semibold text-slate-800">
                    {option.label}
                  </span>
                  {option.description && (
                    <span className="mt-0.5 text-[11px] text-slate-400">
                      {option.description}
                    </span>
                  )}
                </button>
              ))
            ) : (
              <p className="px-3 py-3 text-center text-xs text-slate-400">
                Tidak ada hasil yang cocok.
              </p>
            )}
          </div>
        )}
      </div>
      {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
    </FormFieldWrapper>
  );
}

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
