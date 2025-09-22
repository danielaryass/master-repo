export const erpnextConfig = {
  baseUrl: process.env.ERPNEXT_URL!,

  auth: {
    token: {
      apiKey: process.env.ERPNEXT_API_KEY,
      apiSecret: process.env.ERPNEXT_API_SECRET,
    },
    session: {
      cookieName: 'sid',
    },
    custom: {
      token: process.env.ERPNEXT_CUSTOM_TOKEN,
      tokenHeader: 'X-Custom-Auth',
    }
  },

  // Custom server scripts mapping
  customScripts: {
    contacts: {
      create: 'custom.contact.create_contact',
      update: 'custom.contact.update_contact',
      list: 'custom.contact.get_contacts',
      get: 'custom.contact.get_contact',
      delete: 'custom.contact.delete_contact',
    },
    users: {
      profile: 'custom.user.get_profile',
      permissions: 'custom.user.get_permissions',
      updateProfile: 'custom.user.update_profile',
    },
    auth: {
      login: 'custom.auth.login',
      logout: 'custom.auth.logout',
      verify: 'custom.auth.verify_token',
    }
  },

  // Standard ERPNext doctypes
  doctypes: {
    contact: 'Contact',
    user: 'User',
    customer: 'Customer',
    supplier: 'Supplier',
    item: 'Item',
    quotation: 'Quotation',
    salesOrder: 'Sales Order',
    invoice: 'Sales Invoice',
  },

  // API endpoints
  endpoints: {
    resource: '/api/resource',
    method: '/api/method',
    auth: '/api/method/login',
    logout: '/api/method/logout',
  },

  // Configuration
  timeout: 30000,
  retryAttempts: 3,
  retryDelay: 1000,
}