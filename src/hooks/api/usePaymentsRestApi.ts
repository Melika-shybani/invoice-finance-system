import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { restApiClient } from '../../api/client'
import { restApiKeys } from '../../api/queryKeys'

export type PaymentDirection = 'in' | 'out'
export type PaymentMethod = 'cash' | 'transfer' | 'card' | 'cheque'

export interface PaymentFilters {
  direction?: PaymentDirection | ''
  partyId?: string
  accountId?: string
}

export interface PaymentItem {
  id: string
  direction: PaymentDirection
  date: string
  partyId?: string | { id?: string; _id?: string; name: string }
  accountId?: string | { id?: string; _id?: string; title: string }
  invoiceId?: string
  amount: number
  method: PaymentMethod
  description?: string
  createdAt?: string
  updatedAt?: string
}

export interface CreatePaymentPayload {
  direction: PaymentDirection
  date: string
  partyId: string
  accountId: string
  amount: number
  method: PaymentMethod
  invoiceId?: string
  description?: string
}

/**
 * دریافت لیست اسناد دریافت و پرداخت (GET /api/payments)
 */
export function useGetPaymentsRestApi(filters: PaymentFilters = {}) {
  const params = new URLSearchParams()
  if (filters.direction) params.set('direction', filters.direction)
  if (filters.partyId) params.set('partyId', filters.partyId)
  if (filters.accountId) params.set('accountId', filters.accountId)

  const query = params.toString()
  const endpoint = query ? `/payments?${query}` : '/payments'

  return useQuery({
    queryKey: restApiKeys.payments.list(filters as Record<string, unknown>),
    queryFn: () =>
      restApiClient<{ success: boolean; data: PaymentItem[] }>(endpoint),
  })
}

/**
 * مشاهده جزئیات یک سند دریافت/پرداخت (GET /api/payments/:id)
 */
export function useGetPaymentByIdRestApi(id: string) {
  return useQuery({
    queryKey: [...restApiKeys.payments.all, 'detail', id] as const,
    queryFn: () =>
      restApiClient<{ success: boolean; data: PaymentItem }>(`/payments/${id}`),
    enabled: Boolean(id),
  })
}

/**
 * ثبت دریافت یا پرداخت جدید (POST /api/payments)
 */
export function useCreatePaymentRestApi() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreatePaymentPayload) =>
      restApiClient<{ success: boolean; message?: string; data: PaymentItem }>(
        '/payments',
        {
          method: 'POST',
          body: JSON.stringify(payload),
        },
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: restApiKeys.payments.all })
      queryClient.invalidateQueries({ queryKey: restApiKeys.accounts.all })
    },
  })
}

/**
 * حذف سند دریافت/پرداخت (DELETE /api/payments/:id)
 */
export function useDeletePaymentRestApi() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) =>
      restApiClient<{ success: boolean; message?: string }>(`/payments/${id}`, {
        method: 'DELETE',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: restApiKeys.payments.all })
      queryClient.invalidateQueries({ queryKey: restApiKeys.accounts.all })
    },
  })
}
