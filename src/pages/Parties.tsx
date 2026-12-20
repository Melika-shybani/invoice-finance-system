import { useState } from 'react'
import { useAuth } from '../auth'
import { useDebounce } from '../hooks/useDebounce'
import { ConfirmModal } from '../components/ConfirmModal'
import { Button, Card, Field, Modal, PageHeader, Table } from '../components/ui'
import { toast } from 'react-toastify'
import type { PartyKind } from '../types'
import {
  useCreatePartyRestApi,
  useDeletePartyRestApi,
  useGetPartiesRestApi,
  useUpdatePartyRestApi,
  type PartyItem,
} from '../hooks/api/usePartiesRestApi'

const kindLabel: Record<PartyKind, string> = { customer: 'مشتری', supplier: 'تأمین‌کننده', both: 'هر دو' }
const blank: PartyItem = { id: '', kind: 'customer', name: '', nationalId: '', economicCode: '', phone: '', address: '' }

export default function Parties() {
  const { user } = useAuth()
  const [edit, setEdit] = useState<PartyItem | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<PartyItem | null>(null)
  const [filter, setFilter] = useState<PartyKind | 'all'>('all')
  const [q, setQ] = useState('')
  const debouncedQ = useDebounce(q, 400)
  const [error, setError] = useState('')

  const { data, isLoading } = useGetPartiesRestApi({
    kind: filter === 'all' ? '' : filter,
    search: debouncedQ,
  })
  const createParty = useCreatePartyRestApi()
  const updateParty = useUpdatePartyRestApi()
  const deleteParty = useDeletePartyRestApi()

  const rows: PartyItem[] = data?.data ?? []
  const isSaving = createParty.isPending || updateParty.isPending

  const save = async () => {
    if (!edit) return
    if (!edit.name.trim()) return setError('نام الزامی است.')
    if (edit.nationalId && !/^\d{10,11}$/.test(edit.nationalId)) {
      return setError('شناسه ملی (۱۱ رقم) یا کد ملی (۱۰ رقم) نامعتبر است.')
    }
    if (edit.economicCode && !/^\d{12,14}$/.test(edit.economicCode)) {
      return setError('کد اقتصادی باید ۱۲ تا ۱۴ رقم باشد.')
    }
    setError('')
    try {
      const payload = {
        name: edit.name.trim(),
        kind: edit.kind,
        nationalId: edit.nationalId || undefined,
        economicCode: edit.economicCode || undefined,
        phone: edit.phone || undefined,
        address: edit.address || undefined,
      }
      if (edit.id) await updateParty.mutateAsync({ id: edit.id, ...payload })
      else await createParty.mutateAsync(payload)
      setEdit(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطا در ذخیره طرف حساب')
    }
  }

  const remove = async () => {
    if (!confirmDelete) return
    try {
      await deleteParty.mutateAsync(confirmDelete.id)
      toast.success('طرف حساب با موفقیت حذف شد.')
      setConfirmDelete(null)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'خطا در حذف طرف حساب')
    }
  }

  const set = (patch: Partial<PartyItem>) => setEdit((e) => e && { ...e, ...patch })

  return (
    <>
      <PageHeader title="مشتریان و تأمین‌کنندگان" actions={<Button onClick={() => { setError(''); setEdit({ ...blank }) }}>+ طرف حساب جدید</Button>} />
      <Card>
        <div className="mb-3 flex flex-wrap gap-2">
          <select className="w-full sm:!w-40" value={filter} onChange={(e) => setFilter(e.target.value as PartyKind | 'all')}>
            <option value="all">همه</option><option value="customer">مشتریان</option><option value="supplier">تأمین‌کنندگان</option>
          </select>
          <input className="w-full sm:!w-60" placeholder="جستجو نام یا شناسه…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        {isLoading ? (
          <p className="p-4 text-sm text-slate-500">در حال بارگذاری...</p>
        ) : (
          <Table head={['نام', 'نوع', 'شناسه/کد ملی', 'کد اقتصادی', 'تلفن', 'نشانی', '']} empty={rows.length === 0}>
            {rows.map((p) => (
              <tr key={p.id}>
                <td className="font-medium">{p.name}</td><td>{kindLabel[p.kind]}</td>
                <td className="num">{p.nationalId || '—'}</td><td className="num">{p.economicCode || '—'}</td><td className="num">{p.phone || '—'}</td><td className="max-w-56 truncate">{p.address || '—'}</td>
                <td className="whitespace-nowrap">
                  <button className="text-brand-600 hover:underline" onClick={() => { setError(''); setEdit(p) }}>ویرایش</button>
                  {user?.role !== 'sales' && <button className="ms-3 text-rose-600 hover:underline" onClick={() => setConfirmDelete(p)}>حذف</button>}
                </td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
      {edit && (
        <Modal title={edit.id ? 'ویرایش طرف حساب' : 'طرف حساب جدید'} onClose={() => setEdit(null)}>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="نام / عنوان"><input value={edit.name} onChange={(e) => set({ name: e.target.value })} /></Field>
            <Field label="نوع"><select value={edit.kind} onChange={(e) => set({ kind: e.target.value as PartyKind })}>{Object.entries(kindLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
            <Field label="شناسه ملی / کد ملی"><input dir="ltr" value={edit.nationalId} onChange={(e) => set({ nationalId: e.target.value.replace(/\D/g, '') })} /></Field>
            <Field label="کد اقتصادی"><input dir="ltr" value={edit.economicCode} onChange={(e) => set({ economicCode: e.target.value.replace(/\D/g, '') })} /></Field>
            <Field label="شماره تماس"><input dir="ltr" value={edit.phone} onChange={(e) => set({ phone: e.target.value })} /></Field>
            <div className="sm:col-span-2"><Field label="نشانی"><textarea rows={2} value={edit.address} onChange={(e) => set({ address: e.target.value })} /></Field></div>
          </div>
          {error && <p className="mt-3 text-sm text-rose-600">{error}</p>}
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setEdit(null)}>انصراف</Button>
            <Button onClick={save} disabled={isSaving}>{isSaving ? 'در حال ذخیره...' : 'ذخیره'}</Button>
          </div>
        </Modal>
      )}
      {confirmDelete && (
        <ConfirmModal
          message={`آیا از حذف «${confirmDelete.name}» مطمئن هستید؟`}
          loading={deleteParty.isPending}
          onConfirm={remove}
          onClose={() => setConfirmDelete(null)}
        />
      )}
    </>
  )
}
