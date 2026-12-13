/**
 * Универсальный компонент чипа (тега) для мультивыбора.
 * Используется на всех шагах онбординга: пол, семейное положение, интересы и т.д.
 */
import React from 'react';

interface ChipProps {
  label: string;
  selected: boolean;
  onClick: () => void;
  emoji?: string;
}

export const Chip: React.FC<ChipProps> = ({ label, selected, onClick, emoji }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        'px-4 py-2.5 rounded-xl text-sm font-medium transition-all border',
        selected
          ? 'bg-brand-600 text-white border-brand-600 shadow-soft'
          : 'bg-white text-gray-700 border-gray-200 hover:border-brand-500',
      ].join(' ')}
    >
      {emoji && <span className="mr-1.5">{emoji}</span>}
      {label}
    </button>
  );
};