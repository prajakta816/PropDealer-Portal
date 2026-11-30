import type { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { MESSAGES } from '../../constants/messages.js';
import type {
  CommissionRequestStatus,
  CommissionSortField,
} from '../../constants/commission.js';
import type { SortDirection } from '../../constants/property.js';
import {
  createCommissionRequest,
  getMyCommissionRequests,
  getAllCommissionRequests,
  getCommissionRequestById,
  reviewCommissionRequest,
} from './service.js';
import type {
  CreateCommissionRequestInput,
  ReviewCommissionRequestInput,
} from './validation.js';

export const create = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const input = req.body as CreateCommissionRequestInput;
    const actorId = req.user!.id;

    const data = await createCommissionRequest(actorId, input);

    return res.status(StatusCodes.CREATED).json({
      success: true,
      message: MESSAGES.SUCCESS.COMMISSION_REQUEST_CREATED,
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const getMyRequests = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const actorId = req.user!.id;
    const { search, status, sortField, sortDirection, page, limit } = req.query;

    const result = await getMyCommissionRequests(actorId, {
      search: typeof search === 'string' ? search : undefined,
      status:
        typeof status === 'string'
          ? (status as CommissionRequestStatus)
          : undefined,
      sortField:
        typeof sortField === 'string'
          ? (sortField as CommissionSortField)
          : undefined,
      sortDirection:
        typeof sortDirection === 'string'
          ? (sortDirection as SortDirection)
          : undefined,
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
    });

    return res.status(StatusCodes.OK).json({
      success: true,
      message: MESSAGES.SUCCESS.COMMISSION_REQUESTS_RETRIEVED,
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

export const getAll = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { search, status, sortField, sortDirection, page, limit } = req.query;

    const result = await getAllCommissionRequests({
      search: typeof search === 'string' ? search : undefined,
      status:
        typeof status === 'string'
          ? (status as CommissionRequestStatus)
          : undefined,
      sortField:
        typeof sortField === 'string'
          ? (sortField as CommissionSortField)
          : undefined,
      sortDirection:
        typeof sortDirection === 'string'
          ? (sortDirection as SortDirection)
          : undefined,
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
    });

    return res.status(StatusCodes.OK).json({
      success: true,
      message: MESSAGES.SUCCESS.COMMISSION_REQUESTS_RETRIEVED,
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

export const getById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id = req.params.id as string;
    const actorId = req.user!.id;
    const actorRole = req.user!.role;

    const data = await getCommissionRequestById(id, actorId, actorRole);

    return res.status(StatusCodes.OK).json({
      success: true,
      message: MESSAGES.SUCCESS.COMMISSION_REQUEST_RETRIEVED,
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const review = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id = req.params.id as string;
    const actorId = req.user!.id;
    const input = req.body as ReviewCommissionRequestInput;

    const data = await reviewCommissionRequest(id, actorId, input);

    return res.status(StatusCodes.OK).json({
      success: true,
      message: MESSAGES.SUCCESS.COMMISSION_REQUEST_REVIEWED,
      data,
    });
  } catch (error) {
    next(error);
  }
};