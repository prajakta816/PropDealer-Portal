import apiClient from './apiClient';
import { executeApiCall } from './apiHandler';
import {
  COMMISSION_MESSAGES,
  type CommissionRequestItem,
  type CommissionRequestStatus,
  type CommissionSortField,
} from '../constants/commissions';
import type { SortDirection } from '../constants/properties';

export interface CreateCommissionRequestPayload {
  dealId: string;
  amount: number;
  percentage: number;
}

export interface ReviewCommissionPayload {
  action: CommissionRequestStatus;
  comment?: string;
}

export interface CommissionQueryParams {
  search?: string;
  status?: CommissionRequestStatus;
  sortField?: CommissionSortField;
  sortDirection?: SortDirection;
  page?: number;
  limit?: number;
}

export interface PaginatedCommissionData {
  items: CommissionRequestItem[];
  total: number;
  page: number;
  limit: number;
}


export function createCommissionRequestApi(
  payload: CreateCommissionRequestPayload,
): Promise<CommissionRequestItem> {
  return executeApiCall(
    () => apiClient.post('/commission-requests', payload),
    COMMISSION_MESSAGES.TOAST_CREATE_ERROR,
  );
}


export function getMyCommissionRequestsApi(
  params?: CommissionQueryParams,
): Promise<PaginatedCommissionData> {
  return executeApiCall(
    () =>
      apiClient.get('/commission-requests/my', {
        params,
      }),
    COMMISSION_MESSAGES.TOAST_FETCH_ERROR,
  );
}

export function getAllCommissionRequestsApi(
  params?: CommissionQueryParams,
): Promise<PaginatedCommissionData> {
  return executeApiCall(
    () =>
      apiClient.get('/commission-requests', {
        params,
      }),
    COMMISSION_MESSAGES.TOAST_FETCH_ERROR,
  );
}


export function getCommissionRequestByIdApi(
  id: string,
): Promise<CommissionRequestItem> {
  return executeApiCall(
    () => apiClient.get(`/commission-requests/${id}`),
    COMMISSION_MESSAGES.TOAST_FETCH_ERROR,
  );
}

export function reviewCommissionRequestApi(
  id: string,
  payload: ReviewCommissionPayload,
): Promise<CommissionRequestItem> {
  return executeApiCall(
    () => apiClient.patch(`/commission-requests/${id}/review`, payload),
    COMMISSION_MESSAGES.TOAST_REVIEW_ERROR,
  );
}