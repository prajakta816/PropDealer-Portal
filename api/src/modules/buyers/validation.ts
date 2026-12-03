import { z } from 'zod';
import {
  BUYER_DEAL_FILTER_VALUES,
  BUYER_PAGINATION,
  BUYER_SORT_FIELDS,
} from '../../constants/buyer.js';
import { SORT_DIRECTION } from '../../constants/property.js';

export const listBuyersQuerySchema = z.object({
  query: z.object({
    search: z.string().trim().optional(),
    dealFilter: z.enum(BUYER_DEAL_FILTER_VALUES).optional(),
    sortField: z
      .enum([
        BUYER_SORT_FIELDS.NAME,
        BUYER_SORT_FIELDS.EMAIL,
        BUYER_SORT_FIELDS.CREATED_AT,
      ])
      .optional(),
    sortDirection: z
      .enum([SORT_DIRECTION.ASC, SORT_DIRECTION.DESC])
      .optional(),
    page: z.coerce.number().int().min(1).optional(),
    limit: z.coerce
      .number()
      .int()
      .min(1)
      .max(BUYER_PAGINATION.MAX_LIMIT)
      .optional(),
  }),
});

export const createBuyerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Name must contain at least 2 characters')
      .max(100, 'Name cannot exceed 100 characters'),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email('Please enter a valid email address'),
  })
  .strict();

export const updateBuyerBodySchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Name must contain at least 2 characters')
      .max(100, 'Name cannot exceed 100 characters')
      .optional(),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email('Please enter a valid email address')
      .optional(),
  })
  .strict()
  .refine(
    (data) => data.name !== undefined || data.email !== undefined,
    {
      message: 'At least one field (name or email) must be provided to update',
    },
  );

export const updateBuyerRequestSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid buyer ID format'),
  }),
  body: updateBuyerBodySchema,
});

export const buyerIdParamSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid buyer ID format'),
  }),
});

export type CreateBuyerInput = z.infer<typeof createBuyerSchema>;
export type UpdateBuyerInput = z.infer<typeof updateBuyerBodySchema>;