"""
GET  /api/benefits           — все бенефиты (используется на шаге 3 онбординга).
POST /api/benefits/{id}/select — сотрудник выбрал бенефит.
"""
from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db
from models import Benefit, User, UserBenefit
from schemas import BenefitOut
from telegram_auth import verify_telegram_user

router = APIRouter()


@router.get("", response_model=list[BenefitOut])
def list_benefits(db: Session = Depends(get_db)):
    return db.query(Benefit).all()


@router.post("/{benefit_id}/select")
def select_benefit(
    benefit_id: int,
    user: User = Depends(verify_telegram_user),
    db: Session = Depends(get_db),
):
    benefit = db.query(Benefit).filter(Benefit.id == benefit_id).first()
    if benefit is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Бенефит не найден")

    # Проверяем, не выбран ли он уже
    already = (
        db.query(UserBenefit)
        .filter(UserBenefit.user_id == user.id, UserBenefit.benefit_id == benefit_id)
        .first()
    )
    if already is not None:
        return {"status": "already_selected"}

    db.add(UserBenefit(user_id=user.id, benefit_id=benefit_id))
    db.commit()
    return {"status": "selected"}