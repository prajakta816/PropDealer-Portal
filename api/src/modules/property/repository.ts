import { prisma } from '../../../prisma/prisma.js';
import { PROPERTY_SORT_FIELDS, SORT_DIRECTION } from '../../constants/property.js';
import type { PropertyStatus, PropertySortField, SortDirection } from '../../constants/property.js';
import type {
  CreatePropertyRepoInput,
  UpdatePropertyRepoInput,
  PropertyRecord,
  PropertyDealSummary,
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
}


export const findAll = async (
  options: FindAllPropertiesOptions = {},
): Promise<PropertyRecord[]> => {
  const {
    search,
    status,
    sortField = PROPERTY_SORT_FIELDS.TITLE,
    sortDirection = SORT_DIRECTION.ASC,
  } = options;

  const rows = await prisma.property.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(search
        ? {
          OR: [
            { title: { contains: search, mode: 'insensitive' } },
            { address: { contains: search, mode: 'insensitive' } },
          ],
        }
        : {}),
    },
    orderBy: { [sortField]: sortDirection },
    include: propertyInclude,
  });
  return rows.map(normaliseProperty);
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