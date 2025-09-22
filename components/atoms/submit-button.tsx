"use client"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export interface SubmitButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean
}

export function SubmitButton({
  className,
  loading,
  disabled,
  children,
  ...props
}: SubmitButtonProps) {
  return (
    <Button
      type="submit"
      className={cn(className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? "Loading..." : children}
    </Button>
  )
}