import type { FieldErrors, FieldValues } from "react-hook-form";

export interface FormFieldError {
  id: string;
  label: string;
  message: string;
}

export interface FormFieldDescriptor<T extends FieldValues> {
  name: keyof T;
  id: string;
  label: string;
}

export function collectFormErrors<T extends FieldValues>(
  errors: FieldErrors<T>,
  fields: FormFieldDescriptor<T>[],
): FormFieldError[] {
  return fields.flatMap((field) => {
    const error = errors[field.name];
    if (!error || typeof error !== "object" || !("message" in error)) {
      return [];
    }

    const message = String(error.message ?? "");
    if (!message) {
      return [];
    }

    return [{ id: field.id, label: field.label, message }];
  });
}

export function focusFirstInvalidField(errors: FormFieldError[]) {
  const first = errors[0];
  if (!first) {
    return;
  }

  document.getElementById(first.id)?.focus();
}
