import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { restApiClient } from '../../api/client'
import { restApiKeys } from '../../api/queryKeys'

export type InvoiceType = 'sale' | 'purchase'

export interface InvoiceFilters {
  type?: InvoiceType | ''
  status?: string
  partyId?: string
  from?: string
  to?: string
  cancelled?: boolean
}

export interface InvoiceItem {
  id: string
  number?: number
  type: InvoiceType
  status: string
  date?: string
  partyId?: string | { id?: string; _id?: string; name: string }
  lines?: InvoiceLinePayload[]
  description?: string
  refId?: string
  total?: number
  taxTotal?: number
  grandTotal?: number
  cancelled?: boolean
  createdAt?: string
  updatedAt?: string
}

export interface InvoiceLinePayload {
  itemId: string
  title: string
  qty: number
  unitPrice: number
  discount?: number
  taxRate?: number
}

export interface CreateInvoicePayload {
  type: InvoiceType
  date: string
  partyId: string
  lines: InvoiceLinePayload[]
  description?: string
}

export interface UpdateInvoicePayload extends Partial<CreateInvoicePayload> {
  id: string
}

/**
 * دریافت لیست فاکتورها با فیلتر (GET /api/invoices)
 */
export function useGetInvoicesRestApi(filters: InvoiceFilters = {}) {
  const params = new URLSearchParams()
  if (filters.type) params.set('type', filters.type)
  if (filters.status) params.set('status', filters.status)
  if (filters.partyId) params.set('partyId', filters.partyId)
  if (filters.from) params.set('from', filters.from)
  if (filters.to) params.set('to', filters.to)
  if (typeof filters.cancelled === 'boolean') {
    params.set('cancelled', String(filters.cancelled))
  }

  const query = params.toString()
  const endpoint = query ? `/invoices?${query}` : '/invoices'

  return useQuery({
    queryKey: restApiKeys.invoices.list(filters as Record<string, unknown>),
    queryFn: () =>
      restApiClient<{ success: boolean; data: InvoiceItem[] }>(endpoint),
  })
}

/**
 * صدور فاکتور جدید فروش یا خرید (POST /api/invoices)
 */
export function useCreateInvoiceRestApi() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateInvoicePayload) =>
      restApiClient<{ success: boolean; message?: string; data: InvoiceItem }>(
        '/invoices',
        {
          method: 'POST',
          body: JSON.stringify(payload),
        },
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: restApiKeys.invoices.all })
      queryClient.invalidateQueries({ queryKey: restApiKeys.items.all })
    },
  })
}

/**
 * مشاهده جزئیات کامل فاکتور (GET /api/invoices/:id)
 */
export function useGetInvoiceByIdRestApi(id: string) {
  return useQuery({
    queryKey: restApiKeys.invoices.detail(id),
    queryFn: () =>
      restApiClient<{ success: boolean; data: InvoiceItem }>(`/invoices/${id}`),
    enabled: Boolean(id),
  })
}

/**
 * ویرایش فاکتور پیش‌نویس یا ردشده (PUT /api/invoices/:id)
 */
export function useUpdateInvoiceRestApi() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, ...body }: UpdateInvoicePayload) =>
      restApiClient<{ success: boolean; message?: string; data: InvoiceItem }>(
        `/invoices/${id}`,
        {
          method: 'PUT',
          body: JSON.stringify(body),
        },
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: restApiKeys.invoices.all })
      queryClient.invalidateQueries({ queryKey: restApiKeys.items.all })
    },
  })
}

/**
 * حذف فاکتور پیش‌نویس (DELETE /api/invoices/:id)
 */
export function useDeleteInvoiceRestApi() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) =>
      restApiClient<{ success: boolean; message?: string }>(`/invoices/${id}`, {
        method: 'DELETE',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: restApiKeys.invoices.all })
    },
  })
}
