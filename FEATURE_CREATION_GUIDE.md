# Feature Creation Guide

This guide provides step-by-step instructions for creating new features using our feature-based architecture with TanStack Query and ERPNext integration.

## 📋 Prerequisites

Before creating a new feature, ensure you have:
- ✅ Project setup with the architecture from `ARCHITECTURE_GUIDE.md`
- ✅ TanStack Query provider configured
- ✅ ERPNext client setup in `lib/erpnext/`
- ✅ Shared components in `shared/components/`
- ✅ Query keys factory in `shared/hooks/query-keys.ts`

## 🎯 Feature Planning Checklist

Before coding, plan your feature:

### 📝 **Step 1: Define Your Feature**
Answer these questions:
- **What is the feature name?** (e.g., `products`, `invoices`, `projects`)
- **What ERPNext DocType does it map to?** (e.g., `Item`, `Sales Invoice`, `Project`)
- **What are the main actions?** (Create, Read, Update, Delete, List)
- **What are the required fields?** (name, description, price, etc.)
- **What are the validation rules?** (min/max length, email format, etc.)
- **Do you need custom ERPNext scripts?** (Yes/No)

### 📋 **Example Feature Plan: Products**
```
Feature Name: products
ERPNext DocType: Item
Main Actions: Create, Read, Update, Delete, List, Search
Required Fields:
  - item_name (string, required, 2-100 chars)
  - item_code (string, required, unique)
  - item_group (string, required)
  - description (string, optional, max 500 chars)
  - standard_rate (number, optional, min 0)
  - is_stock_item (boolean, default true)
Custom Scripts: No (using standard Item API)
```

## 🚀 Step-by-Step Implementation

### **Step 1: Create Folder Structure**

```bash
# Replace {feature-name} with your actual feature name (e.g., products)
mkdir -p features/{feature-name}/{components,actions,hooks,schemas,types,utils,__tests__}
```

**Example for Products feature:**
```bash
mkdir -p features/products/{components,actions,hooks,schemas,types,utils,__tests__}
```

### **Step 2: Define TypeScript Types**

Create `features/{feature-name}/types/{feature-name}.types.ts`:

**Template:**
```typescript
// Client-side types (can include functions, classes)
export interface {FeatureName}Data {
  id: string
  name: string
  // Add your specific fields here
  status: 'Active' | 'Inactive'
  createdAt: string
  updatedAt: string
}

// Server action input types (SERIALIZABLE ONLY)
export interface Create{FeatureName}Input {
  name: string
  // Add your input fields (only primitive types)
}

export interface Update{FeatureName}Input extends Create{FeatureName}Input {
  id: string
}

// Server action response types (SERIALIZABLE ONLY)
export interface {FeatureName}ActionResponse {
  success: boolean
  message: string
  data?: {FeatureName}Data
  errors?: Record<string, string[]>
}

export interface {FeatureName}ListResponse {
  success: boolean
  data: {FeatureName}Data[]
  total?: number
  message?: string
}
```

**Example for Products feature (`features/products/types/products.types.ts`):**
```typescript
// Client-side types
export interface ProductData {
  id: string
  itemName: string
  itemCode: string
  itemGroup: string
  description?: string
  standardRate?: number
  isStockItem: boolean
  status: 'Active' | 'Inactive'
  createdAt: string
  updatedAt: string
}

// Server action input types (SERIALIZABLE ONLY)
export interface CreateProductInput {
  itemName: string
  itemCode: string
  itemGroup: string
  description?: string
  standardRate?: number
  isStockItem?: boolean
}

export interface UpdateProductInput extends CreateProductInput {
  id: string
}

// Server action response types (SERIALIZABLE ONLY)
export interface ProductActionResponse {
  success: boolean
  message: string
  data?: ProductData
  errors?: Record<string, string[]>
}

export interface ProductListResponse {
  success: boolean
  data: ProductData[]
  total?: number
  message?: string
}
```

### **Step 3: Create Validation Schema**

Create `features/{feature-name}/schemas/{feature-name}-schema.ts`:

