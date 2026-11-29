import type { AuditUserInfo } from './properties';


export const COMMISSION_REQUEST_STATUS = {
  PENDING: 'Pending',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
} as const;

export type CommissionRequestStatus =
  (typeof COMMISSION_REQUEST_STATUS)[keyof typeof COMMISSION_REQUEST_STATUS];

export const COMMISSION_STATUS_CONFIG: Record<
  CommissionRequestStatus,
  { label: string; color: 'warning' | 'success' | 'error' | 'default' }
> = {
  Pending: {
    label: 'Pending',
    color: 'warning',
  },
  Approved: {
    label: 'Approved',
    color: 'success',
  },
  Rejected: {
    label: 'Rejected',
    color: 'error',
  },
};

export const COMMISSION_SORT_FIELDS = {
  CREATED_AT: 'createdAt',
  AMOUNT: 'amount',
  PERCENTAGE: 'percentage',
  STATUS: 'status',
} as const;

export type CommissionSortField =
  (typeof COMMISSION_SORT_FIELDS)[keyof typeof COMMISSION_SORT_FIELDS];

export const COMMISSION_TABLE_PAGE_SIZE_OPTIONS = [5, 10, 25, 50] as const;
export const COMMISSION_DEFAULT_PAGE_SIZE = 10;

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
  createdAt: string;
  buyer?: CommissionBuyerSummary;
}

export interface CommissionAgentSummary {
  id: string;
  name: string;
  email: string;
}

export interface CommissionRequestItem {
  id: string;
  dealId: string;
  propertyId: string;
  agentId: string;
  amount: number;
  percentage: number;
  status: CommissionRequestStatus;
  createdAt: string;
  createdById?: string | null;
  createdBy?: AuditUserInfo | null;
  updatedAt: string;
  updatedById?: string | null;
  updatedBy?: AuditUserInfo | null;
  deal?: CommissionDealSummary;
  property?: CommissionPropertySummary;
  agent?: CommissionAgentSummary;
}

export const COMMISSION_MESSAGES = {
  // Navigation
  NAV_ITEM: 'Commission requests',

  // Actions & Buttons
  ACTION_RAISE_COMMISSION: 'Raise commission request',
  ACTION_VIEW: 'View',
  BUTTON_SUBMIT: 'Submit Commission Request',
  BUTTON_SUBMITTING: 'Submitting...',
  BUTTON_CANCEL: 'Cancel',
  BUTTON_CLOSE: 'Close',

  // Page Headers & Search
  AGENT_PAGE_TITLE: 'Commission Requests',
  AGENT_PAGE_SUBTITLE: 'View and track all commission requests submitted for your closed deals.',
  SEARCH_PLACEHOLDER: 'Search by property title, address, or buyer...',
  EMPTY_STATE: 'No commission requests found.',

  // Dialog Titles & Descriptions
  RAISE_DIALOG_TITLE: 'Raise Commission Request',
  RAISE_DIALOG_SUBTITLE: 'Submit a commission request for the closed deal.',
  VIEW_DIALOG_TITLE: 'Commission Request Details',

  FILTER_ALL_STATUS: 'All Statuses',

  // Sections
  SECTION_PROPERTY_DETAILS: 'Property Information',
  SECTION_DEAL_DETAILS: 'Closed Deal Details',
  SECTION_COMMISSION_INPUT: 'Commission Information',
  SECTION_REQUEST_STATUS: 'Status & Timeline',

  // Field Labels
  LABEL_PROPERTY_TITLE: 'Property Title',
  LABEL_PROPERTY_ADDRESS: 'Property Address',
  LABEL_BASE_PRICE: 'Base Price',
  LABEL_BUYER_NAME: 'Buyer Name',
  LABEL_BUYER_EMAIL: 'Buyer Email',
  LABEL_CLOSED_DEAL_PRICE: 'Closed Deal Price',
  LABEL_ENTER_AMOUNT: 'Enter amount',
  LABEL_ENTER_PERCENTAGE: 'Enter commission percentage',
  LABEL_STATUS: 'Status',
  LABEL_REQUESTED_AMOUNT: 'Requested Commission Amount',
  LABEL_REQUESTED_PERCENTAGE: 'Commission Percentage',
  LABEL_SUBMITTED_ON: 'Submitted On',

  // Helpers
  HELPER_MUTUAL_INPUT:
    'Enter either the commission amount or percentage. The other field will update automatically.',

  // Validations
  VALIDATION_AMOUNT_REQUIRED: 'Commission amount is mandatory.',
  VALIDATION_AMOUNT_POSITIVE: 'Commission amount must be greater than zero.',
  VALIDATION_AMOUNT_EXCEEDS_DEAL: 'Commission amount cannot exceed the closed deal price.',
  VALIDATION_PERCENTAGE_REQUIRED: 'Commission percentage is mandatory.',
  VALIDATION_PERCENTAGE_RANGE: 'Percentage must be greater than 0% and at most 100%.',

  // Tooltips & Table Headers
  TOOLTIP_VIEW_DETAILS: 'View Commission Details',
  TOOLTIP_CANNOT_RAISE_ALREADY_EXISTS: 'Commission request has already been raised for this deal.',
  COL_PROPERTY: 'Property',
  COL_BUYER: 'Buyer',
  COL_DEAL_PRICE: 'Deal Price',
  COL_AMOUNT: 'Commission Amount',
  COL_PERCENTAGE: 'Percentage',
  COL_STATUS: 'Status',
  COL_CREATED_AT: 'Submitted Date',
  COL_ACTIONS: 'Actions',

  // Toast Notifications
  TOAST_CREATE_SUCCESS: 'Commission request submitted successfully.',
  TOAST_CREATE_ERROR: 'Failed to submit commission request.',
  TOAST_FETCH_ERROR: 'Unable to retrieve commission requests.',
  TOAST_PROPERTY_DEALS_ERROR: 'Unable to retrieve deals for this property.',
} as const;

export const COMMISSION_STATUS_FILTER_OPTIONS = [
  { value: 'all', label: COMMISSION_MESSAGES.FILTER_ALL_STATUS },
  {
    value: COMMISSION_REQUEST_STATUS.PENDING,
    label: COMMISSION_STATUS_CONFIG[COMMISSION_REQUEST_STATUS.PENDING].label,
  },
  {
    value: COMMISSION_REQUEST_STATUS.APPROVED,
    label: COMMISSION_STATUS_CONFIG[COMMISSION_REQUEST_STATUS.APPROVED].label,
  },
  {
    value: COMMISSION_REQUEST_STATUS.REJECTED,
    label: COMMISSION_STATUS_CONFIG[COMMISSION_REQUEST_STATUS.REJECTED].label,
  },
] as const;

