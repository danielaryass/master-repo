# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Next.js 14 project using the App Router architecture, created with `create-next-app`. The project uses TypeScript, Tailwind CSS for styling, and ESLint for code quality.

## Development Commands

- `npm run dev` - Start the development server on http://localhost:3000
- `npm run build` - Build the application for production
- `npm run start` - Start the production server
- `npm run lint` - Run ESLint to check code quality
- `npm test` - Run unit tests with Vitest
- `npm run test:watch` - Run tests in watch mode
- `npm run test:coverage` - Run tests with coverage report

## Architecture

### Framework & Routing
- **Next.js 14** with App Router (not Pages Router)
- Routes are defined by the folder structure in the `app/` directory
- Main page is `app/page.tsx`
- Layout is defined in `app/layout.tsx`

### Backend Integration
- **ERPNext** as primary backend system
- Multi-authentication support (Token, Session/SID, Custom)
- Server Actions for data mutations (serializable data only)
- Custom server scripts integration

### Data Management
- **TanStack Query** for client-side state management
- Optimistic updates and background refetching
- Intelligent caching with automatic invalidation
- Loading states and error handling
- **Server Actions** as alternative pattern for mutations

### Styling
- **Tailwind CSS** for styling with custom CSS variables for theming
- **shadcn/ui** component library with 47+ pre-built components
- Global styles in `app/globals.css`
- Custom fonts: Geist Sans and Geist Mono (loaded locally from `app/fonts/`)
- Dark mode support via CSS variables (`--background`, `--foreground`)

### Feature-Based Architecture
- **Domain-driven design** with isolated features
- **Atomic Design** methodology for UI components
- **Server Actions** for ERPNext integration
- **Type-safe** API layer with proper error handling

## Folder Structure

### Root Structure
```
project-root/
├── app/                    # Next.js App Router pages
├── features/              # Feature modules (domain-driven)
├── shared/               # Reusable components & utilities
├── lib/                 # External integrations & core utilities
├── components/          # Legacy atomic design components
└── __tests__/          # Global/integration tests
```

### Feature Module Structure
Each feature follows this exact pattern:
```
features/{feature-name}/
├── components/          # Feature-specific UI components
│   ├── {feature}-form.tsx
│   ├── {feature}-list.tsx
│   └── __tests__/
├── actions/            # Server Actions (ERPNext integration)
│   ├── create-{feature}.ts
│   ├── get-{feature}s.ts
│   ├── update-{feature}.ts
│   └── __tests__/
├── hooks/              # TanStack Query hooks & feature hooks
│   ├── use-{feature}s.ts      # Query hooks for data fetching
│   ├── use-{feature}-form.ts  # Form-specific hooks
│   └── __tests__/
├── schemas/            # Zod validation schemas
│   ├── {feature}-schema.ts
│   └── __tests__/
├── types/              # TypeScript type definitions
│   └── {feature}.types.ts
├── utils/              # Business logic & API utilities
│   ├── {feature}-api.ts       # API calls & data transformation
│   ├── {feature}-helpers.ts   # Business logic utilities
│   └── __tests__/
└── __tests__/          # Feature integration tests
```

### Shared Components Structure
```
shared/
├── components/
│   ├── forms/             # Reusable form components
│   │   ├── async-form.tsx    # Server action form wrapper
│   │   ├── form-field.tsx    # Generic form field
│   │   └── __tests__/
│   ├── layout/            # Layout components
│   ├── data-display/      # Tables, cards, lists
│   └── feedback/          # Toasts, alerts, dialogs
├── providers/             # React context providers
│   └── query-provider.tsx   # TanStack Query provider
├── hooks/                 # Shared React hooks & query keys
│   ├── query-keys.ts        # Centralized query key factory
│   └── use-*.ts            # Shared custom hooks
├── utils/                 # Utility functions
├── types/                 # Global TypeScript types
└── constants/             # App constants
```

### ERPNext Integration Structure
```
lib/erpnext/
├── client.ts              # Main ERPNext client
├── config.ts              # Configuration & endpoints
├── auth/
│   └── auth-strategy.ts   # Authentication strategies
├── types/
│   ├── auth.types.ts      # Authentication types
│   └── api.types.ts       # ERPNext API types
├── endpoints/
│   ├── standard/          # Standard ERPNext APIs
│   └── custom/            # Custom server scripts
└── utils/                 # Client utilities
```

## Feature Development Guidelines

### Creating a New Feature

Follow this step-by-step process to create a new feature:

1. **Create Feature Folder Structure**
   ```bash
   mkdir -p features/{feature-name}/{components,actions,hooks,schemas,types,utils,__tests__}
   ```

2. **Define Types** (`features/{feature}/types/{feature}.types.ts`)
   ```typescript
   // Client-side types (can include functions, classes)
   export interface FeatureData {
     id: string
     name: string
     // ... other fields
   }

   // Server action input types (serializable only)
   export interface CreateFeatureInput {
     name: string
     // ... only serializable data
   }

   // Server action response types (serializable only)
   export interface FeatureActionResponse {
     success: boolean
     message: string
     data?: FeatureData
     errors?: Record<string, string[]>
   }
   ```

3. **Create Zod Schema** (`features/{feature}/schemas/{feature}-schema.ts`)
   ```typescript
   import { z } from "zod"

   export const featureSchema = z.object({
     name: z.string().min(2, "Name must be at least 2 characters"),
     // ... validation rules
   })

   export type FeatureFormData = z.infer<typeof featureSchema>
   ```

