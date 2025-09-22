# Universal Feature-Based Architecture Guide

## Overview

This guide provides a universal, reusable architecture pattern for building scalable Next.js applications with feature-based design, atomic components, and backend integration. This pattern can be implemented across any project to ensure consistency, maintainability, and scalability.

## 🏗️ Core Architecture Principles

### 1. **Feature-Based Organization**
- Each business domain is a self-contained feature
- Features are completely isolated (no cross-dependencies)
- All feature code lives within its feature folder
- Easy to add, remove, or modify features independently

### 2. **Atomic Design System**
- Shared components follow atomic design principles
- Reusable across all features and projects
- Consistent UI patterns and styling
- Type-safe component interfaces

### 3. **Backend Integration Layer**
- Centralized API client for external systems
- Multiple authentication strategies support
- Data transformation between app and backend formats
- Proper error handling and type safety

### 4. **Data Management Strategy**
- **TanStack Query** for client-side state management (recommended)
- Optimistic updates and intelligent caching
- Background refetching and error handling
- **Server Actions** as alternative pattern (serializable data only)
- Centralized query key management

## 📁 Universal Folder Structure

Use this exact structure in every project:

```
project-root/
├── app/                    # Next.js App Router pages
│   ├── (auth)/            # Route groups for authenticated pages
│   ├── dashboard/         # Dashboard pages
│   ├── {feature}/         # Feature-specific pages
│   └── globals.css        # Global styles
├── features/              # 🎯 FEATURE MODULES (Business Domains)
│   ├── auth/              # Authentication feature
│   ├── users/             # User management
│   ├── {domain}/          # Any business domain
│   └── ...
├── shared/               # 🔄 SHARED ACROSS FEATURES
│   ├── components/       # Reusable UI components
│   ├── providers/        # React context providers (QueryProvider)
│   ├── hooks/           # Shared React hooks & query keys
│   ├── utils/           # Utility functions
│   ├── types/           # Global TypeScript types
│   └── constants/       # App constants
├── lib/                 # 🔧 EXTERNAL INTEGRATIONS
│   ├── {backend}/       # Backend API client (ERPNext, Supabase, etc.)
│   ├── auth/           # Authentication logic
│   └── db/             # Database utilities (if needed)
├── components/         # 🧱 ATOMIC DESIGN COMPONENTS
│   ├── ui/             # shadcn/ui components
│   ├── atoms/          # Basic building blocks
│   ├── molecules/      # Component combinations
│   └── organisms/      # Complex components
└── __tests__/         # Global integration tests
```

## 🎯 Feature Module Template

Every feature must follow this exact structure:

```
features/{feature-name}/
├── components/          # Feature-specific UI
│   ├── {feature}-form.tsx
│   ├── {feature}-list.tsx
│   ├── {feature}-card.tsx
│   └── __tests__/
├── actions/            # Server Actions (Backend Integration)
│   ├── create-{feature}.ts
│   ├── get-{feature}s.ts
│   ├── update-{feature}.ts
│   ├── delete-{feature}.ts
│   └── __tests__/
├── hooks/              # TanStack Query hooks & feature hooks
│   ├── use-{feature}s.ts      # Query hooks for data fetching
│   ├── use-{feature}-form.ts  # Form-specific hooks
│   └── __tests__/
├── schemas/            # Zod validation schemas
│   ├── {feature}-schema.ts
│   └── __tests__/
├── types/              # TypeScript definitions
│   └── {feature}.types.ts
├── utils/              # Business logic & API utilities
│   ├── {feature}-api.ts
│   ├── {feature}-helpers.ts
│   └── __tests__/
└── __tests__/          # Feature integration tests
```

## 📝 Feature Creation Checklist

Use this checklist when creating any new feature:

### ✅ Step 1: Create Folder Structure
```bash
mkdir -p features/{feature-name}/{components,actions,hooks,schemas,types,utils,__tests__}
mkdir -p shared/{components,providers,hooks,utils,types,constants}
```

### ✅ Step 2: Define TypeScript Types
Create `features/{feature}/types/{feature}.types.ts`:

```typescript
// Client-side types (can include functions, classes)
export interface FeatureData {
  id: string
  name: string
  status: 'active' | 'inactive'
  createdAt: string
  updatedAt: string
  // ... other fields
}

// Server action input types (SERIALIZABLE ONLY)
export interface CreateFeatureInput {
  name: string
  // ... only primitive types, no functions/classes
}

export interface UpdateFeatureInput extends CreateFeatureInput {
  id: string
}

// Server action response types (SERIALIZABLE ONLY)
export interface FeatureActionResponse {
  success: boolean
  message: string
  data?: FeatureData
  errors?: Record<string, string[]>
}

export interface FeatureListResponse {
  success: boolean
  data: FeatureData[]
  total?: number
  message?: string
}
```

