import { prisma } from '../../../prisma/prisma.js';
import {
  COMMISSION_REQUEST_STATUS,
  COMMISSION_SORT_FIELDS,
  COMMISSION_PAGINATION,
} from '../../constants/commission.js';
import { SORT_DIRECTION } from '../../constants/property.js';
import type {
  CommissionSortField,
  CommissionRequestStatus,
} from '../../constants/commission.js';
import type { SortDirection } from '../../constants/property.js';
import type {
  CreateCommissionRequestRepoInput,
  CommissionRequestRecord,
} from './types.js';

const auditUserSelect = {
  id: true,
  name: true,
  email: true,
} as const;

const propertySummarySelect = {
  id: true,
  title: true,
  address: true,
  basePrice: true,
} as const;

const buyerSummarySelect = {
  id: true,
  name: true,
  email: true,
} as const;

const dealSummarySelect = {
  id: true,
  dealPrice: true,
  status: true,
  createdAt: true,
  buyer: { select: buyerSummarySelect },
} as const;

const agentSummarySelect = {
  id: true,
  name: true,
  email: true,
} as const;

const commissionRequestInclude = {
  deal: { select: dealSummarySelect },
  property: { select: propertySummarySelect },
  agent: { select: agentSummarySelect },
  reviewedBy: { select: auditUserSelect },
  createdBy: { select: auditUserSelect },
  updatedBy: { select: auditUserSelect },
} as const;

export interface FindAllCommissionRequestsOptions {
  search?: string;
  status?: CommissionRequestStatus;
  sortField?: CommissionSortField;
  sortDirection?: SortDirection;
  page?: number;
  limit?: number;
  agentId?: string;
}

export type FindAllByAgentOptions = Omit<FindAllCommissionRequestsOptions, 'agentId'>;

export const createRecord = (
  data: CreateCommissionRequestRepoInput,
): Promise<CommissionRequestRecord> => {
  return prisma.commissionRequest.create({
    data: {
      dealId: data.dealId,
      propertyId: data.propertyId,
      agentId: data.agentId,
      amount: data.amount,
      percentage: data.percentage,
      createdById: data.createdById,
      updatedById: data.updatedById,
    },
    include: commissionRequestInclude,
  }) as Promise<CommissionRequestRecord>;
};

export const findByDealId = (
  dealId: string,
): Promise<CommissionRequestRecord | null> => {
  return prisma.commissionRequest.findFirst({
    where: { dealId },
    orderBy: { createdAt: 'desc' },
    include: commissionRequestInclude,
  }) as Promise<CommissionRequestRecord | null>;
};

export const findActiveByProperty = (
  propertyId: string,
): Promise<CommissionRequestRecord | null> => {
  return prisma.commissionRequest.findFirst({
    where: {
      propertyId,
      status: COMMISSION_REQUEST_STATUS.ACTIVE,
    },
    include: commissionRequestInclude,
  }) as Promise<CommissionRequestRecord | null>;
};

export const findApprovedByProperty = (
  propertyId: string,
): Promise<CommissionRequestRecord | null> => {
  return prisma.commissionRequest.findFirst({
    where: {
      propertyId,
      status: COMMISSION_REQUEST_STATUS.APPROVED,
    },
    include: commissionRequestInclude,
  }) as Promise<CommissionRequestRecord | null>;
};

export interface UpdateCommissionReviewInput {
  status: CommissionRequestStatus;
  rejectionComment?: string | null;
  reviewedById: string;
  reviewedAt: Date;
}

export const updateReviewStatus = (
  id: string,
  data: UpdateCommissionReviewInput,
): Promise<CommissionRequestRecord> => {
  return prisma.commissionRequest.update({
    where: { id },
    data: {
      status: data.status,
      rejectionComment: data.rejectionComment,
      reviewedById: data.reviewedById,
      reviewedAt: data.reviewedAt,
      updatedById: data.reviewedById,
    },
    include: commissionRequestInclude,
  }) as Promise<CommissionRequestRecord>;
};

export const findById = (
  id: string,
): Promise<CommissionRequestRecord | null> => {
  return prisma.commissionRequest.findUnique({
    where: { id },
    include: commissionRequestInclude,
  }) as Promise<CommissionRequestRecord | null>;
};

export const findAll = async (
  options: FindAllCommissionRequestsOptions = {},
): Promise<{ data: CommissionRequestRecord[]; total: number }> => {
  const {
    search,
    status,
    sortField = COMMISSION_SORT_FIELDS.CREATED_AT,
    sortDirection = SORT_DIRECTION.DESC,
    page = COMMISSION_PAGINATION.DEFAULT_PAGE,
    limit = COMMISSION_PAGINATION.DEFAULT_LIMIT,
    agentId,
  } = options;

  const skip = (page - 1) * limit;

  const whereClause: Record<string, unknown> = {
    ...(agentId ? { agentId } : {}),
    ...(status ? { status } : {}),
    ...(search
      ? {
        OR: [
          {
            property: {
              title: { contains: search, mode: 'insensitive' },
            },
          },
          {
            property: {
              address: { contains: search, mode: 'insensitive' },
            },
          },
          {
            deal: {
              buyer: {
                name: { contains: search, mode: 'insensitive' },
              },
            },
          },
          {
            agent: {
              name: { contains: search, mode: 'insensitive' },
            },
          },
        ],
      }
      : {}),
  };

  const [total, data] = await Promise.all([
    prisma.commissionRequest.count({ where: whereClause }),
    prisma.commissionRequest.findMany({
      where: whereClause,
      orderBy: { [sortField]: sortDirection },
      skip,
      take: limit,
      include: commissionRequestInclude,
    }),
  ]);

  return {
    data: data as CommissionRequestRecord[],
    total,
  };
};

export const findAllByAgent = async (
  agentId: string,
  options: FindAllByAgentOptions = {},
): Promise<{ data: CommissionRequestRecord[]; total: number }> => {
  return findAll({ ...options, agentId });
};