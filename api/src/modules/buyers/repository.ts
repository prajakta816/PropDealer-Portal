import { prisma } from '../../../prisma/prisma.js';
import {
  BUYER_DEAL_FILTERS,
  BUYER_PAGINATION,
  BUYER_SORT_FIELDS,
  type BuyerDealFilter,
  type BuyerSortField,
} from '../../constants/buyer.js';
import {
  DEAL_STATUS,
  SORT_DIRECTION,
  type SortDirection,
} from '../../constants/property.js';
import type {
  CreateBuyerRepoInput,
  UpdateBuyerRepoInput,
  BuyerRecord,
  PaginatedBuyersResult,
} from './types.js';

const auditUserSelect = {
  id: true,
  name: true,
  email: true,
} as const;

export interface FindAllBuyersOptions {
  search?: string;
  dealFilter?: BuyerDealFilter;
  sortField?: BuyerSortField;
  sortDirection?: SortDirection;
  page?: number;
  limit?: number;
}

export const findAll = async (
  options: FindAllBuyersOptions = {},
): Promise<PaginatedBuyersResult> => {
  const {
    search,
    dealFilter,
    sortField = BUYER_SORT_FIELDS.NAME,
    sortDirection = SORT_DIRECTION.ASC,
    page = BUYER_PAGINATION.DEFAULT_PAGE,
    limit = BUYER_PAGINATION.DEFAULT_LIMIT,
  } = options;

  const skip = (page - 1) * limit;

  const dealWhere =
    dealFilter === BUYER_DEAL_FILTERS.WITH_DEALS
      ? { deals: { some: {} } }
      : dealFilter === BUYER_DEAL_FILTERS.WITHOUT_DEALS
        ? { deals: { none: {} } }
        : dealFilter === BUYER_DEAL_FILTERS.CLOSED_DEALS
          ? { deals: { some: { status: DEAL_STATUS.CLOSED } } }
          : {};

  const where = {
    ...dealWhere,
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' as const } },
            { email: { contains: search, mode: 'insensitive' as const } },
          ],
        }
      : {}),
  };

  const [total, items] = await Promise.all([
    prisma.buyer.count({ where }),
    prisma.buyer.findMany({
      where,
      orderBy: [{ [sortField]: sortDirection }, { createdAt: 'desc' }],
      skip,
      take: limit,
      include: {
        createdBy: {
          select: auditUserSelect,
        },
        updatedBy: {
          select: auditUserSelect,
        },
      },
    }),
  ]);

  return {
    items,
    total,
    page,
    limit,
  };
};

export const findById = (id: string): Promise<BuyerRecord | null> => {
  return prisma.buyer.findUnique({
    where: { id },
    include: {
      createdBy: {
        select: auditUserSelect,
      },
      updatedBy: {
        select: auditUserSelect,
      },
    },
  });
};

export const findByEmail = (email: string): Promise<BuyerRecord | null> => {
  return prisma.buyer.findFirst({
    where: {
      email: {
        equals: email,
        mode: 'insensitive',
      },
    },
  });
};

export const create = (data: CreateBuyerRepoInput): Promise<BuyerRecord> => {
  return prisma.buyer.create({
    data: {
      name: data.name,
      email: data.email,
      createdById: data.createdById,
      updatedById: data.updatedById,
    },
    include: {
      createdBy: {
        select: auditUserSelect,
      },
      updatedBy: {
        select: auditUserSelect,
      },
    },
  });
};

export const update = (
  id: string,
  data: UpdateBuyerRepoInput,
): Promise<BuyerRecord> => {
  return prisma.buyer.update({
    where: { id },
    data: {
      ...(data.name ? { name: data.name } : {}),
      ...(data.email ? { email: data.email } : {}),
      updatedById: data.updatedById,
    },
    include: {
      createdBy: {
        select: auditUserSelect,
      },
      updatedBy: {
        select: auditUserSelect,
      },
    },
  });
};

export const remove = (id: string): Promise<BuyerRecord> => {
  return prisma.buyer.delete({
    where: { id },
  });
};