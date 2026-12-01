
import { type Request, type Response, type NextFunction } from 'express';
import { Prisma } from '../../../generated/prisma/client.js';
import {
  createUserService,
  getAllUsersService,
  updateUserService,
} from './users.service.js';
import type { CreateUserInput, UpdateUserInput } from './users.validation.js';

import { MESSAGES } from '../../constants/messages.js';
import { StatusCodes } from 'http-status-codes';
import { ROLES } from '../../constants/roles.js';
import { ENTITY_TYPES } from '../../constants/entityTypes.js';
import type { UserFilterRole, UserSortField } from '../../constants/user.js';
import type { SortDirection } from '../../constants/property.js';

export const getAllUsers = async (req: Request, res: Response, next: NextFunction,) => {
  try {
    // const users = await getAllUsersService();
    const { search, role, sortField, sortDirection, page, limit } = req.query;

    const result = await getAllUsersService({
      search: typeof search === 'string' && search.trim() ? search.trim() : undefined,
      role: typeof role === 'string' ? (role as UserFilterRole) : undefined,
      sortField: typeof sortField === 'string' ? (sortField as UserSortField) : undefined,
      sortDirection: typeof sortDirection === 'string' ? (sortDirection as SortDirection) : undefined,
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
    });

    return res.status(StatusCodes.OK).json({
      success: true,
      message: MESSAGES.SUCCESS.USERS_RETRIEVED,
      data: result
    })
  } catch (error) {
    next(error)
  }
}

export const createUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const input = req.body as CreateUserInput;

    if (
      input.entityType === ENTITY_TYPES.USER &&
      req.user?.role !== ROLES.ADMIN
    ) {
      return res.status(StatusCodes.FORBIDDEN).json({
        success: false,
        message: MESSAGES.ERROR.UNAUTHORIZED,
      });
    }

    const createdRecord = await createUserService(input, req.user!.id);

    const isBuyer = input.entityType === ENTITY_TYPES.BUYER;

    return res.status(StatusCodes.CREATED).json({
      success: true,
      message: isBuyer
        ? MESSAGES.SUCCESS.BUYER_CREATED
        : MESSAGES.SUCCESS.USER_CREATED,
      data: createdRecord,
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      return res.status(StatusCodes.CONFLICT).json({
        success: false,
        message: MESSAGES.ERROR.EMAIL_ALREADY_EXISTS,
      });
    }

    next(error);
  }
};

export const updateUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id = req.params.id as string;
    const input = req.body as UpdateUserInput;
    const updatedRecord = await updateUserService(id, input, req.user!.id);

    return res.status(StatusCodes.OK).json({
      success: true,
      message: MESSAGES.SUCCESS.USER_UPDATED,
      data: updatedRecord,
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      return res.status(StatusCodes.CONFLICT).json({
        success: false,
        message: MESSAGES.ERROR.EMAIL_ALREADY_EXISTS,
      });
    }

    next(error);
  }
};
