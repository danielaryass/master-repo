import { ContactForm } from "@/features/contact/components/contact-form"
import { ContactList } from "@/features/contact/components/contact-list"
import { ContactFormWithServerActions } from "@/features/contact/components/contact-form-server-actions"
import { QueryProvider } from "@/shared/providers/query-provider"
import { Toaster } from "@/components/ui/toaster"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function ContactsPage() {
  return (
    <QueryProvider>
      <div className="container mx-auto py-10 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10">
            <h1 className="text-4xl font-bold tracking-tight mb-4">
              Contact Management
            </h1>
            <p className="text-xl text-muted-foreground">
              Feature-based architecture with TanStack Query & ERPNext integration
            </p>
          </div>

          <Tabs defaultValue="tanstack" className="space-y-8">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="tanstack">TanStack Query</TabsTrigger>
              <TabsTrigger value="server-actions">Server Actions</TabsTrigger>
            </TabsList>

            <TabsContent value="tanstack" className="space-y-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* TanStack Query Contact Form */}
                <div>
                  <ContactForm />
                </div>

                {/* TanStack Query Contact List */}
                <div>
                  <ContactList />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="server-actions" className="space-y-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Server Actions Contact Form */}
                <div>
                  <ContactFormWithServerActions />
                </div>

                {/* Static placeholder for server actions */}
                <div>
                  <div className="bg-card rounded-lg border p-6">
                    <h2 className="text-2xl font-semibold mb-4">Server Actions Pattern</h2>
                    <p className="text-muted-foreground">
                      Server Actions provide a different data flow pattern with serializable-only data.
                      The form above demonstrates this approach.
                    </p>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>

          {/* Architecture Overview */}
          <div className="mt-12">
            <h2 className="text-2xl font-semibold mb-6">Architecture Overview</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-blue-50 dark:bg-blue-950 p-6 rounded-lg">
                <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-3">
                  TanStack Query
                </h3>
                <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
                  <li>• Client-side caching</li>
                  <li>• Optimistic updates</li>
                  <li>• Background refetching</li>
                  <li>• Error handling</li>
                  <li>• Loading states</li>
                </ul>
              </div>

              <div className="bg-green-50 dark:bg-green-950 p-6 rounded-lg">
                <h3 className="font-semibold text-green-900 dark:text-green-100 mb-3">
                  Server Actions
                </h3>
                <ul className="text-sm text-green-700 dark:text-green-300 space-y-1">
                  <li>• Serializable data only</li>
                  <li>• Form validation</li>
                  <li>• Server-side mutations</li>
                  <li>• Cache revalidation</li>
                </ul>
              </div>

              <div className="bg-purple-50 dark:bg-purple-950 p-6 rounded-lg">
                <h3 className="font-semibold text-purple-900 dark:text-purple-100 mb-3">
                  ERPNext Integration
                </h3>
                <ul className="text-sm text-purple-700 dark:text-purple-300 space-y-1">
                  <li>• Multi-auth support</li>
                  <li>• Token authentication</li>
                  <li>• Session authentication</li>
                  <li>• Custom scripts</li>
                </ul>
              </div>

              <div className="bg-orange-50 dark:bg-orange-950 p-6 rounded-lg">
                <h3 className="font-semibold text-orange-900 dark:text-orange-100 mb-3">
                  Feature Structure
                </h3>
                <ul className="text-sm text-orange-700 dark:text-orange-300 space-y-1">
                  <li>• Isolated features</li>
                  <li>• Query hooks</li>
                  <li>• Business logic separation</li>
                  <li>• Testable components</li>
                </ul>
              </div>
            </div>
          </div>

          <Toaster />
        </div>
      </div>
    </QueryProvider>
  )
}