**Template:**
```typescript
import { z } from "zod"

export const {featureName}Schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  // Add your validation rules
})

export const update{FeatureName}Schema = {featureName}Schema.extend({
  id: z.string().min(1, "ID is required"),
})

export type {FeatureName}FormData = z.infer<typeof {featureName}Schema>
export type Update{FeatureName}FormData = z.infer<typeof update{FeatureName}Schema>
```

**Example for Products (`features/products/schemas/products-schema.ts`):**
```typescript
import { z } from "zod"

export const productSchema = z.object({
  itemName: z
    .string()
    .min(2, "Item name must be at least 2 characters")
    .max(100, "Item name must be less than 100 characters"),
  itemCode: z
    .string()
    .min(2, "Item code must be at least 2 characters")
    .max(50, "Item code must be less than 50 characters")
    .regex(/^[A-Z0-9-_]+$/, "Item code must contain only uppercase letters, numbers, hyphens, and underscores"),
  itemGroup: z
    .string()
    .min(2, "Item group is required"),
  description: z
    .string()
    .max(500, "Description must be less than 500 characters")
    .optional()
    .or(z.literal("")),
  standardRate: z
    .number()
    .min(0, "Rate must be positive")
    .optional(),
  isStockItem: z
    .boolean()
    .default(true),
})

export const updateProductSchema = productSchema.extend({
  id: z.string().min(1, "Product ID is required"),
})

export type ProductFormData = z.infer<typeof productSchema>
export type UpdateProductFormData = z.infer<typeof updateProductSchema>
```

### **Step 4: Build API Utilities**

Create `features/{feature-name}/utils/{feature-name}-api.ts`:

**Template:**
```typescript
import { erpnextTokenClient, createSessionClient } from '@/lib/erpnext/client'
import { erpnextConfig } from '@/lib/erpnext/config'
import type { ERPNext{FeatureName}, Create{FeatureName}Request } from '@/lib/erpnext/types/api.types'
import type { Create{FeatureName}Input, {FeatureName}Data } from '../types/{feature-name}.types'

// Transform app data to ERPNext format
export function transformToERPNext{FeatureName}(input: Create{FeatureName}Input): Create{FeatureName}Request {
  return {
    // Map your app fields to ERPNext field names
    erpnext_field: input.appField,
    // ...
  }
}

// Transform ERPNext data to app format
export function transformFromERPNext{FeatureName}(erpData: ERPNext{FeatureName}): {FeatureName}Data {
  return {
    id: erpData.name,
    appField: erpData.erpnext_field,
    // Map ERPNext fields to app fields
    createdAt: erpData.creation,
    updatedAt: erpData.modified,
  }
}

export class {FeatureName}API {
  // Create
  static async create(data: Create{FeatureName}Input) {
    const erpData = transformToERPNext{FeatureName}(data)
    const response = await erpnextTokenClient.createResource<ERPNext{FeatureName}>(
      erpnextConfig.doctypes.{featureName}, // Add to config
      erpData
    )
    return transformFromERPNext{FeatureName}(response)
  }

  // Read all
  static async getAll() {
    const response = await erpnextTokenClient.getResource<{ data: ERPNext{FeatureName}[] }>(
      erpnextConfig.doctypes.{featureName},
      undefined,
      {
        fields: '["name", "field1", "field2"]', // Specify fields
        limit_page_length: 20
      }
    )
    return response.data.map(transformFromERPNext{FeatureName})
  }

  // Read by ID
  static async getById(id: string) {
    const response = await erpnextTokenClient.getResource<ERPNext{FeatureName}>(
      erpnextConfig.doctypes.{featureName},
      id
    )
    return transformFromERPNext{FeatureName}(response)
  }

  // Update
  static async update(id: string, data: Create{FeatureName}Input) {
    const erpData = transformToERPNext{FeatureName}(data)
    const response = await erpnextTokenClient.updateResource<ERPNext{FeatureName}>(
      erpnextConfig.doctypes.{featureName},
      id,
      erpData
    )
    return transformFromERPNext{FeatureName}(response)
  }

  // Delete
  static async delete(id: string) {
    await erpnextTokenClient.deleteResource(
      erpnextConfig.doctypes.{featureName},
      id
    )
    return { success: true }
  }
}
```

