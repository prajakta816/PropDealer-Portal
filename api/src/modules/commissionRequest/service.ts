import { StatusCodes } from 'http-status-codes';
import { MESSAGES } from '../../constants/messages.js';
import { DEAL_STATUS } from '../../constants/property.js';
import { ROLES } from '../../constants/roles.js';
import { findById as findDealById } from '../deal/repository.js';
import {
  createRecord,
  findByDealId,
  findById,
  findAllByAgent,
  type FindAllByAgentOptions,
} from './repository.js';
import type { CommissionRequestRecord } from './types.js';
import type { CreateCommissionRequestInput } from './validation.js';

const createServiceError = (message: string, statusCode: number) => {
  const error = new Error(message) as Error & { statusCode: number };
  error.statusCode = statusCode;
  return error;
};

export const createCommissionRequest = async (
  actorId: string,
  input: CreateCommissionRequestInput,
): Promise<CommissionRequestRecord> => {

  const deal = await findDealById(input.dealId);
  if (!deal) {
    throw createServiceError(
      MESSAGES.ERROR.DEAL_NOT_FOUND,
      StatusCodes.NOT_FOUND,
    );
  }

  if (deal.status !== DEAL_STATUS.CLOSED) {
    throw createServiceError(
      MESSAGES.ERROR.COMMISSION_DEAL_NOT_CLOSED,
      StatusCodes.BAD_REQUEST,
    );
  }

  if (deal.createdById !== actorId) {
    throw createServiceError(
      MESSAGES.ERROR.COMMISSION_ONLY_AGENT_ALLOWED,
      StatusCodes.FORBIDDEN,
    );
  }

  const existingRequest = await findByDealId(input.dealId);
  if (existingRequest) {
    throw createServiceError(
      MESSAGES.ERROR.COMMISSION_REQUEST_ALREADY_EXISTS,
      StatusCodes.CONFLICT,
    );
  }

  if (input.amount <= 0 || input.amount > deal.dealPrice) {
    throw createServiceError(
      MESSAGES.ERROR.COMMISSION_AMOUNT_INVALID,
      StatusCodes.BAD_REQUEST,
    );
  }

  if (input.percentage <= 0 || input.percentage > 100) {
    throw createServiceError(
      MESSAGES.ERROR.COMMISSION_PERCENTAGE_INVALID,
      StatusCodes.BAD_REQUEST,
    );
  }

  return createRecord({
    dealId: input.dealId,
    propertyId: deal.propertyId,
    agentId: actorId,
    amount: input.amount,
    percentage: input.percentage,
    createdById: actorId,
    updatedById: actorId,
  });
};

export const getMyCommissionRequests = async (
  agentId: string,
  options: FindAllByAgentOptions = {},
): Promise<{ data: CommissionRequestRecord[]; total: number }> => {
  return findAllByAgent(agentId, options);
};

export const getCommissionRequestById = async (
  id: string,
  actorId: string,
  actorRole: string,
): Promise<CommissionRequestRecord> => {
  const record = await findById(id);
  if (!record) {
    throw createServiceError(
      MESSAGES.ERROR.COMMISSION_REQUEST_NOT_FOUND,
      StatusCodes.NOT_FOUND,
    );
  }

  if (actorRole === ROLES.AGENT && record.agentId !== actorId) {
    throw createServiceError(
      MESSAGES.ERROR.UNAUTHORIZED,
      StatusCodes.FORBIDDEN,
    );
  }

  return record;
};