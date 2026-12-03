export const BUYER_DIALOG_MODES = {
  CREATE: 'create',
  EDIT: 'edit',
  VIEW: 'view',
  DELETE: 'delete',
} as const;

export type BuyerDialogMode =
  (typeof BUYER_DIALOG_MODES)[keyof typeof BUYER_DIALOG_MODES];

export const BUYER_TABLE_PAGE_SIZE_OPTIONS = [5, 10, 25] as const;
export const BUYER_DEFAULT_PAGE_SIZE = 5;
export const BUYER_MAX_FETCH_LIMIT = 100;

export const BUYER_FILTER_ALL = 'all' as const;

export const BUYER_DEAL_FILTERS = {
  WITH_DEALS: 'with_deals',
  WITHOUT_DEALS: 'without_deals',
  CLOSED_DEALS: 'closed_deals',
} as const;

export type BuyerDealFilter =
  (typeof BUYER_DEAL_FILTERS)[keyof typeof BUYER_DEAL_FILTERS];

export const BUYER_DEAL_FILTER_LABELS: Record<BuyerDealFilter, string> = {
  [BUYER_DEAL_FILTERS.WITH_DEALS]: 'Has Deals',
  [BUYER_DEAL_FILTERS.WITHOUT_DEALS]: 'No Deals Yet',
  [BUYER_DEAL_FILTERS.CLOSED_DEALS]: 'Closed Deal',
};

export const BUYER_SORT_OPTIONS = {
  NAME: 'name',
  EMAIL: 'email',
  CREATED_AT: 'createdAt',
} as const;

export type BuyerSortOption =
  (typeof BUYER_SORT_OPTIONS)[keyof typeof BUYER_SORT_OPTIONS];

export const BUYER_SORT_LABELS: Record<BuyerSortOption, string> = {
  [BUYER_SORT_OPTIONS.NAME]: 'Buyer Name',
  [BUYER_SORT_OPTIONS.EMAIL]: 'Email Address',
  [BUYER_SORT_OPTIONS.CREATED_AT]: 'Registered Date',
};

export const BUYER_MESSAGES = {
  ADD_BUTTON: 'Add Buyer',
  TITLE: 'Buyer Management',
  SUBTITLE: 'Directory of prospective property buyers and active leads.',
  TOTAL_LISTED: (total: number) => `${total} buyers registered in the system`,
  SEARCH_SECTION_TITLE: 'Search Buyers',
  SEARCH_PLACEHOLDER: 'Search buyers by name or email...',
  FILTER_SORT_TITLE: 'Filter & Sort',
  FILTER_BY_DEALS_LABEL: 'Filter by Deals',
  ALL_BUYERS_LABEL: 'All Buyers',
  SORT_BY_LABEL: 'Sort by',
  ORDER_LABEL: 'Order',
  CLEAR_FILTERS: 'Clear Filters',
  SHOWING_COUNT: (shown: number, total: number) => `Showing ${shown} of ${total} buyers`,
  EMPTY_TABLE: 'No buyers registered yet. Use Add Buyer to register one.',
  DELETE_CONFIRM_TITLE: 'Delete Buyer',
  DELETE_CONFIRM_WARNING: 'Are you sure you want to delete this buyer? This action cannot be undone.',
  SUCCESS_CREATED: (name: string) => `Buyer "${name}" created successfully.`,
  SUCCESS_UPDATED: (name: string) => `Buyer "${name}" updated successfully.`,
  SUCCESS_DELETED: (name: string) => `Buyer "${name}" deleted successfully.`,
  GENERIC_ERROR: 'Something went wrong. Please try again.',
  DIALOG_TITLE_CREATE: 'Add New Buyer',
  DIALOG_TITLE_EDIT: 'Edit Buyer',
  DIALOG_TITLE_VIEW: 'Buyer Details',
  DIALOG_SUBTITLE_CREATE: 'Register a new property buyer lead.',
  DIALOG_SUBTITLE_EDIT: 'Update contact details for this buyer.',
  DIALOG_SUBTITLE_VIEW: 'Profile information and audit history.',
  LABEL_EMAIL_ADDRESS: 'Email Address',
  PLACEHOLDER_EMAIL: 'name@google.com',
  LABEL_CREATED_BY: 'Created By',
  LABEL_CREATED_DATE: 'Created Date',
  LABEL_LAST_UPDATED: 'Last Updated',
  BUTTON_CLOSE: 'Close',
  BUTTON_CANCEL: 'Cancel',
  BUTTON_ADDING: 'Adding...',
  BUTTON_SAVING: 'Saving...',
  BUTTON_ADD_BUYER: 'Add Buyer',
  BUTTON_SAVE_CHANGES: 'Save Changes',
  FAILED_TO_LOAD: 'Failed to load buyers.',
  TOOLTIP_VIEW_DETAILS: 'View Details',
  TOOLTIP_EDIT_BUYER: 'Edit Buyer',
  COLUMN_ACTIONS: 'Actions',
  COLUMN_FULL_NAME: 'Full Name',
  COLUMN_EMAIL_ADDRESS: 'Email Address',
  COLUMN_CREATED_BY: 'Created By',
  COLUMN_REGISTERED_DATE: 'Registered Date',
} as const;