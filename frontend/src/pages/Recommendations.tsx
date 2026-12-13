/**
 * Главная страница: топ-5 рекомендаций для сотрудника.
 * При нажатии «Выбрать»:
 *   1. POST /api/benefits/{id}/select
 *   2. Haptic feedback (success)
 *   3. Toast/popup «Бенефит успешно выбран!»
 *   4. Кнопка меняется на «✓ Выбрано»
 */
import React, { useEffect, useState } from 'react';
import { api, type Recommendation } from '../api/client';
import { BenefitCard } from '../components/BenefitCard';
import { useTelegram } from '../hooks/useTelegram';

export const Recommendations: React.FC<{ firstName: string }> = ({ firstName }) => {
  const tg = useTelegram();
  const [items, setItems] = useState<Recommendation[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getRecommendations()
      .then(setItems)
      .catch((err) => console.error('Failed to load recommendations', err))
      .finally(() => setLoading(false));
  }, []);

  const handleSelect = async (id: number) => {
    try {
      await api.selectBenefit(id);
      setSelectedIds((prev) => new Set(prev).add(id));
      // Haptic feedback — вибрация при успешном действии
      tg?.HapticFeedback?.notificationOccurred('success');
      // Показываем popup (если доступен) или просто меняем состояние кнопки
      if (tg?.showPopup) {
        tg.showPopup({ message: 'Бенефит успешно выбран!' });
      }
    } catch (err) {
      console.error('Select failed', err);
      tg?.HapticFeedback?.notificationOccurred('error');
    }
  };

  if (loading) {
    return <div className="text-center text-gray-400 py-12">Загружаем рекомендации...</div>;
  }

  if (items.length === 0) {
    return (
      <div className="text-center py-12 px-6">
        <div className="text-5xl mb-4">🔍</div>
        <p className="text-gray-500">
          Пока не удалось подобрать рекомендации. Попробуйте заполнить профиль подробнее.
        </p>
      </div>
    );
  }

  return (
    <div className="px-5 py-6">
      <h1 className="text-[26px] font-bold text-gray-800 leading-tight mb-1">
        Подобрано для вас 👋
      </h1>
      <p className="text-gray-500 mb-6">{firstName}</p>

      {items.map((item) => (
        <BenefitCard
          key={item.id}
          emoji={item.emoji}
          title={item.title}
          category={item.category}
          description={item.description}
          matchReason={item.match_reason}
          selected={selectedIds.has(item.id)}
          onSelect={() => handleSelect(item.id)}
        />
      ))}
    </div>
  );
};