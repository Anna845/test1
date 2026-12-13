"""
ORM-модели приложения.
- User: сотрудник (один на telegram_id), хранит демографию и результаты онбординга.
- Benefit: карточка бенефита с тегами и демографическими ограничениями.
- UserBenefit: связь «сотрудник выбрал бенефит» (many-to-many с доп. полем selected_at).
"""
from __future__ import annotations

from datetime import datetime

from sqlalchemy import JSON, Boolean, DateTime, ForeignKey, Integer, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from database import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    telegram_id: Mapped[int] = mapped_column(Integer, unique=True, index=True, nullable=False)
    first_name: Mapped[str] = mapped_column(String(128), nullable=False)
    username: Mapped[str | None] = mapped_column(String(128), nullable=True)
    photo_url: Mapped[str | None] = mapped_column(String(512), nullable=True)

    # Демография (заполняется на шаге 1 онбординга)
    birth_date: Mapped[str | None] = mapped_column(String(10), nullable=True)   # YYYY-MM-DD
    gender: Mapped[str | None] = mapped_column(String(16), nullable=True)       # 'M' | 'F'
    marital_status: Mapped[str | None] = mapped_column(String(32), nullable=True)  # 'single' | 'married'
    has_children: Mapped[bool] = mapped_column(Boolean, default=False)
    children_ages: Mapped[dict | None] = mapped_column(JSON, nullable=True)     # ["0-1", "3-7", ...]

    # Интересы (шаг 2)
    interests: Mapped[dict | None] = mapped_column(JSON, nullable=True)         # ["спорт", "здоровье", ...]

    # Предварительно выбранные бенефиты на шаге 3 (используются рекомендательным скорингом)
    preselected_benefit_ids: Mapped[dict | None] = mapped_column(JSON, nullable=True)

    # Флаг завершения онбординга — по нему фронт решает, показывать опрос или рекомендации
    is_onboarding_completed: Mapped[bool] = mapped_column(Boolean, default=False)

    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    # Связь с выбранными бенефитами
    selected_benefits: Mapped[list["UserBenefit"]] = relationship(
        "UserBenefit", back_populates="user", cascade="all, delete-orphan"
    )


class Benefit(Base):
    __tablename__ = "benefits"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    emoji: Mapped[str] = mapped_column(String(16), nullable=False)
    title: Mapped[str] = mapped_column(String(256), nullable=False)
    category: Mapped[str] = mapped_column(String(64), nullable=False)
    description: Mapped[str] = mapped_column(String(1024), nullable=False)

    # Теги для скоринга (массив строк)
    tags: Mapped[dict] = mapped_column(JSON, nullable=False, default=list)

    # Демографические фильтры
    min_age: Mapped[int | None] = mapped_column(Integer, nullable=True)
    max_age: Mapped[int | None] = mapped_column(Integer, nullable=True)
    requires_children: Mapped[bool] = mapped_column(Boolean, default=False)
    gender_preference: Mapped[str | None] = mapped_column(String(16), nullable=True)  # 'M' | 'F' | None

    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())


class UserBenefit(Base):
    __tablename__ = "user_benefits"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    benefit_id: Mapped[int] = mapped_column(Integer, ForeignKey("benefits.id", ondelete="CASCADE"), nullable=False)
    selected_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    user: Mapped["User"] = relationship("User", back_populates="selected_benefits")
    benefit: Mapped["Benefit"] = relationship("Benefit")