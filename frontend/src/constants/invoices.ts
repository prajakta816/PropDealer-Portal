export const INVOICE_STATUS = {
    PENDING: 'Pending',
    PAID: 'Paid',
} as const;

export type InvoiceStatus =
    (typeof INVOICE_STATUS)[keyof typeof INVOICE_STATUS];

export const INVOICE_STATUS_CONFIG: Record<
    InvoiceStatus,
    { label: string; color: 'warning' | 'success' }
> = {
    Pending: {
        label: 'Pending',
        color: 'warning',
    },
    Paid: {
        label: 'Paid',
        color: 'success',
    },
};

export const INVOICE_SORT_FIELDS = {
    CREATED_AT: 'createdAt',
    INVOICE_NUMBER: 'invoiceNumber',
    AMOUNT: 'amount',
    STATUS: 'status',
} as const;

export type InvoiceSortField =
    (typeof INVOICE_SORT_FIELDS)[keyof typeof INVOICE_SORT_FIELDS];

export const INVOICE_DEFAULT_PAGE_SIZE = 10;
export const INVOICE_TABLE_PAGE_SIZE_OPTIONS = [5, 10, 25, 50];

export interface InvoiceItem {
    id: string;
    invoiceNumber: string;
    commissionRequestId: string;
    propertyId: string;
    dealId: string;
    agentId: string;
    amount: number;
    status: InvoiceStatus;
    paymentReference?: string | null;
    paidAt?: string | null;
    paidById?: string | null;
    paidBy?: {
        id: string;
        name: string;
        email: string;
    } | null;
    createdAt: string;
    property?: {
        id: string;
        title: string;
        address: string;
        basePrice: number;
    };
    deal?: {
        id: string;
        dealPrice: number;
        status: string;
        createdAt: string;
        buyer?: {
            id: string;
            name: string;
            email: string;
        };
    };
    agent?: {
        id: string;
        name: string;
        email: string;
    };
    commissionRequest?: {
        id: string;
        amount: number;
        percentage: number;
        status: string;
        createdAt: string;
    };
}

export interface EligibleCommissionRequestItem {
    id: string;
    amount: number;
    percentage: number;
    reviewedAt?: string | null;
    property?: {
        id: string;
        title: string;
        address: string;
        basePrice: number;
    };
    deal?: {
        id: string;
        dealPrice: number;
        buyer?: {
            id: string;
            name: string;
            email: string;
        };
    };
    agent?: {
        id: string;
        name: string;
        email: string;
    };
}

