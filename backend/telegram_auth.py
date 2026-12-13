"""
Валидация Telegram initData по официальной документации:
https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app

Алгоритм:
1. Разбираем initData как querystring.
2. Извлекаем поле `hash` и удаляем его из словаря.
3. Оставшиеся пары key=value сортируем по ключу, склеиваем через '\n' — это data_check_string.
4. secret_key = HMAC_SHA256(key=b'WebAppData', msg=BOT_TOKEN.encode()).
5. recalculated = HMAC_SHA256(key=secret_key, msg=data_check_string.encode()).hexdigest().
6. Сравниваем recalculated и hash (constant-time).
7. Дополнительно проверяем auth_date — не старше 24 часов.
8. Парсим user (JSON) → telegram_id, first_name, username, photo_url.
"""
from __future__ import annotations

import hashlib
import hmac
import json
import os
import time
from typing import Optional
from urllib.parse import parse_qs

from fastapi import Depends, Header, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db
from models import User


def _get_bot_token() -> str:
    token = os.getenv("BOT_TOKEN")
    if not token:
        raise RuntimeError("BOT_TOKEN не задан в .env — валидация initData невозможна")
    return token


def _compute_secret_key(bot_token: str) -> bytes:
    """HMAC_SHA256(key='WebAppData', msg=BOT_TOKEN) — константный секрет для проверки."""
    return hmac.new(b"WebAppData", bot_token.encode("utf-8"), hashlib.sha256).digest()


def _validate_init_data(init_data: str) -> dict:
    """
    Возвращает распарсенный user (dict) при успешной проверке подписи.
    Иначе поднимает HTTPException 401.
    """
    try:
        params = parse_qs(init_data)
        # parse_qs возвращает списки — берём первый элемент
        flat = {k: v[0] for k, v in params.items()}
    except Exception as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Некорректный initData") from exc

    received_hash = flat.pop("hash", None)
    if not received_hash:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Отсутствует hash")

    # Проверка свежести: auth_date не старше 24 часов
    auth_date_raw = flat.get("auth_date")
    if not auth_date_raw:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Отсутствует auth_date")
    try:
        auth_date = int(auth_date_raw)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="auth_date не число") from exc
    if abs(time.time() - auth_date) > 24 * 60 * 60:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="initData устарел (>24ч)")

    # Формируем data_check_string: сортируем по ключу и склеиваем через '\n'
    data_check_string = "\n".join(f"{k}={flat[k]}" for k in sorted(flat.keys()))

    secret_key = _compute_secret_key(_get_bot_token())
    recalculated = hmac.new(secret_key, data_check_string.encode("utf-8"), hashlib.sha256).hexdigest()

    # constant-time сравнение, чтобы избежать timing-атак
    if not hmac.compare_digest(recalculated, received_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Неверная подпись initData")

    # Парсим user
    user_raw = flat.get("user")
    if not user_raw:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="В initData нет поля user")
    try:
        user = json.loads(user_raw)
    except json.JSONDecodeError as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="user не является JSON") from exc

    return user


def verify_telegram_user(
    x_telegram_init_data: Optional[str] = Header(default=None, alias="X-Telegram-Init-Data"),
    db: Session = Depends(get_db),
) -> User:
    """
    Зависимость FastAPI: извлекает пользователя Telegram из заголовка,
    создаёт/обновляет запись в БД и возвращает ORM-объект User.
    Если заголовка нет — 401 (фронт должен показать заглушку).
    """
    if not x_telegram_init_data:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Отсутствует X-Telegram-Init-Data")

    tg_user = _validate_init_data(x_telegram_init_data)

    telegram_id = int(tg_user["id"])
    first_name = tg_user.get("first_name", "Сотрудник")
    username = tg_user.get("username")
    photo_url = tg_user.get("photo_url")

    # upsert: создаём пользователя, если его ещё нет, либо обновляем метаданные
    user = db.query(User).filter(User.telegram_id == telegram_id).first()
    if user is None:
        user = User(
            telegram_id=telegram_id,
            first_name=first_name,
            username=username,
            photo_url=photo_url,
        )
        db.add(user)
    else:
        # Обновляем «свежие» данные Telegram (имя, аватар, username могут измениться)
        user.first_name = first_name
        user.username = username
        if photo_url:
            user.photo_url = photo_url

    db.commit()
    db.refresh(user)
    return user