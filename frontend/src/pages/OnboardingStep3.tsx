/**
 * Шаг 3 из 3: «Бенефиты, которые вам интересны».
 * Загружает все бенефиты с бэкенда и показывает сеткой 2 колонки.
 * Выбор на этом шаге влияет на скоринг рекомендаций (вес ×3).
 */
import React, { useEffect, useState } from 'react';
import { api, type Benefit, type OnboardingPayload } from '../api/client';

interface Props {
  payload: OnboardingPayload;
  setPayload: React.Dispatch<React.SetStateAction<OnboardingPayload>>;
  onFinish: () => void;
  onBack: () => void;
}

export const OnboardingStep3: React.FC<Props> = ({ payload, setPayload, onFinish, onBack }) => {
  const [benefits, setBenefits] = useState<Benefit[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getAllBenefits()
      .then(setBenefits)
      .catch((err) => console.error('Failed to load benefits', err))
      .finally(() => setLoading(false));
  }, []);

  const toggleBenefit = (id: number) => {
    setPayload((prev) => {
      const exists = prev.preselected_benefit_ids.includes(id);
      return {
        ...prev,
        preselected_benefit_ids: exists
          ? prev.preselected_benefit_ids.filter((bid) => bid !== id)
          : [...prev.preselected_benefit_ids, id],
      };
    });
  };

  return (
    <div className="px-5 py-6">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-gray-500">Шаг 3 из 3</span>
        <button type="button" onClick={onFinish} className="text-xs font-medium text-brand-600">
          Пропустить
        </button>
      </div>
      <div className="h-1.5 bg-brand-50 rounded-full overflow-hidden mb-6">
        <div className="h-full bg-brand-600 rounded-full transition-all" style={{ width: '100%' }} />
      </div>

      <h1 className="text-[28px] font-bold text-gray-800 leading-tight mb-2">
        Бенефиты, которые вам интересны
      </h1>
      <p className="text-gray-500 mb-6">Это ускорит первые рекомендации</p>

      {loading ? (
        <div className="text-center text-gray-400 py-8">Загрузка...</div>
      ) : (
        <div className="grid grid-cols-2 gap-3 mb-6">
          {benefits.map((b) => {
            const selected = payload.preselected_benefit_ids.includes(b.id);
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => toggleBenefit(b.id)}
                className={[
                  'p-4 rounded-2xl border text-left transition-all',
                  selected
                    ? 'bg-brand-600 text-white border-brand-600 shadow-soft'
                    : 'bg-white text-gray-800 border-gray-200 hover:border-brand-500',
                ].join(' ')}
              >
                <div className="text-3xl mb-2">{b.emoji}</div>
                <div className="text-sm font-semibold leading-tight">{b.title}</div>
              </button>
            );
          })}
        </div>
      )}

      <div className="flex gap-3 mt-6">
        <button
          type="button"
          onClick={onBack}
          className="flex-1 py-3.5 bg-white text-gray-700 border border-gray-200 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
        >
          Назад
        </button>
        <button
          type="button"
          onClick={onFinish}
          className="flex-1 py-3.5 bg-brand-600 text-white rounded-xl font-semibold hover:bg-brand-700 active:scale-[0.98] transition-all"
        >
          Завершить
        </button>
      </div>
    </div>
  );
};