import { StatusCodes } from 'http-status-codes';
import { MESSAGES } from '../../constants/messages.js';
import { COMMISSION_REQUEST_STATUS } from '../../constants/commission.js';
import { DEAL_STATUS } from '../../constants/property.js';
import { ROLES } from '../../constants/roles.js';
import { findById as findDealById } from '../deal/repository.js';
import {
  createRecord,
  findActiveByProperty,
  findApprovedByProperty,
  findById,
  findAll,
  findAllByAgent,
  updateReviewStatus,
  type FindAllByAgentOptions,
  type FindAllCommissionRequestsOptions,
} from './repository.js';
import type { CommissionRequestRecord } from './types.js';
import type {
  CreateCommissionRequestInput,
  ReviewCommissionRequestInput,
} from './validation.js';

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

  const approvedRequest = await findApprovedByProperty(deal.propertyId);
  if (approvedRequest) {
    throw createServiceError(
      MESSAGES.ERROR.COMMISSION_ALREADY_APPROVED,
      StatusCodes.CONFLICT,
    );
  }

  const activeRequest = await findActiveByProperty(deal.propertyId);
  if (activeRequest) {
    throw createServiceError(
      MESSAGES.ERROR.COMMISSION_ACTIVE_EXISTS,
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

export const getAllCommissionRequests = async (
  options: FindAllCommissionRequestsOptions = {},
): Promise<{ data: CommissionRequestRecord[]; total: number }> => {
  return findAll(options);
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

export const reviewCommissionRequest = async (
  id: string,
  actorId: string,
  input: ReviewCommissionRequestInput,
): Promise<CommissionRequestRecord> => {
  const record = await findById(id);
  if (!record) {
    throw createServiceError(
      MESSAGES.ERROR.COMMISSION_REQUEST_NOT_FOUND,
      StatusCodes.NOT_FOUND,
    );
  }

  if (record.status !== COMMISSION_REQUEST_STATUS.ACTIVE) {
    throw createServiceError(
      MESSAGES.ERROR.COMMISSION_NOT_ACTIVE,
      StatusCodes.BAD_REQUEST,
    );
  }

  if (input.action === COMMISSION_REQUEST_STATUS.APPROVED) {
    const existingApproved = await findApprovedByProperty(record.propertyId);
    if (existingApproved && existingApproved.id !== id) {
      throw createServiceError(
        MESSAGES.ERROR.COMMISSION_ALREADY_APPROVED,
        StatusCodes.CONFLICT,
      );
    }
  }

  if (
    input.action === COMMISSION_REQUEST_STATUS.REJECTED &&
    (!input.comment || input.comment.trim().length === 0)
  ) {
    throw createServiceError(
      MESSAGES.ERROR.REJECTION_COMMENT_REQUIRED,
      StatusCodes.BAD_REQUEST,
    );
  }

  return updateReviewStatus(id, {
    status: input.action,
    rejectionComment:
      input.action === COMMISSION_REQUEST_STATUS.REJECTED
        ? input.comment?.trim() ?? null
        : null,
    reviewedById: actorId,
    reviewedAt: new Date(),
  });
};