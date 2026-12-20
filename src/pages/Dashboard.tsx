import { Link } from 'react-router-dom'
import { useAuth } from '../auth'
import { Card, PageHeader, Stat, StatusBadge, Table } from '../components/ui'
import { useGetDashboardRestApi, type DashboardRecentInvoice } from '../hooks/api/useDashboardRestApi'
import { fmt, jdate, money, statusLabel } from '../lib/format'
import type { InvoiceStatus } from '../types'

const statuses: InvoiceStatus[] = ['draft', 'ready', 'sent', 'confirmed', 'rejected']
const barColor: Record<InvoiceStatus, string> = {
  draft: '#94a3b8',
  ready: '#f59e0b',
  sent: '#0ea5e9',
  confirmed: '#10b981',
  rejected: '#f43f5e',
}

const resolvePartyName = (party: DashboardRecentInvoice['partyId']) => {
  if (!party) return '—'
  return typeof party === 'string' ? party : party.name
}

export default function Dashboard() {
  const { can } = useAuth()
  const finance = can('reports')
  const { data, isLoading, isError, error } = useGetDashboardRestApi()

  const kpis = data?.kpis ?? {
    totalSales: 0,
    totalExpenses: 0,
    netProfit: 0,
    totalReceivables: 0,
  }
  const invoiceCounts = data?.invoiceCounts ?? {
    total: 0,
    draft: 0,
    ready: 0,
    sent: 0,
    confirmed: 0,
    rejected: 0,
    cancelled: 0,
  }
  const series = data?.monthlyTrends ?? []
  const max = Math.max(1, ...series.flatMap((s) => [s.sales, s.expense]))
  const activeInvoicesTotal = Math.max(0, invoiceCounts.total - invoiceCounts.cancelled)
  const latest = data?.recentInvoices ?? []

  if (isLoading) {
    return (
      <>
        <PageHeader title="داشبورد مدیریتی" subtitle="نمای کلی وضعیت مالی و صورتحساب‌ها" />
        <p className="py-8 text-sm text-slate-500">در حال بارگذاری اطلاعات داشبورد...</p>
      </>
    )
  }

  if (isError) {
    return (
      <>
        <PageHeader title="داشبورد مدیریتی" subtitle="نمای کلی وضعیت مالی و صورتحساب‌ها" />
        <p className="py-8 text-sm text-rose-600">
          {error instanceof Error ? error.message : 'خطا در دریافت اطلاعات داشبورد'}
        </p>
      </>
    )
  }

  return (
    <>
      <PageHeader title="داشبورد مدیریتی" subtitle="نمای کلی وضعیت مالی و صورتحساب‌ها" />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Stat label="فروش" amount={kpis.totalSales} suffix=" ریال" tone="indigo" />
        {finance && <Stat label="هزینه و خرید" amount={kpis.totalExpenses} suffix=" ریال" tone="amber" delay={80} />}
        {finance && (
          <Stat
            label="سود (زیان)"
            amount={kpis.netProfit}
            suffix=" ریال"
            tone={kpis.netProfit >= 0 ? 'green' : 'red'}
            delay={160}
          />
        )}
        {finance && <Stat label="مطالبات" amount={kpis.totalReceivables} suffix=" ریال" delay={240} />}
        <Stat
          label="تعداد صورتحساب‌ها"
          amount={activeInvoicesTotal}
          tone="indigo"
          delay={320}
          sub={`${fmt(invoiceCounts.cancelled)} باطل‌شده`}
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card title="فروش و هزینه ماهانه" className="lg:col-span-2" delay={150}>
          <div className="mb-2 flex gap-4 text-xs text-slate-500">
            <span>
              <i className="me-1 inline-block size-2.5 rounded-sm bg-brand-500" />
              فروش
            </span>
            <span>
              <i className="me-1 inline-block size-2.5 rounded-sm bg-amber-400" />
              هزینه
            </span>
          </div>
          {series.length === 0 ? (
            <p className="py-12 text-center text-sm text-slate-400">داده‌ای برای نمایش روند ماهانه وجود ندارد.</p>
          ) : (
            <div className="flex h-56 items-end gap-3">
              {series.map((s, idx) => (
                <div key={s.month} className="group flex h-full flex-1 flex-col justify-end">
                  <div className="flex flex-1 items-end justify-center gap-1">
                    <div
                      className="animate-grow-y w-1/2 max-w-8 origin-bottom rounded-t-lg bg-gradient-to-t from-brand-600 to-sky-400 transition group-hover:brightness-110"
                      style={{ height: `${(s.sales / max) * 100}%`, animationDelay: `${300 + idx * 90}ms` }}
                      title={money(s.sales)}
                    />
                    <div
                      className="animate-grow-y w-1/2 max-w-8 origin-bottom rounded-t-lg bg-gradient-to-t from-amber-500 to-yellow-300 transition group-hover:brightness-110"
                      style={{ height: `${(s.expense / max) * 100}%`, animationDelay: `${380 + idx * 90}ms` }}
                      title={money(s.expense)}
                    />
                  </div>
                  <div className="mt-2 text-center text-xs text-slate-500">{s.month}</div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card title="وضعیت صورتحساب‌ها" delay={250}>
          <ul className="space-y-3">
            {statuses.map((s, idx) => (
              <li key={s}>
                <div className="mb-1 flex justify-between text-sm">
                  <span>{statusLabel[s]}</span>
                  <span className="font-medium">{fmt(invoiceCounts[s])}</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100">
                  <div
                    className="animate-grow-x h-2 origin-right rounded-full"
                    style={{
                      width: `${(invoiceCounts[s] / Math.max(1, invoiceCounts.total)) * 100}%`,
                      background: barColor[s],
                      animationDelay: `${400 + idx * 100}ms`,
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card title="آخرین صورتحساب‌ها" className="mt-4" delay={350}>
        <Table head={['نوع', 'شماره', 'تاریخ', 'طرف حساب', 'مبلغ', 'وضعیت']}>
          {latest.map((i) => {
            const invoiceId = i.id || i._id || String(i.number)
            return (
              <tr key={invoiceId}>
                <td>{i.type === 'sale' ? 'فروش' : 'خرید'}</td>
                <td>
                  <Link
                    className="text-brand-600 hover:underline"
                    to={i.type === 'sale' ? `/einvoices/${invoiceId}` : '/purchases'}
                  >
                    {fmt(i.number)}
                  </Link>
                </td>
                <td>{jdate(i.date)}</td>
                <td>{resolvePartyName(i.partyId)}</td>
                <td>{money(i.total)}</td>
                <td>
                  <StatusBadge status={i.status} cancelled={i.cancelled} />
                </td>
              </tr>
            )
          })}
        </Table>
      </Card>
    </>
  )
}
