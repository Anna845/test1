/**
 * Шаг 2 из 3: «Что вам интересно?».
 * Мультивыбор интересов чипами.
 */
import React from 'react';
import { Chip } from '../components/Chip';
import type { OnboardingPayload } from '../api/client';

interface Props {
  payload: OnboardingPayload;
  setPayload: React.Dispatch<React.SetStateAction<OnboardingPayload>>;
  onNext: () => void;
  onBack: () => void;
}

const INTERESTS = [
  'Спорт',
  'Семья',
  'Карьера',
  'Здоровье',
  'Обучение',
  'Путешествия',
  'Творчество',
  'Технологии',
  'Кулинария',
  'Чтение',
];

export const OnboardingStep2: React.FC<Props> = ({ payload, setPayload, onNext, onBack }) => {
  const toggleInterest = (interest: string) => {
    const normalized = interest.toLowerCase();
    setPayload((prev) => {
      const exists = prev.interests.includes(normalized);
      return {
        ...prev,
        interests: exists
          ? prev.interests.filter((i) => i !== normalized)
          : [...prev.interests, normalized],
      };
    });
  };

  return (
    <div className="px-5 py-6">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-gray-500">Шаг 2 из 3</span>
        <button type="button" onClick={onNext} className="text-xs font-medium text-brand-600">
          Пропустить
        </button>
      </div>
      <div className="h-1.5 bg-brand-50 rounded-full overflow-hidden mb-6">
        <div className="h-full bg-brand-600 rounded-full transition-all" style={{ width: '66%' }} />
      </div>

      <h1 className="text-[28px] font-bold text-gray-800 leading-tight mb-2">
        Что вам интересно?
      </h1>
      <p className="text-gray-500 mb-6">Выберите несколько тегов</p>

      <div className="flex flex-wrap gap-2 mb-6">
        {INTERESTS.map((interest) => (
          <Chip
            key={interest}
            label={interest}
            selected={payload.interests.includes(interest.toLowerCase())}
            onClick={() => toggleInterest(interest)}
          />
        ))}
      </div>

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
          onClick={onNext}
          className="flex-1 py-3.5 bg-brand-600 text-white rounded-xl font-semibold hover:bg-brand-700 active:scale-[0.98] transition-all"
        >
          Далее
        </button>
      </div>
    </div>
  );
};