"use client"

import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

export interface FormLabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  required?: boolean
}

export function FormLabel({ className, required, children, ...props }: FormLabelProps) {
  return (
    <Label
      className={cn("text-sm font-medium", className)}
      {...props}
    >
      {children}
      {required && <span className="text-destructive ml-1">*</span>}
    </Label>
  )
}