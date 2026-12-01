
import { z } from 'zod';
import { ENTITY_TYPES } from '../../constants/entityTypes.js';
import { ROLES } from '../../constants/roles.js';

import {
  USER_FILTER_ROLES,
  USER_PAGINATION,
  USER_SORT_FIELDS,
} from '../../constants/user.js';
import { SORT_DIRECTION } from '../../constants/property.js';

export const listUsersQuerySchema = z.object({
  query: z.object({
    search: z.string().trim().optional(),
    role: z.enum(USER_FILTER_ROLES).optional(),
    sortField: z
      .enum([
        USER_SORT_FIELDS.NAME,
        USER_SORT_FIELDS.EMAIL,
        USER_SORT_FIELDS.ROLE,
        USER_SORT_FIELDS.CREATED_AT,
      ])
      .optional(),
    sortDirection: z
      .enum([SORT_DIRECTION.ASC, SORT_DIRECTION.DESC])
      .optional(),
    page: z.coerce.number().int().min(1).optional(),
    limit: z.coerce
      .number()
      .int()
      .min(1)
      .max(USER_PAGINATION.MAX_LIMIT)
      .optional(),
  }),
});

const userSchema = z
  .object({
    entityType: z.literal(ENTITY_TYPES.USER),
    name: z
      .string()
      .trim()
      .min(2, 'Name must contain at least 2 characters')
      .max(100, 'Name cannot exceed 100 characters'),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email('Please enter a valid email address'),
    password: z
      .string()
      .min(8, 'Password must contain at least 8 characters'),
    role: z.enum([
      ROLES.ADMIN,
      ROLES.AGENT,
      ROLES.COMMISSION_MANAGER,
    ]),
  })
  .strict();

const buyerSchema = z
  .object({
    entityType: z.literal(ENTITY_TYPES.BUYER),
    name: z
      .string()
      .trim()
      .min(2, 'Name must contain at least 2 characters')
      .max(100, 'Name cannot exceed 100 characters'),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email('Please enter a valid email address'),
  })
  .strict();

export const createUserSchema = z.discriminatedUnion('entityType', [
  userSchema,
  buyerSchema,
]);

export type CreateUserInput = z.infer<typeof createUserSchema>;

export const userIdParamSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid user ID format'),
  }),
});

export const updateUserSchema = z
  .object({
    entityType: z.enum([ENTITY_TYPES.USER, ENTITY_TYPES.BUYER]),
    name: z
      .string()
      .trim()
      .min(2, 'Name must contain at least 2 characters')
      .max(100, 'Name cannot exceed 100 characters')
      .optional(),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email('Please enter a valid email address')
      .optional(),
    password: z
      .string()
      .min(8, 'Password must contain at least 8 characters')
      .optional(),
    role: z
      .enum([ROLES.ADMIN, ROLES.AGENT, ROLES.COMMISSION_MANAGER])
      .optional(),
  })
  .strict();

export type UpdateUserInput = z.infer<typeof updateUserSchema>;
