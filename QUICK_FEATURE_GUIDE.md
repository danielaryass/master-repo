# Quick Feature Creation Guide

**Simple 5-step guide to create new features fast.**

## 🚀 Quick Setup

```bash
# 1. Create folders
mkdir -p features/FEATURE_NAME/{components,hooks,schemas,types,utils,__tests__}

# 2. Install if needed
npm install @tanstack/react-query zod react-hook-form @hookform/resolvers
```

## 📝 Step 1: Types & Schema

**`features/FEATURE_NAME/types/FEATURE_NAME.types.ts`**
```typescript
export interface FeatureData {
  id: string
  name: string
  status: 'Active' | 'Inactive'
  createdAt: string
  updatedAt: string
}

export interface CreateFeatureInput {
  name: string
}
```

**`features/FEATURE_NAME/schemas/FEATURE_NAME-schema.ts`**
```typescript
import { z } from "zod"

export const featureSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
})

export type FeatureFormData = z.infer<typeof featureSchema>
```

## 📡 Step 2: API

**`features/FEATURE_NAME/utils/FEATURE_NAME-api.ts`**
```typescript
import { erpnextTokenClient } from '@/lib/erpnext/client'
import type { CreateFeatureInput, FeatureData } from '../types/FEATURE_NAME.types'

export class FeatureAPI {
  static async create(data: CreateFeatureInput): Promise<FeatureData> {
    const response = await erpnextTokenClient.createResource('DocType', {
      // Map your fields to ERPNext
      name: data.name,
    })
    return {
      id: response.name,
      name: response.name,
      status: 'Active',
      createdAt: response.creation,
      updatedAt: response.modified,
    }
  }

  static async getAll(): Promise<FeatureData[]> {
    const response = await erpnextTokenClient.getResource<{ data: any[] }>('DocType')
    return response.data.map(item => ({
      id: item.name,
      name: item.name,
      status: item.disabled ? 'Inactive' : 'Active',
      createdAt: item.creation,
      updatedAt: item.modified,
    }))
  }

  static async delete(id: string) {
    await erpnextTokenClient.deleteResource('DocType', id)
    return { success: true }
  }
}
```

## 🔄 Step 3: Hooks

**`features/FEATURE_NAME/hooks/use-FEATURE_NAMEs.ts`**
```typescript
"use client"

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useToast } from '@/hooks/use-toast'
import { FeatureAPI } from '../utils/FEATURE_NAME-api'
import type { CreateFeatureInput } from '../types/FEATURE_NAME.types'

const QUERY_KEY = ['FEATURE_NAME']

export function useFeatures() {
  return useQuery({
    queryKey: QUERY_KEY,
    queryFn: () => FeatureAPI.getAll(),
  })
}

export function useCreateFeature() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: (data: CreateFeatureInput) => FeatureAPI.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY })
      toast({ title: 'Success', description: 'Created successfully' })
    },
    onError: () => {
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to create' })
    },
  })
}

export function useDeleteFeature() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: (id: string) => FeatureAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY })
      toast({ title: 'Success', description: 'Deleted successfully' })
    },
  })
}
```

## 🎨 Step 4: Components

**`features/FEATURE_NAME/components/FEATURE_NAME-form.tsx`**
```typescript
"use client"

import { useCreateFeature } from "../hooks/use-FEATURE_NAMEs"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { featureSchema, type FeatureFormData } from "../schemas/FEATURE_NAME-schema"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function FeatureForm() {
  const createFeature = useCreateFeature()
  const { register, handleSubmit, reset, formState: { errors } } = useForm<FeatureFormData>({
    resolver: zodResolver(featureSchema),
  })

  const onSubmit = async (data: FeatureFormData) => {
    try {
      await createFeature.mutateAsync(data)
      reset()
    } catch (error) {
      console.error(error)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create Feature</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="name">Name *</Label>
            <Input {...register("name")} placeholder="Enter name" />
            {errors.name && <p className="text-sm text-red-500">{errors.name.message}</p>}
          </div>

          <Button
            type="submit"
            disabled={createFeature.isPending}
            className="w-full"
          >
            {createFeature.isPending ? "Creating..." : "Create"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
```

