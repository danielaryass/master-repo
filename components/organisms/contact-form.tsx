"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { userSchema, type UserFormData } from "@/lib/schemas/user-schema"
import { Form } from "@/components/ui/form"
import { InputField } from "@/components/molecules/input-field"
import { TextareaField } from "@/components/molecules/textarea-field"
import { FormSection } from "@/components/molecules/form-section"
import { SubmitButton } from "@/components/atoms/submit-button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"

export function ContactForm() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { toast } = useToast()

  const form = useForm<UserFormData>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      company: "",
      message: "",
    },
  })

  const onSubmit = async (data: UserFormData) => {
    setIsSubmitting(true)

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000))

      console.log("Form submitted:", data)

      toast({
        title: "Success!",
        description: "Your message has been sent successfully.",
      })

      form.reset()
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Something went wrong. Please try again.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Contact Us</CardTitle>
        <CardDescription>
          Fill out the form below and we'll get back to you as soon as possible.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormSection
              title="Personal Information"
              description="Tell us about yourself"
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
                  required
                />
              </div>

              <InputField
                control={form.control}
                name="email"
                label="Email"
                type="email"
                placeholder="john@example.com"
                required
              />

              <InputField
                control={form.control}
                name="phone"
                label="Phone Number"
                type="tel"
                placeholder="+1 (555) 000-0000"
                description="Optional - we'll use this for urgent matters"
              />
            </FormSection>

            <FormSection
              title="Additional Information"
              description="Optional details to help us serve you better"
            >
              <InputField
                control={form.control}
                name="company"
                label="Company"
                placeholder="Your company name"
                description="Help us understand your business context"
              />
            </FormSection>

            <FormSection
              title="Message"
              description="What can we help you with?"
            >
              <TextareaField
                control={form.control}
                name="message"
                label="Message"
                placeholder="Tell us about your project or question..."
                rows={6}
                required
              />
            </FormSection>

            <SubmitButton
              loading={isSubmitting}
              className="w-full"
            >
              Send Message
            </SubmitButton>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}