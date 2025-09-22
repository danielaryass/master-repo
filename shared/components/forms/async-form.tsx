"use client"

import { useFormState, useFormStatus } from "react-dom"
import { useEffect } from "react"
import { useToast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface AsyncFormProps extends React.FormHTMLAttributes<HTMLFormElement> {
  action: (prevState: any, formData: FormData) => Promise<any>
  initialState?: any
  onSuccess?: (data: any) => void
  onError?: (error: any) => void
  children: React.ReactNode
}

function SubmitButton({
  children,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { pending } = useFormStatus()

  return (
    <Button
      type="submit"
      disabled={pending}
      className={cn(className)}
      {...props}
    >
      {pending ? "Loading..." : children}
    </Button>
  )
}

export function AsyncForm({
  action,
  initialState = null,
  onSuccess,
  onError,
  children,
  className,
  ...props
}: AsyncFormProps) {
  const [state, formAction] = useFormState(action, initialState)
  const { toast } = useToast()

  useEffect(() => {
    if (state?.success) {
      toast({
        title: "Success",
        description: state.message,
      })
      onSuccess?.(state.data)
    } else if (state?.success === false) {
      toast({
        variant: "destructive",
        title: "Error",
        description: state.message,
      })
      onError?.(state)
    }
  }, [state, toast, onSuccess, onError])

  return (
    <form action={formAction} className={cn(className)} {...props}>
      {children}
      {state?.errors && (
        <div className="space-y-2">
          {Object.entries(state.errors).map(([field, messages]) => (
            <div key={field} className="text-sm text-destructive">
              {Array.isArray(messages) ? messages.join(", ") : messages}
            </div>
          ))}
        </div>
      )}
    </form>
  )
}

// Export the submit button for use in forms
AsyncForm.SubmitButton = SubmitButton