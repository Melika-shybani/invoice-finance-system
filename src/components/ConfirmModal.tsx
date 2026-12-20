import { Button } from './ui'

interface ConfirmModalProps {
  title?: string
  message: string
  confirmText?: string
  cancelText?: string
  loading?: boolean
  onConfirm: () => void
  onClose: () => void
}

/**
 * مدال تایید حذف / عملیات حساس
 * - با کلیک روی پس‌زمینه، دکمه ضربدر یا دکمه لغو بسته می‌شود
 */
export function ConfirmModal({
  title = 'تایید حذف',
  message,
  confirmText = 'حذف',
  cancelText = 'لغو',
  loading = false,
  onConfirm,
  onClose,
}: ConfirmModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-800">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2 py-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="بستن"
          >
            ✕
          </button>
        </div>
        <p className="text-sm text-slate-600">{message}</p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose} disabled={loading}>
            {cancelText}
          </Button>
          <Button
            className="!bg-rose-600 hover:!bg-rose-700"
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? 'در حال انجام...' : confirmText}
          </Button>
        </div>
      </div>
    </div>
  )
}
