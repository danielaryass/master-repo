'use server'

import { ContactAPI } from '../utils/contact-api'
import type { ContactListResponse } from '../types/contact.types'

// Server action to get all contacts
export async function getContactsAction(): Promise<ContactListResponse> {
  try {
    const contacts = await ContactAPI.getContacts()

    return {
      success: true,
      data: contacts,
      total: contacts.length,
      message: `Found ${contacts.length} contacts`,
    }
  } catch (error) {
    console.error('Failed to fetch contacts:', error)

    return {
      success: false,
      data: [],
      message: error instanceof Error ? error.message : 'Failed to fetch contacts',
    }
  }
}

// Server action to get a single contact
export async function getContactByIdAction(id: string): Promise<ContactListResponse> {
  try {
    const contact = await ContactAPI.getContactById(id)

    return {
      success: true,
      data: [contact],
      message: 'Contact found',
    }
  } catch (error) {
    console.error('Failed to fetch contact:', error)

    return {
      success: false,
      data: [],
      message: error instanceof Error ? error.message : 'Contact not found',
    }
  }
}

// Server action with search/filter parameters
export async function searchContactsAction(
  searchTerm: string,
  filters?: { status?: string; company?: string }
): Promise<ContactListResponse> {
  try {
    // For now, just get all contacts and filter client-side
    // In a real app, you'd pass these to ERPNext API
    const allContacts = await ContactAPI.getContacts()

    let filteredContacts = allContacts

    // Filter by search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase()
      filteredContacts = filteredContacts.filter(contact =>
        contact.firstName.toLowerCase().includes(term) ||
        contact.lastName?.toLowerCase().includes(term) ||
        contact.email?.toLowerCase().includes(term) ||
        contact.company?.toLowerCase().includes(term)
      )
    }

    // Filter by status
    if (filters?.status) {
      filteredContacts = filteredContacts.filter(contact =>
        contact.status === filters.status
      )
    }

    // Filter by company
    if (filters?.company) {
      filteredContacts = filteredContacts.filter(contact =>
        contact.company?.toLowerCase().includes(filters.company!.toLowerCase())
      )
    }

    return {
      success: true,
      data: filteredContacts,
      total: filteredContacts.length,
      message: `Found ${filteredContacts.length} contacts`,
    }
  } catch (error) {
    console.error('Failed to search contacts:', error)

    return {
      success: false,
      data: [],
      message: error instanceof Error ? error.message : 'Search failed',
    }
  }
}