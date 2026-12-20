import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { restApiClient } from '../../api/client'
import { restApiKeys } from '../../api/queryKeys'

export type ItemKind = 'good' | 'service'

export interface ItemFilters {
  kind?: ItemKind | ''
  search?: string
}

export interface ItemModel {
  id: string
  code: string
  title: string
  kind: ItemKind
  price: number
  taxRate: number
  stock: number
  createdAt?: string
  updatedAt?: string
}

export interface CreateItemPayload {
  code: string
  title: string
  kind: ItemKind
  price: number
  taxRate: number
  stock?: number
}

export interface UpdateItemPayload extends Partial<CreateItemPayload> {
  id: string
}

/**
 * دریافت لیست کالاها و خدمات (GET /api/items)
 * - پارامترهای اختیاری: kind و search
 */
export function useGetItemsRestApi(filters: ItemFilters = {}) {
  const params = new URLSearchParams()
  if (filters.kind) params.set('kind', filters.kind)
  if (filters.search?.trim()) params.set('search', filters.search.trim())

  const query = params.toString()
  const endpoint = query ? `/items?${query}` : '/items'

  return useQuery({
    queryKey: restApiKeys.items.list(filters as Record<string, unknown>),
    queryFn: () =>
      restApiClient<{ success: boolean; data: ItemModel[] }>(endpoint),
  })
}

/**
 * تعریف کالا یا خدمت جدید (POST /api/items)
 */
export function useCreateItemRestApi() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateItemPayload) =>
      restApiClient<{ success: boolean; message: string; data: ItemModel }>(
        '/items',
        {
          method: 'POST',
          body: JSON.stringify(payload),
        },
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: restApiKeys.items.all })
    },
  })
}

/**
 * مشاهده مشخصات کالا یا خدمت با آیدی (GET /api/items/:id)
 */
export function useGetItemByIdRestApi(id: string) {
  return useQuery({
    queryKey: restApiKeys.items.detail(id),
    queryFn: () =>
      restApiClient<{ success: boolean; data: ItemModel }>(`/items/${id}`),
    enabled: Boolean(id),
  })
}

/**
 * ویرایش کالا یا خدمت (PUT /api/items/:id)
 */
export function useUpdateItemRestApi() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, ...body }: UpdateItemPayload) =>
      restApiClient<{ success: boolean; message: string; data: ItemModel }>(
        `/items/${id}`,
        {
          method: 'PUT',
          body: JSON.stringify(body),
        },
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: restApiKeys.items.all })
    },
  })
}

/**
 * حذف کالا یا خدمت (DELETE /api/items/:id)
 */
export function useDeleteItemRestApi() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) =>
      restApiClient<{ success: boolean; message?: string }>(`/items/${id}`, {
        method: 'DELETE',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: restApiKeys.items.all })
    },
  })
}
