import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { restApiClient, tokenStorage } from '../../api/client'
import { restApiKeys } from '../../api/queryKeys'

// نقش‌های مجاز در سامانه
export type UserRole = 'admin' | 'acc' | 'sales'

export interface AuthUser {
  id: string
  username: string
  fullName?: string
  role: UserRole
  active: boolean
}

export interface LoginPayload {
  username: string
  password: string
}

export interface LoginResponse {
  success: boolean
  token: string
  user: AuthUser
}

export interface RegisterPayload {
  username: string
  password: string
  fullName?: string
  role: UserRole
  active?: boolean
}

/**
 * 1. هوک دریافت اطلاعات کاربر جاری (GET /api/auth/me)
 * - از useQuery استفاده می‌کند چون فقط داده می‌خواند (Read).
 * - enabled: فقط زمانی اجرا می‌شود که توکن در localStorage وجود داشته باشد.
 */
export function useGetMeRestApi() {
  return useQuery({
    queryKey: restApiKeys.auth.me(),
    queryFn: () => restApiClient<{ success: boolean; user: AuthUser }>('/auth/me'),
    enabled: Boolean(tokenStorage.get()),
    retry: false,
  })
}

/**
 * 2. هوک ورود به سامانه (POST /api/auth/login)
 * - از useMutation استفاده می‌کند چون عملیات تغییر/ارسال داده است.
 * - onSuccess: پس از لاگین موفق، توکن را ذخیره و کش کاربر جاری را آپدیت می‌کند.
 */
export function useLoginRestApi() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: LoginPayload) =>
      restApiClient<LoginResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: (data) => {
      tokenStorage.set(data.token)
      // آپدیت فوری کش کاربر جاری بدون نیاز به درخواست اضافه
      queryClient.setQueryData(restApiKeys.auth.me(), {
        success: true,
        user: data.user,
      })
    },
  })
}

/**
 * 3. هوک ثبت کاربر جدید توسط مدیر سیستم (POST /api/auth/register)
 * - مخصوص نقش admin
 * - پس از ثبت موفق، لیست کاربران (users.all) را invalidate می‌کند تا لیست خودکار رفرش شود.
 */
export function useRegisterUserRestApi() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: RegisterPayload) =>
      restApiClient<{ success: boolean; user: AuthUser }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: restApiKeys.users.all })
    },
  })
}

/**
 * 4. هوک خروج از حساب (Logout)
 */
export function useLogoutRestApi() {
  const queryClient = useQueryClient()

  return () => {
    tokenStorage.clear()
    queryClient.clear() // پاک کردن کل کش TanStack Query هنگام خروج
  }
}
