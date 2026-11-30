import bcrypt from 'bcryptjs';
import { StatusCodes } from 'http-status-codes';
import { ENTITY_TYPES } from '../../constants/entityTypes.js';
import { MESSAGES } from '../../constants/messages.js';
import {
  createUser,
  createBuyer,
  deleteBuyerById,
  deleteUserById,
  findBuyerById,
  findUserById,
  getAllUsers,
  updateBuyerById,
  updateUserById,
} from './users.repository.js';
import type { CreateUserInput, UpdateUserInput } from './users.validation.js';

const createServiceError = (message: string, statusCode: number) => {
  const error = new Error(message) as Error & { statusCode: number };
  error.statusCode = statusCode;
  return error;
};

export const getAllUsersService = async () => {
  return getAllUsers();
};

export const createUserService = async (
  userData: CreateUserInput,
  actorId: string,
) => {
  if (userData.entityType === ENTITY_TYPES.BUYER) {
    return createBuyer({
      name: userData.name,
      email: userData.email,
      createdById: actorId,
      updatedById: actorId,
    });
  }

  const passwordHash = await bcrypt.hash(userData.password, 12);

  return createUser({
    name: userData.name,
    email: userData.email,
    passwordHash,
    role: userData.role,
    createdById: actorId,
    updatedById: actorId,
  });
};

export const updateUserService = async (
  id: string,
  userData: UpdateUserInput,
  actorId: string,
) => {
  if (userData.entityType === ENTITY_TYPES.BUYER) {
    const existingBuyer = await findBuyerById(id);
    if (!existingBuyer) {
      throw createServiceError(MESSAGES.ERROR.USER_NOT_FOUND, StatusCodes.NOT_FOUND);
    }

    const updated = await updateBuyerById(id, {
      ...(userData.name !== undefined ? { name: userData.name } : {}),
      ...(userData.email !== undefined ? { email: userData.email } : {}),
      updatedById: actorId,
    });

    return { ...updated, role: ENTITY_TYPES.BUYER };
  }

  const existingUser = await findUserById(id);
  if (!existingUser) {
    throw createServiceError(MESSAGES.ERROR.USER_NOT_FOUND, StatusCodes.NOT_FOUND);
  }

  const passwordHash = userData.password
    ? await bcrypt.hash(userData.password, 12)
    : undefined;

  return updateUserById(id, {
    ...(userData.name !== undefined ? { name: userData.name } : {}),
    ...(userData.email !== undefined ? { email: userData.email } : {}),
    ...(passwordHash ? { passwordHash } : {}),
    ...(userData.role !== undefined ? { role: userData.role } : {}),
    updatedById: actorId,
  });
};

export const deleteUserService = async (
  id: string,
  role: string | undefined,
  actorId: string,
) => {
  if (id === actorId) {
    throw createServiceError(
      MESSAGES.ERROR.CANNOT_DELETE_SELF,
      StatusCodes.BAD_REQUEST,
    );
  }

  if (role === ENTITY_TYPES.BUYER) {
    const existingBuyer = await findBuyerById(id);
    if (!existingBuyer) {
      throw createServiceError(MESSAGES.ERROR.USER_NOT_FOUND, StatusCodes.NOT_FOUND);
    }
    return deleteBuyerById(id);
  }

  const existingUser = await findUserById(id);
  if (!existingUser) {
    throw createServiceError(MESSAGES.ERROR.USER_NOT_FOUND, StatusCodes.NOT_FOUND);
  }
  return deleteUserById(id);
};
