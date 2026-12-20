import { useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import { useAuth } from '../auth'
import { Button, Card, Modal, PageHeader, StatusBadge, Table } from '../components/ui'
import { invoiceTotals } from '../lib/calc'
import { fmt, jdate, money } from '../lib/format'
import type { InvoiceStatus, InvoiceType } from '../types'
import {
  useCancelInvoiceRestApi,
  useGetInvoicesRestApi,
} from '../hooks/api/useInvoicesRestApi'
import { useGetPartiesRestApi } from '../hooks/api/usePartiesRestApi'

export default function Invoices({ type }: { type: InvoiceType }) {
  const { user } = useAuth()
  const sale = type === 'sale'
  const isSalesOnly = user?.role === 'sales'

  const { data, isLoading } = useGetInvoicesRestApi({ type })
  const { data: partiesData } = useGetPartiesRestApi()
  const parties = partiesData?.data ?? []

  const rows = [...(data?.data ?? [])].sort((a, b) => (b.number ?? 0) - (a.number ?? 0))

  const getPartyName = (partyId: (typeof rows)[number]['partyId']) => {
    if (!partyId) return '—'
    if (typeof partyId === 'object') return partyId.name
    return parties.find((p) => p.id === partyId)?.name ?? '—'
  }

  return (
    <>
      <PageHeader
        title={sale ? 'فاکتورهای فروش' : 'فاکتورهای خرید'}
        subtitle={
          sale
            ? 'فاکتورهای فروش پس از اعتبارسنجی و تأیید سامانه مالیاتی قطعی می‌شوند.'
            : 'فاکتورهای خرید مستقیماً ثبت قطعی می‌شوند و در سند حسابداری اعمال می‌گردند.'
        }
        actions={
          <Link to={sale ? '/sales/new' : '/purchases/new'}>
            <Button>+ {sale ? 'فاکتور فروش جدید' : 'فاکتور خرید جدید'}</Button>
          </Link>
        }
      />
      <Card>
        {isLoading ? (
          <p className="p-4 text-sm text-slate-500">در حال بارگذاری...</p>
        ) : (
          <Table
            head={['شماره', 'تاریخ', sale ? 'مشتری' : 'تأمین‌کننده', 'جمع کل', 'تخفیف', 'مالیات', 'قابل پرداخت', 'وضعیت', '']}
            empty={rows.length === 0}
          >
            {rows.map((i) => {
              const t = invoiceTotals(
                (i.lines ?? []).map((l) => ({
                  ...l,
                  discount: l.discount ?? 0,
                  taxRate: l.taxRate ?? 0,
                })),
              )
              return (
                <tr key={i.id} className="hover:bg-slate-50">
                  <td>{fmt(i.number ?? 0)}</td>
                  <td>{i.date ? jdate(i.date) : '—'}</td>
                  <td>{getPartyName(i.partyId)}</td>
                  <td>{fmt(t.gross)}</td>
                  <td>{fmt(t.discount)}</td>
                  <td>{fmt(t.tax)}</td>
                  <td className="font-medium">{money(i.grandTotal ?? t.total)}</td>
                  <td><StatusBadge status={i.status as InvoiceStatus} cancelled={i.cancelled} /></td>
                  <td>
                    {sale ? (
                      <Link className="text-brand-600 hover:underline" to={`/einvoices/${i.id}`}>
                        جزئیات
                      </Link>
                    ) : (
                      !isSalesOnly && <PurchaseCancel id={i.id} cancelled={Boolean(i.cancelled)} />
                    )}
                  </td>
                </tr>
              )
            })}
          </Table>
        )}
      </Card>
    </>
  )
}

function PurchaseCancel({ id, cancelled }: { id: string; cancelled: boolean }) {
  const cancelInvoiceMutation = useCancelInvoiceRestApi()
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState('')
  if (cancelled) return null

  const confirmCancel = async () => {
    try {
      await cancelInvoiceMutation.mutateAsync({ id, reason: reason.trim() })
      toast.success('فاکتور با موفقیت ابطال شد.')
      setOpen(false)
      setReason('')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'خطا در ابطال فاکتور')
    }
  }

  return (
    <>
      <button className="text-rose-600 hover:underline" onClick={() => setOpen(true)}>
        ابطال
      </button>
      {open && (
        <Modal title="ابطال فاکتور خرید" onClose={() => setOpen(false)}>
          <p className="mb-3 text-sm text-slate-600">لطفاً دلیل ابطال فاکتور خرید را وارد کنید:</p>
          <textarea
            rows={3}
            placeholder="دلیل ابطال..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>لغو</Button>
            <Button
              variant="danger"
              disabled={!reason.trim() || cancelInvoiceMutation.isPending}
              onClick={confirmCancel}
            >
              {cancelInvoiceMutation.isPending ? 'در حال ابطال...' : 'تأیید ابطال'}
            </Button>
          </div>
        </Modal>
      )}
    </>
  )
}
