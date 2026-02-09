
import { z } from 'zod';
import { customers } from './schema';

// ============================================
// SHARED ERROR SCHEMAS
// ============================================
export const errorSchemas = {
  internal: z.object({
    message: z.string(),
  }),
};

// ============================================
// API CONTRACT
// ============================================
export const api = {
  dashboard: {
    stats: {
      method: 'GET' as const,
      path: '/api/dashboard/stats' as const,
      responses: {
        200: z.custom<any>(), // Typed as DashboardStats in frontend
      },
    },
    features: {
      method: 'GET' as const,
      path: '/api/dashboard/features' as const,
      responses: {
        200: z.array(z.custom<any>()), // Typed as ClusterFeatureAvg[]
      },
    },
    pca: {
      method: 'GET' as const,
      path: '/api/dashboard/pca' as const,
      responses: {
        200: z.array(z.custom<any>()), // Typed as PCADataPoint[]
      },
    },
  },
  customers: {
    list: {
      method: 'GET' as const,
      path: '/api/customers' as const,
      input: z.object({
        page: z.coerce.number().default(1),
        limit: z.coerce.number().default(50),
        cluster: z.string().optional(),
        search: z.string().optional(),
      }),
      responses: {
        200: z.custom<any>(), // Typed as PaginatedResponse<Customer>
      },
    },
  },
};

// ============================================
// HELPER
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
