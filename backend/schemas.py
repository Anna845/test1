"""
Pydantic v2 схемы для валидации запросов/ответов API.
"""
from __future__ import annotations

from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


# ---------- Auth ----------
class TelegramUserOut(BaseModel):
    telegram_id: int
    first_name: str
    username: Optional[str] = None
    photo_url: Optional[str] = None
    is_onboarding_completed: bool = False


# ---------- Onboarding ----------
class OnboardingPayload(BaseModel):
    birth_date: Optional[str] = None
    gender: Optional[str] = None
    marital_status: Optional[str] = None
    has_children: bool = False
    children_ages: list[str] = Field(default_factory=list)
    interests: list[str] = Field(default_factory=list)
    preselected_benefit_ids: list[int] = Field(default_factory=list)


# ---------- Benefits ----------
class BenefitOut(BaseModel):
    id: int
    emoji: str
    title: str
    category: str
    description: str
    tags: list[str]

    model_config = {"from_attributes": True}


class RecommendationOut(BenefitOut):
    """Бенефит + пояснение, почему он попал в топ."""
    score: int
    match_reason: str


# ---------- My benefits ----------
class MyBenefitOut(BaseModel):
    id: int
    benefit_id: int
    emoji: str
    title: str
    category: str
    selected_at: datetime

    model_config = {"from_attributes": True}