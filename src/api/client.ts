// آدرس پایه بک‌اند (اگر در .env تعریف نشده باشد، از پورت 8000 لوکال استفاده می‌کند)
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'
const TOKEN_STORAGE_KEY = 'invoice_finance_token'

export const tokenStorage = {
  get: (): string | null => localStorage.getItem(TOKEN_STORAGE_KEY),
  set: (token: string): void => localStorage.setItem(TOKEN_STORAGE_KEY, token),
  clear: (): void => localStorage.removeItem(TOKEN_STORAGE_KEY),
}

export class RestApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.name = 'RestApiError'
    this.status = status
  }
}

/**
 * کلاینت مرکزی RestApi برای ارسال درخواست به بک‌اند.
 * به صورت خودکار توکن JWT را در هدر Authorization قرار می‌دهد
 * و در صورت خطای سرور، پیام خطا را به شکل استاندارد برمی‌گرداند.
 */
export async function restApiClient<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token = tokenStorage.get()

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new RestApiError(
      data?.message || `خطا در ارتباط با سرور (کد ${response.status})`,
      response.status,
    )
  }

  return data as T
}
