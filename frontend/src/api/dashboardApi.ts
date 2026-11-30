import apiClient from './apiClient';
import { executeApiCall } from './apiHandler';

export interface DashboardStats {
  totalUsers?: number;
  totalBuyers?: number;
  totalProperties?: number;
  closedDeals?: number;
  myClosedDeals?: number;
  myActiveCommissions?: number;
  myApprovedCommissions?: number;
  myPendingInvoices?: number;
  myPaidInvoices?: number;
  activeCommissions?: number;
  approvedCommissions?: number;
  rejectedCommissions?: number;
  pendingInvoices?: number;
  paidInvoices?: number;
}

export function getDashboardStatsApi(): Promise<DashboardStats> {
  return executeApiCall(
    () => apiClient.get('/dashboard/stats'),
    'Unable to load dashboard statistics.',
  );
}