### ✅ Step 3: Create Validation Schema
Create `features/{feature}/schemas/{feature}-schema.ts`:

```typescript
import { z } from "zod"

export const featureSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email").optional(),
  status: z.enum(['active', 'inactive']).default('active'),
  // ... add your validation rules
})

export const updateFeatureSchema = featureSchema.extend({
  id: z.string().min(1, "ID is required"),
})

export type FeatureFormData = z.infer<typeof featureSchema>
export type UpdateFeatureFormData = z.infer<typeof updateFeatureSchema>
```

### ✅ Step 4: Build API Utilities
Create `features/{feature}/utils/{feature}-api.ts`:

```typescript
import { backendClient } from '@/lib/{backend}/client' // Your backend client
import type { CreateFeatureInput, FeatureData } from '../types/{feature}.types'

// Transform app data to backend format
export function transformToBackend(input: CreateFeatureInput) {
  return {
    // Map your app fields to backend fields
    backend_name: input.name,
    // ... field mappings
  }
}

// Transform backend data to app format
export function transformFromBackend(backendData: any): FeatureData {
  return {
    id: backendData.id || backendData.name,
    name: backendData.backend_name || backendData.name,
    // ... field mappings
    createdAt: backendData.creation || backendData.created_at,
    updatedAt: backendData.modified || backendData.updated_at,
  }
}

export class FeatureAPI {
  // Create
  static async create(data: CreateFeatureInput) {
    const backendData = transformToBackend(data)
    const response = await backendClient.create('FeatureDocType', backendData)
    return transformFromBackend(response)
  }

  // Read
  static async getAll() {
    const response = await backendClient.getAll('FeatureDocType')
    return response.data.map(transformFromBackend)
  }

  static async getById(id: string) {
    const response = await backendClient.getById('FeatureDocType', id)
    return transformFromBackend(response)
  }

  // Update
  static async update(id: string, data: CreateFeatureInput) {
    const backendData = transformToBackend(data)
    const response = await backendClient.update('FeatureDocType', id, backendData)
    return transformFromBackend(response)
  }

  // Delete
  static async delete(id: string) {
    await backendClient.delete('FeatureDocType', id)
    return { success: true }
  }
}
```

### ✅ Step 5: Create TanStack Query Hooks
Create `features/{feature}/hooks/use-{feature}s.ts`:

```typescript
"use client"

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useToast } from '@/hooks/use-toast'
import { queryKeys } from '@/shared/hooks/query-keys'
import { FeatureAPI } from '../utils/{feature}-api'
import type { FeatureData, CreateFeatureInput } from '../types/{feature}.types'

// Query hook for getting all features
export function useFeatures(filters?: Record<string, any>) {
  return useQuery({
    queryKey: queryKeys.features.list(filters || {}),
    queryFn: () => FeatureAPI.getAll(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

// Query hook for getting a single feature
export function useFeature(id: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.features.detail(id),
    queryFn: () => FeatureAPI.getById(id),
    enabled: enabled && !!id,
    staleTime: 10 * 60 * 1000, // 10 minutes
  })
}

// Mutation hook for creating features
export function useCreateFeature() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: (data: CreateFeatureInput) => FeatureAPI.create(data),
    onSuccess: (newFeature) => {
      // Invalidate and refetch features list
      queryClient.invalidateQueries({ queryKey: queryKeys.features.lists() })

      // Optimistically add the new feature
      queryClient.setQueryData<FeatureData[]>(
        queryKeys.features.list({}),
        (oldFeatures) => {
          if (!oldFeatures) return [newFeature]
          return [newFeature, ...oldFeatures]
        }
      )

      toast({
        title: 'Success',
        description: 'Feature created successfully',
      })
    },
    onError: (error) => {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to create feature',
      })
    },
  })
}

// Add update and delete mutation hooks...
```

### ✅ Step 6: Create Query Keys
Add to `shared/hooks/query-keys.ts`:

```typescript
export const queryKeys = {
  // ... existing keys
  features: {
    all: ['features'] as const,
    lists: () => [...queryKeys.features.all, 'list'] as const,
    list: (filters: Record<string, any>) => [...queryKeys.features.lists(), { filters }] as const,
    details: () => [...queryKeys.features.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.features.details(), id] as const,
  },
}
```

### ✅ Step 7: Create Server Actions (Alternative Pattern)
Create `features/{feature}/actions/create-{feature}.ts`:

