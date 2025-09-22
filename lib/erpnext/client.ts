import { AuthStrategy } from './types/auth.types'
import { TokenAuthStrategy, SessionAuthStrategy, CustomAuthStrategy } from './auth/auth-strategy'
import { ERPNextResponse, ERPNextError } from './types/api.types'
import type { ERPNextClientConfig, TokenCredentials, SessionCredentials, CustomCredentials } from './types/auth.types'

export class ERPNextClient {
  private baseUrl: string
  private authStrategy: AuthStrategy
  private timeout: number

  constructor(baseUrl: string, authStrategy: AuthStrategy, timeout = 30000) {
    this.baseUrl = baseUrl.replace(/\/$/, '') // Remove trailing slash
    this.authStrategy = authStrategy
    this.timeout = timeout
  }

  async get<T = any>(endpoint: string, params?: Record<string, any>): Promise<T> {
    const url = new URL(endpoint, this.baseUrl)

    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key] !== undefined && params[key] !== null) {
          url.searchParams.append(key, String(params[key]))
        }
      })
    }

    const response = await this.makeRequest(url.toString(), {
      method: 'GET',
      headers: this.authStrategy.getHeaders(),
    })

    return this.handleResponse<T>(response)
  }

  async post<T = any>(endpoint: string, data?: any): Promise<T> {
    const url = new URL(endpoint, this.baseUrl)

    const response = await this.makeRequest(url.toString(), {
      method: 'POST',
      headers: this.authStrategy.getHeaders(),
      body: data ? JSON.stringify(data) : undefined,
    })

    return this.handleResponse<T>(response)
  }

  async put<T = any>(endpoint: string, data?: any): Promise<T> {
    const url = new URL(endpoint, this.baseUrl)

    const response = await this.makeRequest(url.toString(), {
      method: 'PUT',
      headers: this.authStrategy.getHeaders(),
      body: data ? JSON.stringify(data) : undefined,
    })

    return this.handleResponse<T>(response)
  }

  async delete<T = any>(endpoint: string): Promise<T> {
    const url = new URL(endpoint, this.baseUrl)

    const response = await this.makeRequest(url.toString(), {
      method: 'DELETE',
      headers: this.authStrategy.getHeaders(),
    })

    return this.handleResponse<T>(response)
  }

  // Custom server script execution
  async executeCustomScript<T = any>(scriptName: string, data?: any): Promise<T> {
    const endpoint = `/api/method/${scriptName}`

    const response = await this.makeRequest(`${this.baseUrl}${endpoint}`, {
      method: 'POST',
      headers: this.authStrategy.getHeaders(),
      body: data ? JSON.stringify(data) : undefined,
    })

    return this.handleResponse<T>(response)
  }

  // Resource API methods
  async getResource<T = any>(doctype: string, name?: string, params?: Record<string, any>): Promise<T> {
    const endpoint = name
      ? `/api/resource/${doctype}/${encodeURIComponent(name)}`
      : `/api/resource/${doctype}`

    return this.get<T>(endpoint, params)
  }

  async createResource<T = any>(doctype: string, data: any): Promise<T> {
    const endpoint = `/api/resource/${doctype}`
    return this.post<T>(endpoint, data)
  }

  async updateResource<T = any>(doctype: string, name: string, data: any): Promise<T> {
    const endpoint = `/api/resource/${doctype}/${encodeURIComponent(name)}`
    return this.put<T>(endpoint, data)
  }

  async deleteResource<T = any>(doctype: string, name: string): Promise<T> {
    const endpoint = `/api/resource/${doctype}/${encodeURIComponent(name)}`
    return this.delete<T>(endpoint)
  }

  private async makeRequest(url: string, options: RequestInit): Promise<Response> {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), this.timeout)

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      })

      clearTimeout(timeoutId)
      return response
    } catch (error) {
      clearTimeout(timeoutId)
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error(`Request timeout after ${this.timeout}ms`)
      }
      throw error
    }
  }

  private async handleResponse<T>(response: Response): Promise<T> {
    const contentType = response.headers.get('content-type')

    if (!response.ok) {
      let errorMessage = `ERPNext API Error: ${response.status} ${response.statusText}`

      if (contentType?.includes('application/json')) {
        try {
          const errorData: ERPNextError = await response.json()
          errorMessage = errorData.message || errorData.exc || errorMessage
        } catch {
          // If JSON parsing fails, use default error message
        }
      }

      throw new Error(errorMessage)
    }

    if (contentType?.includes('application/json')) {
      const data: ERPNextResponse<T> = await response.json()

      if (data.exc) {
        throw new Error(data.exc)
      }

      return data.message || data
    }

    return response.text() as unknown as T
  }
}

// Client factory function
export function createERPNextClient(config: ERPNextClientConfig): ERPNextClient {
  let authStrategy: AuthStrategy

  switch (config.authType) {
    case 'token':
      authStrategy = new TokenAuthStrategy(config.credentials as TokenCredentials)
      break
    case 'session':
      authStrategy = new SessionAuthStrategy(config.credentials as SessionCredentials)
      break
    case 'custom':
      authStrategy = new CustomAuthStrategy(config.credentials as CustomCredentials)
      break
    default:
      throw new Error(`Unsupported auth type: ${config.authType}`)
  }

  return new ERPNextClient(config.baseUrl, authStrategy, config.timeout)
}

// Pre-configured clients for different scenarios
export const erpnextTokenClient = createERPNextClient({
  baseUrl: process.env.ERPNEXT_URL!,
  authType: 'token',
  credentials: {
    apiKey: process.env.ERPNEXT_API_KEY!,
    apiSecret: process.env.ERPNEXT_API_SECRET!,
  },
})

export const createSessionClient = (cookies: string) => createERPNextClient({
  baseUrl: process.env.ERPNEXT_URL!,
  authType: 'session',
  credentials: { cookies },
})

export const createCustomClient = (token: string) => createERPNextClient({
  baseUrl: process.env.ERPNEXT_URL!,
  authType: 'custom',
  credentials: { token },
})