4. **Build API Utilities** (`features/{feature}/utils/{feature}-api.ts`)
   ```typescript
   import { erpnextTokenClient } from '@/lib/erpnext/client'

   export class FeatureAPI {
     static async create(data: CreateFeatureInput) {
       return erpnextTokenClient.createResource('DocType', data)
     }
     // ... other API methods
   }
   ```

5. **Create Server Actions** (`features/{feature}/actions/create-{feature}.ts`)
   ```typescript
   'use server'

   export async function createFeatureAction(
     prevState: any,
     formData: FormData
   ): Promise<FeatureActionResponse> {
     // Only use serializable data
     const rawData = {
       name: formData.get('name') as string,
     }
     // ... validation and API calls
   }
   ```

6. **Build UI Components** (`features/{feature}/components/{feature}-form.tsx`)
   ```typescript
   import { AsyncForm } from '@/shared/components/forms/async-form'
   import { createFeatureAction } from '../actions/create-{feature}'
   ```

7. **Write Tests** (`features/{feature}/__tests__/`)
   - Unit tests for utils and schemas
   - Integration tests for the feature flow

### ERPNext Integration Guidelines

#### Authentication Methods

1. **Token Authentication** (Server-to-server)
   ```typescript
   import { erpnextTokenClient } from '@/lib/erpnext/client'
   const result = await erpnextTokenClient.createResource('Contact', data)
   ```

2. **Session Authentication** (User requests with SID cookies)
   ```typescript
   import { createSessionClient } from '@/lib/erpnext/client'
   import { cookies } from 'next/headers'

   const cookieStore = cookies()
   const sidCookie = cookieStore.get('sid')?.value
   const client = createSessionClient(`sid=${sidCookie}`)
   ```

3. **Custom Server Scripts**
   ```typescript
   await erpnextTokenClient.executeCustomScript('custom.module.script_name', data)
   ```

#### ERPNext API Patterns

1. **Standard Resource API**
   ```typescript
   // Create
   await client.createResource('Contact', contactData)

   // Read
   await client.getResource('Contact', 'CONT-001')

   // Update
   await client.updateResource('Contact', 'CONT-001', updateData)

   // Delete
   await client.deleteResource('Contact', 'CONT-001')
   ```

2. **Custom Scripts** (when you need special business logic)
   ```typescript
   await client.executeCustomScript('custom.contact.create_with_validation', data)
   ```

3. **Data Transformation**
   ```typescript
   // Always transform between app format and ERPNext format
   function transformToERPNext(appData) {
     return {
       first_name: appData.firstName,
       email_id: appData.email,
       // ERPNext field names
     }
   }
   ```

### Server Actions Best Practices

#### ✅ DO - Server Actions Compliance
```typescript
// ✅ Use FormData (serializable)
export async function createAction(prevState: any, formData: FormData)

// ✅ Return serializable objects
return { success: true, message: "Created", data: plainObject }
```

#### ❌ DON'T - Server Actions Violations
```typescript
// ❌ Don't pass objects with methods
export async function createAction(model: ClassInstance)

// ❌ Don't return functions or classes
return { success: true, handler: () => {} }
```

### Testing Guidelines

1. **Unit Tests**: Test individual functions and schemas
   ```typescript
   describe('FeatureAPI', () => {
     it('should transform data correctly', () => {
       // Test transformation functions
     })
   })
   ```

2. **Integration Tests**: Test feature workflows
   ```typescript
   describe('Feature Integration', () => {
     it('should create feature end-to-end', () => {
       // Test full feature flow
     })
   })
   ```

3. **Mock ERPNext**: Always mock external API calls
   ```typescript
   vi.mock('@/lib/erpnext/client', () => ({
     erpnextTokenClient: {
       createResource: vi.fn(),
     }
   }))
   ```

### Environment Configuration

Required environment variables in `.env.local`:
```bash
# ERPNext Configuration
ERPNEXT_URL=https://your-erpnext-site.com
ERPNEXT_API_KEY=your_api_key_here
ERPNEXT_API_SECRET=your_api_secret_here
ERPNEXT_CUSTOM_TOKEN=your_custom_token_here
```

### Data Flow Patterns

#### TanStack Query Pattern (Recommended)
```typescript
// 1. Query Hook
export function useContacts() {
  return useQuery({
    queryKey: queryKeys.contacts.list({}),
    queryFn: () => ContactAPI.getAll(),
  })
}

// 2. Mutation Hook
export function useCreateContact() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data) => ContactAPI.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.contacts.lists() })
    },
  })
}

// 3. Component Usage
function ContactForm() {
  const createContact = useCreateContact()
  const handleSubmit = (data) => createContact.mutate(data)
  // ...
}
```

#### Server Actions Pattern (Alternative)
```typescript
// 1. Server Action
'use server'
export async function createContactAction(prevState: any, formData: FormData) {
  // Only serializable data
  const data = { name: formData.get('name') as string }
  // ...
}

// 2. Component Usage
function ContactForm() {
  return (
    <AsyncForm action={createContactAction}>
      {/* form fields */}
    </AsyncForm>
  )
}
```

### Development Notes

- **TanStack Query** is the recommended pattern for data fetching and mutations
- **Server Actions** are available as an alternative for simpler use cases
- Uses the App Router pattern - create new routes by adding folders with `page.tsx` files in the `app/` directory
- Components should follow React Server Components patterns by default
- Server Actions must use serializable data only (no functions, classes, or methods)
- All ERPNext integration goes through the centralized client in `lib/erpnext/`
- Features are completely isolated - no cross-feature dependencies
- Query keys should be centralized in `shared/hooks/query-keys.ts`
- Test coverage should be maintained for all business logic
- Use the contact feature (`features/contact/`) as the reference implementation