```typescript
'use server'

import { revalidatePath } from 'next/cache'
import { featureSchema } from '../schemas/{feature}-schema'
import { FeatureAPI } from '../utils/{feature}-api'
import type { FeatureActionResponse } from '../types/{feature}.types'

export async function createFeatureAction(
  prevState: FeatureActionResponse | null,
  formData: FormData
): Promise<FeatureActionResponse> {
  // Extract ONLY serializable data from FormData
  const rawData = {
    name: formData.get('name') as string,
    email: formData.get('email') as string,
    // ... only primitive types
  }

  // Validate
  const validatedFields = featureSchema.safeParse(rawData)
  if (!validatedFields.success) {
    return {
      success: false,
      message: 'Please fix the errors below',
      errors: validatedFields.error.flatten().fieldErrors,
    }
  }

  try {
    // Create via API
    const feature = await FeatureAPI.create(validatedFields.data)

    // Revalidate cache
    revalidatePath('/{feature}s')

    return {
      success: true,
      message: 'Feature created successfully',
      data: feature,
    }
  } catch (error) {
    console.error('Failed to create feature:', error)
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Failed to create feature',
      errors: { general: ['Something went wrong. Please try again.'] },
    }
  }
}
```

### ✅ Step 8: Build UI Components with TanStack Query
Create `features/{feature}/components/{feature}-form.tsx`:

```typescript
"use client"

import { useCreateFeature } from "../hooks/use-{feature}s"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { featureSchema, type FeatureFormData } from "../schemas/{feature}-schema"
import { InputField } from "@/shared/components/forms/input-field"
import { Form } from "@/components/ui/form"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

interface FeatureFormProps {
  onSuccess?: () => void
}

export function FeatureForm({ onSuccess }: FeatureFormProps) {
  const createFeature = useCreateFeature()

  const form = useForm<FeatureFormData>({
    resolver: zodResolver(featureSchema),
    defaultValues: {
      name: "",
      email: "",
    },
  })

  const handleSubmit = async (data: FeatureFormData) => {
    try {
      await createFeature.mutateAsync(data)
      form.reset()
      onSuccess?.()
    } catch (error) {
      // Error handling is done in the mutation hook
      console.error("Form submission error:", error)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create Feature</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <InputField
              control={form.control}
              name="name"
              label="Name"
              required
            />

            <InputField
              control={form.control}
              name="email"
              label="Email"
              type="email"
            />

            <Button
              type="submit"
              className="w-full"
              disabled={createFeature.isPending}
            >
              {createFeature.isPending ? "Creating..." : "Create Feature"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
```

### ✅ Step 9: Setup Query Provider
Add to your app layout or page:

```typescript
import { QueryProvider } from '@/shared/providers/query-provider'

export default function Layout({ children }) {
  return (
    <QueryProvider>
      {children}
    </QueryProvider>
  )
}
```

### ✅ Step 10: Write Tests
Create `features/{feature}/__tests__/{feature}-hooks.test.ts`:

```typescript
import { renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useFeatures, useCreateFeature } from '../hooks/use-{feature}s'

// Test wrapper with QueryClient
function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  return ({ children }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
}

describe('useFeatures', () => {
  it('should fetch features', async () => {
    const { result } = renderHook(() => useFeatures(), {
      wrapper: createWrapper(),
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(result.current.data).toBeDefined()
  })
})
```

Create `features/{feature}/__tests__/{feature}-api.test.ts`:

```typescript
import { describe, it, expect, vi } from 'vitest'
import { FeatureAPI, transformToBackend } from '../utils/{feature}-api'

vi.mock('@/lib/{backend}/client')

describe('FeatureAPI', () => {
  it('should transform data correctly', () => {
    const input = { name: 'Test' }
    const result = transformToBackend(input)
    expect(result.backend_name).toBe('Test')
  })

  it('should create feature', async () => {
    // Mock and test API calls
  })
})
```

## 🔧 Shared Components Library

Create these reusable components once, use everywhere:

### Essential Shared Components

1. **AsyncForm** (`shared/components/forms/async-form.tsx`)
   - Handles server actions
   - Form state management
   - Error display
   - Loading states

2. **InputField** (`shared/components/forms/input-field.tsx`)
   - Wrapper for input with validation
   - Consistent styling
   - Error handling

3. **DataTable** (`shared/components/data-display/data-table.tsx`)
   - Reusable table component
   - Sorting, filtering, pagination
   - Actions column

4. **PageHeader** (`shared/components/layout/page-header.tsx`)
   - Consistent page headers
   - Breadcrumbs
   - Action buttons

### Component Usage Pattern

```typescript
// Always import from shared
import { AsyncForm } from '@/shared/components/forms/async-form'
import { InputField } from '@/shared/components/forms/input-field'
import { DataTable } from '@/shared/components/data-display/data-table'

// Use consistently across all features
<AsyncForm action={featureAction}>
  <InputField name="name" label="Name" required />
</AsyncForm>
```

## 🔐 Backend Integration Template

### Create Backend Client Structure

