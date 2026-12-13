"""
GET /api/recommendations — топ-5 бенефитов для текущего пользователя.
Вся логика скоринга вынесена в recommender.py.
"""
from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database import get_db
from models import User
from recommender import get_top_recommendations
from schemas import RecommendationOut
from telegram_auth import verify_telegram_user

router = APIRouter()


@router.get("", response_model=list[RecommendationOut])
def recommendations(
    user: User = Depends(verify_telegram_user),
    db: Session = Depends(get_db),
):
    items = get_top_recommendations(db, user, limit=5)
    return [
        RecommendationOut(
            id=item["benefit"].id,
            emoji=item["benefit"].emoji,
            title=item["benefit"].title,
            category=item["benefit"].category,
            description=item["benefit"].description,
            tags=item["benefit"].tags,
            score=item["score"],
            match_reason=item["match_reason"],
        )
        for item in items
    ]