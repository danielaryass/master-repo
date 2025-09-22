"use client"

import { FormField } from "@/components/ui/form"
import { FormFieldWrapper } from "./form-field"
import { FormTextarea } from "@/components/atoms/form-textarea"
import { Control, FieldPath, FieldValues } from "react-hook-form"

export interface TextareaFieldProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>
> {
  control: Control<TFieldValues>
  name: TName
  label: string
  description?: string
  required?: boolean
  placeholder?: string
  rows?: number
}

export function TextareaField<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>
>({
  control,
  name,
  label,
  description,
  required,
  placeholder,
  rows = 4
}: TextareaFieldProps<TFieldValues, TName>) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormFieldWrapper
          label={label}
          description={description}
          required={required}
        >
          <FormTextarea
            withFormControl
            placeholder={placeholder}
            rows={rows}
            {...field}
          />
        </FormFieldWrapper>
      )}
    />
  )
}