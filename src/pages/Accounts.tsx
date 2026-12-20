import { useState } from 'react'
import { toast } from 'react-toastify'
import { ConfirmModal } from '../components/ConfirmModal'
import { Button, Card, Field, Modal, PageHeader, Stat } from '../components/ui'
import { money } from '../lib/format'
import {
  useCreateAccountRestApi,
  useDeleteAccountRestApi,
  useGetAccountsRestApi,
  useUpdateAccountRestApi,
  type AccountItem,
  type AccountKind,
} from '../hooks/api/useAccountsRestApi'

interface AccountForm {
  id?: string
  kind: AccountKind
  title: string
  accountNo: string
  initial: number
}

export default function Accounts() {
  const { data, isLoading } = useGetAccountsRestApi()
  const createAccount = useCreateAccountRestApi()
  const updateAccount = useUpdateAccountRestApi()
  const deleteAccount = useDeleteAccountRestApi()

  const accounts: AccountItem[] = data?.data ?? []
  const total = accounts.reduce((s, a) => s + (a.balance ?? 0), 0)

  const [edit, setEdit] = useState<AccountForm | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<AccountItem | null>(null)
  const set = (p: Partial<AccountForm>) => setEdit((e) => e && { ...e, ...p })
  const isSaving = createAccount.isPending || updateAccount.isPending

  const save = async () => {
    if (!edit || !edit.title.trim()) return toast.error('عنوان حساب الزامی است.')
    try {
      const payload = {
        kind: edit.kind,
        title: edit.title.trim(),
        accountNo: edit.kind === 'bank' ? edit.accountNo.trim() : '',
        initial: edit.initial,
      }
      if (edit.id) {
        await updateAccount.mutateAsync({ id: edit.id, ...payload })
        toast.success('حساب با موفقیت ویرایش شد.')
      } else {
        await createAccount.mutateAsync(payload)
        toast.success('حساب جدید با موفقیت ثبت شد.')
      }
      setEdit(null)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'خطا در ذخیره حساب')
    }
  }

  const remove = async () => {
    if (!confirmDelete) return
    try {
      await deleteAccount.mutateAsync(confirmDelete.id)
      toast.success('حساب با موفقیت حذف شد.')
      setConfirmDelete(null)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'خطا در حذف حساب')
    }
  }

  return (
    <>
      <PageHeader
        title="صندوق و حساب‌های بانکی"
        actions={
          <Button onClick={() => setEdit({ kind: 'bank', title: '', accountNo: '', initial: 0 })}>
            + حساب جدید
          </Button>
        }
      />
      <div className="mb-4 max-w-xs">
        <Stat label="مجموع موجودی نقدینگی" value={money(total)} tone="indigo" />
      </div>
      {isLoading ? (
        <p className="text-sm text-slate-500">در حال بارگذاری...</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {accounts.map((a) => (
            <Card key={a.id}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-bold">{a.title}</div>
                  <div className="text-xs text-slate-500">
                    {a.kind === 'cash' ? 'صندوق' : 'حساب بانکی'}{' '}
                    {a.accountNo && <span className="num">· {a.accountNo}</span>}
                  </div>
                </div>
                <div className="flex gap-2 text-sm">
                  <button
                    className="text-brand-600 hover:underline"
                    onClick={() =>
                      setEdit({
                        id: a.id,
                        kind: a.kind,
                        title: a.title,
                        accountNo: a.accountNo ?? '',
                        initial: a.initial,
                      })
                    }
                  >
                    ویرایش
                  </button>
                  <button
                    className="text-rose-600 hover:underline"
                    onClick={() => setConfirmDelete(a)}
                  >
                    حذف
                  </button>
                </div>
              </div>
              <div className="mt-4 text-xl font-bold">{money(a.balance)}</div>
              <div className="mt-1 text-xs text-slate-400">
                ورودی: {money(a.totalIn)} · خروجی: {money(a.totalOut)}
              </div>
            </Card>
          ))}
        </div>
      )}
      {edit && (
        <Modal title={edit.id ? 'ویرایش حساب' : 'حساب جدید'} onClose={() => setEdit(null)}>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="عنوان"><input value={edit.title} onChange={(e) => set({ title: e.target.value })} /></Field>
            <Field label="نوع">
              <select value={edit.kind} onChange={(e) => set({ kind: e.target.value as AccountKind })}>
                <option value="cash">صندوق</option>
                <option value="bank">بانک</option>
              </select>
            </Field>
            {edit.kind === 'bank' && (
              <Field label="شماره حساب">
                <input dir="ltr" value={edit.accountNo} onChange={(e) => set({ accountNo: e.target.value })} />
              </Field>
            )}
            <Field label="موجودی اولیه">
              <input type="number" placeholder="0" value={edit.initial || ''} disabled={!!edit.id} onChange={(e) => set({ initial: +e.target.value || 0 })} />
            </Field>
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setEdit(null)}>انصراف</Button>
            <Button onClick={save} disabled={isSaving}>
              {isSaving ? 'در حال ذخیره...' : 'ذخیره'}
            </Button>
          </div>
        </Modal>
      )}
      {confirmDelete && (
        <ConfirmModal
          message={`آیا از حذف «${confirmDelete.title}» مطمئن هستید؟`}
          loading={deleteAccount.isPending}
          onConfirm={remove}
          onClose={() => setConfirmDelete(null)}
        />
      )}
    </>
  )
}
