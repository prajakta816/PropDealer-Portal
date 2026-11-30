import apiClient from './apiClient';
import { executeApiCall } from './apiHandler';
import {
    INVOICE_MESSAGES,
    type EligibleCommissionRequestItem,
    type InvoiceItem,
    type InvoiceSortField,
    type InvoiceStatus,
} from '../constants/invoices';
import type { SortDirection } from '../constants/properties';

export interface InvoiceQueryParams {
    search?: string;
    status?: InvoiceStatus;
    sortField?: InvoiceSortField;
    sortDirection?: SortDirection;
    page?: number;
    limit?: number;
}

export interface PaginatedInvoiceData {
    items: InvoiceItem[];
    total: number;
    page: number;
    limit: number;
}

export function getInvoicesApi(
    params?: InvoiceQueryParams,
): Promise<PaginatedInvoiceData> {
    return executeApiCall(
        () => apiClient.get('/invoices', { params }),
        INVOICE_MESSAGES.TOAST_FETCH_ERROR,
    );
}

export function getEligibleCommissionRequestsApi(): Promise<
    EligibleCommissionRequestItem[]
> {
    return executeApiCall(
        () => apiClient.get('/invoices/eligible-requests'),
        INVOICE_MESSAGES.TOAST_FETCH_ERROR,
    );
}

export function createInvoiceApi(
    commissionRequestId: string,
): Promise<InvoiceItem> {
    return executeApiCall(
        () => apiClient.post('/invoices', { commissionRequestId }),
        INVOICE_MESSAGES.TOAST_CREATE_ERROR,
    );
}

export function getInvoiceByIdApi(id: string): Promise<InvoiceItem> {
    return executeApiCall(
        () => apiClient.get(`/invoices/${id}`),
        INVOICE_MESSAGES.TOAST_FETCH_ERROR,
    );
}

export function markInvoicePaidApi(
    id: string,
    paymentReference: string,
): Promise<InvoiceItem> {
    return executeApiCall(
        () => apiClient.patch(`/invoices/${id}/pay`, { paymentReference }),
        INVOICE_MESSAGES.TOAST_PAY_ERROR,
    );
}