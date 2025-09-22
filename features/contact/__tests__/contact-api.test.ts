import { describe, it, expect, vi, beforeEach } from 'vitest'
import { ContactAPI, transformToERPNextContact, transformFromERPNextContact } from '../utils/contact-api'
import type { CreateContactInput } from '../types/contact.types'
import type { ERPNextContact } from '@/lib/erpnext/types/api.types'

// Mock the ERPNext client
vi.mock('@/lib/erpnext/client', () => ({
  erpnextTokenClient: {
    createResource: vi.fn(),
    getResource: vi.fn(),
    updateResource: vi.fn(),
    deleteResource: vi.fn(),
    executeCustomScript: vi.fn(),
  },
  createSessionClient: vi.fn(() => ({
    createResource: vi.fn(),
  })),
}))

describe('ContactAPI', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('transformToERPNextContact', () => {
    it('should transform app data to ERPNext format', () => {
      const input: CreateContactInput = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        phone: '+1234567890',
        company: 'Test Company',
      }

      const result = transformToERPNextContact(input)

      expect(result).toEqual({
        first_name: 'John',
        last_name: 'Doe',
        email_id: 'john@example.com',
        phone: '+1234567890',
        company_name: 'Test Company',
        status: 'Active',
      })
    })

    it('should handle empty optional fields', () => {
      const input: CreateContactInput = {
        firstName: 'John',
      }

      const result = transformToERPNextContact(input)

      expect(result).toEqual({
        first_name: 'John',
        last_name: '',
        email_id: '',
        phone: '',
        company_name: '',
        status: 'Active',
      })
    })
  })

  describe('transformFromERPNextContact', () => {
    it('should transform ERPNext data to app format', () => {
      const erpContact: ERPNextContact = {
        name: 'CONT-001',
        first_name: 'John',
        last_name: 'Doe',
        email_id: 'john@example.com',
        phone: '+1234567890',
        company_name: 'Test Company',
        status: 'Active',
        creation: '2023-01-01 10:00:00',
        modified: '2023-01-02 11:00:00',
        owner: 'Administrator',
      }

      const result = transformFromERPNextContact(erpContact)

      expect(result).toEqual({
        name: 'CONT-001',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        phone: '+1234567890',
        company: 'Test Company',
        status: 'Active',
        createdAt: '2023-01-01 10:00:00',
        updatedAt: '2023-01-02 11:00:00',
      })
    })

    it('should handle mobile_no when phone is empty', () => {
      const erpContact: ERPNextContact = {
        name: 'CONT-001',
        first_name: 'John',
        status: 'Active',
        creation: '2023-01-01 10:00:00',
        modified: '2023-01-02 11:00:00',
        owner: 'Administrator',
        mobile_no: '+1234567890',
      }

      const result = transformFromERPNextContact(erpContact)

      expect(result.phone).toBe('+1234567890')
    })
  })

  describe('ContactAPI.createWithToken', () => {
    it('should create contact using token auth', async () => {
      const { erpnextTokenClient } = await import('@/lib/erpnext/client')
      const mockContact: ERPNextContact = {
        name: 'CONT-001',
        first_name: 'John',
        last_name: 'Doe',
        status: 'Active',
        creation: '2023-01-01 10:00:00',
        modified: '2023-01-02 11:00:00',
        owner: 'Administrator',
      }

      vi.mocked(erpnextTokenClient.createResource).mockResolvedValue(mockContact)

      const input: CreateContactInput = {
        firstName: 'John',
        lastName: 'Doe',
      }

      const result = await ContactAPI.createWithToken(input)

      expect(erpnextTokenClient.createResource).toHaveBeenCalledWith(
        'Contact',
        {
          first_name: 'John',
          last_name: 'Doe',
          email_id: '',
          phone: '',
          company_name: '',
          status: 'Active',
        }
      )

      expect(result).toEqual({
        name: 'CONT-001',
        firstName: 'John',
        lastName: 'Doe',
        email: '',
        phone: '',
        company: '',
        status: 'Active',
        createdAt: '2023-01-01 10:00:00',
        updatedAt: '2023-01-02 11:00:00',
      })
    })
  })
})