"use client"

import { FormField } from "@/components/ui/form"
import { FormFieldWrapper } from "./form-field"
import { FormInput } from "@/components/atoms/text-input"
import { Control, FieldPath, FieldValues } from "react-hook-form"

export interface InputFieldProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>
> {
  control: Control<TFieldValues>
  name: TName
  label: string
  description?: string
  required?: boolean
  placeholder?: string
  type?: string
}

export function InputField<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>
>({
  control,
  name,
  label,
  description,
  required,
  placeholder,
  type = "text"
}: InputFieldProps<TFieldValues, TName>) {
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
          <FormInput
            withFormControl
            type={type}
            placeholder={placeholder}
            {...field}
          />
        </FormFieldWrapper>
      )}
    />
  )
}