// Centralized query key factory for consistent caching and invalidation

export const queryKeys = {
  // Contact feature
  contacts: {
    all: ['contacts'] as const,
    lists: () => [...queryKeys.contacts.all, 'list'] as const,
    list: (filters: Record<string, any>) => [...queryKeys.contacts.lists(), { filters }] as const,
    details: () => [...queryKeys.contacts.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.contacts.details(), id] as const,
  },

  // User feature
  users: {
    all: ['users'] as const,
    lists: () => [...queryKeys.users.all, 'list'] as const,
    list: (filters: Record<string, any>) => [...queryKeys.users.lists(), { filters }] as const,
    details: () => [...queryKeys.users.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.users.details(), id] as const,
    profile: (id: string) => [...queryKeys.users.all, 'profile', id] as const,
  },

  // Auth feature
  auth: {
    all: ['auth'] as const,
    profile: () => [...queryKeys.auth.all, 'profile'] as const,
    permissions: () => [...queryKeys.auth.all, 'permissions'] as const,
  },

  // Add more features as needed...
  // projects: { ... },
  // reports: { ... },
} as const

// Helper function to create feature-specific query keys
export function createFeatureKeys<T extends string>(feature: T) {
  return {
    all: [feature] as const,
    lists: () => [feature, 'list'] as const,
    list: (filters: Record<string, any>) => [feature, 'list', { filters }] as const,
    details: () => [feature, 'detail'] as const,
    detail: (id: string) => [feature, 'detail', id] as const,
  }
}