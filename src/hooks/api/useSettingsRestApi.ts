import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { restApiClient } from '../../api/client'

export interface SettingsSim {
  latencyMs: number
  failRate: number
  forceReject: boolean
}

export interface SettingsData {
  sellerName: string
  sellerEconomicCode: string
  sellerNationalId: string
  memoryCode: string
  sim: SettingsSim
}

export type SettingsItem = SettingsData

/**
 * دریافت تنظیمات مودی و شبیه‌ساز (GET /api/settings)
 */
export function useGetSettingsRestApi() {
  return useQuery({
    queryKey: ['settings'] as const,
    queryFn: () =>
      restApiClient<{ success: boolean; data: SettingsData }>('/settings'),
  })
}

/**
 * به‌روزرسانی تنظیمات مودی و شبیه‌ساز (PUT /api/settings) - مخصوص Admin
 */
export function useUpdateSettingsRestApi() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: Partial<SettingsData>) =>
      restApiClient<{ success: boolean; message?: string; data: SettingsData }>(
        '/settings',
        {
          method: 'PUT',
          body: JSON.stringify(payload),
        },
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] })
    },
  })
}
