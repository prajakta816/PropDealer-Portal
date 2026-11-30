import type { InvoiceStatus } from '../../constants/invoice.js';

export interface AuditUser {
    id: string;
    name: string;
    email: string;
}

export interface InvoicePropertySummary {
    id: string;
    title: string;
    address: string;
    basePrice: number;
}

export interface InvoiceBuyerSummary {
    id: string;
    name: string;
    email: string;
}

export interface InvoiceDealSummary {
    id: string;
    dealPrice: number;
    status: string;
    createdAt: Date;
    buyer?: InvoiceBuyerSummary;
}

export interface InvoiceCommissionSummary {
    id: string;
    amount: number;
    percentage: number;
    status: string;
    createdAt: Date;
}

export interface CreateInvoiceRepoInput {
    invoiceNumber: string;
    commissionRequestId: string;
    propertyId: string;
    dealId: string;
    agentId: string;
    amount: number;
    createdById: string;
    updatedById: string;
}

export interface MarkInvoicePaidRepoInput {
    paymentReference: string;
    paidById: string;
    paidAt: Date;
}

export interface InvoiceRecord {
    id: string;
    invoiceNumber: string;
    commissionRequestId: string;
    propertyId: string;
    dealId: string;
    agentId: string;
    amount: number;
    status: InvoiceStatus;
    paymentReference?: string | null;
    paidAt?: Date | null;
    paidById?: string | null;
    paidBy?: AuditUser | null;
    createdAt: Date;
    createdById: string | null;
    createdBy?: AuditUser | null;
    updatedAt: Date;
    updatedById: string | null;
    updatedBy?: AuditUser | null;
    property?: InvoicePropertySummary;
    deal?: InvoiceDealSummary;
    agent?: AuditUser;
    commissionRequest?: InvoiceCommissionSummary;
}