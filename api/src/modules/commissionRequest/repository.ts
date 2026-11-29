import { prisma } from '../../../prisma/prisma.js';
import {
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
  createdBy: { select: auditUserSelect },
  updatedBy: { select: auditUserSelect },
} as const;

export interface FindAllByAgentOptions {
  search?: string;
  status?: CommissionRequestStatus;
  sortField?: CommissionSortField;
  sortDirection?: SortDirection;
  page?: number;
  limit?: number;
}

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
  return prisma.commissionRequest.findUnique({
    where: { dealId },
    include: commissionRequestInclude,
  }) as Promise<CommissionRequestRecord | null>;
};

export const findById = (
  id: string,
): Promise<CommissionRequestRecord | null> => {
  return prisma.commissionRequest.findUnique({
    where: { id },
    include: commissionRequestInclude,
  }) as Promise<CommissionRequestRecord | null>;
};

export const findAllByAgent = async (
  agentId: string,
  options: FindAllByAgentOptions = {},
): Promise<{ data: CommissionRequestRecord[]; total: number }> => {
  const {
    search,
    status,
    sortField = COMMISSION_SORT_FIELDS.CREATED_AT,
    sortDirection = SORT_DIRECTION.DESC,
    page = COMMISSION_PAGINATION.DEFAULT_PAGE,
    limit = COMMISSION_PAGINATION.DEFAULT_LIMIT,
  } = options;

  const skip = (page - 1) * limit;

  const whereClause: Record<string, unknown> = {
    agentId,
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