**`features/FEATURE_NAME/components/FEATURE_NAME-list.tsx`**
```typescript
"use client"

import { useFeatures, useDeleteFeature } from "../hooks/use-FEATURE_NAMEs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Trash2 } from "lucide-react"

export function FeatureList() {
  const { data: features, isLoading } = useFeatures()
  const deleteFeature = useDeleteFeature()

  if (isLoading) return <div>Loading...</div>

  return (
    <Card>
      <CardHeader>
        <CardTitle>Features ({features?.length || 0})</CardTitle>
      </CardHeader>
      <CardContent>
        {features?.length === 0 ? (
          <p className="text-muted-foreground text-center py-8">
            No features found. Create your first one!
          </p>
        ) : (
          <div className="space-y-2">
            {features?.map((feature) => (
              <div key={feature.id} className="flex items-center justify-between p-3 border rounded">
                <div>
                  <h3 className="font-medium">{feature.name}</h3>
                  <p className="text-sm text-muted-foreground">{feature.status}</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => deleteFeature.mutate(feature.id)}
                  disabled={deleteFeature.isPending}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
```

## 📄 Step 5: Page

**`app/FEATURE_NAMEs/page.tsx`**
```typescript
import { FeatureForm } from "@/features/FEATURE_NAME/components/FEATURE_NAME-form"
import { FeatureList } from "@/features/FEATURE_NAME/components/FEATURE_NAME-list"
import { QueryProvider } from "@/shared/providers/query-provider"
import { Toaster } from "@/components/ui/toaster"

export default function FeaturesPage() {
  return (
    <QueryProvider>
      <div className="container mx-auto py-10 px-4">
        <h1 className="text-3xl font-bold mb-8">Feature Management</h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <FeatureForm />
          <FeatureList />
        </div>

        <Toaster />
      </div>
    </QueryProvider>
  )
}
```

## 🔧 Quick Customization

### Replace These Placeholders:
- `FEATURE_NAME` → Your feature name (e.g., `products`, `invoices`)
- `DocType` → ERPNext document type (e.g., `Item`, `Sales Invoice`)
- Add your specific fields to interfaces and forms
- Update field mappings in API functions

### Common Field Types:
```typescript
// String with validation
name: z.string().min(2).max(50)

// Email
email: z.string().email()

// Number
price: z.number().min(0)

// Optional field
description: z.string().optional().or(z.literal(""))

// Enum/Select
status: z.enum(['Active', 'Inactive'])

// Boolean
isActive: z.boolean().default(true)
```

### Common Form Fields:
```tsx
// Text Input
<Input {...register("fieldName")} placeholder="Enter value" />

// Number Input
<Input {...register("price", { valueAsNumber: true })} type="number" />

// Textarea
<Textarea {...register("description")} rows={3} />

// Select
<Select onValueChange={(value) => setValue("status", value)}>
  <SelectContent>
    <SelectItem value="active">Active</SelectItem>
    <SelectItem value="inactive">Inactive</SelectItem>
  </SelectContent>
</Select>

// Checkbox
<Checkbox
  checked={watch("isActive")}
  onCheckedChange={(checked) => setValue("isActive", checked)}
/>
```

## ✅ Quick Test

1. Start dev server: `npm run dev`
2. Go to `/FEATURE_NAMEs` page
3. Create an item
4. Check if it appears in the list
5. Try deleting it

## 🚨 Common Issues

**"Module not found"** → Check import paths
**"Query failed"** → Check ERPNext URL and credentials in `.env.local`
**"Validation error"** → Check schema rules match form fields
**"Hook error"** → Wrap page in `QueryProvider`

## 📚 Need More?

- Full guide: `FEATURE_CREATION_GUIDE.md`
- Architecture: `ARCHITECTURE_GUIDE.md`
- Project setup: `CLAUDE.md`
- Working example: `features/contact/`

---

**⚡ This guide gets you a working feature in 5 steps. Copy, paste, replace placeholders, done!**