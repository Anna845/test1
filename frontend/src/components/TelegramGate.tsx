/**
 * Экран-заглушка для случая, когда приложение открыто в обычном браузере,
 * а не через Telegram-бота. Это корректное поведение, а не баг:
 * Mini App designed to work only inside Telegram.
 */
import React from 'react';

export const TelegramGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const tg = (window as unknown as { Telegram?: { WebApp?: { initData?: string } } }).Telegram?.WebApp;
  const hasInitData = Boolean(tg?.initData);

  if (!hasInitData) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
        <div className="text-6xl mb-6">📱</div>
        <h1 className="text-2xl font-bold text-gray-800 mb-3">
          Откройте приложение через Telegram
        </h1>
        <p className="text-gray-500 max-w-xs">
          MotivUp работает внутри Telegram-бота. Нажмите кнопку приложения в чате с ботом,
          чтобы продолжить.
        </p>
      </div>
    );
  }

  return <>{children}</>;
};