export const COMMISSION_REQUEST_STATUS = {
  PENDING: 'Pending',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
} as const;

export type CommissionRequestStatus =
  (typeof COMMISSION_REQUEST_STATUS)[keyof typeof COMMISSION_REQUEST_STATUS];

export const COMMISSION_SORT_FIELDS = {
  CREATED_AT: 'createdAt',
  AMOUNT: 'amount',
  PERCENTAGE: 'percentage',
  STATUS: 'status',
} as const;

export type CommissionSortField =
  (typeof COMMISSION_SORT_FIELDS)[keyof typeof COMMISSION_SORT_FIELDS];

export const COMMISSION_PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  MAX_LIMIT: 100,
} as const;
