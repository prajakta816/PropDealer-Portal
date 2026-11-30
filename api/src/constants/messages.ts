export const MESSAGES = {
  SUCCESS: {
    SERVER_RUNNING: 'Server running successfully',
    USER_CREATED: 'User created successfully',
    USER_UPDATED: 'User updated successfully',
    USER_DELETED: 'User deleted successfully',
    BUYER_CREATED: 'Buyer created successfully',
    USERS_RETRIEVED: 'Users retrieved successfully',
    LOGIN_SUCCESS: 'Login successful',

    MASTER_DATA_CREATED: 'Master data created successfully',
    MASTER_DATA_UPDATED: 'Master data updated successfully',
    MASTER_DATA_RETRIEVED: 'Master data retrieved successfully',

    BUYER_UPDATED: 'Buyer updated successfully',
    BUYER_DELETED: 'Buyer deleted successfully',
    BUYER_RETRIEVED: 'Buyer retrieved successfully',
    BUYERS_RETRIEVED: 'Buyers retrieved successfully',

    PROPERTY_CREATED: 'Property created successfully',
    PROPERTY_UPDATED: 'Property updated successfully',
    PROPERTY_DELETED: 'Property deleted successfully',
    PROPERTY_RETRIEVED: 'Property retrieved successfully',
    PROPERTIES_RETRIEVED: 'Properties retrieved successfully',

    DEAL_CREATED: 'Deal created successfully',
    DEAL_UPDATED: 'Deal updated successfully',
    DEAL_RETRIEVED: 'Deal retrieved successfully',
    DEALS_RETRIEVED: 'Deals retrieved successfully',

    COMMISSION_REQUEST_CREATED: 'Commission request submitted successfully',
    COMMISSION_REQUEST_REVIEWED: 'Commission request reviewed successfully',
    COMMISSION_REQUEST_RETRIEVED: 'Commission request retrieved successfully',
    COMMISSION_REQUESTS_RETRIEVED: 'Commission requests retrieved successfully',

    INVOICE_CREATED: 'Invoice generated successfully',
    INVOICES_RETRIEVED: 'Invoices retrieved successfully',
    INVOICE_RETRIEVED: 'Invoice retrieved successfully',
    INVOICE_MARKED_PAID: 'Invoice marked as paid successfully',
  },

  ERROR: {
    AUTHENTICATION_TOKEN_REQUIRED: 'Authentication token is required',
    INVALID_AUTHENTICATION_TOKEN: 'Invalid authentication token',
    AUTHENTICATION_REQUIRED: 'Authentication required.',
    UNAUTHORIZED: 'You are not authorized to perform this action',
    INVALID_OR_EXPIRED_TOKEN: 'Invalid or expired authentication token.',
    NOT_AUTHENTICATED: 'Not authenticated',
    USER_NOT_FOUND: 'User associated with this token was not found.',
    INVALID_CREDENTIALS: 'Invalid email or password.',
    AUTH_CONFIG_ERROR: 'Authentication is not configured correctly.',

    EMAIL_ALREADY_EXISTS: 'A record with this email already exists.',
    VALIDATION_FAILED: 'Validation failed',

    MASTER_DATA_NOT_FOUND: 'Master data record not found.',
    MASTER_DATA_ALREADY_EXISTS: 'A master data record with this category and value already exists.',

    BUYER_NOT_FOUND: 'Buyer not found.',
    BUYER_ALREADY_EXISTS: 'A buyer with this email already exists.',

    PROPERTY_NOT_FOUND: 'Property not found.',
    PROPERTY_TITLE_EXISTS: 'A property with this title already exists.',
    PROPERTY_ADDRESS_EXISTS: 'A property at this address already exists.',
    PROPERTY_HAS_ACTIVE_DEALS: 'This property has active or closed deals and cannot be deleted.',

    DEAL_NOT_FOUND: 'Deal not found.',
    DEAL_LOCKED: 'This deal is marked as Lost and is permanently locked.',
    DEAL_BUYER_LOCKED: 'The buyer cannot be changed on a Closed or Lost deal.',
    DEAL_BUYER_CONFLICT: 'An active deal for this buyer and property already exists.',
    DEAL_PRICE_BELOW_BASE: 'Selling price must be greater than the property base price.',
    DEAL_CANNOT_CREATE_ON_SOLD: 'This property is already sold. No new deals can be created.',

    COMMISSION_REQUEST_NOT_FOUND: 'Commission request not found.',
    COMMISSION_REQUEST_ALREADY_EXISTS: 'A commission request has already been submitted for this deal.',
    COMMISSION_DEAL_NOT_CLOSED: 'Commission requests can only be raised for deals with Closed status.',
    COMMISSION_AMOUNT_INVALID: 'Commission amount must be greater than zero and cannot exceed the deal closed price.',
    COMMISSION_PERCENTAGE_INVALID: 'Commission percentage must be greater than 0% and cannot exceed 100%.',
    COMMISSION_ONLY_AGENT_ALLOWED: 'Only the agent who closed this deal can raise a commission request.',
    COMMISSION_ALREADY_APPROVED: 'A commission request for this property has already been approved.',
    COMMISSION_ACTIVE_EXISTS: 'An active commission request for this property is currently pending review.',
    REJECTION_COMMENT_REQUIRED: 'A rejection comment is mandatory when rejecting a commission request.',
    COMMISSION_NOT_ACTIVE: 'Only commission requests in Active state can be reviewed.',

    INVOICE_NOT_FOUND: 'Invoice not found.',
    INVOICE_REQUEST_NOT_APPROVED: 'An invoice can only be generated for an Approved commission request.',
    INVOICE_ALREADY_EXISTS: 'An invoice has already been generated for this commission request or property.',
    INVOICE_ALREADY_PAID: 'This invoice has already been marked as Paid and is locked.',
    INVOICE_PAYMENT_REFERENCE_REQUIRED: 'A payment reference or comment is required when marking an invoice as Paid.',
    CANNOT_DELETE_SELF: 'You cannot delete your own account.',
    USER_HAS_DEPENDENCIES: 'Cannot delete this user because they have associated deals, requests, or invoices.',
  },
} as const;