**Example for Products (`features/products/utils/products-api.ts`):**
```typescript
import { erpnextTokenClient } from '@/lib/erpnext/client'
import { erpnextConfig } from '@/lib/erpnext/config'
import type { CreateProductInput, ProductData } from '../types/products.types'

// Define ERPNext Item interface (add to lib/erpnext/types/api.types.ts)
interface ERPNextItem {
  name: string
  item_name: string
  item_code: string
  item_group: string
  description?: string
  standard_rate?: number
  is_stock_item: boolean
  disabled: boolean
  creation: string
  modified: string
}

// Transform app data to ERPNext format
export function transformToERPNextProduct(input: CreateProductInput) {
  return {
    item_name: input.itemName,
    item_code: input.itemCode,
    item_group: input.itemGroup,
    description: input.description || '',
    standard_rate: input.standardRate || 0,
    is_stock_item: input.isStockItem ?? true,
    disabled: false,
  }
}

// Transform ERPNext data to app format
export function transformFromERPNextProduct(erpItem: ERPNextItem): ProductData {
  return {
    id: erpItem.name,
    itemName: erpItem.item_name,
    itemCode: erpItem.item_code,
    itemGroup: erpItem.item_group,
    description: erpItem.description || '',
    standardRate: erpItem.standard_rate || 0,
    isStockItem: erpItem.is_stock_item,
    status: erpItem.disabled ? 'Inactive' : 'Active',
    createdAt: erpItem.creation,
    updatedAt: erpItem.modified,
  }
}

export class ProductAPI {
  // Create
  static async create(data: CreateProductInput) {
    const erpData = transformToERPNextProduct(data)
    const response = await erpnextTokenClient.createResource<ERPNextItem>(
      'Item',
      erpData
    )
    return transformFromERPNextProduct(response)
  }

  // Read all
  static async getAll() {
    const response = await erpnextTokenClient.getResource<{ data: ERPNextItem[] }>(
      'Item',
      undefined,
      {
        fields: '["name", "item_name", "item_code", "item_group", "description", "standard_rate", "is_stock_item", "disabled"]',
        limit_page_length: 20
      }
    )
    return response.data.map(transformFromERPNextProduct)
  }

  // Read by ID
  static async getById(id: string) {
    const response = await erpnextTokenClient.getResource<ERPNextItem>('Item', id)
    return transformFromERPNextProduct(response)
  }

  // Update
  static async update(id: string, data: CreateProductInput) {
    const erpData = transformToERPNextProduct(data)
    const response = await erpnextTokenClient.updateResource<ERPNextItem>('Item', id, erpData)
    return transformFromERPNextProduct(response)
  }

  // Delete
  static async delete(id: string) {
    await erpnextTokenClient.updateResource('Item', id, { disabled: true })
    return { success: true }
  }
}
```

### **Step 5: Add to ERPNext Config**

Update `lib/erpnext/config.ts` to include your feature:

```typescript
// Add to doctypes section
doctypes: {
  // ... existing
  {featureName}: '{ERPNextDocType}',
},
```

**Example for Products:**
```typescript
// In lib/erpnext/config.ts
doctypes: {
  contact: 'Contact',
  user: 'User',
  item: 'Item', // Add this line
  // ...
},
```

### **Step 6: Create Query Keys**

Add to `shared/hooks/query-keys.ts`:

**Template:**
```typescript
export const queryKeys = {
  // ... existing keys
  {featureName}: {
    all: ['{featureName}'] as const,
    lists: () => [...queryKeys.{featureName}.all, 'list'] as const,
    list: (filters: Record<string, any>) => [...queryKeys.{featureName}.lists(), { filters }] as const,
    details: () => [...queryKeys.{featureName}.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.{featureName}.details(), id] as const,
  },
} as const
```

**Example for Products:**
```typescript
export const queryKeys = {
  // ... existing keys
  products: {
    all: ['products'] as const,
    lists: () => [...queryKeys.products.all, 'list'] as const,
    list: (filters: Record<string, any>) => [...queryKeys.products.lists(), { filters }] as const,
    details: () => [...queryKeys.products.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.products.details(), id] as const,
  },
} as const
```

### **Step 7: Create TanStack Query Hooks**

