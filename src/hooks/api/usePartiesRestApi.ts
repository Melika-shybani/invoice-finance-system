import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { restApiClient } from '../../api/client'
import { restApiKeys } from '../../api/queryKeys'

export type PartyKind = 'customer' | 'supplier' | 'both'

export interface PartyFilters {
  kind?: PartyKind | ''
  search?: string
}

export interface PartyItem {
  id: string
  name: string
  kind: PartyKind
  nationalId?: string
  economicCode?: string
  phone?: string
  address?: string
  createdAt?: string
  updatedAt?: string
}

export interface CreatePartyPayload {
  name: string
  kind: PartyKind
  nationalId?: string
  economicCode?: string
  phone?: string
  address?: string
}

export interface UpdatePartyPayload extends Partial<CreatePartyPayload> {
  id: string
}

/**
 * دریافت لیست مشتریان و تأمین‌کنندگان (GET /api/parties)
 * - پارامترهای اختیاری: kind و search
 */
export function useGetPartiesRestApi(filters: PartyFilters = {}) {
  const params = new URLSearchParams()
  if (filters.kind) params.set('kind', filters.kind)
  if (filters.search?.trim()) params.set('search', filters.search.trim())

  const query = params.toString()
  const endpoint = query ? `/parties?${query}` : '/parties'

  return useQuery({
    queryKey: restApiKeys.parties.list(filters as Record<string, unknown>),
    queryFn: () =>
      restApiClient<{ success: boolean; data: PartyItem[] }>(endpoint),
  })
}

/**
 * تعریف مشتری یا تأمین‌کننده جدید (POST /api/parties)
 */
export function useCreatePartyRestApi() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreatePartyPayload) =>
      restApiClient<{ success: boolean; message: string; data: PartyItem }>(
        '/parties',
        {
          method: 'POST',
          body: JSON.stringify(payload),
        },
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: restApiKeys.parties.all })
    },
  })
}

/**
 * مشاهده مشخصات یک طرف حساب با آیدی (GET /api/parties/:id)
 */
export function useGetPartyByIdRestApi(id: string) {
  return useQuery({
    queryKey: restApiKeys.parties.detail(id),
    queryFn: () =>
      restApiClient<{ success: boolean; data: PartyItem }>(`/parties/${id}`),
    enabled: Boolean(id),
  })
}

/**
 * ویرایش اطلاعات طرف حساب (PUT /api/parties/:id)
 */
export function useUpdatePartyRestApi() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, ...body }: UpdatePartyPayload) =>
      restApiClient<{ success: boolean; message: string; data: PartyItem }>(
        `/parties/${id}`,
        {
          method: 'PUT',
          body: JSON.stringify(body),
        },
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: restApiKeys.parties.all })
    },
  })
}

/**
 * حذف طرف حساب (DELETE /api/parties/:id)
 */
export function useDeletePartyRestApi() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) =>
      restApiClient<{ success: boolean; message?: string }>(`/parties/${id}`, {
        method: 'DELETE',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: restApiKeys.parties.all })
    },
  })
}

/**
 * گردش حساب تفصیلی طرف حساب (GET /api/parties/:id/statement)
 */
export function useGetPartyStatementRestApi(
  id: string,
  filters: { from?: string; to?: string } = {},
) {
  const params = new URLSearchParams()
  if (filters.from) params.set('from', filters.from)
  if (filters.to) params.set('to', filters.to)

  const query = params.toString()
  const endpoint = query
    ? `/parties/${id}/statement?${query}`
    : `/parties/${id}/statement`

  return useQuery({
    queryKey: [...restApiKeys.parties.detail(id), 'statement', filters] as const,
    queryFn: () => restApiClient<{ success: boolean; data: unknown }>(endpoint),
    enabled: Boolean(id),
  })
}
