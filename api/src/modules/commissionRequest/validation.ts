import { z } from 'zod';
import {
  COMMISSION_REQUEST_STATUS,
  COMMISSION_SORT_FIELDS,
} from '../../constants/commission.js';
import { SORT_DIRECTION } from '../../constants/property.js';
import { MESSAGES } from '../../constants/messages.js';

export const createCommissionRequestSchema = z
  .object({
    dealId: z
      .string({ message: 'Deal ID is required' })
      .uuid('Invalid deal ID format'),
    amount: z
      .number({ message: 'Amount must be a number' })
      .int('Amount must be a whole number')
      .min(1, MESSAGES.ERROR.COMMISSION_AMOUNT_INVALID),
    percentage: z
      .number({ message: 'Percentage must be a number' })
      .min(0.01, MESSAGES.ERROR.COMMISSION_PERCENTAGE_INVALID)
      .max(100, MESSAGES.ERROR.COMMISSION_PERCENTAGE_INVALID),
  })
  .strict();

export const commissionRequestIdParamSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid commission request ID format'),
  }),
});

export const listCommissionRequestsQuerySchema = z.object({
  query: z.object({
    status: z
      .enum([
        COMMISSION_REQUEST_STATUS.ACTIVE,
        COMMISSION_REQUEST_STATUS.APPROVED,
        COMMISSION_REQUEST_STATUS.REJECTED,
      ])
      .optional(),
    search: z.string().trim().optional(),
    sortField: z
      .enum([
        COMMISSION_SORT_FIELDS.CREATED_AT,
        COMMISSION_SORT_FIELDS.AMOUNT,
        COMMISSION_SORT_FIELDS.PERCENTAGE,
        COMMISSION_SORT_FIELDS.STATUS,
      ])
      .optional(),
    sortDirection: z
      .enum([SORT_DIRECTION.ASC, SORT_DIRECTION.DESC])
      .optional(),
    page: z.coerce.number().int().min(1).optional(),
    limit: z.coerce.number().int().min(1).max(100).optional(),
  }),
});

export const reviewCommissionRequestSchema = z
  .object({
    action: z.enum([
      COMMISSION_REQUEST_STATUS.APPROVED,
      COMMISSION_REQUEST_STATUS.REJECTED,
    ]),
    comment: z.string().trim().optional(),
  })
  .refine(
    (data) =>
      data.action !== COMMISSION_REQUEST_STATUS.REJECTED ||
      Boolean(data.comment && data.comment.length > 0),
    {
      message: MESSAGES.ERROR.REJECTION_COMMENT_REQUIRED,
      path: ['comment'],
    },
  );

export type CreateCommissionRequestInput = z.infer<
  typeof createCommissionRequestSchema
>;
export type ListCommissionRequestsQueryInput = z.infer<
  typeof listCommissionRequestsQuerySchema
>['query'];
export type ReviewCommissionRequestInput = z.infer<
  typeof reviewCommissionRequestSchema
>;