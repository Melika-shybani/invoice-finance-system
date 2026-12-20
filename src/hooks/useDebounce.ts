import { useEffect, useState } from 'react'

/**
 * تاخیر در اعمال تغییرات (Debounce)
 * باعث می‌شود تا کاربر تایپ کردن را متوقف نکند، درخواست API ارسال نشود.
 */
export function useDebounce<T>(value: T, delay = 400): T {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return debounced
}
