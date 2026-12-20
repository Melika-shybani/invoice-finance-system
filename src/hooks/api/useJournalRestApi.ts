import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { restApiClient } from '../../api/client'
import { restApiKeys } from '../../api/queryKeys'

export interface JournalFilters {
  from?: string
  to?: string
  auto?: boolean
}

export interface JournalLineItem {
  account: string
  debit: number
  credit: number
}

export interface JournalEntryItem {
  id: string
  number?: number
  date: string
  description: string
  auto?: boolean
  lines: JournalLineItem[]
  createdAt?: string
  updatedAt?: string
}

export interface CreateJournalPayload {
  date: string
  description: string
  lines: JournalLineItem[]
}

/**
 * دریافت لیست اسناد حسابداری دوبل (GET /api/journal)
 */
export function useGetJournalEntriesRestApi(filters: JournalFilters = {}) {
  const params = new URLSearchParams()
  if (filters.from) params.set('from', filters.from)
  if (filters.to) params.set('to', filters.to)
  if (typeof filters.auto === 'boolean') params.set('auto', String(filters.auto))

  const query = params.toString()
  const endpoint = query ? `/journal?${query}` : '/journal'

  return useQuery({
    queryKey: [...restApiKeys.journal.list(), filters] as const,
    queryFn: () =>
      restApiClient<{ success: boolean; data: JournalEntryItem[] }>(endpoint),
  })
}

/**
 * مشاهده جزئیات سند حسابداری با آیدی (GET /api/journal/:id)
 */
export function useGetJournalEntryByIdRestApi(id: string) {
  return useQuery({
    queryKey: [...restApiKeys.journal.all, 'detail', id] as const,
    queryFn: () =>
      restApiClient<{ success: boolean; data: JournalEntryItem }>(
        `/journal/${id}`,
      ),
    enabled: Boolean(id),
  })
}

/**
 * ثبت سند حسابداری دستی (POST /api/journal)
 */
export function useCreateJournalEntryRestApi() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateJournalPayload) =>
      restApiClient<{
        success: boolean
        message?: string
        data: JournalEntryItem
      }>('/journal', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: restApiKeys.journal.all })
    },
  })
}

/**
 * حذف سند حسابداری دستی (DELETE /api/journal/:id)
 */
export function useDeleteJournalEntryRestApi() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) =>
      restApiClient<{ success: boolean; message?: string }>(`/journal/${id}`, {
        method: 'DELETE',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: restApiKeys.journal.all })
    },
  })
}
