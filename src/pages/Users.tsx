import { useState } from 'react'
import { Button, Card, Field, Modal, PageHeader, Table } from '../components/ui'
import { roleLabel } from '../lib/format'
import type { Role } from '../types'
import {
  useCreateUserRestApi,
  useGetUsersRestApi,
  type UserItem,
} from '../hooks/api/useUsersRestApi'

interface UserForm {
  username: string
  password: string
  fullName: string
  role: Role
  active: boolean
}

export default function Users() {
  const { data, isLoading } = useGetUsersRestApi()
  const createUser = useCreateUserRestApi()
  const users: UserItem[] = data?.data ?? []

  const [form, setForm] = useState<UserForm | null>(null)
  const [error, setError] = useState('')
  const set = (p: Partial<UserForm>) => setForm((f) => f && { ...f, ...p })

  const save = async () => {
    if (!form) return
    if (!form.fullName.trim() || !form.username.trim() || form.password.length < 4) {
      return setError('نام، نام کاربری و رمز (حداقل ۴ کاراکتر) الزامی است.')
    }
    setError('')
    try {
      await createUser.mutateAsync({
        username: form.username.trim(),
        password: form.password,
        fullName: form.fullName.trim(),
        role: form.role,
        active: form.active,
      })
      setForm(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطا در ثبت کاربر')
    }
  }

  return (
    <>
      <PageHeader
        title="مدیریت کاربران"
        subtitle="تعیین نقش و سطح دسترسی"
        actions={
          <Button
            onClick={() => {
              setError('')
              setForm({ username: '', password: '', fullName: '', role: 'sales', active: true })
            }}
          >
            + کاربر جدید
          </Button>
        }
      />
      <Card>
        {isLoading ? (
          <p className="p-4 text-sm text-slate-500">در حال بارگذاری...</p>
        ) : (
          <Table head={['نام', 'نام کاربری', 'نقش', 'وضعیت']}>
            {users.map((u) => (
              <tr key={u.id}>
                <td className="font-medium">{u.fullName}</td>
                <td className="num">{u.username}</td>
                <td>{roleLabel[u.role]}</td>
                <td>
                  <span className={u.active ? 'text-emerald-600' : 'text-slate-400'}>
                    {u.active ? 'فعال' : 'غیرفعال'}
                  </span>
                </td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
      <Card title="ماتریس دسترسی" className="mt-4">
        <ul className="space-y-1 text-sm text-slate-600">
          <li><b>مدیر سیستم:</b> دسترسی کامل از جمله مدیریت کاربران.</li>
          <li><b>حسابدار:</b> فاکتورها، صورتحساب الکترونیکی و ارسال، دریافت/پرداخت، صندوق و بانک، اسناد، گزارش‌ها.</li>
          <li><b>کاربر فروش:</b> داشبورد، مشتریان، کالا، صدور فاکتور فروش و مشاهده وضعیت صورتحساب (بدون ارسال/ابطال).</li>
        </ul>
      </Card>
      {form && (
        <Modal title="کاربر جدید" onClose={() => setForm(null)}>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="نام کامل"><input value={form.fullName} onChange={(e) => set({ fullName: e.target.value })} /></Field>
            <Field label="نام کاربری"><input dir="ltr" value={form.username} onChange={(e) => set({ username: e.target.value })} /></Field>
            <Field label="رمز عبور"><input dir="ltr" type="password" value={form.password} onChange={(e) => set({ password: e.target.value })} /></Field>
            <Field label="نقش"><select value={form.role} onChange={(e) => set({ role: e.target.value as Role })}>{Object.entries(roleLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
          </div>
          {error && <p className="mt-3 text-sm text-rose-600">{error}</p>}
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setForm(null)}>انصراف</Button>
            <Button onClick={save} disabled={createUser.isPending}>
              {createUser.isPending ? 'در حال ذخیره...' : 'ذخیره'}
            </Button>
          </div>
        </Modal>
      )}
    </>
  )
}
