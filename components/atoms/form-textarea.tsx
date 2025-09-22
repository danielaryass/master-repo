"use client"

import { forwardRef } from "react"
import { Textarea } from "@/components/ui/textarea"
import { FormControl } from "@/components/ui/form"
import { cn } from "@/lib/utils"

export interface FormTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  withFormControl?: boolean
}

const FormTextarea = forwardRef<HTMLTextAreaElement, FormTextareaProps>(
  ({ className, withFormControl = false, ...props }, ref) => {
    const textarea = (
      <Textarea
        className={cn(className)}
        ref={ref}
        {...props}
      />
    )

    if (withFormControl) {
      return <FormControl>{textarea}</FormControl>
    }

    return textarea
  }
)

FormTextarea.displayName = "FormTextarea"

export { FormTextarea }