export const INVOICE_STATUS = {
    PENDING: 'Pending',
    PAID: 'Paid',
} as const;

export type InvoiceStatus =
    (typeof INVOICE_STATUS)[keyof typeof INVOICE_STATUS];

export const INVOICE_SORT_FIELDS = {
    CREATED_AT: 'createdAt',
    INVOICE_NUMBER: 'invoiceNumber',
    AMOUNT: 'amount',
    STATUS: 'status',
} as const;

export type InvoiceSortField =
    (typeof INVOICE_SORT_FIELDS)[keyof typeof INVOICE_SORT_FIELDS];

export const INVOICE_PAGINATION = {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 10,
    MAX_LIMIT: 100,
} as const;