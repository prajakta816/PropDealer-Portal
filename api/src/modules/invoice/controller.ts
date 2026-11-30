import type { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { MESSAGES } from '../../constants/messages.js';
import type { InvoiceSortField, InvoiceStatus } from '../../constants/invoice.js';
import type { SortDirection } from '../../constants/property.js';
import {
    createInvoice,
    getEligibleCommissionRequests,
    getInvoiceById,
    getInvoices,
    markInvoiceAsPaid,
} from './service.js';
import type { CreateInvoiceInput, MarkInvoicePaidInput } from './validation.js';

export const create = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const input = req.body as CreateInvoiceInput;
        const data = await createInvoice(req.user!.id, input);

        return res.status(StatusCodes.CREATED).json({
            success: true,
            message: MESSAGES.SUCCESS.INVOICE_CREATED,
            data,
        });
    } catch (error) {
        next(error);
    }
};

export const getAll = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { search, status, sortField, sortDirection, page, limit } = req.query;

        const result = await getInvoices(req.user!.id, req.user!.role, {
            search: typeof search === 'string' ? search : undefined,
            status: typeof status === 'string' ? (status as InvoiceStatus) : undefined,
            sortField:
                typeof sortField === 'string' ? (sortField as InvoiceSortField) : undefined,
            sortDirection:
                typeof sortDirection === 'string'
                    ? (sortDirection as SortDirection)
                    : undefined,
            page: page ? Number(page) : undefined,
            limit: limit ? Number(limit) : undefined,
        });

        return res.status(StatusCodes.OK).json({
            success: true,
            message: MESSAGES.SUCCESS.INVOICES_RETRIEVED,
            data: {
                items: result.data,
                total: result.total,
                page: page ? Number(page) : 1,
                limit: limit ? Number(limit) : 10,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const getEligibleRequests = async (
    _req: Request,
    res: Response,
    next: NextFunction,
) => {
    try {
        const data = await getEligibleCommissionRequests();
        return res.status(StatusCodes.OK).json({
            success: true,
            message: MESSAGES.SUCCESS.COMMISSION_REQUESTS_RETRIEVED,
            data,
        });
    } catch (error) {
        next(error);
    }
};

export const getById = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const data = await getInvoiceById(
            req.params.id as string,
            req.user!.id,
            req.user!.role,
        );

        return res.status(StatusCodes.OK).json({
            success: true,
            message: MESSAGES.SUCCESS.INVOICE_RETRIEVED,
            data,
        });
    } catch (error) {
        next(error);
    }
};

export const markPaid = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const input = req.body as MarkInvoicePaidInput;
        const data = await markInvoiceAsPaid(
            req.params.id as string,
            req.user!.id,
            input,
        );

        return res.status(StatusCodes.OK).json({
            success: true,
            message: MESSAGES.SUCCESS.INVOICE_MARKED_PAID,
            data,
        });
    } catch (error) {
        next(error);
    }
};