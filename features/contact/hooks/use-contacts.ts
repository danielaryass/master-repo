"use client"

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useToast } from '@/hooks/use-toast'
import { queryKeys } from '@/shared/hooks/query-keys'
import { ContactAPI } from '../utils/contact-api'
import type { Contact, CreateContactInput } from '../types/contact.types'

// Query hook for getting all contacts
export function useContacts(filters?: Record<string, any>) {
  return useQuery({
    queryKey: queryKeys.contacts.list(filters || {}),
    queryFn: () => ContactAPI.getAll(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

// Query hook for getting a single contact
export function useContact(id: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.contacts.detail(id),
    queryFn: () => ContactAPI.getById(id),
    enabled: enabled && !!id,
    staleTime: 10 * 60 * 1000, // 10 minutes
  })
}

// Mutation hook for creating contacts
export function useCreateContact() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: (data: CreateContactInput) => ContactAPI.create(data),
    onSuccess: (newContact) => {
      // Invalidate and refetch contacts list
      queryClient.invalidateQueries({ queryKey: queryKeys.contacts.lists() })

      // Optimistically add the new contact to existing queries
      queryClient.setQueryData<Contact[]>(
        queryKeys.contacts.list({}),
        (oldContacts) => {
          if (!oldContacts) return [newContact]
          return [newContact, ...oldContacts]
        }
      )

      toast({
        title: 'Success',
        description: 'Contact created successfully',
      })
    },
    onError: (error) => {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to create contact',
      })
    },
  })
}

// Mutation hook for updating contacts
export function useUpdateContact() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: CreateContactInput }) =>
      ContactAPI.update(id, data),
    onSuccess: (updatedContact, { id }) => {
      // Update the specific contact in cache
      queryClient.setQueryData(queryKeys.contacts.detail(id), updatedContact)

      // Update the contact in lists
      queryClient.setQueriesData<Contact[]>(
        { queryKey: queryKeys.contacts.lists() },
        (oldContacts) => {
          if (!oldContacts) return oldContacts
          return oldContacts.map((contact) =>
            contact.name === id ? updatedContact : contact
          )
        }
      )

      // Optionally invalidate lists to be safe
      queryClient.invalidateQueries({ queryKey: queryKeys.contacts.lists() })

      toast({
        title: 'Success',
        description: 'Contact updated successfully',
      })
    },
    onError: (error) => {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to update contact',
      })
    },
  })
}

// Mutation hook for deleting contacts
export function useDeleteContact() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: (id: string) => ContactAPI.delete(id),
    onSuccess: (_, deletedId) => {
      // Remove from all contact lists
      queryClient.setQueriesData<Contact[]>(
        { queryKey: queryKeys.contacts.lists() },
        (oldContacts) => {
          if (!oldContacts) return oldContacts
          return oldContacts.filter((contact) => contact.name !== deletedId)
        }
      )

      // Remove the specific contact cache
      queryClient.removeQueries({ queryKey: queryKeys.contacts.detail(deletedId) })

      // Invalidate lists to be safe
      queryClient.invalidateQueries({ queryKey: queryKeys.contacts.lists() })

      toast({
        title: 'Success',
        description: 'Contact deleted successfully',
      })
    },
    onError: (error) => {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to delete contact',
      })
    },
  })
}

// Hook for prefetching contact data
export function usePrefetchContact() {
  const queryClient = useQueryClient()

  return (id: string) => {
    queryClient.prefetchQuery({
      queryKey: queryKeys.contacts.detail(id),
      queryFn: () => ContactAPI.getById(id),
      staleTime: 10 * 60 * 1000,
    })
  }
}

// Hook for optimistic updates
export function useOptimisticContacts() {
  const queryClient = useQueryClient()

  const addOptimisticContact = (contact: Omit<Contact, 'name' | 'createdAt' | 'updatedAt'>) => {
    const optimisticContact: Contact = {
      ...contact,
      name: `temp-${Date.now()}`,
      status: 'Active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    queryClient.setQueryData<Contact[]>(
      queryKeys.contacts.list({}),
      (oldContacts) => {
        if (!oldContacts) return [optimisticContact]
        return [optimisticContact, ...oldContacts]
      }
    )

    return optimisticContact.name
  }

  const removeOptimisticContact = (tempId: string) => {
    queryClient.setQueryData<Contact[]>(
      queryKeys.contacts.list({}),
      (oldContacts) => {
        if (!oldContacts) return oldContacts
        return oldContacts.filter((contact) => contact.name !== tempId)
      }
    )
  }

  return { addOptimisticContact, removeOptimisticContact }
}