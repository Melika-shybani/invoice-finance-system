import { createContext, useContext, type ReactNode } from 'react'
import type { Role, User } from './types'
import {
  useGetMeRestApi,
  useLoginRestApi,
  useLogoutRestApi,
} from './hooks/api/useAuthRestApi'

/** صفحه‌ها و نقش‌های مجاز. بک‌اند هم باید همین سطح دسترسی را اعمال کند. */
export const access: Record<string, Role[]> = {
  dashboard: ['admin', 'accountant', 'sales'],
  einvoices: ['admin', 'accountant', 'sales'],
  salesInvoices: ['admin', 'accountant', 'sales'],
  purchaseInvoices: ['admin', 'accountant'],
  parties: ['admin', 'accountant', 'sales'],
  items: ['admin', 'accountant', 'sales'],
  payments: ['admin', 'accountant'],
  accounts: ['admin', 'accountant'],
  journal: ['admin', 'accountant'],
  reports: ['admin', 'accountant'],
  simulator: ['admin', 'accountant'],
  users: ['admin'],
}

// نگاشت نقش بک‌اند ('acc') به نقش فرانت‌اند ('accountant')
function normalizeRole(role: string): Role {
  if (role === 'acc') return 'accountant'
  return role as Role
}

interface AuthCtx {
  user: User | null
  isLoading: boolean
  login: (username: string, password: string) => Promise<void>
  logout: () => void
  can: (page: string) => boolean
}

const Ctx = createContext<AuthCtx>(null!)

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data: meData, isLoading } = useGetMeRestApi()
  const loginMutation = useLoginRestApi()
  const logoutRestApi = useLogoutRestApi()

  const apiUser = meData?.user ?? null
  const user: User | null = apiUser
    ? {
        id: apiUser.id,
        username: apiUser.username,
        fullName: apiUser.fullName || apiUser.username,
        role: normalizeRole(apiUser.role),
        active: apiUser.active,
        password: '',
      }
    : null

  const login = async (username: string, password: string) => {
    await loginMutation.mutateAsync({ username: username.trim(), password })
  }

  const logout = () => {
    logoutRestApi()
  }

  const can = (page: string) =>
    !!user && (access[page]?.includes(user.role) ?? false)

  return (
    <Ctx.Provider value={{ user, isLoading, login, logout, can }}>
      {children}
    </Ctx.Provider>
  )
}

export const useAuth = () => useContext(Ctx)
