"use client"

import { useState } from 'react'
import { useContacts, useDeleteContact, usePrefetchContact } from '../hooks/use-contacts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { AlertCircle, Trash2, Edit, Search } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'

interface ContactListProps {
  onEditContact?: (contactId: string) => void
}

export function ContactList({ onEditContact }: ContactListProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const prefetchContact = usePrefetchContact()

  // Query with search filters
  const {
    data: contacts,
    isLoading,
    error,
    refetch,
  } = useContacts({ search: searchTerm })

  const deleteContact = useDeleteContact()

  // Filter contacts based on search term (client-side filtering as example)
  const filteredContacts = contacts?.filter((contact) =>
    contact.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    contact.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    contact.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    contact.company?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleDelete = async (contactId: string) => {
    if (window.confirm('Are you sure you want to delete this contact?')) {
      deleteContact.mutate(contactId)
    }
  }

  const handleMouseEnter = (contactId: string) => {
    // Prefetch contact details on hover for better UX
    prefetchContact(contactId)
  }

  if (error) {
    return (
      <Card>
        <CardContent className="pt-6">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Failed to load contacts. {error instanceof Error ? error.message : 'Unknown error'}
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
          <span>Contacts ({filteredContacts?.length || 0})</span>
          <div className="relative w-64">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search contacts..."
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
        ) : filteredContacts?.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">
              {searchTerm ? 'No contacts found matching your search.' : 'No contacts found. Create your first contact!'}
            </p>
            {searchTerm && (
              <Button variant="outline" onClick={() => setSearchTerm('')} className="mt-2">
                Clear search
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredContacts?.map((contact) => (
              <div
                key={contact.name}
                className="p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                onMouseEnter={() => handleMouseEnter(contact.name)}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold">
                        {contact.firstName} {contact.lastName}
                      </h3>
                      <Badge
                        variant={contact.status === 'Active' ? 'default' : 'secondary'}
                      >
                        {contact.status}
                      </Badge>
                    </div>

                    <div className="space-y-1 text-sm text-muted-foreground">
                      {contact.email && (
                        <p className="flex items-center gap-1">
                          <span>📧</span> {contact.email}
                        </p>
                      )}
                      {contact.phone && (
                        <p className="flex items-center gap-1">
                          <span>📞</span> {contact.phone}
                        </p>
                      )}
                      {contact.company && (
                        <p className="flex items-center gap-1">
                          <span>🏢</span> {contact.company}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {onEditContact && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onEditContact(contact.name)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                    )}

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(contact.name)}
                      disabled={deleteContact.isPending}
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