Create `features/{feature-name}/hooks/use-{feature-name}s.ts`:

**Template:**
```typescript
"use client"

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useToast } from '@/hooks/use-toast'
import { queryKeys } from '@/shared/hooks/query-keys'
import { {FeatureName}API } from '../utils/{feature-name}-api'
import type { {FeatureName}Data, Create{FeatureName}Input } from '../types/{feature-name}.types'

// Query hook for getting all features
export function use{FeatureName}s(filters?: Record<string, any>) {
  return useQuery({
    queryKey: queryKeys.{featureName}.list(filters || {}),
    queryFn: () => {FeatureName}API.getAll(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

// Query hook for getting a single feature
export function use{FeatureName}(id: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.{featureName}.detail(id),
    queryFn: () => {FeatureName}API.getById(id),
    enabled: enabled && !!id,
    staleTime: 10 * 60 * 1000, // 10 minutes
  })
}

// Mutation hook for creating features
export function useCreate{FeatureName}() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: (data: Create{FeatureName}Input) => {FeatureName}API.create(data),
    onSuccess: (new{FeatureName}) => {
      // Invalidate and refetch lists
      queryClient.invalidateQueries({ queryKey: queryKeys.{featureName}.lists() })

      // Optimistically add the new feature
      queryClient.setQueryData<{FeatureName}Data[]>(
        queryKeys.{featureName}.list({}),
        (old{FeatureName}s) => {
          if (!old{FeatureName}s) return [new{FeatureName}]
          return [new{FeatureName}, ...old{FeatureName}s]
        }
      )

      toast({
        title: 'Success',
        description: '{FeatureName} created successfully',
      })
    },
    onError: (error) => {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to create {featureName}',
      })
    },
  })
}

// Mutation hook for updating features
export function useUpdate{FeatureName}() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Create{FeatureName}Input }) =>
      {FeatureName}API.update(id, data),
    onSuccess: (updated{FeatureName}, { id }) => {
      // Update the specific feature in cache
      queryClient.setQueryData(queryKeys.{featureName}.detail(id), updated{FeatureName})

      // Update the feature in lists
      queryClient.setQueriesData<{FeatureName}Data[]>(
        { queryKey: queryKeys.{featureName}.lists() },
        (old{FeatureName}s) => {
          if (!old{FeatureName}s) return old{FeatureName}s
          return old{FeatureName}s.map(({featureName}) =>
            {featureName}.id === id ? updated{FeatureName} : {featureName}
          )
        }
      )

      toast({
        title: 'Success',
        description: '{FeatureName} updated successfully',
      })
    },
    onError: (error) => {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to update {featureName}',
      })
    },
  })
}

// Mutation hook for deleting features
export function useDelete{FeatureName}() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: (id: string) => {FeatureName}API.delete(id),
    onSuccess: (_, deletedId) => {
      // Remove from all lists
      queryClient.setQueriesData<{FeatureName}Data[]>(
        { queryKey: queryKeys.{featureName}.lists() },
        (old{FeatureName}s) => {
          if (!old{FeatureName}s) return old{FeatureName}s
          return old{FeatureName}s.filter(({featureName}) => {featureName}.id !== deletedId)
        }
      )

      // Remove the specific cache
      queryClient.removeQueries({ queryKey: queryKeys.{featureName}.detail(deletedId) })

      toast({
        title: 'Success',
        description: '{FeatureName} deleted successfully',
      })
    },
    onError: (error) => {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to delete {featureName}',
      })
    },
  })
}
```

**Example for Products (`features/products/hooks/use-products.ts`):**
```typescript
"use client"

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useToast } from '@/hooks/use-toast'
import { queryKeys } from '@/shared/hooks/query-keys'
import { ProductAPI } from '../utils/products-api'
import type { ProductData, CreateProductInput } from '../types/products.types'

// Query hook for getting all products
export function useProducts(filters?: Record<string, any>) {
  return useQuery({
    queryKey: queryKeys.products.list(filters || {}),
    queryFn: () => ProductAPI.getAll(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

// Query hook for getting a single product
export function useProduct(id: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.products.detail(id),
    queryFn: () => ProductAPI.getById(id),
    enabled: enabled && !!id,
    staleTime: 10 * 60 * 1000, // 10 minutes
  })
}

// Mutation hook for creating products
export function useCreateProduct() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: (data: CreateProductInput) => ProductAPI.create(data),
    onSuccess: (newProduct) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.products.lists() })

      queryClient.setQueryData<ProductData[]>(
        queryKeys.products.list({}),
        (oldProducts) => {
          if (!oldProducts) return [newProduct]
          return [newProduct, ...oldProducts]
        }
      )

      toast({
        title: 'Success',
        description: 'Product created successfully',
      })
    },
    onError: (error) => {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to create product',
      })
    },
  })
}

// Add other mutation hooks (update, delete) following the same pattern...
```