export const INVOICE_MESSAGES = {
    NAV_ITEM: 'Invoices',
    PAGE_TITLE: 'Invoices & Commission Payouts',
    PAGE_SUBTITLE_MANAGER: 'Generate commission payout invoices and record agent payments.',
    PAGE_SUBTITLE_AGENT: 'View your commission payout invoices and payment status.',

    SEARCH_HEADING: 'Search Invoices',
    SEARCH_PLACEHOLDER: 'Search by invoice number, property, agent, or buyer...',
    FILTER_SORT_HEADING: 'Filter & Sort',
    FILTER_ALL_STATUS: 'All Statuses',
    LABEL_STATUS: 'Filter by Status',
    LABEL_SORT_BY: 'Sort by',
    LABEL_ORDER: 'Order',
    BUTTON_CLEAR_FILTERS: 'Clear Filters',
    TOTAL_SUBTITLE_SUFFIX: 'invoices in the system',

    SORT_CREATED_AT: 'Created Date',
    SORT_INVOICE_NUMBER: 'Invoice Number',
    SORT_AMOUNT: 'Commission Amount',
    SORT_STATUS: 'Status',
    ORDER_ASC: 'Ascending',
    ORDER_DESC: 'Descending',

    BUTTON_ADD_NEW_INVOICE: 'Add New Invoice',
    BUTTON_GENERATE: 'Generate',
    BUTTON_MARK_AS_PAID: 'Mark as Paid',
    BUTTON_CONFIRM_PAYMENT: 'Confirm Payment',
    BUTTON_CANCEL: 'Cancel',
    BUTTON_CLOSE: 'Close',

    TOOLTIP_VIEW_DETAILS: 'View Invoice Details',
    TOOLTIP_MARK_PAID: 'Mark as Paid',
    TOOLTIP_REFRESH: 'Refresh invoices',

    COL_ACTIONS: 'Actions',
    COL_INVOICE_NUMBER: 'Invoice Number',
    COL_PROPERTY: 'Property',
    COL_AGENT: 'Agent',
    COL_AMOUNT: 'Commission Amount',
    COL_STATUS: 'Status',
    COL_CREATED_AT: 'Created Date',

    GENERATE_DIALOG_TITLE: 'Generate Commission Invoice',
    GENERATE_DIALOG_SUBTITLE: 'Select an Approved commission request that does not have an invoice yet.',
    LABEL_SELECT_COMMISSION_REQUEST: 'Approved Commission Request',
    EMPTY_ELIGIBLE_REQUESTS: 'No approved commission requests are awaiting an invoice.',
    VALIDATION_REQUEST_REQUIRED: 'Please select an approved commission request.',

    DETAILS_DIALOG_TITLE: 'Invoice Details',
    SECTION_INVOICE_INFO: 'Invoice Details',
    SECTION_PROPERTY_INFO: 'Property Details',
    SECTION_DEAL_INFO: 'Deal Details',
    SECTION_COMMISSION_INFO: 'Commission Details',
    SECTION_PAYMENT_INFO: 'Payment Details',

    LABEL_INVOICE_NUMBER: 'Invoice Number',
    LABEL_GENERATED_DATE: 'Generated Date',
    LABEL_PROPERTY_TITLE: 'Property Title',
    LABEL_PROPERTY_ADDRESS: 'Address',
    LABEL_BASE_PRICE: 'Base Price',
    LABEL_BUYER_NAME: 'Buyer Name',
    LABEL_CLOSED_PRICE: 'Closed Selling Price',
    LABEL_AGENT_NAME: 'Agent Name',
    LABEL_COMMISSION_AMOUNT: 'Approved Commission',
    LABEL_COMMISSION_PERCENTAGE: 'Percentage',
    LABEL_PAYMENT_REFERENCE: 'Payment Reference / Comment',
    LABEL_PAYMENT_REFERENCE_PLACEHOLDER: 'Enter transaction ID, cheque number, or transfer note...',
    LABEL_PAID_DATE: 'Paid Date',
    LABEL_PAID_BY: 'Marked Paid By',

    VALIDATION_PAYMENT_REFERENCE_REQUIRED: 'Please enter a payment reference or comment before submitting.',

    TOAST_FETCH_ERROR: 'Unable to retrieve invoices.',
    TOAST_CREATE_SUCCESS: 'Invoice generated successfully.',
    TOAST_CREATE_ERROR: 'Failed to generate invoice.',
    TOAST_PAY_SUCCESS: 'Invoice marked as Paid successfully.',
    TOAST_PAY_ERROR: 'Failed to mark invoice as Paid.',
} as const;

export const INVOICE_STATUS_FILTER_OPTIONS = [
    { value: 'all', label: INVOICE_MESSAGES.FILTER_ALL_STATUS },
    {
        value: INVOICE_STATUS.PENDING,
        label: INVOICE_STATUS_CONFIG[INVOICE_STATUS.PENDING].label,
    },
    {
        value: INVOICE_STATUS.PAID,
        label: INVOICE_STATUS_CONFIG[INVOICE_STATUS.PAID].label,
    },
];

export const INVOICE_SORT_FIELD_OPTIONS = [
    { value: INVOICE_SORT_FIELDS.CREATED_AT, label: INVOICE_MESSAGES.SORT_CREATED_AT },
    { value: INVOICE_SORT_FIELDS.INVOICE_NUMBER, label: INVOICE_MESSAGES.SORT_INVOICE_NUMBER },
    { value: INVOICE_SORT_FIELDS.AMOUNT, label: INVOICE_MESSAGES.SORT_AMOUNT },
    { value: INVOICE_SORT_FIELDS.STATUS, label: INVOICE_MESSAGES.SORT_STATUS },
];

export const INVOICE_ORDER_OPTIONS = [
    { value: 'asc' as const, label: INVOICE_MESSAGES.ORDER_ASC },
    { value: 'desc' as const, label: INVOICE_MESSAGES.ORDER_DESC },
];