import { AuthStrategy, TokenCredentials, SessionCredentials, CustomCredentials } from '../types/auth.types'

export class TokenAuthStrategy implements AuthStrategy {
  constructor(private credentials: TokenCredentials) {}

  async authenticate(): Promise<void> {
    if (!this.credentials.apiKey || !this.credentials.apiSecret) {
      throw new Error('API Key and Secret are required for token authentication')
    }
  }

  getHeaders(): Record<string, string> {
    return {
      'Authorization': `token ${this.credentials.apiKey}:${this.credentials.apiSecret}`,
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    }
  }

  isAuthenticated(): boolean {
    return !!(this.credentials.apiKey && this.credentials.apiSecret)
  }
}

export class SessionAuthStrategy implements AuthStrategy {
  constructor(private credentials: SessionCredentials) {}

  async authenticate(): Promise<void> {
    if (!this.credentials.cookies) {
      throw new Error('Session cookies are required for session authentication')
    }
  }

  getHeaders(): Record<string, string> {
    return {
      'Cookie': this.credentials.cookies,
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    }
  }

  isAuthenticated(): boolean {
    return this.credentials.cookies.includes('sid=')
  }

  async refresh(): Promise<void> {
    // Implement session refresh logic if needed
    throw new Error('Session refresh not implemented')
  }
}

export class CustomAuthStrategy implements AuthStrategy {
  constructor(private credentials: CustomCredentials) {}

  async authenticate(): Promise<void> {
    if (!this.credentials.token) {
      throw new Error('Custom token is required for custom authentication')
    }
  }

  getHeaders(): Record<string, string> {
    return {
      'X-Custom-Auth': this.credentials.token,
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    }
  }

  isAuthenticated(): boolean {
    return !!this.credentials.token
  }
}