### **Step 8: Build UI Components**

Create `features/{feature-name}/components/{feature-name}-form.tsx`:

**Template:**
```typescript
"use client"

import { useCreate{FeatureName} } from "../hooks/use-{feature-name}s"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { {featureName}Schema, type {FeatureName}FormData } from "../schemas/{feature-name}-schema"
import { InputField } from "@/components/molecules/input-field"
import { FormSection } from "@/components/molecules/form-section"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Form } from "@/components/ui/form"

interface {FeatureName}FormProps {
  onSuccess?: () => void
}

export function {FeatureName}Form({ onSuccess }: {FeatureName}FormProps) {
  const create{FeatureName} = useCreate{FeatureName}()

  const form = useForm<{FeatureName}FormData>({
    resolver: zodResolver({featureName}Schema),
    defaultValues: {
      // Set your default values
    },
  })

  const handleSubmit = async (data: {FeatureName}FormData) => {
    try {
      await create{FeatureName}.mutateAsync(data)
      form.reset()
      onSuccess?.()
    } catch (error) {
      console.error("Form submission error:", error)
    }
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Create {FeatureName}</CardTitle>
        <CardDescription>
          Add a new {featureName} to your system
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            <FormSection
              title="Basic Information"
              description="Enter the basic details"
            >
              {/* Add your form fields here */}
              <InputField
                control={form.control}
                name="name"
                label="Name"
                required
              />
              {/* Add more fields as needed */}
            </FormSection>

            <Button
              type="submit"
              className="w-full"
              disabled={create{FeatureName}.isPending}
            >
              {create{FeatureName}.isPending ? "Creating..." : "Create {FeatureName}"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
```

**Example for Products (`features/products/components/product-form.tsx`):**
```typescript
"use client"

import { useCreateProduct } from "../hooks/use-products"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { productSchema, type ProductFormData } from "../schemas/products-schema"
import { InputField } from "@/components/molecules/input-field"
import { FormSection } from "@/components/molecules/form-section"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Form } from "@/components/ui/form"
import { Checkbox } from "@/components/ui/checkbox"

interface ProductFormProps {
  onSuccess?: () => void
}

export function ProductForm({ onSuccess }: ProductFormProps) {
  const createProduct = useCreateProduct()

  const form = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      itemName: "",
      itemCode: "",
      itemGroup: "",
      description: "",
      standardRate: 0,
      isStockItem: true,
    },
  })

  const handleSubmit = async (data: ProductFormData) => {
    try {
      await createProduct.mutateAsync(data)
      form.reset()
      onSuccess?.()
    } catch (error) {
      console.error("Form submission error:", error)
    }
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Create Product</CardTitle>
        <CardDescription>
          Add a new product to your inventory
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            <FormSection
              title="Basic Information"
              description="Enter the product details"
            >
              <InputField
                control={form.control}
                name="itemName"
                label="Item Name"
                placeholder="Product Name"
                required
              />

              <InputField
                control={form.control}
                name="itemCode"
                label="Item Code"
                placeholder="PROD-001"
                description="Unique identifier for the product"
                required
              />

              <InputField
                control={form.control}
                name="itemGroup"
                label="Item Group"
                placeholder="Products"
                required
              />

              <InputField
                control={form.control}
                name="description"
                label="Description"
                placeholder="Product description..."
              />

              <InputField
                control={form.control}
                name="standardRate"
                label="Standard Rate"
                type="number"
                placeholder="0.00"
              />

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="isStockItem"
                  checked={form.watch("isStockItem")}
                  onCheckedChange={(checked) =>
                    form.setValue("isStockItem", checked as boolean)
                  }
                />
                <label htmlFor="isStockItem" className="text-sm font-medium">
                  Is Stock Item
                </label>
              </div>
            </FormSection>

            <Button
              type="submit"
              className="w-full"
              disabled={createProduct.isPending}
            >
              {createProduct.isPending ? "Creating..." : "Create Product"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
```

