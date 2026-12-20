import { useState } from 'react'
import { toast } from 'react-toastify'
import { ConfirmModal } from '../components/ConfirmModal'
import { Button, Card, Field, Modal, PageHeader, Table } from '../components/ui'
import { fmt, jdate, methodLabel, money, today } from '../lib/format'
import {
  useCreatePaymentRestApi,
  useDeletePaymentRestApi,
  useGetPaymentsRestApi,
  type CreatePaymentPayload,
  type PaymentDirection,
  type PaymentItem,
  type PaymentMethod,
} from '../hooks/api/usePaymentsRestApi'
import { useGetPartiesRestApi } from '../hooks/api/usePartiesRestApi'
import { useGetAccountsRestApi } from '../hooks/api/useAccountsRestApi'

const blank = (direction: PaymentDirection): CreatePaymentPayload => ({
  direction,
  date: today(),
  partyId: '',
  accountId: '',
  amount: 0,
  method: 'transfer',
  description: '',
})

export default function Payments() {
  const { data, isLoading } = useGetPaymentsRestApi()
  const { data: partiesData } = useGetPartiesRestApi()
  const { data: accountsData } = useGetAccountsRestApi()
  const createPayment = useCreatePaymentRestApi()
  const deletePayment = useDeletePaymentRestApi()

  const parties = partiesData?.data ?? []
  const accounts = accountsData?.data ?? []
  const rows: PaymentItem[] = data?.data ?? []

  const [form, setForm] = useState<CreatePaymentPayload | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<PaymentItem | null>(null)
  const [error, setError] = useState('')
  const set = (p: Partial<CreatePaymentPayload>) => setForm((f) => f && { ...f, ...p })

  const getPartyName = (partyId: PaymentItem['partyId']) => {
    if (!partyId) return '—'
    if (typeof partyId === 'object') return partyId.name
    return parties.find((x) => x.id === partyId)?.name ?? '—'
  }

  const getAccountTitle = (accountId: PaymentItem['accountId']) => {
    if (!accountId) return '—'
    if (typeof accountId === 'object') return accountId.title
    return accounts.find((a) => a.id === accountId)?.title ?? '—'
  }

  const save = async () => {
    if (!form) return
    if (!form.partyId || !form.accountId) return setError('طرف حساب و صندوق/بانک را انتخاب کنید.')
    if (!(form.amount > 0)) return setError('مبلغ باید بزرگ‌تر از صفر باشد.')
    setError('')
    try {
      await createPayment.mutateAsync(form)
      toast.success('سند دریافت/پرداخت با موفقیت ثبت شد.')
      setForm(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطا در ثبت سند')
    }
  }

  const remove = async () => {
    if (!confirmDelete) return
    try {
      await deletePayment.mutateAsync(confirmDelete.id)
      toast.success('سند با موفقیت حذف شد.')
      setConfirmDelete(null)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'خطا در حذف سند')
    }
  }

  return (
    <>
      <PageHeader
        title="دریافت‌ها و پرداخت‌ها"
        actions={
          <>
            <Button onClick={() => { setError(''); setForm(blank('in')) }}>+ دریافت</Button>
            <Button variant="secondary" onClick={() => { setError(''); setForm(blank('out')) }}>+ پرداخت</Button>
          </>
        }
      />
      <Card>
        {isLoading ? (
          <p className="p-4 text-sm text-slate-500">در حال بارگذاری...</p>
        ) : (
          <Table head={['ردیف', 'نوع', 'تاریخ', 'طرف حساب', 'صندوق/بانک', 'روش', 'مبلغ', 'توضیحات', '']} empty={rows.length === 0}>
            {rows.map((p, idx) => (
              <tr key={p.id}>
                <td>{fmt(idx + 1)}</td>
                <td>
                  <span className={p.direction === 'in' ? 'text-emerald-600' : 'text-rose-600'}>
                    {p.direction === 'in' ? 'دریافت' : 'پرداخت'}
                  </span>
                </td>
                <td>{jdate(p.date)}</td>
                <td>{getPartyName(p.partyId)}</td>
                <td>{getAccountTitle(p.accountId)}</td>
                <td>{methodLabel[p.method]}</td>
                <td className="font-medium">{money(p.amount)}</td>
                <td className="text-slate-500">{p.description || '—'}</td>
                <td>
                  <button className="text-rose-600 hover:underline" onClick={() => setConfirmDelete(p)}>
                    حذف
                  </button>
                </td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
      {form && (
        <Modal title={form.direction === 'in' ? 'ثبت دریافت' : 'ثبت پرداخت'} onClose={() => setForm(null)}>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label={form.direction === 'in' ? 'دریافت از' : 'پرداخت به'}>
              <select value={form.partyId} onChange={(e) => set({ partyId: e.target.value })}>
                <option value="">انتخاب…</option>
                {parties.filter((p) => p.kind === 'both' || p.kind === (form.direction === 'in' ? 'customer' : 'supplier')).map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </Field>
            <Field label="صندوق / بانک">
              <select value={form.accountId} onChange={(e) => set({ accountId: e.target.value })}>
                <option value="">انتخاب…</option>
                {accounts.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}
              </select>
            </Field>
            <Field label="مبلغ (ریال)"><input type="number" min={0} placeholder="0" value={form.amount || ''} onChange={(e) => set({ amount: +e.target.value || 0 })} /></Field>
            <Field label="تاریخ" hint={jdate(form.date)}><input type="date" value={form.date} onChange={(e) => set({ date: e.target.value })} /></Field>
            <Field label="روش">
              <select value={form.method} onChange={(e) => set({ method: e.target.value as PaymentMethod })}>
                {Object.entries(methodLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </Field>
            <Field label="توضیحات"><input value={form.description ?? ''} onChange={(e) => set({ description: e.target.value })} /></Field>
          </div>
          {error && <p className="mt-3 text-sm text-rose-600">{error}</p>}
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setForm(null)}>انصراف</Button>
            <Button onClick={save} disabled={createPayment.isPending}>
              {createPayment.isPending ? 'در حال ثبت...' : 'ثبت'}
            </Button>
          </div>
        </Modal>
      )}
      {confirmDelete && (
        <ConfirmModal
          message="آیا از حذف این سند دریافت/پرداخت مطمئن هستید؟"
          loading={deletePayment.isPending}
          onConfirm={remove}
          onClose={() => setConfirmDelete(null)}
        />
      )}
    </>
  )
}
