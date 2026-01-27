import { z } from 'zod';
import { 
  insertUserSchema, 
  insertBusinessSchema, 
  insertCustomerSchema, 
  insertTransactionSchema,
  users,
  businesses,
  customers,
  transactions,
  reputation
} from './schema';

// ============================================
// SHARED ERROR SCHEMAS
// ============================================
export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
  conflict: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

// ============================================
// API CONTRACT
// ============================================
export const api = {
  auth: {
    register: {
      method: 'POST' as const,
      path: '/api/v1/auth/register',
      input: insertUserSchema,
      responses: {
        201: z.object({
          user: z.custom<typeof users.$inferSelect>(),
          token: z.string(),
        }),
        400: errorSchemas.validation,
        409: errorSchemas.conflict,
      },
    },
    login: {
      method: 'POST' as const,
      path: '/api/v1/auth/login',
      input: z.object({
        phoneNumber: z.string(),
        password: z.string(),
      }),
      responses: {
        200: z.object({
          user: z.custom<typeof users.$inferSelect>(),
          token: z.string(),
        }),
        401: errorSchemas.unauthorized,
      },
    },
    logout: {
      method: 'POST' as const,
      path: '/api/v1/auth/logout',
      responses: {
        200: z.object({ message: z.string() }),
      },
    },
    me: {
      method: 'GET' as const,
      path: '/api/v1/auth/me',
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
  },
  
  business: {
    get: {
      method: 'GET' as const,
      path: '/api/v1/business',
      responses: {
        200: z.custom<typeof businesses.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/v1/business',
      input: insertBusinessSchema.omit({ ownerId: true }),
      responses: {
        201: z.custom<typeof businesses.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/v1/business/:id',
      input: insertBusinessSchema.omit({ ownerId: true }).partial(),
      responses: {
        200: z.custom<typeof businesses.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
  },

  transactions: {
    list: {
      method: 'GET' as const,
      path: '/api/v1/transactions',
      input: z.object({
        type: z.enum(['sale', 'expense']).optional(),
        startDate: z.string().optional(),
        endDate: z.string().optional(),
        limit: z.coerce.number().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof transactions.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/v1/transactions',
      input: insertTransactionSchema.omit({ userId: true, synced: true }),
      responses: {
        201: z.custom<typeof transactions.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/v1/transactions/:id',
      responses: {
        200: z.custom<typeof transactions.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    summary: {
      method: 'GET' as const,
      path: '/api/v1/transactions/summary',
      responses: {
        200: z.object({
          totalSales: z.number(),
          totalExpenses: z.number(),
          netIncome: z.number(),
          transactionCount: z.number(),
        }),
      },
    },
  },

  customers: {
    list: {
      method: 'GET' as const,
      path: '/api/v1/customers',
      input: z.object({
        search: z.string().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof customers.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/v1/customers',
      input: insertCustomerSchema.omit({ userId: true }),
      responses: {
        201: z.custom<typeof customers.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },

  reputation: {
    get: {
      method: 'GET' as const,
      path: '/api/v1/reputation',
      responses: {
        200: z.custom<typeof reputation.$inferSelect>(),
      },
    },
  },
};

// ============================================
// HELPER FUNCTIONS
// ============================================
export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

// ============================================
// TYPE HELPERS
// ============================================
export type LoginInput = z.infer<typeof api.auth.login.input>;
export type RegisterInput = z.infer<typeof api.auth.register.input>;
export type AuthResponse = z.infer<typeof api.auth.login.responses[200]>;
export type TransactionInput = z.infer<typeof api.transactions.create.input>;
export type CustomerInput = z.infer<typeof api.customers.create.input>;
