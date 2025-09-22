export interface ERPNextResponse<T = any> {
  message: T
  exc?: string
  exc_type?: string
  docs?: T[]
}

export interface ERPNextListResponse<T = any> {
  data: T[]
  total_count?: number
  has_next?: boolean
}

export interface ERPNextError {
  exc: string
  exc_type: string
  message: string
}

export interface ERPNextContact {
  name: string
  first_name: string
  last_name?: string
  email_id?: string
  phone?: string
  mobile_no?: string
  company_name?: string
  status: 'Active' | 'Inactive'
  creation: string
  modified: string
  owner: string
}

export interface CreateContactRequest {
  first_name: string
  last_name?: string
  email_id?: string
  phone?: string
  mobile_no?: string
  company_name?: string
  status?: 'Active' | 'Inactive'
}

export interface UpdateContactRequest extends Partial<CreateContactRequest> {
  name: string
}