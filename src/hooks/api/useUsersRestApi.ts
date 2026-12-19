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
