import { ContactForm } from "@/components/organisms/contact-form"
import { Toaster } from "@/components/ui/toaster"

export default function ContactPage() {
  return (
    <div className="container mx-auto py-10 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold tracking-tight mb-4">
            Atomic Design Form Example
          </h1>
          <p className="text-xl text-muted-foreground">
            This form demonstrates atomic design principles with schema validation
          </p>
        </div>

        <div className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">Component Structure</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
            <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg">
              <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">Atoms</h3>
              <ul className="space-y-1 text-blue-700 dark:text-blue-300">
                <li>• TextInput</li>
                <li>• FormLabel</li>
                <li>• ErrorMessage</li>
                <li>• SubmitButton</li>
              </ul>
            </div>
            <div className="bg-green-50 dark:bg-green-950 p-4 rounded-lg">
              <h3 className="font-semibold text-green-900 dark:text-green-100 mb-2">Molecules</h3>
              <ul className="space-y-1 text-green-700 dark:text-green-300">
                <li>• FormField</li>
                <li>• FormSection</li>
              </ul>
            </div>
            <div className="bg-purple-50 dark:bg-purple-950 p-4 rounded-lg">
              <h3 className="font-semibold text-purple-900 dark:text-purple-100 mb-2">Organisms</h3>
              <ul className="space-y-1 text-purple-700 dark:text-purple-300">
                <li>• ContactForm</li>
              </ul>
            </div>
            <div className="bg-orange-50 dark:bg-orange-950 p-4 rounded-lg">
              <h3 className="font-semibold text-orange-900 dark:text-orange-100 mb-2">Schema</h3>
              <ul className="space-y-1 text-orange-700 dark:text-orange-300">
                <li>• Zod validation</li>
                <li>• Type safety</li>
                <li>• Error handling</li>
              </ul>
            </div>
          </div>
        </div>

        <ContactForm />
        <Toaster />
      </div>
    </div>
  )
}