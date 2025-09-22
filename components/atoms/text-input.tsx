"use client"

import { forwardRef } from "react"
import { Input } from "@/components/ui/input"
import { FormControl } from "@/components/ui/form"
import { cn } from "@/lib/utils"

export interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  withFormControl?: boolean
}

const FormInput = forwardRef<HTMLInputElement, FormInputProps>(
  ({ className, withFormControl = false, ...props }, ref) => {
    const input = (
      <Input
        className={cn(className)}
        ref={ref}
        {...props}
      />
    )

    if (withFormControl) {
      return <FormControl>{input}</FormControl>
    }

    return input
  }
)

FormInput.displayName = "FormInput"

export { FormInput }