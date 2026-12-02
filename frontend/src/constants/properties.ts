import type { Deal } from './deals';

export type PropertyStatus = 'available' | 'under_negotiation' | 'sold'

export const PROPERTY_FILTER_ALL = 'all' as const;

export interface AuditUserInfo {
  id: string
  name: string
  email: string
}

export interface Property {
  id: string
  title: string
  address: string
  basePrice: number
  status: PropertyStatus
  createdAt: string
  createdById?: string | null
  createdBy?: AuditUserInfo | null
  updatedAt?: string
  updatedById?: string | null
  updatedBy?: AuditUserInfo | null
  deals?: Deal[];
}

export const PROPERTIES_STORAGE_KEY = 'propdealer_properties'

export const PROPERTY_STATUS_CONFIG: Record<
  PropertyStatus,
  { label: string; color: 'success' | 'warning' | 'default' }
> = {
  available: {
    label: 'Available',
    color: 'success',
  },
  under_negotiation: {
    label: 'Under Negotiation',
    color: 'warning',
  },
  sold: {
    label: 'Sold',
    color: 'default',
  },
}


export const PROPERTY_SORT_FIELDS = {
  TITLE: 'title',
  ADDRESS: 'address',
  BASE_PRICE: 'basePrice',
  STATUS: 'status',
} as const

export const PROPERTY_SORT_LABELS: Record<PropertySortField, string> = {
  [PROPERTY_SORT_FIELDS.TITLE]: 'Property Name',
  [PROPERTY_SORT_FIELDS.ADDRESS]: 'Address',
  [PROPERTY_SORT_FIELDS.BASE_PRICE]: 'Base Price',
  [PROPERTY_SORT_FIELDS.STATUS]: 'Status',
};

export type PropertySortField =
  (typeof PROPERTY_SORT_FIELDS)[keyof typeof PROPERTY_SORT_FIELDS]

export const SORT_DIRECTIONS = {
  ASC: 'asc',
  DESC: 'desc',
} as const

export type SortDirection =
  (typeof SORT_DIRECTIONS)[keyof typeof SORT_DIRECTIONS]

export const SORT_DIRECTION_LABELS: Record<SortDirection, string> = {
  [SORT_DIRECTIONS.ASC]: 'Ascending (A–Z / Low–High)',
  [SORT_DIRECTIONS.DESC]: 'Descending (Z–A / High–Low)',
}

export const PROPERTY_TABLE_PAGE_SIZE_OPTIONS = [5, 10, 25] as const
export const PROPERTY_DEFAULT_PAGE_SIZE = 5

export const PROPERTY_MESSAGES = {
  TITLE: 'Property Management',
  TOTAL_LISTED: (total: number) => `${total} properties listed in the system`,
  ADD_BUTTON: 'Add New Property',
  SEARCH_TITLE: 'Search Properties',
  SEARCH_PLACEHOLDER: 'Search properties by title or address...',
  FILTER_SORT_TITLE: 'Filter & Sort',
  FILTER_BY_STATUS_LABEL: 'Filter by Status',
  ALL_STATUSES_LABEL: 'All Statuses',
  SORT_BY_LABEL: 'Sort by',
  ORDER_LABEL: 'Order',
  CLEAR_FILTERS: 'Clear Filters',
  SHOWING_COUNT: (shown: number, total: number) =>
    `Showing ${shown} of ${total} properties`,
  FAILED_TO_LOAD: 'Failed to load properties',
} as const