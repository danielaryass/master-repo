'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { contactSchema } from '../schemas/contact-schema'
import { ContactAPI } from '../utils/contact-api'
import type { ContactActionResponse } from '../types/contact.types'

// Server action for creating contact
export async function createContactAction(
  prevState: ContactActionResponse | null,
  formData: FormData
): Promise<ContactActionResponse> {
  // Extract data from FormData (only serializable data)
  const rawData = {
    firstName: formData.get('firstName') as string,
    lastName: formData.get('lastName') as string,
    email: formData.get('email') as string,
    phone: formData.get('phone') as string,
    company: formData.get('company') as string,
  }

  // Validate the data
  const validatedFields = contactSchema.safeParse(rawData)

  if (!validatedFields.success) {
    return {
      success: false,
      message: 'Please fix the errors below',
      errors: validatedFields.error.flatten().fieldErrors,
    }
  }

  try {
    // Create contact using token auth (server-to-server)
    const contact = await ContactAPI.createWithToken(validatedFields.data)

    // Revalidate the contacts page cache
    revalidatePath('/contacts')

    return {
      success: true,
      message: 'Contact created successfully',
      data: contact,
    }
  } catch (error) {
    console.error('Failed to create contact:', error)

    return {
      success: false,
      message: error instanceof Error ? error.message : 'Failed to create contact',
      errors: { general: ['Something went wrong. Please try again.'] },
    }
  }
}

// Alternative: Create with custom script
export async function createContactWithScriptAction(
  prevState: ContactActionResponse | null,
  formData: FormData
): Promise<ContactActionResponse> {
  const rawData = {
    firstName: formData.get('firstName') as string,
    lastName: formData.get('lastName') as string,
    email: formData.get('email') as string,
    phone: formData.get('phone') as string,
    company: formData.get('company') as string,
  }

  const validatedFields = contactSchema.safeParse(rawData)

  if (!validatedFields.success) {
    return {
      success: false,
      message: 'Please fix the errors below',
      errors: validatedFields.error.flatten().fieldErrors,
    }
  }

  try {
    // Use custom server script
    const contact = await ContactAPI.createWithCustomScript(validatedFields.data)

    revalidatePath('/contacts')

    return {
      success: true,
      message: 'Contact created successfully via custom script',
      data: contact,
    }
  } catch (error) {
    console.error('Failed to create contact with script:', error)

    return {
      success: false,
      message: error instanceof Error ? error.message : 'Failed to create contact',
      errors: { general: ['Something went wrong. Please try again.'] },
    }
  }
}

// Create with redirect
export async function createContactAndRedirectAction(formData: FormData): Promise<never> {
  const result = await createContactAction(null, formData)

  if (result.success) {
    redirect('/contacts?created=true')
  } else {
    // In a real app, you might want to store the error state somewhere
    // and redirect to the form with error messages
    redirect('/contacts/new?error=true')
  }
}