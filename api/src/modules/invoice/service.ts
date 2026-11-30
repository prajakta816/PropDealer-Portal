import { StatusCodes } from 'http-status-codes';
import { MESSAGES } from '../../constants/messages.js';
import { COMMISSION_REQUEST_STATUS } from '../../constants/commission.js';
import { INVOICE_STATUS } from '../../constants/invoice.js';
import { ROLES } from '../../constants/roles.js';
import { findById as findCommissionRequestById } from '../commissionRequest/repository.js';
import {
    createRecord,
    findAll,
    findByCommissionRequestId,
    findById,
    findByPropertyId,
    findEligibleCommissionRequests,
    markAsPaid,
    type FindAllInvoicesOptions,
} from './repository.js';
import type { InvoiceRecord } from './types.js';
import type { CreateInvoiceInput, MarkInvoicePaidInput } from './validation.js';

const createServiceError = (message: string, statusCode: number) => {
    const error = new Error(message) as Error & { statusCode: number };
    error.statusCode = statusCode;
    return error;
};

const generateInvoiceNumber = (): string => {
    const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randomPart = Math.floor(1000 + Math.random() * 9000);
    return `INV-${datePart}-${randomPart}`;
};

export const createInvoice = async (
    actorId: string,
    input: CreateInvoiceInput,
): Promise<InvoiceRecord> => {
    const commissionRequest = await findCommissionRequestById(input.commissionRequestId);
    if (!commissionRequest) {
        throw createServiceError(
            MESSAGES.ERROR.COMMISSION_REQUEST_NOT_FOUND,
            StatusCodes.NOT_FOUND,
        );
    }

    // commission request must be approved before we can make invoice for it
    if (commissionRequest.status !== COMMISSION_REQUEST_STATUS.APPROVED) {
        throw createServiceError(
            MESSAGES.ERROR.INVOICE_REQUEST_NOT_APPROVED,
            StatusCodes.BAD_REQUEST,
        );
    }

    // check if invoice already exists for this request or property
    const existingByRequest = await findByCommissionRequestId(commissionRequest.id);
    if (existingByRequest) {
        throw createServiceError(
            MESSAGES.ERROR.INVOICE_ALREADY_EXISTS,
            StatusCodes.CONFLICT,
        );
    }

    const existingByProperty = await findByPropertyId(commissionRequest.propertyId);
    if (existingByProperty) {
        throw createServiceError(
            MESSAGES.ERROR.INVOICE_ALREADY_EXISTS,
            StatusCodes.CONFLICT,
        );
    }

    return createRecord({
        invoiceNumber: generateInvoiceNumber(),
        commissionRequestId: commissionRequest.id,
        propertyId: commissionRequest.propertyId,
        dealId: commissionRequest.dealId,
        agentId: commissionRequest.agentId,
        amount: commissionRequest.amount,
        createdById: actorId,
        updatedById: actorId,
    });
};

export const getInvoices = async (
    actorId: string,
    actorRole: string,
    options: Omit<FindAllInvoicesOptions, 'agentId'> = {},
): Promise<{ data: InvoiceRecord[]; total: number }> => {
    // agent should only see their own invoices
    const agentId = actorRole === ROLES.AGENT ? actorId : undefined;
    return findAll({ ...options, agentId });
};

export const getInvoiceById = async (
    id: string,
    actorId: string,
    actorRole: string,
): Promise<InvoiceRecord> => {
    const invoice = await findById(id);
    if (!invoice) {
        throw createServiceError(
            MESSAGES.ERROR.INVOICE_NOT_FOUND,
            StatusCodes.NOT_FOUND,
        );
    }

    if (actorRole === ROLES.AGENT && invoice.agentId !== actorId) {
        throw createServiceError(
            MESSAGES.ERROR.UNAUTHORIZED,
            StatusCodes.FORBIDDEN,
        );
    }

    return invoice;
};

export const markInvoiceAsPaid = async (
    id: string,
    actorId: string,
    input: MarkInvoicePaidInput,
): Promise<InvoiceRecord> => {
    const invoice = await findById(id);
    if (!invoice) {
        throw createServiceError(
            MESSAGES.ERROR.INVOICE_NOT_FOUND,
            StatusCodes.NOT_FOUND,
        );
    }

    // cant mark as paid if its already paid
    if (invoice.status !== INVOICE_STATUS.PENDING) {
        throw createServiceError(
            MESSAGES.ERROR.INVOICE_ALREADY_PAID,
            StatusCodes.BAD_REQUEST,
        );
    }

    return markAsPaid(id, {
        paymentReference: input.paymentReference.trim(),
        paidById: actorId,
        paidAt: new Date(),
    });
};

export const getEligibleCommissionRequests = async () => {
    return findEligibleCommissionRequests();
};