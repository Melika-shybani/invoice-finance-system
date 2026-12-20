import { useQuery } from '@tanstack/react-query'
import { restApiClient } from '../../api/client'
import { restApiKeys } from '../../api/queryKeys'
import type { InvoiceStatus, InvoiceType } from '../../types'

export interface DashboardKpis {
  totalSales: number
  totalExpenses: number
  netProfit: number
  totalReceivables: number
}

export interface DashboardInvoiceCounts {
  total: number
  draft: number
  ready: number
  sent: number
  confirmed: number
  rejected: number
  cancelled: number
}

export interface DashboardMonthlyTrend {
  month: string
  sales: number
  expense: number
  profit: number
}

export interface DashboardRecentInvoice {
  id?: string
  _id?: string
  number: number
  type: InvoiceType
  date: string
  partyId?: string | { _id?: string; id?: string; name: string }
  total: number
  status: InvoiceStatus
  cancelled?: boolean
}

export interface DashboardRecentPayment {
  id?: string
  _id?: string
  direction: 'in' | 'out'
  date: string
  partyId?: string | { _id?: string; id?: string; name: string }
  amount: number
  method: string
}

export interface DashboardResponse {
  success: boolean
  kpis: DashboardKpis
  invoiceCounts: DashboardInvoiceCounts
  monthlyTrends: DashboardMonthlyTrend[]
  recentInvoices: DashboardRecentInvoice[]
  recentPayments: DashboardRecentPayment[]
}

/**
 * دریافت شاخص‌های کلیدی و آمار داشبورد مدیریتی (GET /api/dashboard)
 */
export function useGetDashboardRestApi() {
  return useQuery({
    queryKey: restApiKeys.dashboard.summary(),
    queryFn: () => restApiClient<DashboardResponse>('/dashboard'),
  })
}
