/**
 * HTTP-клиент для общения с FastAPI-бэкендом.
 * Ключевая деталь: каждый запрос добавляет заголовок X-Telegram-Init-Data,
 * который бэкенд использует для валидации пользователя через HMAC-SHA256.
 */

type HttpMethod = 'GET' | 'POST';

/**
 * Возвращает строку initData из Telegram WebApp.
 * Если приложение открыто вне Telegram — возвращает null (фронт покажет заглушку).
 */
function getInitData(): string | null {
  const tg = (window as unknown as { Telegram?: { WebApp?: { initData?: string } } }).Telegram?.WebApp;
  return tg?.initData ?? null;
}

/**
 * Универсальный запрос к API.
 * - Автоматически подставляет заголовок X-Telegram-Init-Data.
 * - Парсит JSON-ответ.
 * - Пробрасывает ошибки (401 — нет initData, 5xx — проблемы на бэке).
 */
export async function apiFetch<T>(
  path: string,
  options: { method?: HttpMethod; body?: unknown } = {}
): Promise<T> {
  const initData = getInitData();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (initData) {
    headers['X-Telegram-Init-Data'] = initData;
  }

  const res = await fetch(path, {
    method: options.method ?? 'GET',
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API error ${res.status}: ${text}`);
  }

  // Некоторые эндпоинты возвращают пустой ответ
  const contentType = res.headers.get('content-type');
  if (contentType?.includes('application/json')) {
    return (await res.json()) as T;
  }
  return {} as T;
}

// ---------- Типизированные обёртки для эндпоинтов ----------

export interface TelegramUser {
  telegram_id: number;
  first_name: string;
  username: string | null;
  photo_url: string | null;
  is_onboarding_completed: boolean;
}

export interface Benefit {
  id: number;
  emoji: string;
  title: string;
  category: string;
  description: string;
  tags: string[];
}

export interface Recommendation extends Benefit {
  score: number;
  match_reason: string;
}

export interface MyBenefit {
  id: number;
  benefit_id: number;
  emoji: string;
  title: string;
  category: string;
  selected_at: string;
}

export interface OnboardingPayload {
  birth_date: string | null;
  gender: string | null;
  marital_status: string | null;
  has_children: boolean;
  children_ages: string[];
  interests: string[];
  preselected_benefit_ids: number[];
}

export const api = {
  validate: () => apiFetch<TelegramUser>('/api/auth/validate', { method: 'POST' }),
  saveOnboarding: (payload: OnboardingPayload) =>
    apiFetch<{ status: string }>('/api/onboarding', { method: 'POST', body: payload }),
  getRecommendations: () => apiFetch<Recommendation[]>('/api/recommendations'),
  getAllBenefits: () => apiFetch<Benefit[]>('/api/benefits'),
  selectBenefit: (id: number) =>
    apiFetch<{ status: string }>(`/api/benefits/${id}/select`, { method: 'POST' }),
  getMyBenefits: () => apiFetch<MyBenefit[]>('/api/my-benefits'),
};