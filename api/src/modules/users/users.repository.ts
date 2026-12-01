import { prisma } from '../../../prisma/prisma.js';
import { Prisma } from '../../../generated/prisma/client.js';
import {
  USER_PAGINATION,
  USER_ROLES,
  USER_SORT_FIELDS,
  type UserSortField,
} from '../../constants/user.js';
import { SORT_DIRECTION, type SortDirection } from '../../constants/property.js';
import type {
  CreateUserRepositoryInput,
  CreateBuyerRepositoryInput,
  FindAllUsersOptions,
  PaginatedUsersResult,
  UserListRecord,
} from './users.types.js';

const auditUserSelect = {
  id: true,
  name: true,
  email: true,
} as const;

const SORT_COLUMN_MAP: Record<UserSortField, Prisma.Sql> = {
  [USER_SORT_FIELDS.NAME]: Prisma.sql`LOWER("name")`,
  [USER_SORT_FIELDS.EMAIL]: Prisma.sql`LOWER("email")`,
  [USER_SORT_FIELDS.ROLE]: Prisma.sql`"role"`,
  [USER_SORT_FIELDS.CREATED_AT]: Prisma.sql`"createdAt"`,
};

// export const getAllUsers = async () => {
//   const [users, buyers] = await Promise.all([
//     prisma.user.findMany({
//       select: {
//         id: true,
//         name: true,
//         email: true,
//         role: true,
//         createdAt: true,
//         createdById: true,
//         updatedAt: true,
//         updatedById: true,
//       },
//     }),

//     prisma.buyer.findMany({
//       select: {
//         id: true,
//         name: true,
//         email: true,
//         createdAt: true,
//         createdById: true,
//         updatedAt: true,
//         updatedById: true,
//       },
//     }),
//   ]);

//   const allUsers = [
//     ...users,
//     ...buyers.map((buyer) => ({
//       ...buyer,
//       role: ENTITY_TYPES.BUYER,
//     })),
//   ];

//   return allUsers.sort(
//     (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
//   );
// };

export const getAllUsers = async (
  options: FindAllUsersOptions = {},
): Promise<PaginatedUsersResult> => {
  const {
    search,
    role,
    sortField = USER_SORT_FIELDS.NAME,
    sortDirection = SORT_DIRECTION.ASC,
    page = USER_PAGINATION.DEFAULT_PAGE,
    limit = USER_PAGINATION.DEFAULT_LIMIT,
  } = options;

  const offset = (page - 1) * limit;
  const conditions: Prisma.Sql[] = [];

  if (role) {
    conditions.push(Prisma.sql`"role" = ${role}`);
  }

  if (search) {
    const pattern = `%${search}%`;
    conditions.push(
      Prisma.sql`("name" ILIKE ${pattern} OR "email" ILIKE ${pattern})`,
    );
  }

  const whereSql =
    conditions.length > 0
      ? Prisma.sql`WHERE ${Prisma.join(conditions, ' AND ')}`
      : Prisma.empty;

  const orderColumn = SORT_COLUMN_MAP[sortField];
  const orderDir =
    sortDirection === SORT_DIRECTION.ASC ? Prisma.sql`ASC` : Prisma.sql`DESC`;

  const baseCte = Prisma.sql`
    WITH combined_users AS (
      SELECT
        "id"::text AS "id",
        "name",
        "email",
        "role"::text AS "role",
        "createdAt",
        "createdById"::text AS "createdById",
        "updatedAt",
        "updatedById"::text AS "updatedById"
      FROM "User"
      UNION ALL
      SELECT
        "id"::text AS "id",
        "name",
        "email",
        ${USER_ROLES.BUYER}::text AS "role",
        "createdAt",
        "createdById"::text AS "createdById",
        "updatedAt",
        "updatedById"::text AS "updatedById"
      FROM "Buyer"
    )
  `;

  const [countRows, items] = await Promise.all([
    prisma.$queryRaw<Array<{ total: number }>>(Prisma.sql`
      ${baseCte}
      SELECT COUNT(*)::int AS "total"
      FROM combined_users
      ${whereSql}
    `),
    prisma.$queryRaw<UserListRecord[]>(Prisma.sql`
      ${baseCte}
      SELECT *
      FROM combined_users
      ${whereSql}
      ORDER BY ${orderColumn} ${orderDir}, "createdAt" DESC
      LIMIT ${limit} OFFSET ${offset}
    `),
  ]);

  return {
    items,
    total: countRows[0]?.total ?? 0,
    page,
    limit,
  };
};

export const createUser = (userData: CreateUserRepositoryInput) => {
  return prisma.user.create({
    data: {
      name: userData.name,
      email: userData.email,
      passwordHash: userData.passwordHash,
      role: userData.role,
      ...(userData.createdById
        ? { createdById: userData.createdById }
        : {}),
      ...(userData.updatedById
        ? { updatedById: userData.updatedById }
        : {}),
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      createdById: true,
      createdBy: {
        select: auditUserSelect,
      },
      updatedAt: true,
      updatedById: true,
      updatedBy: {
        select: auditUserSelect,
      },
    },
  });
};

export const createBuyer = (buyerData: CreateBuyerRepositoryInput) => {
  return prisma.buyer.create({
    data: {
      name: buyerData.name,
      email: buyerData.email,
      ...(buyerData.createdById
        ? { createdById: buyerData.createdById }
        : {}),
      ...(buyerData.updatedById
        ? { updatedById: buyerData.updatedById }
        : {}),
    },
    select: {
      id: true,
      name: true,
      email: true,
      createdAt: true,
      createdById: true,
      createdBy: {
        select: auditUserSelect,
      },
      updatedAt: true,
      updatedById: true,
      updatedBy: {
        select: auditUserSelect,
      },
    },
  });
};

export const findUserById = (id: string) => {
  return prisma.user.findUnique({ where: { id } });
};

export const findBuyerById = (id: string) => {
  return prisma.buyer.findUnique({ where: { id } });
};

export const updateUserById = (
  id: string,
  data: {
    name?: string;
    email?: string;
    passwordHash?: string;
    role?: 'Admin' | 'Agent' | 'CommissionManager';
    updatedById: string;
  },
) => {
  return prisma.user.update({
    where: { id },
    data,
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      createdById: true,
      updatedAt: true,
      updatedById: true,
    },
  });
};

export const updateBuyerById = (
  id: string,
  data: {
    name?: string;
    email?: string;
    updatedById: string;
  },
) => {
  return prisma.buyer.update({
    where: { id },
    data,
    select: {
      id: true,
      name: true,
      email: true,
      createdAt: true,
      createdById: true,
      updatedAt: true,
      updatedById: true,
    },
  });
};
