import { z } from 'zod';
import { insertGpsDataSchema, insertCropDataSchema, gpsData, cropData, stressResults } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  analysis: {
    upload: {
      method: 'POST' as const,
      path: '/api/analyze',
      // Note: Actual input is FormData with 'image' file and other fields
      // We'll validate the non-file fields manually or via a schema that accepts strings (since FormData values are strings)
      responses: {
        201: z.object({
          gpsData: z.custom<typeof gpsData.$inferSelect>(),
          stressResult: z.custom<typeof stressResults.$inferSelect>(),
          cropContext: z.custom<typeof cropData.$inferSelect>().nullable(),
        }),
        400: errorSchemas.validation,
        500: errorSchemas.internal,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/results/:id',
      responses: {
        200: z.object({
          gpsData: z.custom<typeof gpsData.$inferSelect>(),
          stressResult: z.custom<typeof stressResults.$inferSelect>(),
          cropContext: z.custom<typeof cropData.$inferSelect>().nullable(),
        }),
        404: errorSchemas.notFound,
      },
    },
    dashboard: {
      method: 'GET' as const,
      path: '/api/dashboard/stats',
      responses: {
        200: z.object({
          totalAnalyzed: z.number(),
          healthyCount: z.number(),
          stressedCount: z.number(),
          recentResults: z.array(z.custom<typeof stressResults.$inferSelect & { plantName: string }>()),
        }),
      },
    },
  },
  crops: {
    list: {
      method: 'GET' as const,
      path: '/api/crops',
      responses: {
        200: z.array(z.custom<typeof cropData.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/crops',
      input: insertCropDataSchema,
      responses: {
        201: z.custom<typeof cropData.$inferSelect>(),
      },
    }
  }
};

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
