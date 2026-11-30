import { z } from 'zod';
import { INVOICE_SORT_FIELDS, INVOICE_STATUS } from '../../constants/invoice.js';
import { SORT_DIRECTION } from '../../constants/property.js';
import { MESSAGES } from '../../constants/messages.js';

export const createInvoiceSchema = z
    .object({
        commissionRequestId: z
            .string({ message: 'Commission request ID is required' })
            .uuid('Invalid commission request ID format'),
    })
    .strict();

export const invoiceIdParamSchema = z.object({
    params: z.object({
        id: z.string().uuid('Invalid invoice ID format'),
    }),
});

export const listInvoicesQuerySchema = z.object({
    query: z.object({
        status: z
            .enum([INVOICE_STATUS.PENDING, INVOICE_STATUS.PAID])
            .optional(),
        search: z.string().trim().optional(),
        sortField: z
            .enum([
                INVOICE_SORT_FIELDS.CREATED_AT,
                INVOICE_SORT_FIELDS.INVOICE_NUMBER,
                INVOICE_SORT_FIELDS.AMOUNT,
                INVOICE_SORT_FIELDS.STATUS,
            ])
            .optional(),
        sortDirection: z
            .enum([SORT_DIRECTION.ASC, SORT_DIRECTION.DESC])
            .optional(),
        page: z.coerce.number().int().min(1).optional(),
        limit: z.coerce.number().int().min(1).max(100).optional(),
    }),
});

export const markInvoicePaidSchema = z
    .object({
        paymentReference: z
            .string({ message: MESSAGES.ERROR.INVOICE_PAYMENT_REFERENCE_REQUIRED })
            .trim()
            .min(1, MESSAGES.ERROR.INVOICE_PAYMENT_REFERENCE_REQUIRED),
    })
    .strict();

export type CreateInvoiceInput = z.infer<typeof createInvoiceSchema>;
export type MarkInvoicePaidInput = z.infer<typeof markInvoicePaidSchema>;