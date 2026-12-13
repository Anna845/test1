"""
Модуль подключения к БД.
В прототипе используется SQLite (файл motivup.db в корне backend/),
но подключение полностью параметризуется через переменную DATABASE_URL.
Для перехода на PostgreSQL достаточно поменять DATABASE_URL в .env —
SQLAlchemy 2.0 корректно работает с обоими драйверами.
"""
from __future__ import annotations

import os
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

# Подгружаем .env из корня проекта (на один уровень выше backend/)
load_dotenv(Path(__file__).resolve().parent.parent / ".env")

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./motivup.db")

# Для SQLite нужен специальный аргумент, чтобы работали многопоточные запросы
connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}

engine = create_engine(DATABASE_URL, connect_args=connect_args, future=True)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False, future=True)


class Base(DeclarativeBase):
    """Базовый класс для всех ORM-моделей."""
    pass


def get_db():
    """FastAPI-зависимость: выдаёт сессию БД и гарантирует её закрытие."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()