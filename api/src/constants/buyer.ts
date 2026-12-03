export const BUYER_DEAL_FILTERS = {
  WITH_DEALS: 'with_deals',
  WITHOUT_DEALS: 'without_deals',
  CLOSED_DEALS: 'closed_deals',
} as const;

export const BUYER_DEAL_FILTER_VALUES = [
  BUYER_DEAL_FILTERS.WITH_DEALS,
  BUYER_DEAL_FILTERS.WITHOUT_DEALS,
  BUYER_DEAL_FILTERS.CLOSED_DEALS,
] as const;

export type BuyerDealFilter =
  (typeof BUYER_DEAL_FILTERS)[keyof typeof BUYER_DEAL_FILTERS];

export const BUYER_SORT_FIELDS = {
  NAME: 'name',
  EMAIL: 'email',
  CREATED_AT: 'createdAt',
} as const;

export type BuyerSortField =
  (typeof BUYER_SORT_FIELDS)[keyof typeof BUYER_SORT_FIELDS];

export const BUYER_PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 5,
  MAX_LIMIT: 100,
} as const;
