import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { restApiClient } from '../../api/client'
import { restApiKeys } from '../../api/queryKeys'

export type UserRole = 'admin' | 'accountant' | 'sales'

export interface UserItem {
  id: string
  username: string
  fullName: string
  role: UserRole
  active: boolean
  createdAt: string
  updatedAt: string
}

export interface CreateUserPayload {
  username: string
  password: string
  fullName: string
  role: UserRole
  active?: boolean
}

export interface UpdateUserPayload {
  id: string
  fullName?: string
  role?: UserRole
  active?: boolean
  password?: string
}

/**
 * دریافت لیست تمام کاربران (GET /api/users) - مخصوص Admin
 */
export function useGetUsersRestApi() {
  return useQuery({
    queryKey: restApiKeys.users.list(),
    queryFn: () =>
      restApiClient<{ success: boolean; data: UserItem[] }>('/users'),
  })
}

/**
 * ایجاد کاربر جدید (POST /api/users) - مخصوص Admin
 */
export function useCreateUserRestApi() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateUserPayload) =>
      restApiClient<{ success: boolean; message: string; data: UserItem }>(
        '/users',
        {
          method: 'POST',
          body: JSON.stringify(payload),
        },
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: restApiKeys.users.all })
    },
  })
}

/**
 * دریافت اطلاعات یک کاربر با آیدی (GET /api/users/:id)
 */
export function useGetUserByIdRestApi(id: string) {
  return useQuery({
    queryKey: restApiKeys.users.detail(id),
    queryFn: () =>
      restApiClient<{ success: boolean; data: UserItem }>(`/users/${id}`),
    enabled: Boolean(id),
  })
}

/**
 * ویرایش اطلاعات کاربر (PUT /api/users/:id)
 */
export function useUpdateUserRestApi() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, ...body }: UpdateUserPayload) =>
      restApiClient<{ success: boolean; message: string; data: UserItem }>(
        `/users/${id}`,
        {
          method: 'PUT',
          body: JSON.stringify(body),
        },
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: restApiKeys.users.all })
    },
  })
}

/**
 * تغییر وضعیت فعال/غیرفعال کاربر (POST /api/users/:id/toggle-status)
 */
export function useToggleUserStatusRestApi() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) =>
      restApiClient<{ success: boolean; message: string; data: UserItem }>(
        `/users/${id}/toggle-status`,
        {
          method: 'POST',
        },
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: restApiKeys.users.all })
    },
  })
}

/**
 * حذف کاربر (DELETE /api/users/:id)
 */
export function useDeleteUserRestApi() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) =>
      restApiClient<{ success: boolean; message: string }>(`/users/${id}`, {
        method: 'DELETE',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: restApiKeys.users.all })
    },
  })
}