### **Step 9: Create List Component**

Create `features/{feature-name}/components/{feature-name}-list.tsx`:

**Template:**
```typescript
"use client"

import { useState } from 'react'
import { use{FeatureName}s, useDelete{FeatureName} } from '../hooks/use-{feature-name}s'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { AlertCircle, Trash2, Edit, Search } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'

interface {FeatureName}ListProps {
  onEdit{FeatureName}?: ({featureName}Id: string) => void
}

export function {FeatureName}List({ onEdit{FeatureName} }: {FeatureName}ListProps) {
  const [searchTerm, setSearchTerm] = useState('')

  const {
    data: {featureName}s,
    isLoading,
    error,
    refetch,
  } = use{FeatureName}s({ search: searchTerm })

  const delete{FeatureName} = useDelete{FeatureName}()

  // Filter based on search term
  const filtered{FeatureName}s = {featureName}s?.filter(({featureName}) =>
    {featureName}.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleDelete = async ({featureName}Id: string) => {
    if (window.confirm('Are you sure you want to delete this {featureName}?')) {
      delete{FeatureName}.mutate({featureName}Id)
    }
  }

  if (error) {
    return (
      <Card>
        <CardContent className="pt-6">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Failed to load {featureName}s. {error instanceof Error ? error.message : 'Unknown error'}
              <Button variant="outline" size="sm" onClick={() => refetch()} className="ml-2">
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>{FeatureName}s ({filtered{FeatureName}s?.length || 0})</span>
          <div className="relative w-64">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search {featureName}s..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8"
            />
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center space-x-4 p-4 border rounded-lg">
                <Skeleton className="h-12 w-12 rounded-full" />
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-4 w-[250px]" />
                  <Skeleton className="h-4 w-[200px]" />
                </div>
                <Skeleton className="h-9 w-20" />
              </div>
            ))}
          </div>
        ) : filtered{FeatureName}s?.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">
              {searchTerm ? 'No {featureName}s found matching your search.' : 'No {featureName}s found. Create your first {featureName}!'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered{FeatureName}s?.map(({featureName}) => (
              <div
                key={{featureName}.id}
                className="p-4 border rounded-lg hover:bg-accent/50 transition-colors"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold">{featureName}.name</h3>
                      <Badge variant={{featureName}.status === 'Active' ? 'default' : 'secondary'}>
                        {featureName}.status
                      </Badge>
                    </div>
                    {/* Add more fields to display */}
                  </div>

                  <div className="flex items-center gap-2">
                    {onEdit{FeatureName} && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onEdit{FeatureName}({featureName}.id)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                    )}

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete({featureName}.id)}
                      disabled={delete{FeatureName}.isPending}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
```

### **Step 10: Create Page**

Create `app/{feature-name}s/page.tsx`:

**Template:**
```typescript
import { {FeatureName}Form } from "@/features/{feature-name}/components/{feature-name}-form"
import { {FeatureName}List } from "@/features/{feature-name}/components/{feature-name}-list"
import { QueryProvider } from "@/shared/providers/query-provider"
import { Toaster } from "@/components/ui/toaster"

export default function {FeatureName}sPage() {
  return (
    <QueryProvider>
      <div className="container mx-auto py-10 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10">
            <h1 className="text-4xl font-bold tracking-tight mb-4">
              {FeatureName} Management
            </h1>
            <p className="text-xl text-muted-foreground">
              Manage your {featureName}s with ERPNext integration
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
              <{FeatureName}Form />
            </div>

            <div>
              <{FeatureName}List />
            </div>
          </div>

          <Toaster />
        </div>
      </div>
    </QueryProvider>
  )
}
```

