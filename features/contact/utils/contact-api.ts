// Utility functions for ERPNext contact operations
// These are NOT server actions - they're utility functions

import { erpnextTokenClient, createSessionClient } from '@/lib/erpnext/client'
import { erpnextConfig } from '@/lib/erpnext/config'
import type { ERPNextContact, CreateContactRequest } from '@/lib/erpnext/types/api.types'
import type { CreateContactInput, Contact } from '../types/contact.types'

// Transform our app data to ERPNext format
export function transformToERPNextContact(input: CreateContactInput): CreateContactRequest {
  return {
    first_name: input.firstName,
    last_name: input.lastName || '',
    email_id: input.email || '',
    phone: input.phone || '',
    company_name: input.company || '',
    status: 'Active',
  }
}

// Transform ERPNext data to our app format
export function transformFromERPNextContact(erpContact: ERPNextContact): Contact {
  return {
    name: erpContact.name,
    firstName: erpContact.first_name,
    lastName: erpContact.last_name || '',
    email: erpContact.email_id || '',
    phone: erpContact.phone || erpContact.mobile_no || '',
    company: erpContact.company_name || '',
    status: erpContact.status,
    createdAt: erpContact.creation,
    updatedAt: erpContact.modified,
  }
}

// API utility functions (can be used in server actions)
export class ContactAPI {
  // Using token auth for server-side operations
  static async createWithToken(contactData: CreateContactInput) {
    const erpData = transformToERPNextContact(contactData)

    // Option 1: Standard API
    const response = await erpnextTokenClient.createResource<ERPNextContact>(
      erpnextConfig.doctypes.contact,
      erpData
    )

    return transformFromERPNextContact(response)
  }

  // Using custom script
  static async createWithCustomScript(contactData: CreateContactInput) {
    const erpData = transformToERPNextContact(contactData)

    const response = await erpnextTokenClient.executeCustomScript<ERPNextContact>(
      erpnextConfig.customScripts.contacts.create,
      erpData
    )

    return transformFromERPNextContact(response)
  }

  // Using session auth (for user-initiated requests)
  static async createWithSession(contactData: CreateContactInput, cookies: string) {
    const sessionClient = createSessionClient(cookies)
    const erpData = transformToERPNextContact(contactData)

    const response = await sessionClient.createResource<ERPNextContact>(
      erpnextConfig.doctypes.contact,
      erpData
    )

    return transformFromERPNextContact(response)
  }

  static async getContacts() {
    const response = await erpnextTokenClient.getResource<{ data: ERPNextContact[] }>(
      erpnextConfig.doctypes.contact,
      undefined,
      {
        fields: '["name", "first_name", "last_name", "email_id", "phone", "company_name", "status"]',
        limit_page_length: 20
      }
    )

    return response.data.map(transformFromERPNextContact)
  }

  static async getContactById(id: string) {
    const response = await erpnextTokenClient.getResource<ERPNextContact>(
      erpnextConfig.doctypes.contact,
      id
    )

    return transformFromERPNextContact(response)
  }

  static async updateContact(id: string, contactData: CreateContactInput) {
    const erpData = transformToERPNextContact(contactData)

    const response = await erpnextTokenClient.updateResource<ERPNextContact>(
      erpnextConfig.doctypes.contact,
      id,
      erpData
    )

    return transformFromERPNextContact(response)
  }

  static async deleteContact(id: string) {
    await erpnextTokenClient.deleteResource(
      erpnextConfig.doctypes.contact,
      id
    )

    return { success: true }
  }
}