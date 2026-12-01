import type { UserRole } from '../../constants/roles.js';
import type { UserFilterRole, UserSortField } from '../../constants/user.js';
import type { SortDirection } from '../../constants/property.js';

export interface FindAllUsersOptions {
  search?: string;
  role?: UserFilterRole;
  sortField?: UserSortField;
  sortDirection?: SortDirection;
  page?: number;
  limit?: number;
}

export interface UserListRecord {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: Date;
  createdById: string | null;
  updatedAt: Date;
  updatedById: string | null;
}

export interface PaginatedUsersResult {
  items: UserListRecord[];
  total: number;
  page: number;
  limit: number;
}

export interface CreateUserRepositoryInput {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  createdById?: string;
  updatedById?: string;
}

export interface CreateBuyerRepositoryInput {
  name: string;
  email: string;
  createdById?: string;
  updatedById?: string;
}

