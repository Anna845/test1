"""
Rule-based рекомендательная модель — «одно решение команды», которое защищаем.

Идея:
  score(benefit) =
      2 × |теги бенефита ∩ интересы пользователя|          # совпадение интересов (шаг 2)
    + 3 × |теги бенефита ∩ категории предвыбранных бенефитов| # шаг 3 онбординга
    + демографические бонусы:
        - есть дети 3–7 → детский лагерь +2
        - возраст 25–40 → фитнес/обучение +1
        - в браке → семейные бенефиты +1
    - штрафы:
        - бенефит уже выбран → исключаем из выдачи
        - не подходит по возрасту / полу / наличию детей → исключаем

Почему rule-based, а не ML:
  - прозрачность: на защите можем объяснить каждый пункт формулы;
  - не нужны размеченные данные и инфраструктура для обучения;
  - легко заменить на ML позже: интерфейс get_top_recommendations() не изменится,
    поменяется только внутренняя логика.
"""
from __future__ import annotations

from datetime import date, datetime
from typing import Optional

from sqlalchemy.orm import Session

from models import Benefit, User


def _calculate_age(birth_date_str: Optional[str]) -> Optional[int]:
    """Возвращает возраст по строке YYYY-MM-DD или None, если дата не задана."""
    if not birth_date_str:
        return None
    try:
        born = datetime.strptime(birth_date_str, "%Y-%m-%d").date()
        today = date.today()
        return today.year - born.year - ((today.month, today.day) < (born.month, born.day))
    except ValueError:
        return None


def _passes_demographics(benefit: Benefit, age: Optional[int], user: User) -> bool:
    """Проверяет жёсткие демографические ограничения — если не подходят, бенефит не показываем вообще."""
    if benefit.min_age is not None and (age is None or age < benefit.min_age):
        return False
    if benefit.max_age is not None and (age is None or age > benefit.max_age):
        return False
    if benefit.requires_children and not user.has_children:
        return False
    if benefit.gender_preference and user.gender and benefit.gender_preference != user.gender:
        return False
    return True


def _score_benefit(benefit: Benefit, user: User, preselected_benefits: list[Benefit]) -> int:
    """Считает скор для одного бенефита по формуле из описания модуля."""
    score = 0
    user_interests = set(user.interests or [])
    benefit_tags = set(benefit.tags or [])

    # 1. Совпадение тегов с интересами пользователя (шаг 2 онбординга)
    score += 2 * len(benefit_tags & user_interests)

    # 2. Совпадение тегов с категориями предвыбранных бенефитов (шаг 3 онбординга)
    preselected_tags: set[str] = set()
    for b in preselected_benefits:
        preselected_tags.update(b.tags or [])
    score += 3 * len(benefit_tags & preselected_tags)

    # 3. Демографические бонусы
    age = _calculate_age(user.birth_date)

    # Дети 3–7 лет → детский лагерь получает бонус
    if user.has_children and "3-7" in (user.children_ages or []):
        if "семья" in benefit_tags or benefit.category == "Семья":
            score += 2

    # Возраст 25–40 → карьерно-развивающие бенефиты
    if age is not None and 25 <= age <= 40:
        if benefit.category in ("Обучение", "Спорт"):
            score += 1

    # В браке → семейные бенефиты
    if user.marital_status == "married":
        if benefit.category == "Семья" or "семья" in benefit_tags:
            score += 1

    return score


def _build_match_reason(benefit: Benefit, user: User, preselected_benefits: list[Benefit]) -> str:
    """
    Формирует человеко-читаемое пояснение «Почему этот бенефит вам подошёл».
    Берём первые 2 совпавших тега из интересов + 1 из предвыбранных.
    """
    user_interests = set(user.interests or [])
    benefit_tags = set(benefit.tags or [])
    matched_interests = [t.capitalize() for t in benefit_tags & user_interests][:2]

    preselected_tags: set[str] = set()
    for b in preselected_benefits:
        preselected_tags.update(b.tags or [])
    matched_preselected = [t.capitalize() for t in benefit_tags & preselected_tags][:1]

    parts = matched_interests + matched_preselected
    if not parts:
        # Если совпадений по тегам нет — ссылаемся на категорию
        return f"Подходит по категории: {benefit.category}"
    return "Подходит, потому что вы выбрали: " + ", ".join(parts)


def get_top_recommendations(
    db: Session,
    user: User,
    limit: int = 5,
) -> list[dict]:
    """
    Главная точка входа: возвращает топ-N бенефитов для пользователя.
    Формат ответа: list[dict] с полями BenefitOut + score + match_reason.
    """
    # 1. Загружаем все бенефиты
    all_benefits: list[Benefit] = db.query(Benefit).all()

    # 2. Загружаем предвыбранные бенефиты (шаг 3 онбординга) для скоринга
    preselected_ids = user.preselected_benefit_ids or []
    preselected_benefits: list[Benefit] = []
    if preselected_ids:
        preselected_benefits = (
            db.query(Benefit).filter(Benefit.id.in_(preselected_ids)).all()
        )

    # 3. Загружаем уже выбранные бенефиты — их нужно исключить из выдачи
    already_selected_ids = {ub.benefit_id for ub in user.selected_benefits}

    age = _calculate_age(user.birth_date)

    scored: list[dict] = []
    for benefit in all_benefits:
        if benefit.id in already_selected_ids:
            continue
        if not _passes_demographics(benefit, age, user):
            continue
        score = _score_benefit(benefit, user, preselected_benefits)
        scored.append({
            "benefit": benefit,
            "score": score,
            "match_reason": _build_match_reason(benefit, user, preselected_benefits),
        })

    # 4. Сортируем по убыванию score, берём top-N
    scored.sort(key=lambda x: x["score"], reverse=True)
    return scored[:limit]