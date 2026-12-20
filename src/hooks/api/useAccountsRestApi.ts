import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { restApiClient } from '../../api/client'
import { restApiKeys } from '../../api/queryKeys'

export type AccountKind = 'bank' | 'cash'

export interface AccountItem {
  id: string
  kind: AccountKind
  title: string
  accountNo?: string
  initial: number
  totalIn: number
  totalOut: number
  balance: number
  createdAt?: string
  updatedAt?: string
}

export interface CreateAccountPayload {
  kind: AccountKind
  title: string
  accountNo?: string
  initial?: number
}

export interface UpdateAccountPayload extends Partial<CreateAccountPayload> {
  id: string
}

/**
 * دریافت لیست حساب‌های صندوق و بانک (GET /api/accounts)
 */
export function useGetAccountsRestApi() {
  return useQuery({
    queryKey: restApiKeys.accounts.list(),
    queryFn: () =>
      restApiClient<{ success: boolean; data: AccountItem[] }>('/accounts'),
  })
}

/**
 * تعریف حساب صندوق یا بانک جدید (POST /api/accounts)
 */
export function useCreateAccountRestApi() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateAccountPayload) =>
      restApiClient<{ success: boolean; message: string; data: AccountItem }>(
        '/accounts',
        {
          method: 'POST',
          body: JSON.stringify(payload),
        },
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: restApiKeys.accounts.all })
    },
  })
}

/**
 * مشاهده جزئیات حساب صندوق یا بانک با آیدی (GET /api/accounts/:id)
 */
export function useGetAccountByIdRestApi(id: string) {
  return useQuery({
    queryKey: [...restApiKeys.accounts.all, 'detail', id] as const,
    queryFn: () =>
      restApiClient<{ success: boolean; data: AccountItem; payments: unknown[] }>(
        `/accounts/${id}`,
      ),
    enabled: Boolean(id),
  })
}

/**
 * ویرایش حساب صندوق یا بانک (PUT /api/accounts/:id)
 */
export function useUpdateAccountRestApi() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, ...body }: UpdateAccountPayload) =>
      restApiClient<{ success: boolean; message: string; data: AccountItem }>(
        `/accounts/${id}`,
        {
          method: 'PUT',
          body: JSON.stringify(body),
        },
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: restApiKeys.accounts.all })
    },
  })
}

/**
 * حذف حساب صندوق یا بانک (DELETE /api/accounts/:id)
 */
export function useDeleteAccountRestApi() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) =>
      restApiClient<{ success: boolean; message?: string }>(`/accounts/${id}`, {
        method: 'DELETE',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: restApiKeys.accounts.all })
    },
  })
}
