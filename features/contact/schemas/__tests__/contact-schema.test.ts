import { describe, it, expect } from 'vitest'
import { contactSchema } from '../contact-schema'

describe('contactSchema', () => {
  it('should validate valid contact data', () => {
    const validData = {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@example.com',
      phone: '+1234567890',
      company: 'Test Company',
    }

    const result = contactSchema.safeParse(validData)
    expect(result.success).toBe(true)

    if (result.success) {
      expect(result.data).toEqual(validData)
    }
  })

  it('should validate minimal required data', () => {
    const minimalData = {
      firstName: 'John',
    }

    const result = contactSchema.safeParse(minimalData)
    expect(result.success).toBe(true)
  })

  it('should reject invalid first name', () => {
    const invalidData = {
      firstName: 'J', // Too short
    }

    const result = contactSchema.safeParse(invalidData)
    expect(result.success).toBe(false)

    if (!result.success) {
      expect(result.error.issues[0].message).toBe('First name must be at least 2 characters')
    }
  })

  it('should reject invalid email', () => {
    const invalidData = {
      firstName: 'John',
      email: 'invalid-email',
    }

    const result = contactSchema.safeParse(invalidData)
    expect(result.success).toBe(false)

    if (!result.success) {
      expect(result.error.issues[0].message).toBe('Please enter a valid email address')
    }
  })

  it('should reject invalid phone number', () => {
    const invalidData = {
      firstName: 'John',
      phone: 'abc123',
    }

    const result = contactSchema.safeParse(invalidData)
    expect(result.success).toBe(false)

    if (!result.success) {
      expect(result.error.issues[0].message).toBe('Please enter a valid phone number')
    }
  })

  it('should allow empty optional fields', () => {
    const dataWithEmptyFields = {
      firstName: 'John',
      lastName: '',
      email: '',
      phone: '',
      company: '',
    }

    const result = contactSchema.safeParse(dataWithEmptyFields)
    expect(result.success).toBe(true)
  })

  it('should reject first name that is too long', () => {
    const invalidData = {
      firstName: 'a'.repeat(51), // Too long
    }

    const result = contactSchema.safeParse(invalidData)
    expect(result.success).toBe(false)

    if (!result.success) {
      expect(result.error.issues[0].message).toBe('First name must be less than 50 characters')
    }
  })

  it('should validate phone number with various formats', () => {
    const validPhoneFormats = [
      '+1234567890',
      '+1 (234) 567-8900',
      '1234567890',
      '+1 234 567 8900',
      '(234) 567-8900',
    ]

    validPhoneFormats.forEach(phone => {
      const data = {
        firstName: 'John',
        phone,
      }

      const result = contactSchema.safeParse(data)
      expect(result.success).toBe(true)
    })
  })

  it('should reject phone number that is too short', () => {
    const invalidData = {
      firstName: 'John',
      phone: '123456789', // Only 9 digits
    }

    const result = contactSchema.safeParse(invalidData)
    expect(result.success).toBe(false)

    if (!result.success) {
      expect(result.error.issues[0].message).toBe('Phone number must be at least 10 digits')
    }
  })
})