```
lib/{backend-name}/
├── client.ts              # Main client
├── config.ts              # Configuration
├── auth/
│   └── auth-strategy.ts   # Authentication
├── types/
│   ├── auth.types.ts
│   └── api.types.ts
└── utils/
```

### Universal Backend Client Pattern

```typescript
// lib/{backend}/client.ts
export class BackendClient {
  async create(doctype: string, data: any) {
    // Implementation specific to your backend
  }

  async getAll(doctype: string, params?: any) {
    // Implementation
  }

  async getById(doctype: string, id: string) {
    // Implementation
  }

  async update(doctype: string, id: string, data: any) {
    // Implementation
  }

  async delete(doctype: string, id: string) {
    // Implementation
  }
}

export const backendClient = new BackendClient(/* config */)
```

## 📋 Environment Configuration Template

```bash
# Backend Configuration
BACKEND_URL=https://your-backend.com
BACKEND_API_KEY=your_api_key
BACKEND_API_SECRET=your_api_secret

# Authentication
NEXTAUTH_SECRET=your_secret
NEXTAUTH_URL=http://localhost:3000

# Database (if needed)
DATABASE_URL=your_database_url

# Environment
NODE_ENV=development
```

## 🧪 Testing Strategy

### Test Structure
```
{feature}/__tests__/
├── {feature}-api.test.ts      # Unit tests for API utils
├── {feature}-schema.test.ts   # Schema validation tests
├── {feature}-helpers.test.ts  # Business logic tests
└── {feature}-flow.test.ts     # Integration tests
```

### Universal Test Patterns

```typescript
// Schema tests
describe('featureSchema', () => {
  it('should validate valid data', () => {
    const result = featureSchema.safeParse(validData)
    expect(result.success).toBe(true)
  })
})

// API tests
describe('FeatureAPI', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should create feature', async () => {
    // Mock backend
    // Test API call
    // Assert result
  })
})
```

## 🚀 Implementation Steps for New Project

1. **Setup Base Structure**
   ```bash
   mkdir -p {app,features,shared,lib,components,__tests__}
   mkdir -p shared/{components,providers,hooks,utils,types,constants}
   mkdir -p components/{ui,atoms,molecules,organisms}
   ```

2. **Install Dependencies**
   ```bash
   npm install zod react-hook-form @hookform/resolvers
   npm install @tanstack/react-query @tanstack/react-query-devtools
   npm install -D vitest @testing-library/react jsdom
   ```

3. **Setup TanStack Query**
   - Create `shared/providers/query-provider.tsx`
   - Create `shared/hooks/query-keys.ts`
   - Add QueryProvider to your app

4. **Setup Backend Client**
   - Create `lib/{backend}/` structure
   - Implement client based on your backend
   - Add authentication strategies

5. **Create First Feature**
   - Follow the 10-step checklist above
   - Use as template for other features

6. **Build Shared Components**
   - Start with form components
   - Add data display components
   - Create layout components

7. **Setup Testing**
   - Configure Vitest with TanStack Query
   - Add test utilities and wrappers
   - Create mock patterns

## 📏 Code Standards

### File Naming
- Features: `kebab-case` (`user-management`)
- Components: `PascalCase` (`UserForm.tsx`)
- Files: `kebab-case` (`user-api.ts`)
- Types: `PascalCase` (`UserData`)

### Import Organization
```typescript
// 1. External libraries
import React from 'react'
import { z } from 'zod'

// 2. Internal utilities/types
import { backendClient } from '@/lib/backend/client'
import type { UserData } from '../types/user.types'

// 3. Components
import { AsyncForm } from '@/shared/components/forms/async-form'
```

### Error Handling
```typescript
try {
  const result = await api.call()
  return { success: true, data: result }
} catch (error) {
  console.error('Operation failed:', error)
  return {
    success: false,
    message: error instanceof Error ? error.message : 'Operation failed'
  }
}
```

## 🎯 Benefits of This Architecture

✅ **Consistency**: Same patterns across all projects
✅ **Scalability**: Easy to add new features with TanStack Query
✅ **Performance**: Intelligent caching and background refetching
✅ **User Experience**: Optimistic updates and loading states
✅ **Maintainability**: Clear separation of concerns
✅ **Testability**: Isolated, testable components with query mocking
✅ **Team Collaboration**: Clear guidelines for everyone
✅ **Reusability**: Shared components and hooks work everywhere
✅ **Type Safety**: Full TypeScript coverage
✅ **Backend Agnostic**: Works with any backend system
✅ **Developer Experience**: DevTools and debugging support

## 📚 Reference Implementation

Use the `features/contact/` folder in this project as your reference implementation. It demonstrates all patterns and can be copied as a starting template for new features.

---

**Remember**: This architecture is designed to be copied and adapted to any project. The patterns remain the same regardless of your backend system (ERPNext, Supabase, Firebase, custom API, etc.).