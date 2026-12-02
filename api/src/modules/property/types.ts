import type { PropertyStatus, DealStatus } from '../../constants/property.js';

export interface AuditUser {
  id: string;
  name: string;
  email: string;
}

export interface CreatePropertyRepoInput {
  title: string;
  address: string;
  basePrice: number;
  createdById: string;
  updatedById: string;
}

export interface UpdatePropertyRepoInput {
  title?: string;
  address?: string;
  basePrice?: number;
  updatedById: string;
}

export interface PropertyBuyerSummary {
  id: string;
  name: string;
  email: string;
}

export interface PropertyDealCommissionSummary {
  id: string;
  status: string;
}

export interface PropertyDealSummary {
  id: string;
  dealPrice: number;
  status: DealStatus;
  createdAt: Date;
  buyer?: PropertyBuyerSummary;
  commissionRequest?: PropertyDealCommissionSummary | null;
}

export interface PropertyRecord {
  id: string;
  title: string;
  address: string;
  basePrice: number;
  status: PropertyStatus;
  createdAt: Date;
  createdById: string | null;
  createdBy?: AuditUser | null;
  updatedAt: Date;
  updatedById: string | null;
  updatedBy?: AuditUser | null;
  deals?: PropertyDealSummary[];
  // we include deals here so the frontend doesnt need to fetch them separately
}

export interface PaginatedPropertiesResult {
  items: PropertyRecord[];
  total: number;
  page: number;
  limit: number;
}