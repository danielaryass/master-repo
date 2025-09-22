"use client"

import { createContactAction } from "../actions/create-contact"
import { AsyncForm } from "@/shared/components/forms/async-form"
import { InputField } from "@/components/molecules/input-field"
import { FormSection } from "@/components/molecules/form-section"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { contactSchema, type ContactFormData } from "../schemas/contact-schema"
import { Form } from "@/components/ui/form"

interface ContactFormWithServerActionsProps {
  onSuccess?: () => void
}

export function ContactFormWithServerActions({ onSuccess }: ContactFormWithServerActionsProps) {
  const form = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      company: "",
    },
  })

  const handleSuccess = (data: any) => {
    form.reset()
    onSuccess?.()
    console.log("Contact created:", data)
  }

  const handleError = (error: any) => {
    console.error("Form error:", error)
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Create New Contact (Server Actions)</CardTitle>
        <CardDescription>
          Add a new contact using Next.js Server Actions
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <AsyncForm
            action={createContactAction}
            onSuccess={handleSuccess}
            onError={handleError}
            className="space-y-6"
          >
            <FormSection
              title="Personal Information"
              description="Basic contact details"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField
                  control={form.control}
                  name="firstName"
                  label="First Name"
                  placeholder="John"
                  required
                />
                <InputField
                  control={form.control}
                  name="lastName"
                  label="Last Name"
                  placeholder="Doe"
                />
              </div>

              <InputField
                control={form.control}
                name="email"
                label="Email"
                type="email"
                placeholder="john@example.com"
                description="Contact's primary email address"
              />

              <InputField
                control={form.control}
                name="phone"
                label="Phone Number"
                type="tel"
                placeholder="+1 (555) 000-0000"
                description="Contact's phone number"
              />
            </FormSection>

            <FormSection
              title="Company Information"
              description="Organization details"
            >
              <InputField
                control={form.control}
                name="company"
                label="Company"
                placeholder="Company Name"
                description="Contact's company or organization"
              />
            </FormSection>

            <AsyncForm.SubmitButton className="w-full">
              Create Contact
            </AsyncForm.SubmitButton>
          </AsyncForm>
        </Form>
      </CardContent>
    </Card>
  )
}

// Simple form without React Hook Form (directly using FormData)
export function SimpleContactForm() {
  const handleSuccess = (data: any) => {
    console.log("Contact created:", data)
  }

  const handleError = (error: any) => {
    console.error("Form error:", error)
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Create New Contact (Simple)</CardTitle>
        <CardDescription>
          Simple form using native FormData with Server Actions
        </CardDescription>
      </CardHeader>
      <CardContent>
        <AsyncForm
          action={createContactAction}
          onSuccess={handleSuccess}
          onError={handleError}
          className="space-y-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="firstName" className="text-sm font-medium">
                First Name <span className="text-destructive">*</span>
              </label>
              <input
                id="firstName"
                name="firstName"
                type="text"
                required
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="John"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="lastName" className="text-sm font-medium">
                Last Name
              </label>
              <input
                id="lastName"
                name="lastName"
                type="text"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="Doe"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="email" className="text-sm font-medium">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="john@example.com"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="phone" className="text-sm font-medium">
              Phone
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="+1 (555) 000-0000"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="company" className="text-sm font-medium">
              Company
            </label>
            <input
              id="company"
              name="company"
              type="text"
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="Company Name"
            />
          </div>

          <AsyncForm.SubmitButton className="w-full">
            Create Contact
          </AsyncForm.SubmitButton>
        </AsyncForm>
      </CardContent>
    </Card>
  )
}