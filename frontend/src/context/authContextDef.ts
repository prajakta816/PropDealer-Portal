import { createContext } from 'react'
import type { UserRole } from '../constants/roles'
import { type AuthUser } from '../api/authApi'
export interface AuthContextType {
  user: AuthUser | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<{ success: boolean; message?: string }>
  logout: () => void
  hasRole: (allowedRoles: UserRole[]) => boolean
  updateUser: (updatedUser: AuthUser) => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined) // holds auth state for the whole app
