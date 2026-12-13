"""
GET /api/my-benefits — список бенефитов, выбранных текущим сотрудником.
Используется в личном кабинете (accordion).
"""
from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database import get_db
from models import User, UserBenefit
from schemas import MyBenefitOut
from telegram_auth import verify_telegram_user

router = APIRouter()


@router.get("", response_model=list[MyBenefitOut])
def my_benefits(
    user: User = Depends(verify_telegram_user),
    db: Session = Depends(get_db),
):
    items = (
        db.query(UserBenefit)
        .filter(UserBenefit.user_id == user.id)
        .order_by(UserBenefit.selected_at.desc())
        .all()
    )
    return [
        MyBenefitOut(
            id=ub.id,
            benefit_id=ub.benefit_id,
            emoji=ub.benefit.emoji,
            title=ub.benefit.title,
            category=ub.benefit.category,
            selected_at=ub.selected_at,
        )
        for ub in items
    ]