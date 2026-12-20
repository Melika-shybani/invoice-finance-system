import { useQuery } from '@tanstack/react-query'
import { restApiClient, tokenStorage } from '../../api/client'
import { restApiKeys } from '../../api/queryKeys'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

export interface ReportDateFilters {
  from?: string
  to?: string
}

export interface ReportInvoiceParty {
  id?: string
  _id?: string
  name: string
}

export interface SalesReportResponse {
  success: boolean
  data: Array<{
    id: string
    number: number
    date: string
    partyId?: string | ReportInvoiceParty
    gross: number
    discount: number
    net: number
    tax: number
    total: number
  }>
  summary: {
    gross: number
    discount: number
    net: number
    tax: number
    total: number
  }
}

export interface PurchasesReportResponse {
  success: boolean
  purchases: {
    data: Array<{
      id: string
      number: number
      date: string
      partyId?: string | ReportInvoiceParty
      total: number
    }>
  }
  operatingExpenses: {
    entries: Array<{
      date: string
      description: string
      amount: number
    }>
  }
  grandTotal: number
}

export interface BalancesReportResponse {
  success: boolean
  data: Array<{
    id: string
    name: string
    status: string
    balance: number
  }>
  summary: {
    totalReceivable: number
    totalPayable: number
  }
}

export interface ProfitLossResponse {
  success: boolean
  data: {
    revenue: number
    cogs: number
    grossProfit?: number
    opex: number
    netProfit?: number
    profit?: number
  }
}

export interface JournalReportResponse {
  success: boolean
  data: Array<{
    id: string
    number: number
    date: string
    description: string
    lines: Array<{
      account: string
      debit: number
      credit: number
    }>
  }>
}

export interface TrialBalanceResponse {
  success: boolean
  data: Array<{
    code: string
    title: string
    debit: number
    credit: number
    balance: number
  }>
}

function toQueryString(paramsObj: Record<string, string | undefined>): string {
  const params = new URLSearchParams()
  Object.entries(paramsObj).forEach(([k, v]) => {
    if (v) params.set(k, v)
  })
  const q = params.toString()
  return q ? `?${q}` : ''
}

export function useGetSalesReportRestApi(
  filters: ReportDateFilters & { partyId?: string } = {},
  enabled = true,
) {
  const qs = toQueryString({
    from: filters.from,
    to: filters.to,
    partyId: filters.partyId,
  })
  return useQuery({
    queryKey: [...restApiKeys.reports.byType('sales'), filters] as const,
    queryFn: () => restApiClient<SalesReportResponse>(`/reports/sales${qs}`),
    enabled,
  })
}

export function useGetPurchasesReportRestApi(
  filters: ReportDateFilters = {},
  enabled = true,
) {
  const qs = toQueryString({ from: filters.from, to: filters.to })
  return useQuery({
    queryKey: [...restApiKeys.reports.byType('purchases'), filters] as const,
    queryFn: () =>
      restApiClient<PurchasesReportResponse>(`/reports/purchases${qs}`),
    enabled,
  })
}

export function useGetPartyBalancesReportRestApi(
  filters: { to?: string } = {},
  enabled = true,
) {
  const qs = toQueryString({ to: filters.to })
  return useQuery({
    queryKey: [...restApiKeys.reports.byType('balances'), filters] as const,
    queryFn: () =>
      restApiClient<BalancesReportResponse>(`/reports/balances${qs}`),
    enabled,
  })
}

export function useGetReportJournalRestApi(
  filters: ReportDateFilters = {},
  enabled = true,
) {
  const qs = toQueryString({ from: filters.from, to: filters.to })
  return useQuery({
    queryKey: [...restApiKeys.reports.byType('journal'), filters] as const,
    queryFn: () =>
      restApiClient<JournalReportResponse>(`/reports/journal${qs}`),
    enabled,
  })
}

export function useGetReportTrialBalanceRestApi(
  filters: ReportDateFilters = {},
  enabled = true,
) {
  const qs = toQueryString({ from: filters.from, to: filters.to })
  return useQuery({
    queryKey: [...restApiKeys.reports.byType('trial-balance'), filters] as const,
    queryFn: () =>
      restApiClient<TrialBalanceResponse>(`/reports/trial-balance${qs}`),
    enabled,
  })
}

export function useGetReportProfitLossRestApi(
  filters: ReportDateFilters = {},
  enabled = true,
) {
  const qs = toQueryString({ from: filters.from, to: filters.to })
  return useQuery({
    queryKey: [...restApiKeys.reports.byType('profit-loss'), filters] as const,
    queryFn: () =>
      restApiClient<ProfitLossResponse>(`/reports/profit-loss${qs}`),
    enabled,
  })
}

export async function downloadReportFileRestApi(
  format: 'excel' | 'csv',
  reportType: 'sales' | 'purchases' | 'balances' | 'trial',
  filters: ReportDateFilters = {},
) {
  const qs =
    format === 'excel'
      ? toQueryString({ reportType, from: filters.from, to: filters.to })
      : toQueryString({ reportType })

  const token = tokenStorage.get()
  const res = await fetch(`${BASE_URL}/reports/export/${format}${qs}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })
  if (!res.ok) throw new Error('خطا در دانلود فایل گزارش')

  const blob = await res.blob()
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `report-${reportType}.${format === 'excel' ? 'xlsx' : 'csv'}`
  a.click()
  URL.revokeObjectURL(url)
}
