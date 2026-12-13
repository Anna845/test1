/**
 * Хук-обёртка над Telegram WebApp API.
 * Инициализирует приложение (ready/expand), предоставляет доступ к haptic feedback,
 * popup и другим методам. Если приложение открыто вне Telegram — возвращает null.
 */
import { useEffect, useState } from 'react';

interface TelegramWebApp {
  ready: () => void;
  expand: () => void;
  showPopup?: (params: { message: string }, callback?: () => void) => void;
  showConfirm?: (message: string, callback: (ok: boolean) => void) => void;
  HapticFeedback?: {
    notificationOccurred: (type: 'success' | 'warning' | 'error') => void;
    impactOccurred: (style: 'light' | 'medium' | 'heavy') => void;
  };
  initData: string;
  close?: () => void;
}

export function useTelegram() {
  const [tg, setTg] = useState<TelegramWebApp | null>(null);

  useEffect(() => {
    const raw = (window as unknown as { Telegram?: { WebApp?: TelegramWebApp } }).Telegram?.WebApp;
    if (raw) {
      // Сообщаем Telegram, что приложение готово, и разворачиваем на весь экран
      raw.ready();
      raw.expand();
      setTg(raw);
    }
  }, []);

  return tg;
}