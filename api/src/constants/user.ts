import { ROLES } from './roles.js';
import { ENTITY_TYPES } from './entityTypes.js';

export const USER_ROLES = {
    ADMIN: ROLES.ADMIN,
    AGENT: ROLES.AGENT,
    COMMISSION_MANAGER: ROLES.COMMISSION_MANAGER,
    BUYER: ENTITY_TYPES.BUYER,
} as const;

export const USER_FILTER_ROLES = [
    USER_ROLES.ADMIN,
    USER_ROLES.AGENT,
    USER_ROLES.COMMISSION_MANAGER,
    USER_ROLES.BUYER,
] as const;

export type UserFilterRole = (typeof USER_FILTER_ROLES)[number];

export const USER_SORT_FIELDS = {
    NAME: 'name',
    EMAIL: 'email',
    ROLE: 'role',
    CREATED_AT: 'createdAt',
} as const;

export type UserSortField =
    (typeof USER_SORT_FIELDS)[keyof typeof USER_SORT_FIELDS];

export const USER_PAGINATION = {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 5,
    MAX_LIMIT: 100,
} as const;