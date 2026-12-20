import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { resetDB } from '../api/store'
import { useAuth } from '../auth'
import { ConfirmModal } from '../components/ConfirmModal'
import { Button, Card, Field, PageHeader } from '../components/ui'
import { fmt, jdatetime } from '../lib/format'
import {
  useGetSettingsRestApi,
  useUpdateSettingsRestApi,
  type SettingsItem,
} from '../hooks/api/useSettingsRestApi'
import { useGetTaxLogsRestApi } from '../hooks/api/useTaxRestApi'

type SettingsForm = Pick<
  SettingsItem,
  'sellerName' | 'sellerEconomicCode' | 'sellerNationalId' | 'memoryCode' | 'sim'
>

const DEFAULT_SETTINGS: SettingsForm = {
  sim: { latencyMs: 1000, failRate: 0.1, forceReject: false },
  sellerName: '',
  sellerEconomicCode: '',
  sellerNationalId: '',
  memoryCode: '',
}

export default function Simulator() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'

  const { data: settingsData, isLoading: settingsLoading } = useGetSettingsRestApi()
  const updateSettings = useUpdateSettingsRestApi()
  const { data: logsData, isLoading: logsLoading } = useGetTaxLogsRestApi()

  const taxLogs = logsData?.data ?? []
  const [form, setForm] = useState<SettingsForm>(DEFAULT_SETTINGS)
  const [open, setOpen] = useState<string | null>(null)
  const [confirmReset, setConfirmReset] = useState(false)

  useEffect(() => {
    const s = settingsData?.data
    if (!s) return
    setForm({
      sim: {
        latencyMs: s.sim?.latencyMs ?? 1000,
        failRate: s.sim?.failRate ?? 0.1,
        forceReject: Boolean(s.sim?.forceReject),
      },
      sellerName: s.sellerName ?? '',
      sellerEconomicCode: s.sellerEconomicCode ?? '',
      sellerNationalId: s.sellerNationalId ?? '',
      memoryCode: s.memoryCode ?? '',
    })
  }, [settingsData])

  const handleSave = async () => {
    try {
      const res = await updateSettings.mutateAsync({
        sim: form.sim,
        sellerName: form.sellerName.trim(),
        sellerEconomicCode: form.sellerEconomicCode.trim(),
        sellerNationalId: form.sellerNationalId.trim(),
        memoryCode: form.memoryCode.trim().toUpperCase().slice(0, 6),
      })
      toast.success(res.message || 'تنظیمات با موفقیت ذخیره شد.')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'خطا در ذخیره تنظیمات')
    }
  }

  return (
    <>
      <PageHeader
        title="شبیه‌ساز سامانه مالیاتی"
        subtitle="سرویس REST شبیه‌سازی‌شده: POST /api/tax/invoices"
        actions={
          <>
            {isAdmin && (
              <Button
                onClick={handleSave}
                disabled={settingsLoading || updateSettings.isPending}
              >
                {updateSettings.isPending ? 'در حال ذخیره...' : 'ذخیره تنظیمات'}
              </Button>
            )}
            <Button variant="danger" onClick={() => setConfirmReset(true)}>
              بازنشانی داده‌های نمونه
            </Button>
          </>
        }
      />
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4">
          <Card title="رفتار شبیه‌ساز">
            {settingsLoading ? (
              <p className="py-4 text-center text-sm text-slate-500">در حال بارگذاری تنظیمات...</p>
            ) : (
              <div className="space-y-3">
                <Field label={`تأخیر پاسخ (میلی‌ثانیه): ${fmt(form.sim.latencyMs)}`}>
                  <input
                    type="range"
                    min={200}
                    max={5000}
                    step={100}
                    disabled={!isAdmin}
                    value={form.sim.latencyMs}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        sim: { ...prev.sim, latencyMs: +e.target.value },
                      }))
                    }
                  />
                </Field>
                <Field label={`احتمال خطای تصادفی: ${fmt(Math.round(form.sim.failRate * 100))}٪`}>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    disabled={!isAdmin}
                    value={Math.round(form.sim.failRate * 100)}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        sim: { ...prev.sim, failRate: +e.target.value / 100 },
                      }))
                    }
                  />
                </Field>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    disabled={!isAdmin}
                    checked={form.sim.forceReject}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        sim: { ...prev.sim, forceReject: e.target.checked },
                      }))
                    }
                  />
                  رد کردن همه صورتحساب‌ها
                </label>
              </div>
            )}
          </Card>
          <Card title="اطلاعات فروشنده (شرکت)">
            {settingsLoading ? (
              <p className="py-4 text-center text-sm text-slate-500">در حال بارگذاری تنظیمات...</p>
            ) : (
              <div className="space-y-3">
                <Field label="نام شرکت">
                  <input
                    disabled={!isAdmin}
                    value={form.sellerName}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, sellerName: e.target.value }))
                    }
                  />
                </Field>
                <Field label="کد اقتصادی">
                  <input
                    dir="ltr"
                    disabled={!isAdmin}
                    value={form.sellerEconomicCode}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, sellerEconomicCode: e.target.value }))
                    }
                  />
                </Field>
                <Field label="شناسه ملی">
                  <input
                    dir="ltr"
                    disabled={!isAdmin}
                    value={form.sellerNationalId}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, sellerNationalId: e.target.value }))
                    }
                  />
                </Field>
                <Field label="شناسه حافظه مالیاتی (۶ کاراکتر)">
                  <input
                    dir="ltr"
                    maxLength={6}
                    disabled={!isAdmin}
                    value={form.memoryCode}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        memoryCode: e.target.value.toUpperCase(),
                      }))
                    }
                  />
                </Field>
              </div>
            )}
          </Card>
        </div>

        <Card title={`گزارش درخواست‌ها (${fmt(taxLogs.length)})`} className="lg:col-span-2">
          {logsLoading && <p className="py-4 text-center text-sm text-slate-500">در حال بارگذاری...</p>}
          {!logsLoading && taxLogs.length === 0 && <p className="py-8 text-center text-sm text-slate-400">هنوز درخواستی ارسال نشده است. یک صورتحساب را ارسال کنید.</p>}
          <ul className="space-y-2">
            {taxLogs.map((l) => (
              <li key={l.id} className="rounded-lg border border-slate-200">
                <button className="flex w-full items-center justify-between gap-2 p-3 text-start text-sm" onClick={() => setOpen(open === l.id ? null : l.id)}>
                  <span className="num font-mono text-xs">{l.url || 'POST /api/tax/invoices'}</span>
                  <span className="flex items-center gap-3">
                    <span className="text-xs text-slate-500">
                      {(l.at || l.createdAt) ? jdatetime(l.at || l.createdAt || '') : '—'}
                      {typeof l.ms === 'number' ? ` · ${fmt(l.ms)}ms` : ''}
                    </span>
                    <span className={`num rounded px-2 py-0.5 text-xs ${l.status === 200 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>{l.status}</span>
                  </span>
                </button>
                {open === l.id && (
                  <div className="grid gap-2 border-t p-3 md:grid-cols-2" dir="ltr">
                    <pre className="max-h-72 overflow-auto rounded bg-slate-900 p-2 text-xs text-slate-100">{JSON.stringify(l.request, null, 2)}</pre>
                    <pre className="max-h-72 overflow-auto rounded bg-slate-900 p-2 text-xs text-emerald-200">{JSON.stringify(l.response, null, 2)}</pre>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </Card>
      </div>
      {confirmReset && (
        <ConfirmModal
          title="بازنشانی داده‌ها"
          message="همه داده‌ها به حالت اولیه برگردد؟"
          confirmText="بازنشانی"
          onConfirm={() => { resetDB(); setConfirmReset(false) }}
          onClose={() => setConfirmReset(false)}
        />
      )}
    </>
  )
}
