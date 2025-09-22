"use client"

import { ReactNode } from "react"
import { FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form"

export interface FormFieldWrapperProps {
  label: string
  description?: string
  required?: boolean
  children: ReactNode
}

export function FormFieldWrapper({
  label,
  description,
  required,
  children
}: FormFieldWrapperProps) {
  return (
    <FormItem>
      <FormLabel>
        {label}
        {required && <span className="text-destructive ml-1">*</span>}
      </FormLabel>
      {children}
      {description && <FormDescription>{description}</FormDescription>}
      <FormMessage />
    </FormItem>
  )
}