export interface AuthStrategy {
  authenticate(): Promise<void>
  getHeaders(): Record<string, string>
  isAuthenticated(): boolean
  refresh?(): Promise<void>
}

export interface TokenCredentials {
  apiKey: string
  apiSecret: string
}

export interface SessionCredentials {
  cookies: string
}

export interface CustomCredentials {
  token: string
  [key: string]: any
}

export type AuthType = 'token' | 'session' | 'custom'

export interface ERPNextClientConfig {
  baseUrl: string
  authType: AuthType
  credentials: TokenCredentials | SessionCredentials | CustomCredentials
  timeout?: number
}