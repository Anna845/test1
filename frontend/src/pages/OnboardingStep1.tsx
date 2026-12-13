/**
 * Шаг 1 из 3: «Расскажите о себе».
 * Собирает демографию: дата рождения, пол, семейное положение, наличие детей и их возраст.
 */
import React from 'react';
import { Chip } from '../components/Chip';
import type { OnboardingPayload } from '../api/client';

interface Props {
  payload: OnboardingPayload;
  setPayload: React.Dispatch<React.SetStateAction<OnboardingPayload>>;
  onNext: () => void;
}

const CHILDREN_AGE_RANGES = [
  { value: '0-1', label: 'до года' },
  { value: '1-3', label: '1–3' },
  { value: '3-7', label: '3–7' },
  { value: '7-11', label: '7–11' },
  { value: '12-15', label: '12–15' },
  { value: '15-18', label: '15–18' },
  { value: '18+', label: 'старше 18' },
];

export const OnboardingStep1: React.FC<Props> = ({ payload, setPayload, onNext }) => {
  const toggleChildrenAge = (value: string) => {
    setPayload((prev) => {
      const exists = prev.children_ages.includes(value);
      return {
        ...prev,
        children_ages: exists
          ? prev.children_ages.filter((v) => v !== value)
          : [...prev.children_ages, value],
      };
    });
  };

  return (
    <div className="px-5 py-6">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-gray-500">Шаг 1 из 3</span>
        <button type="button" onClick={onNext} className="text-xs font-medium text-brand-600">
          Пропустить
        </button>
      </div>
      <div className="h-1.5 bg-brand-50 rounded-full overflow-hidden mb-6">
        <div className="h-full bg-brand-600 rounded-full transition-all" style={{ width: '33%' }} />
      </div>

      <h1 className="text-[28px] font-bold text-gray-800 leading-tight mb-2">
        Расскажите о себе
      </h1>
      <p className="text-gray-500 mb-6">Это поможет подобрать подходящие бенефиты</p>

      {/* Дата рождения */}
      <label className="block mb-5">
        <span className="text-sm font-medium text-gray-700 mb-1.5 block">Дата рождения</span>
        <input
          type="date"
          value={payload.birth_date ?? ''}
          onChange={(e) => setPayload((p) => ({ ...p, birth_date: e.target.value || null }))}
          className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-gray-800 focus:border-brand-500 focus:outline-none transition-colors"
        />
      </label>

      {/* Пол */}
      <div className="mb-5">
        <span className="text-sm font-medium text-gray-700 mb-2 block">Пол</span>
        <div className="flex gap-2">
          <Chip
            label="М"
            selected={payload.gender === 'M'}
            onClick={() => setPayload((p) => ({ ...p, gender: p.gender === 'M' ? null : 'M' }))}
          />
          <Chip
            label="Ж"
            selected={payload.gender === 'F'}
            onClick={() => setPayload((p) => ({ ...p, gender: p.gender === 'F' ? null : 'F' }))}
          />
        </div>
      </div>

      {/* Семейное положение */}
      <div className="mb-5">
        <span className="text-sm font-medium text-gray-700 mb-2 block">Семейное положение</span>
        <div className="flex gap-2 flex-wrap">
          <Chip
            label="Не в браке"
            selected={payload.marital_status === 'single'}
            onClick={() =>
              setPayload((p) => ({
                ...p,
                marital_status: p.marital_status === 'single' ? null : 'single',
              }))
            }
          />
          <Chip
            label="В браке"
            selected={payload.marital_status === 'married'}
            onClick={() =>
              setPayload((p) => ({
                ...p,
                marital_status: p.marital_status === 'married' ? null : 'married',
              }))
            }
          />
        </div>
      </div>

      {/* Есть дети */}
      <label className="flex items-center gap-3 mb-4 cursor-pointer">
        <input
          type="checkbox"
          checked={payload.has_children}
          onChange={(e) =>
            setPayload((p) => ({
              ...p,
              has_children: e.target.checked,
              children_ages: e.target.checked ? p.children_ages : [],
            }))
          }
          className="w-5 h-5 accent-brand-600 rounded"
        />
        <span className="text-sm font-medium text-gray-700">Есть дети</span>
      </label>

      {payload.has_children && (
        <div className="mb-6">
          <span className="text-sm font-medium text-gray-700 mb-2 block">Возраст детей</span>
          <div className="flex flex-wrap gap-2">
            {CHILDREN_AGE_RANGES.map((range) => (
              <Chip
                key={range.value}
                label={range.label}
                selected={payload.children_ages.includes(range.value)}
                onClick={() => toggleChildrenAge(range.value)}
              />
            ))}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={onNext}
        className="w-full py-3.5 bg-brand-600 text-white rounded-xl font-semibold hover:bg-brand-700 active:scale-[0.98] transition-all mt-4"
      >
        Далее
      </button>
    </div>
  );
};