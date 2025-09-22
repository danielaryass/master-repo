// Client-side types (can include functions, classes)
export interface Contact {
  name: string
  firstName: string
  lastName?: string
  email?: string
  phone?: string
  company?: string
  status: 'Active' | 'Inactive'
  createdAt: string
  updatedAt: string
}

// Server action input types (serializable only)
export interface CreateContactInput {
  firstName: string
  lastName?: string
  email?: string
  phone?: string
  company?: string
}

export interface UpdateContactInput extends CreateContactInput {
  name: string
}

// Server action response types (serializable only)
export interface ContactActionResponse {
  success: boolean
  message: string
  data?: Contact
  errors?: Record<string, string[]>
}

export interface ContactListResponse {
  success: boolean
  data: Contact[]
  total?: number
  message?: string
}