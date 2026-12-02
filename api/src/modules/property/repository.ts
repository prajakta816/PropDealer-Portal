import { prisma } from '../../../prisma/prisma.js';
import {
  PROPERTY_PAGINATION,
  PROPERTY_SORT_FIELDS,
  SORT_DIRECTION,
} from '../../constants/property.js';
import type { PropertyStatus, PropertySortField, SortDirection } from '../../constants/property.js';
import type {
  CreatePropertyRepoInput,
  UpdatePropertyRepoInput,
  PropertyRecord,
  PropertyDealSummary,
  PaginatedPropertiesResult,
} from './types.js';


const auditUserSelect = {
  id: true,
  name: true,
  email: true,
} as const;

const dealSummarySelect = {
  id: true,
  dealPrice: true,
  status: true,
  createdAt: true,
  buyer: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
  commissionRequests: {
    select: {
      id: true,
      status: true,
    },
    orderBy: { createdAt: 'desc' as const },
    take: 1,
  },
} as const;

// prisma gives commissionRequests as array but we only need the latest one
// so this helper picks the first item from the array
type RawDealRow = {
  id: string;
  dealPrice: number;
  status: string;
  createdAt: Date;
  buyer?: { id: string; name: string; email: string } | null;
  commissionRequests: { id: string; status: string }[];
};

function normaliseDeal(raw: RawDealRow): PropertyDealSummary {
  const { commissionRequests, buyer, status, ...rest } = raw;
  return {
    ...rest,
    status: status as PropertyDealSummary['status'],
    buyer: buyer ?? undefined,
    commissionRequest: commissionRequests[0] ?? null,
  };
}

function normaliseProperty(property: { deals?: RawDealRow[]; [key: string]: unknown }): PropertyRecord {
  return {
    ...property,
    deals: property.deals ? property.deals.map(normaliseDeal) : undefined,
  } as PropertyRecord;
}

const propertyInclude = {
  createdBy: { select: auditUserSelect },
  updatedBy: { select: auditUserSelect },
  deals: { select: dealSummarySelect },

} as const;


export interface FindAllPropertiesOptions {
  search?: string;
  status?: PropertyStatus;
  sortField?: PropertySortField;
  sortDirection?: SortDirection;
  page?: number;
  limit?: number;
}


export const findAll = async (
  options: FindAllPropertiesOptions = {},
): Promise<PaginatedPropertiesResult> => {
  const {
    search,
    status,
    sortField = PROPERTY_SORT_FIELDS.TITLE,
    sortDirection = SORT_DIRECTION.ASC,
    page = PROPERTY_PAGINATION.DEFAULT_PAGE,
    limit = PROPERTY_PAGINATION.DEFAULT_LIMIT,
  } = options;

  const skip = (page - 1) * limit;

  const where = {
    ...(status ? { status } : {}),
    ...(search
      ? {
          OR: [
            { title: { contains: search, mode: 'insensitive' as const } },
            { address: { contains: search, mode: 'insensitive' as const } },
          ],
        }
      : {}),
  };

  const [total, rows] = await Promise.all([
    prisma.property.count({ where }),
    prisma.property.findMany({
      where,
      orderBy: [{ [sortField]: sortDirection }, { createdAt: 'desc' }],
      skip,
      take: limit,
      include: propertyInclude,
    }),
  ]);

  return {
    items: rows.map(normaliseProperty),
    total,
    page,
    limit,
  };
};

export const findById = async (id: string): Promise<PropertyRecord | null> => {
  const row = await prisma.property.findUnique({
    where: { id },
    include: propertyInclude,
  });
  return row ? normaliseProperty(row) : null;
};

export const findByTitle = (title: string): Promise<PropertyRecord | null> => {
  return prisma.property.findFirst({
    where: {
      title: {
        equals: title,
        mode: 'insensitive',
      },
    },
  }) as Promise<PropertyRecord | null>;
};

export const findByAddress = (address: string): Promise<PropertyRecord | null> => {
  return prisma.property.findFirst({
    where: {
      address: {
        equals: address,
        mode: 'insensitive',
      },
    },
  }) as Promise<PropertyRecord | null>;
};

export const createRecord = async (
  data: CreatePropertyRepoInput,
): Promise<PropertyRecord> => {
  const row = await prisma.property.create({
    data: {
      title: data.title,
      address: data.address,
      basePrice: data.basePrice,
      createdById: data.createdById,
      updatedById: data.updatedById,
    },
    include: propertyInclude,
  });
  return normaliseProperty(row);
};

export const updateRecord = async (
  id: string,
  data: UpdatePropertyRepoInput,
): Promise<PropertyRecord> => {
  const row = await prisma.property.update({
    where: { id },
    data: {
      ...(data.title !== undefined ? { title: data.title } : {}),
      ...(data.address !== undefined ? { address: data.address } : {}),
      ...(data.basePrice !== undefined ? { basePrice: data.basePrice } : {}),
      updatedById: data.updatedById,
    },
    include: propertyInclude,
  });
  return normaliseProperty(row);
};

export const deleteRecord = async (id: string): Promise<PropertyRecord> => {
  const row = await prisma.property.delete({
    where: { id },
    include: propertyInclude,
  });
  return normaliseProperty(row);
};

export const countActiveOrClosedDeals = (propertyId: string): Promise<number> => {
  return prisma.deal.count({
    where: {
      propertyId,
      status: { not: 'Lost' },
    },
  });
};