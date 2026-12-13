"""
POST /api/onboarding — сохранение ответов опроса (все 3 шага сразу).
Фронт собирает ответы по мере прохождения шагов и отправляет одним запросом
после нажатия «Завершить» на шаге 3.
"""
from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database import get_db
from models import User
from schemas import OnboardingPayload
from telegram_auth import verify_telegram_user

router = APIRouter()


@router.post("")
def save_onboarding(
    payload: OnboardingPayload,
    user: User = Depends(verify_telegram_user),
    db: Session = Depends(get_db),
):
    user.birth_date = payload.birth_date
    user.gender = payload.gender
    user.marital_status = payload.marital_status
    user.has_children = payload.has_children
    user.children_ages = payload.children_ages
    user.interests = payload.interests
    user.preselected_benefit_ids = payload.preselected_benefit_ids
    user.is_onboarding_completed = True

    db.commit()
    return {"status": "ok", "is_onboarding_completed": True}