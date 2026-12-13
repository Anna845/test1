/**
 * Личный кабинет сотрудника.
 * - Шапка с фото (или аватаром с инициалами), именем и должностью.
 * - Accordion «Мои бенефиты».
 * - Блок «Ваши интересы» с чипами и кнопкой «Пройти опрос заново».
 */
import React, { useEffect, useState } from 'react';
import { api, type MyBenefit, type TelegramUser } from '../api/client';
import { useTelegram } from '../hooks/useTelegram';

interface Props {
  user: TelegramUser;
  interests: string[];
  onRestartOnboarding: () => void;
}

export const Profile: React.FC<Props> = ({ user, interests, onRestartOnboarding }) => {
  const tg = useTelegram();
  const [myBenefits, setMyBenefits] = useState<MyBenefit[]>([]);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getMyBenefits()
      .then(setMyBenefits)
      .catch((err) => console.error('Failed to load my benefits', err))
      .finally(() => setLoading(false));
  }, []);

  // Аватар с инициалами — если нет photo_url из Telegram
  const initials = user.first_name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="px-5 py-6">
      {/* Шапка профиля */}
      <div className="bg-white rounded-card border border-gray-100 shadow-soft p-5 mb-5 flex items-center gap-4">
        {user.photo_url ? (
          <img
            src={user.photo_url}
            alt={user.first_name}
            className="w-16 h-16 rounded-full object-cover border-2 border-brand-100"
          />
        ) : (
          <div className="w-16 h-16 rounded-full bg-brand-600 text-white flex items-center justify-center text-xl font-bold">
            {initials}
          </div>
        )}
        <div className="flex-1 min-w-0">
          <h2 className="text-lg font-bold text-gray-800 truncate">{user.first_name}</h2>
          {user.username && (
            <p className="text-sm text-gray-500 truncate">@{user.username}</p>
          )}
          <p className="text-xs text-brand-700 font-medium mt-1">Сотрудник MotivUp</p>
        </div>
      </div>

      {/* Мои бенефиты — accordion */}
      <div className="bg-white rounded-card border border-gray-100 shadow-soft p-5 mb-5">
        <h3 className="text-base font-bold text-gray-800 mb-3">Мои бенефиты</h3>
        {loading ? (
          <div className="text-sm text-gray-400 py-4">Загрузка...</div>
        ) : myBenefits.length === 0 ? (
          <div className="text-sm text-gray-500 py-4">
            Вы ещё не выбрали ни одного бенефита. Перейдите на вкладку «Рекомендации».
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {myBenefits.map((b) => {
              const isOpen = expandedId === b.id;
              return (
                <div key={b.id} className="py-3">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? null : b.id)}
                    className="w-full flex items-center gap-3 text-left"
                  >
                    <span className="text-2xl">{b.emoji}</span>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-gray-800 truncate">
                        {b.title}
                      </div>
                      <div className="text-xs text-gray-500">
                        {new Date(b.selected_at).toLocaleDateString('ru-RU')}
                      </div>
                    </div>
                    <span
                      className={[
                        'text-gray-400 transition-transform',
                        isOpen ? 'rotate-180' : '',
                      ].join(' ')}
                    >
                      ▼
                    </span>
                  </button>
                  {isOpen && (
                    <div className="mt-2 pl-10 text-xs text-gray-500">
                      Категория: <span className="text-brand-700 font-medium">{b.category}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Ваши интересы */}
      <div className="bg-white rounded-card border border-gray-100 shadow-soft p-5 mb-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-bold text-gray-800">Ваши интересы</h3>
          <button
            type="button"
            onClick={onRestartOnboarding}
            className="text-xs font-medium text-brand-600"
          >
            Пройти заново
          </button>
        </div>
        {interests.length === 0 ? (
          <div className="text-sm text-gray-500">Интересы не указаны</div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {interests.map((i) => (
              <span
                key={i}
                className="px-3 py-1.5 text-xs font-medium bg-brand-50 text-brand-700 rounded-lg"
              >
                {i}
              </span>
            ))}
          </div>
        )}
      </div>

      <p className="text-center text-xs text-gray-400 mt-6">
        {tg ? 'Открыто в Telegram' : 'Режим разработки'}
      </p>
    </div>
  );
};