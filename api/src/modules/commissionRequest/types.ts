import type { CommissionRequestStatus } from '../../constants/commission.js';

export interface AuditUser {
  id: string;
  name: string;
  email: string;
}

export interface CommissionPropertySummary {
  id: string;
  title: string;
  address: string;
  basePrice: number;
}

export interface CommissionBuyerSummary {
  id: string;
  name: string;
  email: string;
}

export interface CommissionDealSummary {
  id: string;
  dealPrice: number;
  status: string;
  createdAt: Date;
  buyer?: CommissionBuyerSummary;
}

export interface CommissionAgentSummary {
  id: string;
  name: string;
  email: string;
}

export interface CreateCommissionRequestRepoInput {
  dealId: string;
  propertyId: string;
  agentId: string;
  amount: number;
  percentage: number;
  createdById: string;
  updatedById: string;
}

export interface CommissionRequestRecord {
  id: string;
  dealId: string;
  propertyId: string;
  agentId: string;
  amount: number;
  percentage: number;
  status: CommissionRequestStatus;
  rejectionComment?: string | null;
  reviewedAt?: Date | null;
  reviewedById?: string | null;
  reviewedBy?: AuditUser | null;
  createdAt: Date;
  createdById: string | null;
  createdBy?: AuditUser | null;
  updatedAt: Date;
  updatedById: string | null;
  updatedBy?: AuditUser | null;
  deal?: CommissionDealSummary;
  property?: CommissionPropertySummary;
  agent?: CommissionAgentSummary;
}