import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { restApiClient } from '../../api/client'

export interface TaxLogItem {
  id: string
  at?: string
  createdAt?: string
  url?: string
  status: number
  ok?: boolean
  ms?: number
  request?: unknown
  response?: unknown
}

/**
 * مشاهده لاگ‌های فراخوانی درگاه مالیاتی (GET /api/tax/logs)
 */
export function useGetTaxLogsRestApi() {
  return useQuery({
    queryKey: ['tax', 'logs'] as const,
    queryFn: () =>
      restApiClient<{ success: boolean; data: TaxLogItem[] }>('/tax/logs'),
  })
}

/**
 * ارسال مستقیم به سامانه مالیاتی شبیه‌ساز (POST /api/tax/invoices)
 */
export function useSendTaxInvoiceRestApi() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: unknown) =>
      restApiClient<{ success: boolean; message?: string; data?: unknown }>(
        '/tax/invoices',
        {
          method: 'POST',
          body: JSON.stringify(payload),
        },
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tax', 'logs'] })
    },
  })
}