**Example for Products (`app/products/page.tsx`):**
```typescript
import { ProductForm } from "@/features/products/components/product-form"
import { ProductList } from "@/features/products/components/product-list"
import { QueryProvider } from "@/shared/providers/query-provider"
import { Toaster } from "@/components/ui/toaster"

export default function ProductsPage() {
  return (
    <QueryProvider>
      <div className="container mx-auto py-10 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10">
            <h1 className="text-4xl font-bold tracking-tight mb-4">
              Product Management
            </h1>
            <p className="text-xl text-muted-foreground">
              Manage your products with ERPNext integration
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
              <ProductForm />
            </div>

            <div>
              <ProductList />
            </div>
          </div>

          <Toaster />
        </div>
      </div>
    </QueryProvider>
  )
}
```

### **Step 11: Write Tests**

Create basic tests for your feature:

**API Tests (`features/{feature-name}/__tests__/{feature-name}-api.test.ts`):**
```typescript
import { describe, it, expect, vi } from 'vitest'
import { {FeatureName}API, transformToERPNext{FeatureName} } from '../utils/{feature-name}-api'

vi.mock('@/lib/erpnext/client')

describe('{FeatureName}API', () => {
  it('should transform data correctly', () => {
    const input = { name: 'Test {FeatureName}' }
    const result = transformToERPNext{FeatureName}(input)
    expect(result).toBeDefined()
  })

  // Add more tests...
})
```

**Schema Tests (`features/{feature-name}/schemas/__tests__/{feature-name}-schema.test.ts`):**
```typescript
import { describe, it, expect } from 'vitest'
import { {featureName}Schema } from '../{feature-name}-schema'

describe('{featureName}Schema', () => {
  it('should validate valid data', () => {
    const validData = { name: 'Test {FeatureName}' }
    const result = {featureName}Schema.safeParse(validData)
    expect(result.success).toBe(true)
  })

  // Add validation tests...
})
```

## ✅ Final Checklist

Before considering your feature complete:

- [ ] All folder structure created
- [ ] Types defined with proper serialization
- [ ] Validation schema with comprehensive rules
- [ ] API utilities with data transformation
- [ ] ERPNext config updated
- [ ] Query keys added to shared factory
- [ ] TanStack Query hooks implemented
- [ ] UI components (form and list) created
- [ ] Page created and accessible
- [ ] Basic tests written
- [ ] Feature tested in browser
- [ ] ERPNext integration verified

## 🚀 Testing Your Feature

1. **Start the development server:**
   ```bash
   npm run dev
   ```

2. **Navigate to your feature page:**
   ```
   http://localhost:3000/{feature-name}s
   ```

3. **Test the functionality:**
   - Create a new item
   - Verify it appears in the list
   - Test search functionality
   - Verify ERPNext integration (if configured)

4. **Run tests:**
   ```bash
   npm test features/{feature-name}
   ```

## 🎯 Common Issues & Solutions

### **Issue 1: ERPNext Authentication Error**
**Solution:** Check your `.env.local` file and ensure ERPNext credentials are correct.

### **Issue 2: Validation Errors**
**Solution:** Check your schema validation rules and ensure they match your form fields.

### **Issue 3: Query Not Updating**
**Solution:** Verify your query keys are correctly configured and invalidation is working.

### **Issue 4: ERPNext Field Mapping**
**Solution:** Check the transform functions and ensure field names match ERPNext DocType.

## 📚 Next Steps

After creating your feature:

1. **Add more functionality** (edit, bulk operations, filters)
2. **Improve UI** (better styling, animations, responsive design)
3. **Add more tests** (integration tests, E2E tests)
4. **Optimize performance** (pagination, virtual scrolling)
5. **Add feature to navigation** (update app layout/menu)

## 🔗 Related Documentation

- [ARCHITECTURE_GUIDE.md](./ARCHITECTURE_GUIDE.md) - Full architecture overview
- [CLAUDE.md](./CLAUDE.md) - Project-specific guidelines
- [TanStack Query Docs](https://tanstack.com/query/latest) - Query documentation
- [ERPNext API Docs](https://frappeframework.com/docs/v13/user/en/api) - ERPNext API reference

---

**Remember:** This guide provides a complete template for creating features. Always refer to the existing `features/contact/` implementation as a working example!