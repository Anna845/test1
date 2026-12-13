"""
POST /api/auth/validate — проверка initData и возврат базовой информации о пользователе.
Используется фронтом при старте приложения, чтобы понять:
  - кто пользователь (telegram_id, first_name, photo_url);
  - пройден ли онбординг (is_onboarding_completed) — от этого зависит, куда редиректить.
"""
from __future__ import annotations

from fastapi import APIRouter, Depends

from models import User
from schemas import TelegramUserOut
from telegram_auth import verify_telegram_user

router = APIRouter()


@router.post("/validate", response_model=TelegramUserOut)
def validate(user: User = Depends(verify_telegram_user)):
    return TelegramUserOut(
        telegram_id=user.telegram_id,
        first_name=user.first_name,
        username=user.username,
        photo_url=user.photo_url,
        is_onboarding_completed=user.is_onboarding_completed,
    )