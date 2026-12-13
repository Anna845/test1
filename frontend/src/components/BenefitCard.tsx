/**
 * Карточка бенефита для экрана рекомендаций.
 * Показывает эмодзи, название, категорию, описание и кнопку «Выбрать».
 */
import React from 'react';

interface BenefitCardProps {
  emoji: string;
  title: string;
  category: string;
  description: string;
  matchReason: string;
  selected: boolean;
  onSelect: () => void;
}

export const BenefitCard: React.FC<BenefitCardProps> = ({
  emoji,
  title,
  category,
  description,
  matchReason,
  selected,
  onSelect,
}) => {
  return (
    <div className="bg-white rounded-card border border-gray-100 shadow-soft p-5 mb-4">
      <div className="flex items-start gap-3 mb-3">
        <div className="text-4xl">{emoji}</div>
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-bold text-gray-800 leading-tight">{title}</h3>
          <span className="inline-block mt-1 px-2 py-0.5 text-xs font-medium text-brand-700 bg-brand-50 rounded-md">
            {category}
          </span>
        </div>
      </div>
      <p className="text-sm text-gray-600 mb-2">{description}</p>
      <p className="text-xs text-brand-700 italic mb-4">💡 {matchReason}</p>
      <button
        type="button"
        onClick={onSelect}
        disabled={selected}
        className={[
          'w-full py-3 rounded-xl font-semibold text-sm transition-all',
          selected
            ? 'bg-brand-50 text-brand-700 cursor-default'
            : 'bg-brand-600 text-white hover:bg-brand-700 active:scale-[0.98]',
        ].join(' ')}
      >
        {selected ? '✓ Выбрано' : 'Выбрать'}
      </button>
    </div>
  );
};