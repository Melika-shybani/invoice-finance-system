/**
 * کلیدهای استاندارد TanStack Query (Query Key Factory)
 *
 * چرا از این فایل استفاده می‌کنیم؟
 * 1. جلوگیری از اشتباه تایپی در نام کلیدها
 * 2. مدیریت راحت‌تر کش و آپدیت خودکار (invalidateQueries) بعد از Mutationها
 */
export const restApiKeys = {
  auth: {
    all: ['auth'] as const,
    me: () => [...restApiKeys.auth.all, 'me'] as const,
  },
  users: {
    all: ['users'] as const,
    list: () => [...restApiKeys.users.all, 'list'] as const,
    detail: (id: string) => [...restApiKeys.users.all, 'detail', id] as const,
  },
  parties: {
    all: ['parties'] as const,
    list: (filters?: Record<string, unknown>) =>
      [...restApiKeys.parties.all, 'list', filters] as const,
    detail: (id: string) => [...restApiKeys.parties.all, 'detail', id] as const,
  },
  items: {
    all: ['items'] as const,
    list: (filters?: Record<string, unknown>) =>
      [...restApiKeys.items.all, 'list', filters] as const,
    detail: (id: string) => [...restApiKeys.items.all, 'detail', id] as const,
  },
  invoices: {
    all: ['invoices'] as const,
    list: (filters?: Record<string, unknown>) =>
      [...restApiKeys.invoices.all, 'list', filters] as const,
    detail: (id: string) => [...restApiKeys.invoices.all, 'detail', id] as const,
  },
  payments: {
    all: ['payments'] as const,
    list: (filters?: Record<string, unknown>) =>
      [...restApiKeys.payments.all, 'list', filters] as const,
  },
  accounts: {
    all: ['accounts'] as const,
    list: () => [...restApiKeys.accounts.all, 'list'] as const,
  },
  journal: {
    all: ['journal'] as const,
    list: () => [...restApiKeys.journal.all, 'list'] as const,
  },
  dashboard: {
    all: ['dashboard'] as const,
    summary: () => [...restApiKeys.dashboard.all, 'summary'] as const,
  },
  settings: {
    all: ['settings'] as const,
    detail: () => [...restApiKeys.settings.all, 'detail'] as const,
  },
  reports: {
    all: ['reports'] as const,
    byType: (type: string) => [...restApiKeys.reports.all, type] as const,
    sales: (filters?: Record<string, unknown>) =>
      [...restApiKeys.reports.all, 'sales', filters] as const,
    purchases: (filters?: Record<string, unknown>) =>
      [...restApiKeys.reports.all, 'purchases', filters] as const,
    balances: (filters?: Record<string, unknown>) =>
      [...restApiKeys.reports.all, 'balances', filters] as const,
  },
}
