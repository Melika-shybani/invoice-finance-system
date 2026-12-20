import { useState } from 'react'
import { useAuth } from '../auth'
import { Button, Card, Field, Modal, PageHeader, Table } from '../components/ui'
import { roleLabel } from '../lib/format'
import type { Role } from '../types'
import {
  useCreateUserRestApi,
  useDeleteUserRestApi,
  useGetUsersRestApi,
  useToggleUserStatusRestApi,
  useUpdateUserRestApi,
  type UserItem,
} from '../hooks/api/useUsersRestApi'

interface UserForm {
  id?: string
  username: string
  password: string
  fullName: string
  role: Role
  active: boolean
}

export default function Users() {
  const { user: me } = useAuth()
  const { data, isLoading } = useGetUsersRestApi()
  const createUser = useCreateUserRestApi()
  const updateUser = useUpdateUserRestApi()
  const toggleStatus = useToggleUserStatusRestApi()
  const deleteUser = useDeleteUserRestApi()
  const users: UserItem[] = data?.data ?? []

  const [form, setForm] = useState<UserForm | null>(null)
  const [error, setError] = useState('')
  const set = (p: Partial<UserForm>) => setForm((f) => f && { ...f, ...p })
  const isSaving = createUser.isPending || updateUser.isPending

  const save = async () => {
    if (!form) return
    if (!form.fullName.trim() || !form.username.trim()) {
      return setError('نام و نام کاربری الزامی است.')
    }
    if (!form.id && form.password.length < 4) {
      return setError('رمز عبور (حداقل ۴ کاراکتر) الزامی است.')
    }
    setError('')
    try {
      if (form.id) {
        await updateUser.mutateAsync({
          id: form.id,
          fullName: form.fullName.trim(),
          role: form.role,
          active: form.active,
          ...(form.password ? { password: form.password } : {}),
        })
      } else {
        await createUser.mutateAsync({
          username: form.username.trim(),
          password: form.password,
          fullName: form.fullName.trim(),
          role: form.role,
          active: form.active,
        })
      }
      setForm(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطا در ذخیره کاربر')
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
          <Table head={['نام', 'نام کاربری', 'نقش', 'وضعیت', '']}>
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
                <td className="whitespace-nowrap">
                  <button
                    className="text-brand-600 hover:underline"
                    onClick={() => {
                      setError('')
                      setForm({
                        id: u.id,
                        username: u.username,
                        password: '',
                        fullName: u.fullName,
                        role: u.role,
                        active: u.active,
                      })
                    }}
                  >
                    ویرایش
                  </button>
                  {u.id !== me?.id && (
                    <>
                      <button
                        className="ms-3 text-slate-600 hover:underline"
                        onClick={() => toggleStatus.mutate(u.id)}
                      >
                        {u.active ? 'غیرفعال‌سازی' : 'فعال‌سازی'}
                      </button>
                      <button
                        className="ms-3 text-rose-600 hover:underline"
                        onClick={() => deleteUser.mutate(u.id)}
                      >
                        حذف
                      </button>
                    </>
                  )}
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
        <Modal title={form.id ? 'ویرایش کاربر' : 'کاربر جدید'} onClose={() => setForm(null)}>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="نام کامل"><input value={form.fullName} onChange={(e) => set({ fullName: e.target.value })} /></Field>
            <Field label="نام کاربری"><input dir="ltr" disabled={Boolean(form.id)} value={form.username} onChange={(e) => set({ username: e.target.value })} /></Field>
            <Field label={form.id ? 'رمز عبور جدید (اختیاری)' : 'رمز عبور'}><input dir="ltr" type="password" value={form.password} onChange={(e) => set({ password: e.target.value })} /></Field>
            <Field label="نقش"><select value={form.role} onChange={(e) => set({ role: e.target.value as Role })}>{Object.entries(roleLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
          </div>
          {error && <p className="mt-3 text-sm text-rose-600">{error}</p>}
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setForm(null)}>انصراف</Button>
            <Button onClick={save} disabled={isSaving}>
              {isSaving ? 'در حال ذخیره...' : 'ذخیره'}
            </Button>
          </div>
        </Modal>
      )}
    </>
  )
}
