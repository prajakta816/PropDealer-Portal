import { prisma } from '../../../prisma/prisma.js';
import { COMMISSION_REQUEST_STATUS } from '../../constants/commission.js';
import {
    INVOICE_PAGINATION,
    INVOICE_SORT_FIELDS,
    INVOICE_STATUS,
} from '../../constants/invoice.js';
import type { InvoiceSortField, InvoiceStatus } from '../../constants/invoice.js';
import { SORT_DIRECTION, type SortDirection } from '../../constants/property.js';
import type {
    CreateInvoiceRepoInput,
    InvoiceRecord,
    MarkInvoicePaidRepoInput,
} from './types.js';

const auditUserSelect = {
    id: true,
    name: true,
    email: true,
} as const;

const invoiceInclude = {
    property: {
        select: { id: true, title: true, address: true, basePrice: true },
    },
    deal: {
        select: {
            id: true,
            dealPrice: true,
            status: true,
            createdAt: true,
            buyer: { select: auditUserSelect },
        },
    },
    agent: { select: auditUserSelect },
    commissionRequest: {
        select: {
            id: true,
            amount: true,
            percentage: true,
            status: true,
            createdAt: true,
        },
    },
    paidBy: { select: auditUserSelect },
    createdBy: { select: auditUserSelect },
    updatedBy: { select: auditUserSelect },
} as const;

export interface FindAllInvoicesOptions {
    search?: string;
    status?: InvoiceStatus;
    sortField?: InvoiceSortField;
    sortDirection?: SortDirection;
    page?: number;
    limit?: number;
    agentId?: string;
}

export const createRecord = (
    data: CreateInvoiceRepoInput,
): Promise<InvoiceRecord> => {
    return prisma.invoice.create({
        data: {
            invoiceNumber: data.invoiceNumber,
            commissionRequestId: data.commissionRequestId,
            propertyId: data.propertyId,
            dealId: data.dealId,
            agentId: data.agentId,
            amount: data.amount,
            createdById: data.createdById,
            updatedById: data.updatedById,
        },
        include: invoiceInclude,
    }) as Promise<InvoiceRecord>;
};

export const findById = (id: string): Promise<InvoiceRecord | null> => {
    return prisma.invoice.findUnique({
        where: { id },
        include: invoiceInclude,
    }) as Promise<InvoiceRecord | null>;
};

export const findByCommissionRequestId = (
    commissionRequestId: string,
): Promise<InvoiceRecord | null> => {
    return prisma.invoice.findUnique({
        where: { commissionRequestId },
        include: invoiceInclude,
    }) as Promise<InvoiceRecord | null>;
};

export const findByPropertyId = (
    propertyId: string,
): Promise<InvoiceRecord | null> => {
    return prisma.invoice.findUnique({
        where: { propertyId },
        include: invoiceInclude,
    }) as Promise<InvoiceRecord | null>;
};

export const findAll = async (
    options: FindAllInvoicesOptions = {},
): Promise<{ data: InvoiceRecord[]; total: number }> => {
    const {
        search,
        status,
        sortField = INVOICE_SORT_FIELDS.CREATED_AT,
        sortDirection = SORT_DIRECTION.DESC,
        page = INVOICE_PAGINATION.DEFAULT_PAGE,
        limit = INVOICE_PAGINATION.DEFAULT_LIMIT,
        agentId,
    } = options;

    const skip = (page - 1) * limit;

    const whereClause: Record<string, unknown> = {
        ...(agentId ? { agentId } : {}),
        ...(status ? { status } : {}),
        ...(search
            ? {
                OR: [
                    { invoiceNumber: { contains: search, mode: 'insensitive' } },
                    { property: { title: { contains: search, mode: 'insensitive' } } },
                    { property: { address: { contains: search, mode: 'insensitive' } } },
                    { agent: { name: { contains: search, mode: 'insensitive' } } },
                    { deal: { buyer: { name: { contains: search, mode: 'insensitive' } } } },
                ],
            }
            : {}),
    };

    const total = await prisma.invoice.count({ where: whereClause });
    const data = await prisma.invoice.findMany({
        where: whereClause,
        orderBy: { [sortField]: sortDirection },
        skip,
        take: limit,
        include: invoiceInclude,
    });

    return {
        data: data as InvoiceRecord[],
        total,
    };
};

export const markAsPaid = (
    id: string,
    data: MarkInvoicePaidRepoInput,
): Promise<InvoiceRecord> => {
    return prisma.invoice.update({
        where: { id },
        data: {
            status: INVOICE_STATUS.PAID,
            paymentReference: data.paymentReference,
            paidAt: data.paidAt,
            paidById: data.paidById,
            updatedById: data.paidById,
        },
        include: invoiceInclude,
    }) as Promise<InvoiceRecord>;
};

export const findEligibleCommissionRequests = () => {
    return prisma.commissionRequest.findMany({
        where: {
            status: COMMISSION_REQUEST_STATUS.APPROVED,
            invoice: null,
        },
        orderBy: { createdAt: 'desc' },
        include: {
            property: {
                select: { id: true, title: true, address: true, basePrice: true },
            },
            deal: {
                select: {
                    id: true,
                    dealPrice: true,
                    buyer: { select: auditUserSelect },
                },
            },
            agent: { select: auditUserSelect },
        },
    });
};